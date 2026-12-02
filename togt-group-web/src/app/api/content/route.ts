import { NextResponse } from "next/server";
import { getGroupContent } from "@/lib/content";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

/**
 * Public read-only view of the fully merged content (defaults + admin saves).
 * The existing travel admin dashboard loads this baseline when editing, so
 * there is exactly one source of truth for what the umbrella site renders.
 */
export async function GET() {
  const content = await getGroupContent();
  return NextResponse.json({ content }, { headers: CORS_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
