import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#06080C] mt-16">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0052FF]" />
              <span className="text-sm font-semibold text-white">BaseLens</span>
              <span className="text-xs font-mono text-slate-500">v0.1.0-alpha</span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              On-chain token inspection and risk telemetry for Base Mainnet (Chain ID 8453).
              Automated heuristics do not constitute financial advice or a guarantee of contract safety.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link href="/discover" className="hover:text-white transition-colors">
              Pool Discovery
            </Link>
            <a
              href="#methodology"
              className="hover:text-white transition-colors"
              title="Documentation coming in Milestone 6"
            >
              Risk Methodology
            </a>
            <a
              href="https://basescan.org"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              BaseScan
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
