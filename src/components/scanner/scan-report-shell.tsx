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
import { PoolActivity } from "@/components/scanner/pool-activity";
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
    <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Compact Top Search Bar */}
      <div className="max-w-xl">
        <AddressSearchBar initialValue={checksumAddress} size="compact" />
      </div>

      {/* RPC Error Banner if not a contract */}
      {scanError && (
        <div
          role="alert"
          className="border-[3px] border-black bg-[#FFD500] p-4 flex items-start gap-3 text-lg text-black shadow-[6px_6px_0_#000]"
        >
          <AlertCircle className="h-6 w-6 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="pixel-title text-[11px] text-black">On-Chain Verification Failed</p>
            <p className="text-lg text-black/80 mt-1">{scanError}</p>
          </div>
        </div>
      )}

      {/* Token Header Banner */}
      <div className="pixel-panel p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="h-14 w-14 border-[3px] border-black bg-[#0000FF] flex items-center justify-center font-mono text-xs font-bold text-white shrink-0 overflow-hidden shadow-[4px_4px_0_#000]">
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#FFD500]" />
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
                <h1 className="pixel-title text-sm sm:text-lg text-black break-words">
                  {displayTitle}
                </h1>
                <span className="inline-flex items-center border-2 border-black bg-black px-2.5 py-0.5 font-mono text-xs text-white">
                  Base Mainnet • 8453
                </span>
                {!loading && overview && (
                  <span className="inline-flex items-center border-2 border-black bg-emerald-400 px-2.5 py-0.5 text-base text-black">
                    Bytecode Verified on RPC
                  </span>
                )}
                {!loading && market?.dataSource && (
                  <span className="inline-flex items-center border-2 border-black bg-[#FFD500] px-2.5 py-0.5 text-base text-black">
                    {market.dataSource}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-black/70">
                <span className="text-black font-bold break-all">{checksumAddress}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 border-2 border-black bg-white px-2 py-0.5 text-black shadow-[3px_3px_0_#000] hover:bg-[#FFD500] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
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
                  className="inline-flex items-center gap-1 font-bold text-[#0000FF] underline decoration-2 underline-offset-2 hover:bg-[#FFD500] hover:text-black"
                >
                  <span>BaseScan</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Risk Score Badge Card */}
          <div className="flex items-center gap-4 border-[3px] border-black bg-[#FFD500] px-5 py-3.5 shrink-0 shadow-[5px_5px_0_#000]">
            <div>
              <p className="pixel-label text-[9px] text-black/70">
                Risk Assessment
              </p>
              <p className="text-2xl text-black mt-1 leading-none">
                {report?.risk.category ?? "Insufficient Data"}
              </p>
            </div>
            <div className="h-12 w-16 border-[3px] border-black bg-black flex items-center justify-center font-mono text-sm font-bold text-[#FFD500]">
              {report?.risk.score !== null && report?.risk.score !== undefined
                ? `${report.risk.score}/100`
                : "--/100"}
            </div>
          </div>
        </div>

        {/* Key Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-6 border-t-[3px] border-black">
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
                : formatUsd((market?.marketCapUsd && market.marketCapUsd > 0 ? market.marketCapUsd : null) ?? (market?.fdvUsd && market.fdvUsd > 0 ? market.fdvUsd : null)),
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
            <div key={stat.label} className="border-[3px] border-black bg-[#0000FF] px-3.5 py-3 shadow-[4px_4px_0_#000]">
              <p className="pixel-label text-[9px] text-[#FFD500]">{stat.label}</p>
              <p className="text-sm font-mono font-bold text-white mt-1.5 tabular-nums break-words">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Horizontal Navigation Tabs (Fixed Layout) */}
      <div className="flex flex-wrap items-center gap-3 border-b-4 border-black pb-4">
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
              className={`pixel-btn inline-flex items-center gap-2 px-4 py-2 text-base sm:text-lg cursor-pointer ${
                isActive
                  ? "bg-[#0000FF] text-white"
                  : "bg-white text-black hover:bg-[#FFD500]"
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
          <div className="lg:col-span-2 pixel-panel p-5 sm:p-6 flex flex-col min-h-[300px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#0000FF]" />
                <h2 className="pixel-title text-[11px] text-black">Price &amp; Pool Activity</h2>
              </div>
              <span className="border-2 border-black bg-[#FFD500] px-2 py-0.5 font-mono text-xs text-black">Base Mainnet</span>
            </div>

            <div className="mt-4">
              {loading ? <p className="text-xl text-black/60 py-10 text-center">Loading pools...</p>
                : report?.pools[0] ? <PoolActivity pool={report.pools[0]} tokenAddress={checksumAddress} symbol={overview?.symbol} />
                : <p className="text-xl text-black/60 py-10 text-center">No indexed pools found — live activity unavailable for this token.</p>}
            </div>
          </div>

          <div className="pixel-panel p-5 sm:p-6 space-y-4">
            <h2 className="pixel-title text-[11px] text-black">On-Chain Token Metadata</h2>
            <dl className="space-y-3 text-base">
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
                  className="flex items-center justify-between gap-4 border-b-2 border-dashed border-black/25 pb-2.5 last:border-none last:pb-0"
                >
                  <dt className="uppercase tracking-wide text-black/60 shrink-0">{row.label}</dt>
                  <dd className="font-mono text-xs sm:text-sm font-bold text-black text-right break-all">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {activeTab === "security" && (
        <div className="pixel-panel p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="pixel-title text-[11px] text-black">Bytecode &amp; Permission Analysis</h2>
            <span className="border-2 border-black bg-[#FFD500] px-2.5 py-0.5 font-mono text-xs font-bold text-black">Score {report?.risk.score ?? "--"}/100 · {report?.risk.category ?? "Insufficient Data"}</span>
          </div>
          {loading ? <p className="text-xl text-black/60">Scanning bytecode...</p> : report?.risk.indicators.length ? (
            <div className="space-y-3">{report.risk.indicators.map((i) => (
              <div key={i.id} className="border-[3px] border-black bg-white p-4 shadow-[4px_4px_0_#0000FF]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`pixel-title text-[10px] ${i.severity === "critical" || i.severity === "high" ? "text-red-700" : i.severity === "medium" ? "text-amber-700" : i.severity === "low" ? "text-yellow-700" : "text-emerald-700"}`}>{i.title}</span>
                  <span className="border-2 border-black bg-black px-2 py-0.5 font-mono text-[10px] uppercase text-[#FFD500]">{i.severity} · {i.classification} · {i.scoreDelta > 0 ? "+" : ""}{i.scoreDelta}</span>
                </div>
                <p className="text-lg text-black mt-2 break-all">{i.detected}</p>
                <p className="text-lg text-black/65 mt-1">{i.whyItMatters}</p>
              </div>))}</div>
          ) : <p className="text-xl text-black/60">No indicators returned.</p>}
          <p className="text-base text-black/55">{report?.risk.disclaimer}</p>
        </div>
      )}

      {activeTab === "liquidity" && (
        <div className="pixel-panel p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="pixel-title text-[11px] text-black">Detected Base DEX Pools &amp; LP Custody</h2>
            <span className="border-2 border-black bg-[#FFD500] px-2.5 py-0.5 font-mono text-xs font-bold text-black">Lock Status: {report?.liquidity.lockStatus ?? "Unverified"}</span>
          </div>
          <p className="text-lg text-black/70">{report?.liquidity.notes}</p>
          {loading ? <p className="text-xl text-black/60">Loading pools...</p> : report?.pools.length ? (
            <div className="overflow-x-auto border-[3px] border-black"><table className="w-full min-w-[640px] text-base">
              <thead><tr className="bg-[#0000FF] text-left uppercase tracking-wider text-white"><th className="py-2.5 pl-3 pr-3">Pair</th><th className="py-2 pr-3">DEX</th><th className="py-2 pr-3">Reserve</th><th className="py-2 pr-3">24h Volume</th><th className="py-2 pr-3">24h %</th><th className="py-2">Pool</th></tr></thead>
              <tbody>{report.pools.map((pool) => (
                <tr key={pool.poolAddress} className="border-b-2 border-black/15 text-black odd:bg-white even:bg-[#EAF2FE]">
                  <td className="py-2.5 pl-3 pr-3 font-bold">{pool.pairLabel}</td><td className="py-2.5 pr-3">{pool.dexName}</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{formatUsd(pool.liquidityUsd)}</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{formatUsd(pool.volume24hUsd)}</td>
                  <td className={`py-2.5 pr-3 font-mono tabular-nums ${(pool.priceChange24hPct ?? 0) >= 0 ? "text-emerald-700" : "text-red-700"}`}>{pool.priceChange24hPct == null ? "—" : `${pool.priceChange24hPct.toFixed(2)}%`}</td>
                  <td className="py-2.5 font-mono"><a className="font-bold text-[#0000FF] underline decoration-2 underline-offset-2 hover:bg-[#FFD500] hover:text-black" href={`https://basescan.org/address/${pool.poolAddress}`} target="_blank" rel="noreferrer">{shortenAddress(pool.poolAddress, 5)}</a></td>
                </tr>))}</tbody></table></div>
          ) : <p className="text-xl text-black/60">No indexed pools returned for this token.</p>}
        </div>
      )}

      {activeTab === "holders" && (
        <div className="pixel-panel p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="pixel-title text-[11px] text-black">Top Holder Concentration</h2>
            <span className="border-2 border-black bg-[#FFD500] px-2.5 py-0.5 font-mono text-xs font-bold text-black">{report?.holders.top10ConcentrationPct != null ? `Top 10: ${report.holders.top10ConcentrationPct.toFixed(1)}%` : "Top 10: —"}{report?.holders.totalHolders != null ? ` · Holders: ${report.holders.totalHolders.toLocaleString()}` : ""}</span>
          </div>
          {loading ? <p className="text-xl text-black/60">Loading holders...</p> : report?.holders.topHolders.length ? (
            <div className="overflow-x-auto border-[3px] border-black"><table className="w-full min-w-[640px] text-base">
              <thead><tr className="bg-[#0000FF] text-left uppercase tracking-wider text-white"><th className="py-2.5 pl-3 pr-3">#</th><th className="py-2 pr-3">Wallet</th><th className="py-2 pr-3">Balance</th><th className="py-2 pr-3">Share</th><th className="py-2">Label</th></tr></thead>
              <tbody>{report.holders.topHolders.map((h, idx) => (
                <tr key={h.address} className="border-b-2 border-black/15 text-black odd:bg-white even:bg-[#EAF2FE]">
                  <td className="py-2.5 pl-3 pr-3 font-bold text-black/50">{idx + 1}</td>
                  <td className="py-2.5 pr-3 font-mono"><a className="font-bold text-[#0000FF] underline decoration-2 underline-offset-2 hover:bg-[#FFD500] hover:text-black" href={`https://basescan.org/address/${h.address}`} target="_blank" rel="noreferrer">{shortenAddress(h.address, 6)}</a></td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{h.balanceFormatted}</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{h.percentage == null ? "—" : `${h.percentage.toFixed(2)}%`}</td>
                  <td className="py-2.5">{h.label ?? "—"}</td>
                </tr>))}</tbody></table>
              <p className="text-base text-black/55 mt-3">Source: {report.holders.dataSource}</p></div>
          ) : <p className="text-xl text-black/60">{report?.holders.note ?? "Holder data unavailable for this token."}</p>}
        </div>
      )}
    </div>
  );
}
