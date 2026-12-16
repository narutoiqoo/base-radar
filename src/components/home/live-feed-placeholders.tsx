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
          <div className="pixel-panel p-4 flex items-center justify-between gap-3">
            <div>
              <p className="pixel-label text-[10px] text-black/60">Target Network</p>
              <p className="text-2xl text-black mt-1 tabular-nums">
                Base Mainnet (8453)
              </p>
            </div>
            <div className="h-10 w-10 shrink-0 border-[3px] border-black bg-[#0000FF] flex items-center justify-center text-[#FFD500] shadow-[3px_3px_0_#000]">
              <Radio className="h-4 w-4" />
            </div>
          </div>

          <div className="pixel-panel p-4 flex items-center justify-between gap-3">
            <div>
              <p className="pixel-label text-[10px] text-black/60">Supported DEX Factories</p>
              <p className="text-2xl text-black mt-1">
                Uniswap &amp; Aerodrome
              </p>
            </div>
            <div className="h-10 w-10 shrink-0 border-[3px] border-black bg-[#FFD500] flex items-center justify-center text-black shadow-[3px_3px_0_#000]">
              <Activity className="h-4 w-4" />
            </div>
          </div>

          <div className="pixel-panel p-4 flex items-center justify-between gap-3">
            <div>
              <p className="pixel-label text-[10px] text-black/60">Indexed Token Scans</p>
              <p className="text-lg font-mono text-black/60 mt-1">
                Data Unavailable (DB Pending)
              </p>
            </div>
            <div className="h-10 w-10 shrink-0 border-[3px] border-black bg-white flex items-center justify-center text-black shadow-[3px_3px_0_#000]">
              <Database className="h-4 w-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Trending & Recently Launched Feeds */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Base Tokens */}
        <div className="pixel-panel overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b-[3px] border-black bg-[#0000FF] px-5 py-3">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#FFD500]" />
              <h2 className="pixel-title text-[11px] text-white">
                Trending Base Tokens
              </h2>
            </div>
            <Link
              href="/discover"
              className="inline-flex items-center gap-1 text-base uppercase tracking-wider text-white hover:text-[#FFD500]"
            >
              Open Discovery
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="border-[3px] border-black bg-[#FFD500] p-3 mb-3 shadow-[3px_3px_0_#000]">
              <Activity className="h-5 w-5 text-black" />
            </div>
            <p className="pixel-title text-[11px] text-black">
              Live Market Feed Not Connected
            </p>
            <p className="text-lg text-black/70 max-w-sm mt-2 leading-snug">
              Trending pairs require active DEX pool indexing (Milestone 4 &amp; 7).
              You can inspect any contract address directly using the scanner above.
            </p>
          </div>
        </div>

        {/* Recently Launched Base Tokens */}
        <div className="pixel-panel overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b-[3px] border-black bg-[#0000FF] px-5 py-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#FFD500]" />
              <h2 className="pixel-title text-[11px] text-white">
                Recently Detected Pools
              </h2>
            </div>
            <span className="text-base font-mono text-white">
              Uniswap • Aerodrome
            </span>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="border-[3px] border-black bg-[#FFD500] p-3 mb-3 shadow-[3px_3px_0_#000]">
              <Database className="h-5 w-5 text-black" />
            </div>
            <p className="pixel-title text-[11px] text-black">
              No Factory Events Indexed Yet
            </p>
            <p className="text-lg text-black/70 max-w-sm mt-2 leading-snug">
              New pair detection reads <code className="bg-[#FFD500] px-1 font-mono text-base text-black">PairCreated</code> and{" "}
              <code className="bg-[#FFD500] px-1 font-mono text-base text-black">PoolCreated</code> logs from Base Mainnet
              once the RPC discovery service is wired in.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
