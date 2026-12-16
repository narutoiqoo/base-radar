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
      <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:py-20"><div className="pixel-panel p-8 text-center space-y-5">
        <div className="mx-auto h-14 w-14 border-[3px] border-black bg-red-600 flex items-center justify-center text-white shadow-[4px_4px_0_#000]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="pixel-title text-sm text-black">Invalid Base Contract Address</h1>
        <p className="text-xl text-black/70">
          {validation.error ?? "The provided address is not a valid 20-byte EVM hex address."}
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="pixel-btn inline-flex items-center gap-2 bg-[#0000FF] px-5 py-2 text-lg text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Scanner
          </Link>
        </div>
      </div></div>
    );
  }

  return <ScanReportShell checksumAddress={validation.checksumAddress} />;
}
