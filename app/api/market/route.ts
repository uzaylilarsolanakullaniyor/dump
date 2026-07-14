import { NextResponse } from "next/server";

const JUPITER_URL = "https://api.jup.ag/tokens/v2/toptraded/5m?limit=100";
const CACHE_TTL = 45_000;

type MarketCache = {
  tokens: unknown[];
  fetchedAt: string;
  timestamp: number;
};

let marketCache: MarketCache | null = null;

const responseHeaders = {
  "Cache-Control": "public, s-maxage=45, stale-while-revalidate=120",
};

export async function GET() {
  const now = Date.now();

  if (marketCache && now - marketCache.timestamp < CACHE_TTL) {
    return NextResponse.json(
      { tokens: marketCache.tokens, fetchedAt: marketCache.fetchedAt, cached: true },
      { headers: responseHeaders },
    );
  }

  try {
    const apiKey = process.env.JUPITER_API_KEY?.trim();
    const headers: HeadersInit = apiKey ? { "x-api-key": apiKey } : {};
    const response = await fetch(JUPITER_URL, {
      headers,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Jupiter request failed with ${response.status}`);
    }

    const payload = await response.json();
    if (!Array.isArray(payload)) throw new Error("Unexpected Jupiter response");

    marketCache = {
      tokens: payload,
      fetchedAt: new Date().toISOString(),
      timestamp: now,
    };

    return NextResponse.json(
      { tokens: marketCache.tokens, fetchedAt: marketCache.fetchedAt, cached: false },
      { headers: responseHeaders },
    );
  } catch {
    if (marketCache) {
      return NextResponse.json(
        { tokens: marketCache.tokens, fetchedAt: marketCache.fetchedAt, cached: true, stale: true },
        { headers: responseHeaders },
      );
    }

    return NextResponse.json(
      { error: "Live market data is temporarily unavailable." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
