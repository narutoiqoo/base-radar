import { erc20Abi, formatUnits } from "viem";
import { basePublicClient } from "./client";
import type { TokenOverview } from "@/types/scanner";

export interface TokenReadResult {
  isContract: boolean;
  isErc20: boolean;
  overview: TokenOverview | null;
  error?: string;
}

export async function fetchOnChainTokenOverview(
  address: `0x${string}`
): Promise<TokenReadResult> {
  // 1. Verify contract bytecode exists on Base Mainnet
  const bytecode = await basePublicClient.getBytecode({ address });

  if (!bytecode || bytecode === "0x") {
    return {
      isContract: false,
      isErc20: false,
      overview: null,
      error: "No smart contract deployed at this address on Base Mainnet (EOA or empty address).",
    };
  }

  // 2. Read standard ERC-20 fields via Multicall
  const [nameRes, symbolRes, decimalsRes, totalSupplyRes] =
    await basePublicClient.multicall({
      contracts: [
        { address, abi: erc20Abi, functionName: "name" },
        { address, abi: erc20Abi, functionName: "symbol" },
        { address, abi: erc20Abi, functionName: "decimals" },
        { address, abi: erc20Abi, functionName: "totalSupply" },
      ],
    });

  const name = nameRes.status === "success" ? String(nameRes.result) : null;
  const symbol = symbolRes.status === "success" ? String(symbolRes.result) : null;
  const decimals = decimalsRes.status === "success" ? Number(decimalsRes.result) : null;
  const rawSupply =
    totalSupplyRes.status === "success" ? BigInt(totalSupplyRes.result) : null;

  const isErc20 = decimals !== null && rawSupply !== null;

  let totalSupplyFormatted: string | null = null;
  if (rawSupply !== null && decimals !== null) {
    const formatted = formatUnits(rawSupply, decimals);
    const num = Number(formatted);
    totalSupplyFormatted = Number.isFinite(num)
      ? num.toLocaleString("en-US", { maximumFractionDigits: 4 })
      : formatted;
  }

  return {
    isContract: true,
    isErc20,
    overview: {
      address,
      chainId: 8453,
      name,
      symbol,
      decimals,
      totalSupplyFormatted,
      logoUrl: null,
      deploymentBlock: null,
      createdAtIso: null,
      creatorAddress: null,
      isContractVerified: null,
    },
    error: isErc20
      ? undefined
      : "Contract exists on Base Mainnet, but standard ERC-20 functions (decimals/totalSupply) reverted.",
  };
}
