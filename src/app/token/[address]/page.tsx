import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { validateBaseAddress } from "@/lib/validation";
import { ScanReportShell } from "@/components/scanner/scan-report-shell";

// Next.js 16: this route reads runtime params, so it cannot be instant-prerendered.
export const instant = false;

interface TokenPageProps {
  params: Promise<{ address: string }>;
}

export default async function TokenDetailsPage({ params }: TokenPageProps) {
  const { address } = await params;
  const validation = validateBaseAddress(decodeURIComponent(address));

  if (!validation.isValid || !validation.checksumAddress) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-5">
        <div className="mx-auto h-12 w-12 rounded-xl bg-red-950/50 border border-red-900/60 flex items-center justify-center text-red-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-white">Invalid Base Contract Address</h1>
        <p className="text-sm text-slate-400">
          {validation.error ?? "The provided address is not a valid 20-byte EVM hex address."}
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Scanner
          </Link>
        </div>
      </div>
    );
  }

  return <ScanReportShell checksumAddress={validation.checksumAddress} />;
}
