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
      {/* Subtle Top Grid & Radial Glow */}
      <div className="absolute inset-x-0 top-0 h-[460px] bg-grid-pattern pointer-events-none [mask-image:linear-gradient(to_bottom,white,transparent)]" />
      <div
        className="absolute inset-x-0 -top-24 h-[380px] pointer-events-none opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, rgba(0, 82, 255, 0.35), transparent 65%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8">
        {/* Hero Scanner Section */}
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-300">
            <span>Base Mainnet (Chain ID 8453) On-Chain Security &amp; Liquidity Scanner</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
            Explore. Scan. Analyze.
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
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
                className="rounded-xl border border-slate-800/80 bg-[#0D111A]/90 p-5 space-y-2.5"
              >
                <div className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-[#0052FF]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-white">{cap.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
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
