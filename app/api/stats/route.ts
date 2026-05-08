import { NextRequest } from "next/server";

import { getStats, handleRouteError } from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sourceFile = request.nextUrl.searchParams.get("source_file");
    return await getStats(sourceFile);
  } catch (error) {
    return handleRouteError(error);
  }
}
