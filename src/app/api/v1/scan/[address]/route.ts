import { NextResponse } from "next/server";
import { validateBaseAddress } from "@/lib/validation";
import { fetchOnChainTokenOverview } from "@/lib/blockchain/token-service";
import { fetchCoinGeckoBaseTokenData, fetchTokenPools, fetchTopHolders } from "@/lib/market/coingecko-service";
import { scanSecurity, computeRisk } from "@/lib/blockchain/security-service";
import { fetchDeploymentInfo } from "@/lib/blockchain/deployment-service";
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

    const addr = validation.checksumAddress;
    const [cgResult, poolResult, security, deployment] = await Promise.all([
      fetchCoinGeckoBaseTokenData(addr, tokenResult.overview.totalSupplyFormatted),
      fetchTokenPools(addr),
      scanSecurity(addr),
      fetchDeploymentInfo(addr),
    ]);
    const holders = await fetchTopHolders(addr, poolResult.pools.map((x) => x.poolAddress));
    const poolLiquidity = poolResult.pools.reduce((sum, x) => sum + (x.liquidityUsd ?? 0), 0) || null;
    const market = { ...cgResult.market, liquidityUsd: cgResult.market.liquidityUsd ?? poolLiquidity };
    const risk = computeRisk(security, market, holders, poolResult.pools.length);

    const overviewWithLogo = {
      ...tokenResult.overview,
      logoUrl: cgResult.logoUrl,
      deploymentBlock: deployment.deploymentBlock,
      createdAtIso: deployment.createdAtIso,
      isContractVerified: deployment.isContractVerified,
      ownerAddress: security.ownerAddress,
    };

    const report: TokenScanReport = {
      scannedAtIso: new Date().toISOString(),
      overview: overviewWithLogo,
      market,
      pools: poolResult.pools,
      liquidity: {
        totalLiquidityUsd: market.liquidityUsd,
        lockStatus: "Unverified",
        lockedPercentage: null,
        lockExpirationIso: null,
        lockerContractAddress: null,
        notes: poolResult.pools.length
          ? `${poolResult.pools.length} pool(s) via ${poolResult.source}; LP lock/burn custody not yet verified per-pool.`
          : "No indexed DEX pools returned; LP custody unverified.",
      },
      holders,
      risk: {
        score: risk.score,
        category: risk.category,
        indicators: risk.indicators,
        disclaimer:
          "Heuristic scan: bytecode selector presence, owner, liquidity and holder concentration. Not a guarantee of safety; verify on BaseScan before trading.",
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
