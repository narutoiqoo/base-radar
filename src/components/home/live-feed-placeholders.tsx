import Link from "next/link";
import {
  Activity,
  Database,
  Flame,
  Clock,
  ArrowUpRight,
  Radio,
} from "lucide-react";

export function LiveFeedPlaceholders() {
  return (
    <div className="space-y-10">
      {/* Platform Telemetry Strip — Honest Unindexed State */}
      <section aria-label="Platform Telemetry">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">Target Network</p>
              <p className="text-lg font-semibold text-white mt-0.5 tabular-nums">
                Base Mainnet (8453)
              </p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-[#0052FF]">
              <Radio className="h-4 w-4" />
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">Supported DEX Factories</p>
              <p className="text-lg font-semibold text-white mt-0.5">
                Uniswap &amp; Aerodrome
              </p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-300">
              <Activity className="h-4 w-4" />
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">Indexed Token Scans</p>
              <p className="text-sm font-mono text-slate-400 mt-1">
                Data Unavailable (DB Pending)
              </p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-400">
              <Database className="h-4 w-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Trending & Recently Launched Feeds */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Base Tokens */}
        <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">
                Trending Base Tokens
              </h2>
            </div>
            <Link
              href="/discover"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Open Discovery
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="rounded-full bg-slate-900 border border-slate-800 p-3 mb-3">
              <Activity className="h-5 w-5 text-slate-500" />
            </div>
            <p className="text-sm font-medium text-slate-200">
              Live Market Feed Not Connected
            </p>
            <p className="text-xs text-slate-400 max-w-sm mt-1.5 leading-relaxed">
              Trending pairs require active DEX pool indexing (Milestone 4 &amp; 7).
              You can inspect any contract address directly using the scanner above.
            </p>
          </div>
        </div>

        {/* Recently Launched Base Tokens */}
        <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#0052FF]" />
              <h2 className="text-sm font-semibold text-white">
                Recently Detected Pools
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              Uniswap • Aerodrome
            </span>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="rounded-full bg-slate-900 border border-slate-800 p-3 mb-3">
              <Database className="h-5 w-5 text-slate-500" />
            </div>
            <p className="text-sm font-medium text-slate-200">
              No Factory Events Indexed Yet
            </p>
            <p className="text-xs text-slate-400 max-w-sm mt-1.5 leading-relaxed">
              New pair detection reads <code className="text-slate-300">PairCreated</code> and{" "}
              <code className="text-slate-300">PoolCreated</code> logs from Base Mainnet
              once the RPC discovery service is wired in.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
