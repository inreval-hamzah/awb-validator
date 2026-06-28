import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const warehouseId = searchParams.get("warehouseId");

    // Jika filter gudang diberikan, kita harus memfilter ScanLog melalui relasi Awb.warehouseId
    const whereClause = warehouseId && warehouseId !== "ALL"
      ? { awb: { warehouseId } }
      : {};

    const recentLogs = await prisma.scanLog.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        awb: { select: { awbNumber: true } },
        user: { select: { name: true, email: true } },
      }
    });

    const data: JsonApiResource[] = recentLogs.map(log => ({
      type: "scanLogs",
      id: log.id,
      attributes: {
        awbNumber: log.awb.awbNumber,
        userName: log.user?.name || "System",
        userEmail: log.user?.email,
        actor: log.actor,
        previousStatus: log.previousStatus,
        newStatus: log.newStatus,
        notes: log.notes,
        createdAt: log.createdAt.toISOString(),
      }
    }));

    return JsonApiResponse.success({
      statusCode: 200,
      message: "Berhasil mengambil aktivitas terkini",
      data,
    });
  } catch (error) {
    console.error("[GET /dashboard/activities]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
