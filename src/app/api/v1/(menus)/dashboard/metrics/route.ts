import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";
import { AwbStatus } from "@/generated/prisma";
import { subDays, startOfDay, endOfDay, format } from "date-fns";

export async function GET(req: NextRequest) {
  try {
    const today = new Date();
    const startOfToday = startOfDay(today);
    const endOfToday = endOfDay(today);
    
    // Opsional: Filter berdasarkan gudang
    const searchParams = req.nextUrl.searchParams;
    const warehouseId = searchParams.get("warehouseId");
    
    const warehouseFilter = warehouseId && warehouseId !== "ALL" ? { warehouseId } : {};

    // 1. TOP STATS
    const [totalInboundToday, totalOutboundToday, activeWarehouses, activeOperators] = await Promise.all([
      prisma.awb.count({
        where: { ...warehouseFilter, createdAt: { gte: startOfToday, lte: endOfToday } },
      }),
      prisma.awb.count({
        where: { ...warehouseFilter, handedOverAt: { gte: startOfToday, lte: endOfToday } },
      }),
      prisma.warehouse.count({ where: { isActive: true } }),
      prisma.user.count({ where: { isActive: true } }),
    ]);

    // 2. STATUS DISTRIBUTION
    const statusGroup = await prisma.awb.groupBy({
      by: ['status'],
      where: { ...warehouseFilter },
      _count: { status: true },
    });

    const statusDistribution = Object.values(AwbStatus).map(status => {
      const match = statusGroup.find(s => s.status === status);
      return {
        status,
        count: match ? match._count.status : 0,
      };
    }).filter(s => s.count > 0);

    // 3. TREND 7 HARI (Inbound vs Outbound)
    const sevenDaysAgo = startOfDay(subDays(today, 6)); // Hari ini + 6 hari ke belakang = 7 hari

    // Ambil data mentah (hanya field yang diperlukan) untuk agregasi di memori agar DB Agnostic
    const recentAwbs = await prisma.awb.findMany({
      where: {
        ...warehouseFilter,
        OR: [
          { createdAt: { gte: sevenDaysAgo } },
          { handedOverAt: { gte: sevenDaysAgo } }
        ]
      },
      select: { createdAt: true, handedOverAt: true }
    });

    // Inisialisasi struktur array 7 hari
    const trendData: Record<string, { date: string; inbound: number; outbound: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const dateStr = format(subDays(today, i), "yyyy-MM-dd");
      const shortName = format(subDays(today, i), "EEE"); // Mon, Tue...
      trendData[dateStr] = { date: shortName, inbound: 0, outbound: 0 };
    }

    // Agregasi
    recentAwbs.forEach(awb => {
      if (awb.createdAt >= sevenDaysAgo) {
        const dStr = format(awb.createdAt, "yyyy-MM-dd");
        if (trendData[dStr]) trendData[dStr].inbound += 1;
      }
      if (awb.handedOverAt && awb.handedOverAt >= sevenDaysAgo) {
        const dStr = format(awb.handedOverAt, "yyyy-MM-dd");
        if (trendData[dStr]) trendData[dStr].outbound += 1;
      }
    });

    const trendArray = Object.values(trendData);

    return JsonApiResponse.success({
      statusCode: 200,
      message: "Berhasil mengambil metrik dashboard",
      data: {
        type: "dashboardMetrics",
        id: "metrics-1",
        attributes: {
          stats: {
            totalInboundToday,
            totalOutboundToday,
            activeWarehouses,
            activeOperators,
          },
          statusDistribution,
          trend: trendArray,
        }
      }
    });
  } catch (error) {
    console.error("[GET /dashboard/metrics]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
