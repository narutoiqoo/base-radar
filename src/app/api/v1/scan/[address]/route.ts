import { NextResponse } from "next/server";
import { validateBaseAddress } from "@/lib/validation";
import { fetchOnChainTokenOverview } from "@/lib/blockchain/token-service";
import { fetchCoinGeckoBaseTokenData } from "@/lib/market/coingecko-service";
import type { TokenScanReport } from "@/types/scanner";

export async function GET(
  _request: Request,
  context: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await context.params;
    const validation = validateBaseAddress(decodeURIComponent(address));

    if (!validation.isValid || !validation.checksumAddress) {
      return NextResponse.json(
        { error: validation.error ?? "Invalid Base contract address." },
        { status: 400 }
      );
    }

    const tokenResult = await fetchOnChainTokenOverview(validation.checksumAddress);

    if (!tokenResult.isContract || !tokenResult.overview) {
      return NextResponse.json(
        {
          error:
            tokenResult.error ??
            "Address is not a smart contract on Base Mainnet.",
        },
        { status: 404 }
      );
    }

    const cgResult = await fetchCoinGeckoBaseTokenData(
      validation.checksumAddress,
      tokenResult.overview.totalSupplyFormatted
    );

    const overviewWithLogo = {
      ...tokenResult.overview,
      logoUrl: cgResult.logoUrl,
    };

    const report: TokenScanReport = {
      scannedAtIso: new Date().toISOString(),
      overview: overviewWithLogo,
      market: cgResult.market,
      pools: [],
      liquidity: {
        totalLiquidityUsd: cgResult.market.liquidityUsd,
        lockStatus: "Unverified",
        lockedPercentage: null,
        lockExpirationIso: null,
        lockerContractAddress: null,
        notes:
          cgResult.market.liquidityUsd !== null
            ? "Reserve figure sourced from CoinGecko Onchain; individual DEX pool & locker verification pending Milestone 4 & 5."
            : "DEX pool & locker inspection will be enabled in Milestone 4 & 5.",
      },
      holders: {
        totalHolders: null,
        top10ConcentrationPct: null,
        topHolders: [],
      },
      risk: {
        score: null,
        category: "Insufficient Data",
        indicators: [],
        disclaimer:
          "Automated bytecode and liquidity risk scoring will be enabled in Milestone 6. Never treat any scan as a guarantee of safety.",
      },
    };

    return NextResponse.json(report, {
      status: 200,
      headers: {
        "Cache-Control": "s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to query Base Mainnet RPC.";
    return NextResponse.json(
      { error: `Base RPC Error: ${message}` },
      { status: 502 }
    );
  }
}
