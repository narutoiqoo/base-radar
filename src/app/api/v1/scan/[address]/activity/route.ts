import { NextResponse } from "next/server";
import { fetchPoolActivity, isTimeframe } from "@/lib/market/coingecko-service";

export async function GET(request: Request, context: { params: Promise<{ poolAddress: string }> }) {
  const { poolAddress } = await context.params;
  const pool = decodeURIComponent(poolAddress);
  if (!/^0x[0-9a-fA-F]{40,64}$/.test(pool)) {
    return NextResponse.json({ error: "Invalid pool address." }, { status: 400 });
  }
  const url = new URL(request.url);
  const tfParam = url.searchParams.get("tf");
  const timeframe = isTimeframe(tfParam) ? tfParam : "15m";
  const token = url.searchParams.get("token") ?? undefined;
  try {
    const activity = await fetchPoolActivity(pool, timeframe, token && /^0x[0-9a-fA-F]{40}$/.test(token) ? token : undefined);
    return NextResponse.json(activity, { headers: { "Cache-Control": "s-maxage=10, stale-while-revalidate=20" } });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to load pool activity." }, { status: 502 });
  }
}
