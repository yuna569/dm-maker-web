import {
  handleRouteError,
  parseReadStatus,
  updateReadStatus,
} from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const body = (await request.json()) as { read_status?: unknown };
    return await updateReadStatus(username, parseReadStatus(body.read_status));
  } catch (error) {
    return handleRouteError(error);
  }
}
