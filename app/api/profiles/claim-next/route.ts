import { NextRequest } from "next/server";

import { claimNextProfile, handleRouteError } from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return await claimNextProfile(body.worker_id);
  } catch (error) {
    return handleRouteError(error);
  }
}
