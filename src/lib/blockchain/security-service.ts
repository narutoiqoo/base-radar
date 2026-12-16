import { getAddress, keccak256, toBytes } from "viem";
import { basePublicClient } from "./client";
import type { HolderAnalysis, MarketMetrics, RiskCategory, RiskIndicator } from "@/types/scanner";

const sel = (sig: string) => keccak256(toBytes(sig)).slice(2, 10);
const CHECKS: Array<{ id: string; title: string; sigs: string[]; severity: RiskIndicator["severity"]; delta: number; why: string }> = [
  { id: "mint", title: "Mint function present", sigs: ["mint(address,uint256)", "mint(uint256)"], severity: "high", delta: -18, why: "Supply can be increased after launch, diluting holders." },
  { id: "pause", title: "Pausable transfers", sigs: ["pause()", "unpause()", "setPaused(bool)"], severity: "high", delta: -14, why: "Trading/transfers can be frozen by a privileged account." },
  { id: "blacklist", title: "Blacklist function present", sigs: ["blacklist(address)", "addToBlacklist(address)", "setBlacklist(address,bool)", "isBlacklisted(address)"], severity: "high", delta: -14, why: "Specific wallets can be blocked from selling (honeypot pattern)." },
  { id: "tax-setter", title: "Tax/fee setter present", sigs: ["setTax(uint256)", "setFees(uint256,uint256)", "setBuyTax(uint256)", "setSellTax(uint256)", "updateFees(uint256,uint256)"], severity: "medium", delta: -10, why: "Buy/sell taxes can be raised after purchase." },
  { id: "max-tx", title: "Max transaction / wallet limit setter", sigs: ["setMaxTxAmount(uint256)", "setMaxWallet(uint256)", "setMaxTransactionAmount(uint256)"], severity: "medium", delta: -7, why: "Sell size can be capped by a privileged account." },
  { id: "trading-toggle", title: "Trading enable/disable switch", sigs: ["enableTrading()", "setTradingEnabled(bool)", "disableTrading()"], severity: "medium", delta: -8, why: "Trading can be switched off after launch." },
  { id: "owner-withdraw", title: "Owner withdraw / rescue function", sigs: ["withdraw()", "rescueTokens(address,uint256)", "withdrawTokens(address,uint256)"], severity: "medium", delta: -8, why: "Contract-held assets may be removable by a privileged account." },
];
const EIP1967_IMPL = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc" as const;
const ZERO = "0x0000000000000000000000000000000000000000";

export interface SecurityResult {
  ownerAddress: `0x${string}` | null;
  isProxy: boolean;
  implementation: `0x${string}` | null;
  indicators: RiskIndicator[];
}

export async function scanSecurity(address: `0x${string}`): Promise<SecurityResult> {
  const indicators: RiskIndicator[] = [];
  let ownerAddress: `0x${string}` | null = null;
  let implementation: `0x${string}` | null = null;
  const [bytecode, ownerRes, implSlot] = await Promise.all([
    basePublicClient.getBytecode({ address }).catch(() => undefined),
    basePublicClient.readContract({ address, abi: [{ type: "function", name: "owner", stateMutability: "view", inputs: [], outputs: [{ type: "address" }] }] as const, functionName: "owner" }).catch(() => null),
    basePublicClient.getStorageAt({ address, slot: EIP1967_IMPL }).catch(() => undefined),
  ]);
  const code = (bytecode ?? "0x").toLowerCase();
  if (ownerRes) ownerAddress = getAddress(ownerRes as string);
  if (implSlot && implSlot !== `0x${"0".repeat(64)}`) {
    const impl = getAddress(`0x${implSlot.slice(-40)}`);
    if (impl.toLowerCase() !== ZERO) implementation = impl;
  }
  const isProxy = implementation !== null || code.includes(sel("upgradeTo(address)")) || code.includes(sel("upgradeToAndCall(address,bytes)"));
  if (isProxy) indicators.push({ id: "proxy", title: "Upgradeable proxy contract", severity: "medium", classification: implementation ? "confirmed" : "heuristic", detected: implementation ? `EIP-1967 implementation ${implementation}` : "Upgrade selector found in bytecode", whyItMatters: "Logic can be replaced after launch; today's code is not guaranteed tomorrow.", riskImpact: "Upgrade risk", scoreDelta: -12 });
  for (const c of CHECKS) {
    const hit = c.sigs.find((s) => code.includes(sel(s)));
    if (hit) indicators.push({ id: c.id, title: c.title, severity: c.severity, classification: "heuristic", detected: `Selector ${hit} present in bytecode (presence only; access control not proven)`, whyItMatters: c.why, riskImpact: c.title, scoreDelta: c.delta });
  }
  if (ownerAddress) {
    const renounced = ownerAddress.toLowerCase() === ZERO || ownerAddress.toLowerCase().endsWith("dead");
    indicators.push(renounced
      ? { id: "owner", title: "Ownership renounced", severity: "info", classification: "confirmed", detected: `owner() = ${ownerAddress}`, whyItMatters: "No owner can call owner-only functions.", riskImpact: "Positive signal", scoreDelta: 6 }
      : { id: "owner", title: "Active contract owner", severity: "low", classification: "confirmed", detected: `owner() = ${ownerAddress}`, whyItMatters: "Privileged functions, if present, remain callable by this account.", riskImpact: "Centralization", scoreDelta: -6 });
  } else {
    indicators.push({ id: "owner", title: "No owner() function found", severity: "info", classification: "confirmed", detected: "owner() call reverted / not implemented", whyItMatters: "No standard Ownable owner; other admin roles may still exist.", riskImpact: "Neutral", scoreDelta: 2 });
  }
  return { ownerAddress, isProxy, implementation, indicators };
}

export function computeRisk(security: SecurityResult, market: MarketMetrics, holders: HolderAnalysis, poolCount: number): { score: number; category: RiskCategory; indicators: RiskIndicator[] } {
  const indicators = [...security.indicators];
  const liq = market.liquidityUsd;
  if (liq !== null) {
    if (liq < 5_000) indicators.push({ id: "liq", title: "Very low liquidity", severity: "critical", classification: "confirmed", detected: `Liquidity $${Math.round(liq).toLocaleString()}`, whyItMatters: "Tiny sells move price heavily; exit may be impossible.", riskImpact: "Exit risk", scoreDelta: -25 });
    else if (liq < 25_000) indicators.push({ id: "liq", title: "Low liquidity", severity: "high", classification: "confirmed", detected: `Liquidity $${Math.round(liq).toLocaleString()}`, whyItMatters: "High slippage and easy price manipulation.", riskImpact: "Exit risk", scoreDelta: -15 });
    else if (liq < 100_000) indicators.push({ id: "liq", title: "Moderate liquidity", severity: "medium", classification: "confirmed", detected: `Liquidity $${Math.round(liq).toLocaleString()}`, whyItMatters: "Some depth, still movable by large holders.", riskImpact: "Slippage", scoreDelta: -7 });
    else indicators.push({ id: "liq", title: "Healthy liquidity", severity: "info", classification: "confirmed", detected: `Liquidity $${Math.round(liq).toLocaleString()}`, whyItMatters: "Deeper pools reduce slippage/manipulation.", riskImpact: "Positive signal", scoreDelta: 5 });
  } else indicators.push({ id: "liq", title: "Liquidity unknown", severity: "medium", classification: "unavailable", detected: "No pool reserve data returned", whyItMatters: "Cannot verify exit depth.", riskImpact: "Unknown exit", scoreDelta: -8 });
  if (poolCount === 0) indicators.push({ id: "pools", title: "No DEX pools found", severity: "high", classification: "unavailable", detected: "Pool indexer returned none", whyItMatters: "Token may be untradeable on indexed DEXes.", riskImpact: "Tradability", scoreDelta: -12 });
  const top10 = holders.top10ConcentrationPct;
  if (top10 !== null) {
    if (top10 >= 70) indicators.push({ id: "holders", title: "Top 10 holders dominate supply", severity: "critical", classification: "confirmed", detected: `Top 10 = ${top10.toFixed(1)}%`, whyItMatters: "A few wallets can dump most of the supply.", riskImpact: "Dump risk", scoreDelta: -22 });
    else if (top10 >= 50) indicators.push({ id: "holders", title: "High holder concentration", severity: "high", classification: "confirmed", detected: `Top 10 = ${top10.toFixed(1)}%`, whyItMatters: "Concentrated supply can crash price.", riskImpact: "Dump risk", scoreDelta: -14 });
    else if (top10 >= 30) indicators.push({ id: "holders", title: "Moderate holder concentration", severity: "medium", classification: "confirmed", detected: `Top 10 = ${top10.toFixed(1)}%`, whyItMatters: "Watch large wallets.", riskImpact: "Concentration", scoreDelta: -6 });
    else indicators.push({ id: "holders", title: "Distributed holders", severity: "info", classification: "confirmed", detected: `Top 10 = ${top10.toFixed(1)}%`, whyItMatters: "Supply is spread out.", riskImpact: "Positive signal", scoreDelta: 5 });
  }
  const score = Math.max(0, Math.min(100, 75 + indicators.reduce((s, i) => s + i.scoreDelta, 0)));
  const category: RiskCategory = score >= 75 ? "Low Risk" : score >= 55 ? "Moderate Risk" : score >= 35 ? "High Risk" : "Critical Risk";
  return { score, category, indicators };
}
