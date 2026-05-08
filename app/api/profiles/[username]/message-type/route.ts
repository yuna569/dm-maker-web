import {
  handleRouteError,
  parseMessageType,
  updateMessageType,
} from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const body = (await request.json()) as { message_type?: unknown };
    return await updateMessageType(username, parseMessageType(body.message_type));
  } catch (error) {
    return handleRouteError(error);
  }
}
