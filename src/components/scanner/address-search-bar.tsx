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
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-black pointer-events-none ${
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
            className={`w-full font-mono bg-white border-[3px] border-black text-black placeholder:text-black/45 shadow-[5px_5px_0_#000] focus-visible:ring-0 focus-visible:border-black ${
              size === "hero"
                ? "h-14 pl-11 pr-4 text-sm sm:text-base"
                : "h-11 pl-10 pr-3 text-xs sm:text-sm"
            } ${error ? "border-red-600 bg-red-50" : ""}`}
          />
        </div>

        <Button
          type="submit"
          disabled={isNavigating}
          className={`pixel-btn bg-[#0000FF] hover:bg-[#0000FF] text-white shrink-0 cursor-pointer ${
            size === "hero"
              ? "h-14 px-7 text-lg"
              : "h-11 px-4 text-base"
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
          className="mt-3 flex items-center gap-2 text-base text-black bg-[#FFD500] border-[3px] border-black shadow-[4px_4px_0_#000] px-3 py-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
