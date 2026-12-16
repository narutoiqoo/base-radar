"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { shortenAddress } from "@/lib/validation";
import type { DexPoolInfo } from "@/types/scanner";

type TF = "1m" | "15m" | "1h" | "1d";
interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade { id: string; kind: string; volumeUsd: number | null; tokenAmount: number | null; priceUsd: number | null; wallet: string | null; txHash: string | null; timestampIso: string | null }
interface Activity { candles: Candle[]; trades: Trade[]; source: string | null; fetchedAtIso: string; note: string | null }

const fmtUsd = (v: number | null | undefined) =>
  v == null || !Number.isFinite(v) ? "—" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: Math.abs(v) >= 1_000_000 ? "compact" : "standard", maximumFractionDigits: Math.abs(v) < 0.01 && v !== 0 ? 8 : 2 }).format(v);
const fmtAmt = (v: number | null) => (v == null ? "—" : new Intl.NumberFormat("en-US", { notation: Math.abs(v) >= 1_000_000 ? "compact" : "standard", maximumFractionDigits: 2 }).format(v));
function ago(iso: string | null) {
  if (!iso) return "—";
  const s = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function Chart({ candles }: { candles: Candle[] }) {
  const W = 720, H = 220, P = 8;
  const { min, max } = useMemo(() => ({
    min: Math.min(...candles.map((c) => c.l)),
    max: Math.max(...candles.map((c) => c.h)),
  }), [candles]);
  const range = max - min || max * 0.01 || 1;
  const y = (v: number) => P + (1 - (v - min) / range) * (H - P * 2);
  const step = (W - P * 2) / Math.max(candles.length, 1);
  const bw = Math.max(2, Math.min(10, step * 0.65));
  const last = candles[candles.length - 1];
  const first = candles[0];
  const change = first && last ? ((last.c - first.o) / first.o) * 100 : null;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400 mb-2">
        <span className="text-slate-100 text-sm">{fmtUsd(last?.c)}</span>
        {change !== null && <span className={change >= 0 ? "text-emerald-400" : "text-red-400"}>{change >= 0 ? "+" : ""}{change.toFixed(2)}%</span>}
        <span>H {fmtUsd(max)}</span><span>L {fmtUsd(min)}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Pool price candlestick chart">
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={P} x2={W - P} y1={H * f} y2={H * f} stroke="#1e293b" strokeDasharray="3 4" />)}
        {candles.map((c, i) => {
          const x = P + step * i + step / 2;
          const up = c.c >= c.o;
          const color = up ? "#34d399" : "#f87171";
          const top = y(Math.max(c.o, c.c)), bottom = y(Math.min(c.o, c.c));
          return (
            <g key={c.t}>
              <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke={color} strokeWidth="1" />
              <rect x={x - bw / 2} y={top} width={bw} height={Math.max(1.5, bottom - top)} fill={color} rx="1" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function PoolActivity({ pool, tokenAddress, symbol }: { pool: DexPoolInfo; tokenAddress: string; symbol?: string | null }) {
  const [tf, setTf] = useState<TF>("15m");
  const [data, setData] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load(first: boolean) {
      if (first) setLoading(true);
      try {
        const res = await fetch(`/api/v1/pools/${pool.poolAddress}/activity?tf=${tf}&token=${tokenAddress}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Activity unavailable");
        if (!cancelled) { setData(json); setError(null); }
      } catch (e) {
        if (!cancelled && first) setError(e instanceof Error ? e.message : "Activity unavailable");
      } finally { if (!cancelled) setLoading(false); }
    }
    load(true);
    const id = setInterval(() => { load(false); setTick((t) => t + 1); }, 20_000);
    return () => { cancelled = true; clearInterval(id); };
  }, [pool.poolAddress, tf, tokenAddress]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" /></span>
          <span className="text-emerald-300 font-medium">Live</span>
          <span className="text-slate-400">{pool.pairLabel} · {pool.dexName}</span>
          {data?.source && <span className="text-slate-500">via {data.source}</span>}
        </div>
        <div className="flex gap-1">
          {(["1m", "15m", "1h", "1d"] as TF[]).map((t) => (
            <button key={t} type="button" onClick={() => setTf(t)} className={`rounded-md px-2.5 py-1 text-xs font-mono cursor-pointer ${tf === t ? "bg-[#0052FF] text-white" : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"}`}>{t}</button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <div className="flex items-center gap-2 text-xs text-slate-400 py-10 justify-center"><Loader2 className="h-4 w-4 animate-spin text-[#0052FF]" /> Loading live activity...</div>
      ) : error || !data?.candles.length ? (
        <p className="text-xs text-slate-400 py-8 text-center">{data?.note ?? error ?? "Live pool activity unavailable for this pool right now."}</p>
      ) : (
        <Chart candles={data.candles} />
      )}

      <div>
        <h3 className="text-xs font-semibold text-white mb-2">Recent Trades</h3>
        {data?.trades.length ? (
          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#0D111A]"><tr className="text-left text-slate-400 border-b border-slate-800">
                <th className="py-2 pr-3">Type</th><th className="py-2 pr-3">USD</th><th className="py-2 pr-3">{symbol || "Token"}</th><th className="py-2 pr-3">Wallet</th><th className="py-2 pr-3">Time</th><th className="py-2">Tx</th>
              </tr></thead>
              <tbody>{data.trades.map((t) => (
                <tr key={t.id} className="border-b border-slate-800/60 text-slate-200">
                  <td className={`py-2 pr-3 font-semibold uppercase ${t.kind === "buy" ? "text-emerald-400" : "text-red-400"}`}>{t.kind}</td>
                  <td className="py-2 pr-3 font-mono tabular-nums">{fmtUsd(t.volumeUsd)}</td>
                  <td className="py-2 pr-3 font-mono tabular-nums">{fmtAmt(t.tokenAmount)}</td>
                  <td className="py-2 pr-3 font-mono">{t.wallet ? <a className="text-blue-400 hover:text-blue-300" href={`https://basescan.org/address/${t.wallet}`} target="_blank" rel="noreferrer">{shortenAddress(t.wallet, 4)}</a> : "—"}</td>
                  <td className="py-2 pr-3 text-slate-400 whitespace-nowrap">{ago(t.timestampIso)}</td>
                  <td className="py-2">{t.txHash ? <a className="text-blue-400 hover:text-blue-300 inline-flex" href={`https://basescan.org/tx/${t.txHash}`} target="_blank" rel="noreferrer" aria-label="View transaction"><ExternalLink className="h-3.5 w-3.5" /></a> : "—"}</td>
                </tr>))}</tbody>
            </table>
          </div>
        ) : <p className="text-xs text-slate-400">{loading ? "Loading trades..." : "No recent trades returned for this pool."}</p>}
      </div>
      <p className="text-[11px] text-slate-500">Top pool by reserve · {fmtUsd(pool.liquidityUsd)} reserve · {fmtUsd(pool.volume24hUsd)} 24h volume · auto-refresh 20s</p>
    </div>
  );
}
