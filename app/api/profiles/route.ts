import { NextRequest } from "next/server";

import {
  handleRouteError,
  listProfiles,
  parseReadStatuses,
  parseSendStatus,
} from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    return await listProfiles({
      readStatus: parseReadStatuses(searchParams.get("read_status")),
      search: searchParams.get("search"),
      sourceFile: searchParams.get("source_file"),
      status: parseSendStatus(searchParams.get("status")),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
