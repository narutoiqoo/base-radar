import { ShieldAlert, Layers, Lock, Cpu } from "lucide-react";
import { AddressSearchBar } from "@/components/scanner/address-search-bar";

const CAPABILITIES = [
  { icon: Cpu, title: "Bytecode Scan" },
  { icon: Layers, title: "DEX Pools" },
  { icon: ShieldAlert, title: "Risk Score" },
  { icon: Lock, title: "Live Data" },
];

export default function HomePage() {
  return (
    <div className="relative flex-1">
      <div className="relative mx-auto max-w-[1440px] px-4 pt-14 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 border-[3px] border-black bg-[#FFD500] px-3.5 py-1.5 text-base uppercase tracking-wider text-black shadow-[4px_4px_0_#000]">
            <span>Base Mainnet • 8453</span>
          </div>
          <h1 className="pixel-headline text-2xl sm:text-4xl lg:text-5xl">
            Explore. Scan. Analyze.
          </h1>
          <div className="pt-2">
            <AddressSearchBar size="hero" />
          </div>
        </div>
        <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div key={cap.title} className="pixel-panel p-5 flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 border-[3px] border-black bg-[#0000FF] flex items-center justify-center text-[#FFD500] shadow-[3px_3px_0_#000]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="pixel-title text-[11px] text-black">{cap.title}</h3>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
