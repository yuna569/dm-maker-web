import {
  handleRouteError,
  parseSendStatus,
  updateSendStatus,
} from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const body = (await request.json()) as { send_status?: unknown };
    return await updateSendStatus(username, parseSendStatus(body.send_status));
  } catch (error) {
    return handleRouteError(error);
  }
}
