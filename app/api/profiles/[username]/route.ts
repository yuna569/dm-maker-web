import { getProfile, handleRouteError } from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    return await getProfile(username);
  } catch (error) {
    return handleRouteError(error);
  }
}
