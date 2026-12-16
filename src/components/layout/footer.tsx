import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative mt-20"><div aria-hidden className="pixel-skyline" /><div className="dotted-navy border-t-4 border-black">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#FFD500]" />
              <span className="pixel-label text-xs text-white">BaseLens</span>
              <span className="text-base text-[#FFD500]">v0.1.0-alpha</span>
            </div>
            <p className="text-base text-white/85 max-w-md leading-snug">
              On-chain token inspection and risk telemetry for Base Mainnet (Chain ID 8453).
              Automated heuristics do not constitute financial advice or a guarantee of contract safety.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-base uppercase tracking-wider text-white">
            <Link href="/discover" className="hover:text-[#FFD500]">
              Pool Discovery
            </Link>
            <a
              href="#methodology"
              className="hover:text-[#FFD500]"
              title="Documentation coming in Milestone 6"
            >
              Risk Methodology
            </a>
            <a
              href="https://basescan.org"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#FFD500]"
            >
              BaseScan
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#FFD500]"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
