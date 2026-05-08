import { NextRequest } from "next/server";

import { handleRouteError, listBusinesses } from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    return await listBusinesses(request.nextUrl.searchParams.get("search"));
  } catch (error) {
    return handleRouteError(error);
  }
}
