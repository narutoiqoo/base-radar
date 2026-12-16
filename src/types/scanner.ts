export type DataStatus = "verified" | "unverified" | "unavailable" | "pending";

export type RiskCategory =
  | "Low Risk"
  | "Moderate Risk"
  | "High Risk"
  | "Critical Risk"
  | "Insufficient Data";

export interface RiskIndicator {
  id: string;
  title: string;
  severity: "info" | "low" | "medium" | "high" | "critical";
  classification: "confirmed" | "heuristic" | "unavailable";
  detected: string;
  whyItMatters: string;
  riskImpact: string;
  scoreDelta: number;
}

export interface TokenOverview {
  address: `0x${string}`;
  chainId: 8453;
  name: string | null;
  symbol: string | null;
  decimals: number | null;
  totalSupplyFormatted: string | null;
  logoUrl: string | null;
  deploymentBlock: string | null;
  createdAtIso: string | null;
  creatorAddress: `0x${string}` | null;
  isContractVerified: boolean | null;
  ownerAddress?: `0x${string}` | null;
}

export interface MarketMetrics {
  priceUsd: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  volume24hUsd: number | null;
  liquidityUsd: number | null;
  priceChange24hPct: number | null;
  dataSource: string | null;
}

export interface DexPoolInfo {
  dexName: string;
  poolAddress: `0x${string}`;
  pairLabel: string;
  baseTokenSymbol: string;
  quoteTokenSymbol: string;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  feeTierBps?: number;
  priceChange24hPct?: number | null;
  poolCreatedAtIso?: string | null;
}

export interface LiquidityAnalysis {
  totalLiquidityUsd: number | null;
  lockStatus: "Verified Locked" | "Unlocked / EOA Held" | "Unverified";
  lockedPercentage: number | null;
  lockExpirationIso: string | null;
  lockerContractAddress: `0x${string}` | null;
  notes: string;
}

export interface HolderAnalysis {
  totalHolders: number | null;
  top10ConcentrationPct: number | null;
  topHolders: Array<{
    address: `0x${string}`;
    balanceFormatted: string;
    percentage: number | null;
    label: string | null; // e.g., "Burn Address", "Uniswap V3 Pool", "Creator"
  }>;
  dataSource?: string | null;
  note?: string | null;
}

export interface TokenScanReport {
  scannedAtIso: string;
  overview: TokenOverview;
  market: MarketMetrics;
  pools: DexPoolInfo[];
  liquidity: LiquidityAnalysis;
  holders: HolderAnalysis;
  risk: {
    score: number | null; // 0-100
    category: RiskCategory;
    indicators: RiskIndicator[];
    disclaimer: string;
  };
}
