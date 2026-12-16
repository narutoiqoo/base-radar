import type { MarketMetrics } from "@/types/scanner";

export interface CoinGeckoTokenResult {
  logoUrl: string | null;
  market: MarketMetrics;
  coingeckoId: string | null;
  error?: string;
}

function getCoinGeckoConfig() {
  const apiKey = process.env.COINGECKO_API_KEY?.trim() || "";
  const plan = (process.env.COINGECKO_API_PLAN || "demo").toLowerCase();
  const isPro = plan === "pro";

  const baseUrl = isPro
    ? "https://pro-api.coingecko.com/api/v3"
    : "https://api.coingecko.com/api/v3";

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (apiKey) {
    if (isPro) {
      headers["x-cg-pro-api-key"] = apiKey;
    } else {
      headers["x-cg-demo-api-key"] = apiKey;
    }
  }

  return { apiKey, baseUrl, headers };
}

function toSafeNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export async function fetchCoinGeckoBaseTokenData(
  contractAddress: `0x${string}`,
  onChainTotalSupplyFormatted: string | null
): Promise<CoinGeckoTokenResult> {
  const emptyMarket: MarketMetrics = {
    priceUsd: null,
    marketCapUsd: null,
    fdvUsd: null,
    volume24hUsd: null,
    liquidityUsd: null,
    priceChange24hPct: null,
    dataSource: null,
  };

  const { apiKey, baseUrl, headers } = getCoinGeckoConfig();
  const lowerAddress = contractAddress.toLowerCase();

  let logoUrl: string | null = null;
  let coingeckoId: string | null = null;
  let priceUsd: number | null = null;
  let marketCapUsd: number | null = null;
  let fdvUsd: number | null = null;
  let volume24hUsd: number | null = null;
  let liquidityUsd: number | null = null;
  let priceChange24hPct: number | null = null;
  let gotAnyData = false;

  // 1. Try CoinGecko /coins/base/contract/{address} for coin metadata, logo, and market data
  try {
    const coinRes = await fetch(
      `${baseUrl}/coins/base/contract/${lowerAddress}`,
      {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      }
    );

    if (coinRes.ok) {
      const coinJson = await coinRes.json();
      coingeckoId = typeof coinJson?.id === "string" ? coinJson.id : null;
      logoUrl =
        typeof coinJson?.image?.large === "string" && coinJson.image.large
          ? coinJson.image.large
          : typeof coinJson?.image?.small === "string" && coinJson.image.small
          ? coinJson.image.small
          : null;

      const md = coinJson?.market_data;
      if (md) {
        priceUsd = toSafeNumber(md.current_price?.usd);
        marketCapUsd = toSafeNumber(md.market_cap?.usd);
        fdvUsd = toSafeNumber(md.fully_diluted_valuation?.usd);
        volume24hUsd = toSafeNumber(md.total_volume?.usd);
        priceChange24hPct = toSafeNumber(md.price_change_percentage_24h);

        if (
          priceUsd !== null ||
          marketCapUsd !== null ||
          fdvUsd !== null ||
          volume24hUsd !== null ||
          logoUrl !== null
        ) {
          gotAnyData = true;
        }
      }
    }
  } catch {
    // Non-fatal: token may not be indexed on /coins/base/contract or rate-limited
  }

  // 2. Also query CoinGecko Onchain endpoint (/onchain/networks/base/tokens/{address})
  // Useful for DEX tokens that have onchain pool telemetry / image_url
  try {
    const onchainRes = await fetch(
      `${baseUrl}/onchain/networks/base/tokens/${lowerAddress}`,
      {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      }
    );

    if (onchainRes.ok) {
      const onchainJson = await onchainRes.json();
      const attrs = onchainJson?.data?.attributes;

      if (attrs) {
        if (!logoUrl && typeof attrs.image_url === "string" && attrs.image_url) {
          logoUrl = attrs.image_url;
        }
        if (priceUsd === null) {
          priceUsd = toSafeNumber(attrs.price_usd);
        }
        if (fdvUsd === null) {
          fdvUsd = toSafeNumber(attrs.fdv_usd);
        }
        if (marketCapUsd === null) {
          marketCapUsd = toSafeNumber(attrs.market_cap_usd);
        }
        if (volume24hUsd === null) {
          volume24hUsd = toSafeNumber(attrs.volume_usd?.h24);
        }
        if (liquidityUsd === null) {
          liquidityUsd = toSafeNumber(attrs.total_reserve_in_usd);
        }

        if (
          priceUsd !== null ||
          fdvUsd !== null ||
          marketCapUsd !== null ||
          volume24hUsd !== null ||
          liquidityUsd !== null ||
          logoUrl !== null
        ) {
          gotAnyData = true;
        }
      }
    }
  } catch {
    // Non-fatal
  }

  // Fallback FDV calculation only if priceUsd & numeric on-chain supply are both known
  if (fdvUsd === null && priceUsd !== null && onChainTotalSupplyFormatted) {
    const cleanedSupply = Number(onChainTotalSupplyFormatted.replaceAll(",", ""));
    if (Number.isFinite(cleanedSupply) && cleanedSupply > 0) {
      fdvUsd = priceUsd * cleanedSupply;
    }
  }

  if (!gotAnyData) {
    return {
      logoUrl: null,
      coingeckoId: null,
      market: emptyMarket,
      error: apiKey
        ? "Token not indexed on CoinGecko for Base Mainnet or API quota reached."
        : "COINGECKO_API_KEY is not configured.",
    };
  }

  return {
    logoUrl,
    coingeckoId,
    market: {
      priceUsd,
      marketCapUsd,
      fdvUsd,
      volume24hUsd,
      liquidityUsd,
      priceChange24hPct,
      dataSource: coingeckoId ? `CoinGecko (${coingeckoId})` : "CoinGecko Onchain (Base)",
    },
  };
}
