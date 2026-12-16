import { createPublicClient, fallback, http } from "viem";
import { base } from "viem/chains";

const primaryRpc = process.env.BASE_RPC_URL || "https://mainnet.base.org";
const fallbackRpc = process.env.BASE_RPC_FALLBACK_URL || "https://base.llamarpc.com";

export const basePublicClient = createPublicClient({
  chain: base,
  transport: fallback([
    http(primaryRpc, { timeout: 10_000, retryCount: 2 }),
    http(fallbackRpc, { timeout: 10_000, retryCount: 1 }),
  ]),
  batch: {
    multicall: true,
  },
});
