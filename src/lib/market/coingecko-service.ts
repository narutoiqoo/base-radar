import type { MarketMetrics } from "@/types/scanner";

export interface CoinGeckoTokenResult {
  logoUrl: string | null;
  market: MarketMetrics;
  coingeckoId: string | null;
  error?: string;
}

export function getCoinGeckoConfig() {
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
const positiveOrNull = (n: number | null) => (n !== null && n > 0 ? n : null);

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

  marketCapUsd = positiveOrNull(marketCapUsd);
  fdvUsd = positiveOrNull(fdvUsd);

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

// ---- Pools & holders (CoinGecko Onchain; GeckoTerminal free fallback for pools) ----
import type { DexPoolInfo, HolderAnalysis } from "@/types/scanner";


type Json = Record<string, unknown>;
const asObj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});
const asArr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function parsePools(json: unknown): DexPoolInfo[] {
  const root = asObj(json);
  const included = asArr(root.included).map(asObj);
  const byId = new Map(included.map((i) => [String(i.id), i]));
  return asArr(root.data)
    .map((raw): DexPoolInfo | null => {
      const item = asObj(raw);
      const a = asObj(item.attributes);
      const rel = asObj(item.relationships);
      const relId = (k: string) => String(asObj(asObj(rel[k]).data).id ?? "");
      const dex = asObj(byId.get(relId("dex"))?.attributes);
      const baseT = asObj(byId.get(relId("base_token"))?.attributes);
      const quoteT = asObj(byId.get(relId("quote_token"))?.attributes);
      const name = String(a.name ?? "");
      const [pairBase, pairQuote] = name.split("/").map((x) => x.trim());
      const addr = String(a.address ?? "");
      if (!/^0x[0-9a-fA-F]{40,64}$/.test(addr)) return null;
      return {
        dexName: String(dex.name ?? relId("dex").replace(/^base_/, "") ?? "DEX") || "DEX",
        poolAddress: addr as `0x${string}`,
        pairLabel: name || "Pool",
        baseTokenSymbol: String(baseT.symbol ?? pairBase ?? ""),
        quoteTokenSymbol: String(quoteT.symbol ?? pairQuote?.split(" ")[0] ?? ""),
        liquidityUsd: toSafeNumber(a.reserve_in_usd),
        volume24hUsd: toSafeNumber(asObj(a.volume_usd).h24),
        priceChange24hPct: toSafeNumber(asObj(a.price_change_percentage).h24),
        poolCreatedAtIso: typeof a.pool_created_at === "string" ? a.pool_created_at : null,
      };
    })
    .filter((x): x is DexPoolInfo => x !== null)
    .sort((x, y) => (y.liquidityUsd ?? 0) - (x.liquidityUsd ?? 0))
    .slice(0, 10);
}

export async function fetchTokenPools(address: `0x${string}`): Promise<{ pools: DexPoolInfo[]; source: string | null }> {
  const { apiKey, baseUrl, headers } = getCoinGeckoConfig();
  const lower = address.toLowerCase();
  const q = "?include=base_token,quote_token,dex&page=1";
  if (apiKey) {
    try {
      const r = await fetch(`${baseUrl}/onchain/networks/base/tokens/${lower}/pools${q}`, { headers, cache: "no-store", signal: AbortSignal.timeout(8_000) });
      if (r.ok) { const pools = parsePools(await r.json()); if (pools.length) return { pools, source: "CoinGecko Onchain" }; }
    } catch { /* fall through */ }
  }
  try {
    const r = await fetch(`https://api.geckoterminal.com/api/v2/networks/base/tokens/${lower}/pools${q}`, { headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (r.ok) { const pools = parsePools(await r.json()); if (pools.length) return { pools, source: "GeckoTerminal" }; }
  } catch { /* graceful */ }
  return { pools: [], source: null };
}

export async function fetchTopHolders(address: `0x${string}`, poolAddresses: string[] = []): Promise<HolderAnalysis> {
  const empty: HolderAnalysis = { totalHolders: null, top10ConcentrationPct: null, topHolders: [], dataSource: null, note: "Top holders unavailable (CoinGecko Pro endpoint returned no data for this token)." };
  const { apiKey, baseUrl, headers } = getCoinGeckoConfig();
  if (!apiKey) return { ...empty, note: "Top holders need COINGECKO_API_KEY (Pro) in server env." };
  try {
    const r = await fetch(`${baseUrl}/onchain/networks/base/tokens/${address.toLowerCase()}/top_holders`, { headers, cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (!r.ok) return empty;
    const json = asObj(await r.json());
    const data = asObj(json.data);
    const attrs = asObj(data.attributes ?? json.attributes);
    const list = asArr(attrs.holders ?? attrs.top_holders ?? data.holders ?? json.holders);
    const pools = new Set(poolAddresses.map((x) => x.toLowerCase()));
    const holders = list.map((raw) => {
      const h = asObj(raw);
      const addr = String(h.address ?? h.wallet_address ?? h.holder_address ?? "");
      if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) return null;
      const pct = toSafeNumber(h.percentage ?? h.percent ?? h.ownership_percentage ?? h.share);
      const bal = h.balance_formatted ?? h.balance ?? h.amount ?? h.token_balance;
      const lower = addr.toLowerCase();
      const label = lower === "0x0000000000000000000000000000000000000000" || lower.endsWith("dead")
        ? "Burn Address" : pools.has(lower) ? "DEX Pool" : (typeof h.label === "string" ? h.label : null);
      return { address: addr as `0x${string}`, balanceFormatted: bal == null ? "—" : Number(bal).toLocaleString("en-US", { maximumFractionDigits: 2 }), percentage: pct, label };
    }).filter((x): x is NonNullable<typeof x> => x !== null).slice(0, 20);
    if (!holders.length) return empty;
    const top10 = holders.slice(0, 10).reduce((s, h) => s + (h.percentage ?? 0), 0);
    return {
      totalHolders: toSafeNumber(attrs.total_holders ?? attrs.holders_count ?? json.total_holders),
      top10ConcentrationPct: holders.some((h) => h.percentage !== null) ? Math.round(top10 * 100) / 100 : null,
      topHolders: holders,
      dataSource: "CoinGecko Onchain (top_holders)",
      note: null,
    };
  } catch { return empty; }
}

// ---- Live pool activity (OHLCV + trades; CoinGecko Onchain, GeckoTerminal fallback) ----
export type ActivityTimeframe = "1m" | "15m" | "1h" | "1d";
export interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
export interface PoolTrade { id: string; kind: "buy" | "sell" | string; volumeUsd: number | null; tokenAmount: number | null; priceUsd: number | null; wallet: string | null; txHash: string | null; timestampIso: string | null }
export interface PoolActivity { poolAddress: string; timeframe: ActivityTimeframe; candles: Candle[]; trades: PoolTrade[]; source: string | null; fetchedAtIso: string; note: string | null }

const TF: Record<ActivityTimeframe, { path: string; aggregate: number; limit: number }> = {
  "1m": { path: "minute", aggregate: 1, limit: 120 },
  "15m": { path: "minute", aggregate: 15, limit: 96 },
  "1h": { path: "hour", aggregate: 1, limit: 72 },
  "1d": { path: "day", aggregate: 1, limit: 90 },
};
export const isTimeframe = (v: string | null): v is ActivityTimeframe => v === "1m" || v === "15m" || v === "1h" || v === "1d";

function parseCandles(json: unknown): Candle[] {
  const list = asArr(asObj(asObj(asObj(json).data).attributes).ohlcv_list);
  return list.map((r) => { const a = asArr(r); return { t: Number(a[0]) * 1000, o: Number(a[1]), h: Number(a[2]), l: Number(a[3]), c: Number(a[4]), v: Number(a[5]) || 0 }; })
    .filter((c) => Number.isFinite(c.t) && [c.o, c.h, c.l, c.c].every((n) => Number.isFinite(n) && n > 0))
    .sort((a, b) => a.t - b.t);
}
function parseTrades(json: unknown, token?: string): PoolTrade[] {
  const tok = token?.toLowerCase();
  return asArr(asObj(json).data).map((raw) => {
    const item = asObj(raw); const a = asObj(item.attributes);
    const fromTok = String(a.from_token_address ?? "").toLowerCase();
    const isFrom = tok ? fromTok === tok : true;
    return {
      id: String(item.id ?? a.tx_hash ?? Math.random()),
      kind: String(a.kind ?? ""),
      volumeUsd: toSafeNumber(a.volume_in_usd),
      tokenAmount: toSafeNumber(isFrom ? a.from_token_amount : a.to_token_amount),
      priceUsd: toSafeNumber(isFrom ? a.price_from_in_usd : a.price_to_in_usd),
      wallet: typeof a.tx_from_address === "string" ? a.tx_from_address : null,
      txHash: typeof a.tx_hash === "string" ? a.tx_hash : null,
      timestampIso: typeof a.block_timestamp === "string" ? a.block_timestamp : null,
    };
  }).filter((t) => t.kind === "buy" || t.kind === "sell").slice(0, 30);
}

export async function fetchPoolActivity(poolAddress: string, timeframe: ActivityTimeframe, tokenAddress?: string): Promise<PoolActivity> {
  const pool = poolAddress.toLowerCase();
  const { apiKey, baseUrl, headers } = getCoinGeckoConfig();
  const tf = TF[timeframe];
  const sources: Array<{ name: string; root: string; headers: Record<string, string> }> = [];
  if (apiKey) sources.push({ name: "CoinGecko Onchain", root: `${baseUrl}/onchain`, headers });
  sources.push({ name: "GeckoTerminal", root: "https://api.geckoterminal.com/api/v2", headers: { Accept: "application/json" } });
  let candles: Candle[] = []; let trades: PoolTrade[] = []; let source: string | null = null;
  for (const s of sources) {
    try {
      const [oRes, tRes] = await Promise.all([
        fetch(`${s.root}/networks/base/pools/${pool}/ohlcv/${tf.path}?aggregate=${tf.aggregate}&limit=${tf.limit}`, { headers: s.headers, cache: "no-store", signal: AbortSignal.timeout(8_000) }),
        fetch(`${s.root}/networks/base/pools/${pool}/trades`, { headers: s.headers, cache: "no-store", signal: AbortSignal.timeout(8_000) }),
      ]);
      if (oRes.ok) { const c = parseCandles(await oRes.json()); if (c.length) candles = c; }
      if (tRes.ok) { const t = parseTrades(await tRes.json(), tokenAddress); if (t.length) trades = t; }
      if (candles.length && trades.length) { source = s.name; break; }
      if (candles.length || trades.length) source = s.name; // keep partial, try next source for the rest
    } catch { /* try next source */ }
  }
  // Treat 0 market values handled in token data; here just honest note
  return { poolAddress, timeframe, candles, trades, source, fetchedAtIso: new Date().toISOString(), note: source ? null : "Live pool activity unavailable for this pool right now." };
}
