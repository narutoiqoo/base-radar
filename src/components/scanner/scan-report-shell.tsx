"use client";

import { useEffect, useState } from "react";
import {
  Copy,
  Check,
  ExternalLink,
  ShieldAlert,
  Droplets,
  Users,
  FileCode2,
  BarChart3,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { shortenAddress } from "@/lib/validation";
import { AddressSearchBar } from "@/components/scanner/address-search-bar";
import type { TokenScanReport } from "@/types/scanner";

interface ScanReportShellProps {
  checksumAddress: `0x${string}`;
}

type ActiveTab = "overview" | "security" | "liquidity" | "holders";

function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Data Unavailable";
  }
  const abs = Math.abs(value);
  const maximumFractionDigits = abs !== 0 && abs < 0.01 ? 8 : abs < 1 ? 6 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: abs >= 1_000_000 ? "compact" : "standard",
    maximumFractionDigits,
  }).format(value);
}

export function ScanReportShell({ checksumAddress }: ScanReportShellProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [report, setReport] = useState<TokenScanReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanError, setScanError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function runScan() {
      setLogoError(false);
      setLoading(true);
      setScanError(null);
      try {
        const res = await fetch(`/api/v1/scan/${checksumAddress}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Unable to scan contract on Base Mainnet.");
        }
        if (!cancelled) {
          setReport(data as TokenScanReport);
        }
      } catch (err) {
        if (!cancelled) {
          setScanError(
            err instanceof Error ? err.message : "Failed to fetch on-chain data."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    runScan();
    return () => {
      cancelled = true;
    };
  }, [checksumAddress]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(checksumAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const overview = report?.overview;
  const market = report?.market;
  const showLogoImage = !loading && Boolean(overview?.logoUrl) && !logoError;
  const displayTitle = loading
    ? "Scanning Base Mainnet..."
    : overview?.name
    ? `${overview.name}${overview.symbol ? ` (${overview.symbol})` : ""}`
    : scanError
    ? "Invalid or Non-Contract Address"
    : "Unnamed Contract";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Compact Top Search Bar */}
      <div className="max-w-xl">
        <AddressSearchBar initialValue={checksumAddress} size="compact" />
      </div>

      {/* RPC Error Banner if not a contract */}
      {scanError && (
        <div
          role="alert"
          className="rounded-xl border border-red-900/60 bg-red-950/30 p-4 flex items-start gap-3 text-sm text-red-300"
        >
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-200">On-Chain Verification Failed</p>
            <p className="text-xs text-red-300/90 mt-1">{scanError}</p>
          </div>
        </div>
      )}

      {/* Token Header Banner */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-mono text-xs font-bold text-blue-400 shrink-0 overflow-hidden">
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#0052FF]" />
              ) : showLogoImage && overview?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={overview.logoUrl}
                  alt={overview.symbol ? `${overview.symbol} logo` : "Token logo"}
                  className="h-full w-full object-cover"
                  onError={() => setLogoError(true)}
                />
              ) : (
                (overview?.symbol?.slice(0, 5) || "ERC20")
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {displayTitle}
                </h1>
                <span className="inline-flex items-center rounded-md border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                  Base Mainnet • 8453
                </span>
                {!loading && overview && (
                  <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs text-emerald-300">
                    Bytecode Verified on RPC
                  </span>
                )}
                {!loading && market?.dataSource && (
                  <span className="inline-flex items-center rounded-md border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-xs text-blue-300">
                    {market.dataSource}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                <span className="text-slate-200 break-all">{checksumAddress}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <a
                  href={`https://basescan.org/address/${checksumAddress}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                >
                  <span>BaseScan</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Risk Score Badge Card */}
          <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/70 px-5 py-3.5 shrink-0">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Risk Assessment
              </p>
              <p className="text-base font-semibold text-slate-200 mt-0.5">
                {report?.risk.category ?? "Insufficient Data"}
              </p>
            </div>
            <div className="h-11 w-14 rounded-lg border border-slate-700 bg-slate-950 flex items-center justify-center font-mono text-sm font-bold text-slate-400">
              {report?.risk.score !== null && report?.risk.score !== undefined
                ? `${report.risk.score}/100`
                : "--/100"}
            </div>
          </div>
        </div>

        {/* Key Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800/80">
          {[
            {
              label: "Price (USD)",
              value: loading
                ? "Loading..."
                : market?.priceUsd !== null &&
                    market?.priceUsd !== undefined &&
                    market?.priceChange24hPct !== null &&
                    market?.priceChange24hPct !== undefined
                  ? `${formatUsd(market.priceUsd)} (${market.priceChange24hPct >= 0 ? "+" : ""}${market.priceChange24hPct.toFixed(2)}% 24h)`
                  : formatUsd(market?.priceUsd),
            },
            {
              label: "Market Cap / FDV",
              value: loading
                ? "Loading..."
                : formatUsd(market?.marketCapUsd ?? market?.fdvUsd),
            },
            {
              label: "Detected Liquidity",
              value: loading
                ? "Loading..."
                : formatUsd(market?.liquidityUsd ?? report?.liquidity.totalLiquidityUsd),
            },
            {
              label: "24h Volume",
              value: loading ? "Loading..." : formatUsd(market?.volume24hUsd),
            },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-xs text-slate-400">{stat.label}</p>
              <p className="text-sm font-mono text-slate-300 mt-1 tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Horizontal Navigation Tabs (Fixed Layout) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 pb-3">
        {(
          [
            { id: "overview", label: "Overview & Contract", icon: FileCode2 },
            { id: "security", label: "Security & Risk", icon: ShieldAlert },
            { id: "liquidity", label: "DEX & Liquidity", icon: Droplets },
            { id: "holders", label: "Holders", icon: Users },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#0052FF] text-white shadow-[0_0_16px_rgba(0,82,255,0.25)]"
                  : "bg-[#0D111A] text-slate-400 border border-slate-800/80 hover:text-white hover:border-slate-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panels */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-800/80 bg-[#0D111A] p-6 flex flex-col justify-between min-h-[300px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#0052FF]" />
                <h2 className="text-sm font-semibold text-white">Price &amp; Pool Activity</h2>
              </div>
              <span className="text-xs font-mono text-slate-500">Base Mainnet</span>
            </div>

            <div className="my-auto py-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-300">
                {loading ? "Loading pools..." : report?.pools.length ? `${report.pools.length} DEX pool(s) found` : "No indexed pools found"}
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                {report?.pools[0] ? `Top pool: ${report.pools[0].pairLabel} on ${report.pools[0].dexName} — ${formatUsd(report.pools[0].liquidityUsd)} reserve, ${formatUsd(report.pools[0].volume24hUsd)} 24h volume. Full list in DEX & Liquidity tab.` : "Historical chart candles are not included yet; pool reserves are in the DEX & Liquidity tab."}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-6 space-y-4">
            <h2 className="text-sm font-semibold text-white">On-Chain Token Metadata</h2>
            <dl className="space-y-3 text-xs">
              {[
                { label: "Contract", value: shortenAddress(checksumAddress, 6) },
                {
                  label: "Token Name",
                  value: loading ? "Reading RPC..." : (overview?.name ?? "Data Unavailable"),
                },
                {
                  label: "Symbol",
                  value: loading ? "Reading RPC..." : (overview?.symbol ?? "Data Unavailable"),
                },
                {
                  label: "Decimals",
                  value: loading
                    ? "Reading RPC..."
                    : overview?.decimals !== null && overview?.decimals !== undefined
                    ? String(overview.decimals)
                    : "Data Unavailable",
                },
                {
                  label: "Total Supply",
                  value: loading
                    ? "Reading RPC..."
                    : (overview?.totalSupplyFormatted ?? "Data Unavailable"),
                },
                { label: "Creator Address", value: "Data Unavailable (needs explorer API)" },
                { label: "Owner", value: loading ? "Reading RPC..." : (overview?.ownerAddress ?? "None / renounced check in Security") },
                { label: "Deployment Block", value: loading ? "Searching..." : (overview?.deploymentBlock ?? "Data Unavailable") },
                { label: "Deployed", value: overview?.createdAtIso ? new Date(overview.createdAtIso).toLocaleString() : "Data Unavailable" },
                { label: "Source Verified (Sourcify)", value: overview?.isContractVerified === true ? "Yes" : overview?.isContractVerified === false ? "No" : "Unknown" },
                {
                  label: "Market Source",
                  value: loading ? "Loading..." : (market?.dataSource ?? "Data Unavailable"),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 border-b border-slate-800/60 pb-2.5 last:border-none last:pb-0"
                >
                  <dt className="text-slate-400 shrink-0">{row.label}</dt>
                  <dd className="font-mono text-slate-200 text-right break-all">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {activeTab === "security" && (
        <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Bytecode &amp; Permission Analysis</h2>
            <span className="text-xs font-mono text-slate-400">Score {report?.risk.score ?? "--"}/100 · {report?.risk.category ?? "Insufficient Data"}</span>
          </div>
          {loading ? <p className="text-xs text-slate-400">Scanning bytecode...</p> : report?.risk.indicators.length ? (
            <div className="space-y-3">{report.risk.indicators.map((i) => (
              <div key={i.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-semibold ${i.severity === "critical" || i.severity === "high" ? "text-red-300" : i.severity === "medium" ? "text-amber-300" : i.severity === "low" ? "text-yellow-200" : "text-emerald-300"}`}>{i.title}</span>
                  <span className="text-[10px] font-mono uppercase text-slate-400">{i.severity} · {i.classification} · {i.scoreDelta > 0 ? "+" : ""}{i.scoreDelta}</span>
                </div>
                <p className="text-xs text-slate-300 mt-1.5 break-all">{i.detected}</p>
                <p className="text-xs text-slate-400 mt-1">{i.whyItMatters}</p>
              </div>))}</div>
          ) : <p className="text-xs text-slate-400">No indicators returned.</p>}
          <p className="text-[11px] text-slate-500">{report?.risk.disclaimer}</p>
        </div>
      )}

      {activeTab === "liquidity" && (
        <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Detected Base DEX Pools &amp; LP Custody</h2>
            <span className="text-xs font-mono text-slate-400">Lock Status: {report?.liquidity.lockStatus ?? "Unverified"}</span>
          </div>
          <p className="text-xs text-slate-400">{report?.liquidity.notes}</p>
          {loading ? <p className="text-xs text-slate-400">Loading pools...</p> : report?.pools.length ? (
            <div className="overflow-x-auto"><table className="w-full text-xs">
              <thead><tr className="text-left text-slate-400 border-b border-slate-800"><th className="py-2 pr-3">Pair</th><th className="py-2 pr-3">DEX</th><th className="py-2 pr-3">Reserve</th><th className="py-2 pr-3">24h Volume</th><th className="py-2 pr-3">24h %</th><th className="py-2">Pool</th></tr></thead>
              <tbody>{report.pools.map((pool) => (
                <tr key={pool.poolAddress} className="border-b border-slate-800/60 text-slate-200">
                  <td className="py-2.5 pr-3 font-medium">{pool.pairLabel}</td><td className="py-2.5 pr-3">{pool.dexName}</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{formatUsd(pool.liquidityUsd)}</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{formatUsd(pool.volume24hUsd)}</td>
                  <td className={`py-2.5 pr-3 font-mono tabular-nums ${(pool.priceChange24hPct ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>{pool.priceChange24hPct == null ? "—" : `${pool.priceChange24hPct.toFixed(2)}%`}</td>
                  <td className="py-2.5 font-mono"><a className="text-blue-400 hover:text-blue-300" href={`https://basescan.org/address/${pool.poolAddress}`} target="_blank" rel="noreferrer">{shortenAddress(pool.poolAddress, 5)}</a></td>
                </tr>))}</tbody></table></div>
          ) : <p className="text-xs text-slate-400">No indexed pools returned for this token.</p>}
        </div>
      )}

      {activeTab === "holders" && (
        <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Top Holder Concentration</h2>
            <span className="text-xs font-mono text-slate-400">{report?.holders.top10ConcentrationPct != null ? `Top 10: ${report.holders.top10ConcentrationPct.toFixed(1)}%` : "Top 10: —"}{report?.holders.totalHolders != null ? ` · Holders: ${report.holders.totalHolders.toLocaleString()}` : ""}</span>
          </div>
          {loading ? <p className="text-xs text-slate-400">Loading holders...</p> : report?.holders.topHolders.length ? (
            <div className="overflow-x-auto"><table className="w-full text-xs">
              <thead><tr className="text-left text-slate-400 border-b border-slate-800"><th className="py-2 pr-3">#</th><th className="py-2 pr-3">Wallet</th><th className="py-2 pr-3">Balance</th><th className="py-2 pr-3">Share</th><th className="py-2">Label</th></tr></thead>
              <tbody>{report.holders.topHolders.map((h, idx) => (
                <tr key={h.address} className="border-b border-slate-800/60 text-slate-200">
                  <td className="py-2.5 pr-3 text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 pr-3 font-mono"><a className="text-blue-400 hover:text-blue-300" href={`https://basescan.org/address/${h.address}`} target="_blank" rel="noreferrer">{shortenAddress(h.address, 6)}</a></td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{h.balanceFormatted}</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{h.percentage == null ? "—" : `${h.percentage.toFixed(2)}%`}</td>
                  <td className="py-2.5">{h.label ?? "—"}</td>
                </tr>))}</tbody></table>
              <p className="text-[11px] text-slate-500 mt-3">Source: {report.holders.dataSource}</p></div>
          ) : <p className="text-xs text-slate-400">{report?.holders.note ?? "Holder data unavailable for this token."}</p>}
        </div>
      )}
    </div>
  );
}
