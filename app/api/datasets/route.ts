import { handleRouteError, listDatasets } from "@/lib/dm-api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return await listDatasets();
  } catch (error) {
    return handleRouteError(error);
  }
}
