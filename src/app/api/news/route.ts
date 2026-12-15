import { NextResponse } from "next/server";
import { getNews } from "@/server/news";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const force = new URL(request.url).searchParams.get("refresh") === "1";
  const payload = await getNews(force);
  return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
}
