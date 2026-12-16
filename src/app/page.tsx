import { ShieldAlert, Layers, Lock, Cpu } from "lucide-react";
import { AddressSearchBar } from "@/components/scanner/address-search-bar";
import { LiveFeedPlaceholders } from "@/components/home/live-feed-placeholders";

const CAPABILITIES = [
  {
    icon: Cpu,
    title: "Direct Bytecode & RPC Inspection",
    description:
      "Reads ERC-20 metadata, supply, owner privileges, and mint/pause selectors directly from Base Mainnet nodes.",
  },
  {
    icon: Layers,
    title: "DEX Pool & Liquidity Verification",
    description:
      "Detects Uniswap and Aerodrome pools and distinguishes verified locker contracts from unverified EOA custody.",
  },
  {
    icon: ShieldAlert,
    title: "Transparent Risk Scoring",
    description:
      "Every 0–100 risk indicator documents what was found, why it matters, and separates confirmed facts from heuristics.",
  },
  {
    icon: Lock,
    title: "Zero Fabricated Telemetry",
    description:
      "Unverified metrics, unindexed historical charts, and unavailable market data are explicitly flagged—never guessed.",
  },
];

export default function HomePage() {
  return (
    <div className="relative flex-1">

      <div className="relative mx-auto max-w-[1440px] px-4 pt-14 pb-20 sm:px-6 lg:px-8">
        {/* Hero Scanner Section */}
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 border-[3px] border-black bg-[#FFD500] px-3.5 py-1.5 text-base uppercase tracking-wider text-black shadow-[4px_4px_0_#000]">
            <span>Base Mainnet (Chain ID 8453) On-Chain Security &amp; Liquidity Scanner</span>
          </div>

          <h1 className="pixel-headline text-2xl sm:text-4xl lg:text-5xl">
            Explore. Scan. Analyze.
          </h1>

          <p className="text-xl sm:text-2xl text-white max-w-2xl mx-auto leading-snug [text-shadow:2px_2px_0_#000]">
            Paste any Base Chain ERC-20 contract address to inspect on-chain token parameters,
            Uniswap &amp; Aerodrome liquidity pools, holder concentration, and contract risk signals.
          </p>

          <div className="pt-2">
            <AddressSearchBar size="hero" />
          </div>
        </div>

        {/* Core Architecture Pillars */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="pixel-panel p-5 space-y-2.5"
              >
                <div className="h-10 w-10 border-[3px] border-black bg-[#0000FF] flex items-center justify-center text-[#FFD500] shadow-[3px_3px_0_#000]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="pixel-title text-[11px] text-black">{cap.title}</h3>
                <p className="text-lg text-black/75 leading-snug">
                  {cap.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Live Telemetry & Discovery Feeds */}
        <div className="mt-14">
          <LiveFeedPlaceholders />
        </div>
      </div>
    </div>
  );
}
