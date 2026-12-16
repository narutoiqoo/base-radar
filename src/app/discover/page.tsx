import { Compass, Filter, Database, Info } from "lucide-react";
import { AddressSearchBar } from "@/components/scanner/address-search-bar";

const FILTER_TABS = [
  "All Detected Pairs",
  "Newly Created",
  "Uniswap Pools",
  "Aerodrome Pools",
  "High Liquidity",
];

export default function DiscoverPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-800/80 pb-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0052FF]">
            <Compass className="h-4 w-4" />
            <span>Base Mainnet Discovery</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Token &amp; Liquidity Pool Discovery
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            On-chain pair creation feed sourced from Uniswap and Aerodrome factory events on Base.
          </p>
        </div>

        <div className="w-full lg:w-[440px]">
          <AddressSearchBar size="compact" />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab, idx) => (
            <button
              key={tab}
              type="button"
              disabled
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                idx === 0
                  ? "bg-slate-800 text-white border-slate-700"
                  : "bg-[#0D111A] text-slate-500 border-slate-800/80 cursor-not-allowed"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Filter className="h-3.5 w-3.5" />
          <span>Indexer Status: Standby</span>
        </div>
      </div>

      {/* Honest Empty State Explaining Milestone 7 Architecture */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0D111A] p-12 text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
          <Database className="h-6 w-6" />
        </div>
        <div className="space-y-1.5 max-w-lg mx-auto">
          <h2 className="text-base font-semibold text-white">
            On-Chain Discovery Indexer Not Yet Active
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            In accordance with strict data-integrity rules, this dashboard does not display
            simulated or hardcoded tokens. Factory event scanning (<code className="text-slate-300">eth_getLogs</code>)
            and PostgreSQL persistence will be enabled in Milestones 4 and 7.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs text-slate-300">
          <Info className="h-3.5 w-3.5 text-[#0052FF]" />
          <span>Use the contract address search bar above to inspect any specific Base token.</span>
        </div>
      </div>
    </div>
  );
}
