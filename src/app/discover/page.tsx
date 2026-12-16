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
    <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b-4 border-black pb-8">
        <div className="space-y-1.5">
          <div className="inline-flex w-fit items-center gap-2 border-[3px] border-black bg-[#FFD500] px-3 py-1 text-base uppercase tracking-wider text-black shadow-[4px_4px_0_#000]">
            <Compass className="h-4 w-4" />
            <span>Base Mainnet Discovery</span>
          </div>
          <h1 className="pixel-headline text-lg sm:text-2xl lg:text-3xl pt-2">
            Token &amp; Liquidity Pool Discovery
          </h1>
          <p className="text-xl text-white max-w-2xl [text-shadow:2px_2px_0_#000]">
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
              className={`pixel-btn px-3.5 py-1.5 text-base ${
                idx === 0
                  ? "bg-[#0000FF] text-white"
                  : "bg-white text-black/60 cursor-not-allowed"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border-[3px] border-black bg-white px-3 py-1 text-base text-black shadow-[4px_4px_0_#000]">
          <Filter className="h-3.5 w-3.5" />
          <span>Indexer Status: Standby</span>
        </div>
      </div>

      {/* Honest Empty State Explaining Milestone 7 Architecture */}
      <div className="pixel-panel p-8 sm:p-12 text-center space-y-4">
        <div className="mx-auto h-14 w-14 border-[3px] border-black bg-[#0000FF] flex items-center justify-center text-[#FFD500] shadow-[4px_4px_0_#000]">
          <Database className="h-6 w-6" />
        </div>
        <div className="space-y-1.5 max-w-lg mx-auto">
          <h2 className="pixel-title text-xs text-black">
            On-Chain Discovery Indexer Not Yet Active
          </h2>
          <p className="text-lg sm:text-xl text-black/70 leading-snug">
            In accordance with strict data-integrity rules, this dashboard does not display
            simulated or hardcoded tokens. Factory event scanning (<code className="bg-[#FFD500] px-1 font-mono text-base text-black">eth_getLogs</code>)
            and PostgreSQL persistence will be enabled in Milestones 4 and 7.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 border-[3px] border-black bg-[#FFD500] px-3.5 py-2 text-base text-black shadow-[4px_4px_0_#000]">
          <Info className="h-4 w-4 text-black shrink-0" />
          <span>Use the contract address search bar above to inspect any specific Base token.</span>
        </div>
      </div>
    </div>
  );
}
