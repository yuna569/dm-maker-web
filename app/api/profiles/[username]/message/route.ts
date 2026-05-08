import { NextRequest } from "next/server";

import {
  getGeneratedMessage,
  handleRouteError,
  parseMessageType,
} from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    return await getGeneratedMessage(
      username,
      parseMessageType(request.nextUrl.searchParams.get("template_id"))
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
