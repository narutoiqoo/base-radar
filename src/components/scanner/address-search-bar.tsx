"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { validateBaseAddress } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AddressSearchBarProps {
  initialValue?: string;
  size?: "hero" | "compact";
}

export function AddressSearchBar({
  initialValue = "",
  size = "hero",
}: AddressSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBaseAddress(query);

    if (!validation.isValid || !validation.checksumAddress) {
      setError(validation.error ?? "Invalid Base contract address.");
      return;
    }

    setError(null);
    setIsNavigating(true);
    router.push(`/token/${validation.checksumAddress}`);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    if (error) setError(null);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none ${
              size === "hero" ? "h-5 w-5" : "h-4 w-4"
            }`}
          />
          <Input
            type="text"
            value={query}
            onChange={handleChange}
            placeholder="Paste Base Mainnet token contract address (0x...)"
            spellCheck={false}
            autoComplete="off"
            aria-label="Base Mainnet token contract address"
            className={`w-full font-mono bg-[#0D111A] border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-[#0052FF] focus-visible:border-[#0052FF] ${
              size === "hero"
                ? "h-14 pl-11 pr-4 text-sm sm:text-base rounded-xl"
                : "h-10 pl-10 pr-3 text-xs sm:text-sm rounded-lg"
            } ${error ? "border-red-500/80 focus-visible:ring-red-500" : ""}`}
          />
        </div>

        <Button
          type="submit"
          disabled={isNavigating}
          className={`bg-[#0052FF] hover:bg-[#0045D8] text-white font-medium shrink-0 transition-all shadow-[0_0_24px_rgba(0,82,255,0.28)] cursor-pointer ${
            size === "hero"
              ? "h-14 px-7 text-base rounded-xl"
              : "h-10 px-4 text-sm rounded-lg"
          }`}
        >
          {isNavigating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              Scan Token
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-2.5 flex items-center gap-2 text-xs text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
