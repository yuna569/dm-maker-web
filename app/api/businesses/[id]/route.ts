import { getBusiness, handleRouteError } from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    return await getBusiness(id);
  } catch (error) {
    return handleRouteError(error);
  }
}
