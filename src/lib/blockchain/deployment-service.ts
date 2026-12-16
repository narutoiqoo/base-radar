import { basePublicClient } from "./client";

export interface DeploymentInfo {
  deploymentBlock: string | null;
  createdAtIso: string | null;
  isContractVerified: boolean | null;
}

/** Binary-search earliest block with bytecode (archive RPC may limit; graceful nulls).
 *  Creator tx needs an explorer API key on Base, so creator stays null honestly. */
export async function fetchDeploymentInfo(address: `0x${string}`): Promise<DeploymentInfo> {
  let verified: boolean | null = null;
  try {
    const r = await fetch(`https://sourcify.dev/server/v2/contract/8453/${address}?fields=compilation`, { signal: AbortSignal.timeout(6_000), cache: "no-store" });
    if (r.ok) verified = true;
    else if (r.status === 404) verified = false;
  } catch { /* unknown */ }
  try {
    const latest = await basePublicClient.getBlockNumber();
    let lo = BigInt(0), hi = latest;
    // viem returns undefined for empty code (0x); archive errors also land there,
    // so search still converges to a block where code exists on archive RPCs.
    while (lo < hi) {
      const mid = (lo + hi) / BigInt(2);
      const code = await basePublicClient.getBytecode({ address, blockNumber: mid }).catch(() => undefined);
      if (code && code !== "0x") hi = mid; else lo = mid + BigInt(1);
    }
    const block = await basePublicClient.getBlock({ blockNumber: lo }).catch(() => null);
    return {
      deploymentBlock: lo.toString(),
      createdAtIso: block ? new Date(Number(block.timestamp) * 1000).toISOString() : null,
      isContractVerified: verified,
    };
  } catch {
    return { deploymentBlock: null, createdAtIso: null, isContractVerified: verified };
  }
}
