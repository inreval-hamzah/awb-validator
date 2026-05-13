import { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { AwbStatus } from "@/generated/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("inreval_access_token")?.value;
    if (!accessToken) {
      const errorObj: JsonApiErrorObject = {
        status: "401",
        title: "Unauthorized",
        detail: "Authentication token is missing.",
        code: "MISSING_TOKEN",
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 401, message: "Unauthorized" });
    }

    let payload;
    try {
      const verified = await jwtVerify(accessToken, JWT_SECRET);
      payload = verified.payload;
    } catch {
      const errorObj: JsonApiErrorObject = {
        status: "401",
        title: "Unauthorized",
        detail: "Invalid or expired token.",
        code: "INVALID_TOKEN",
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 401, message: "Unauthorized" });
    }

    const warehouseId = payload.warehouseId as string | null;
    if (!warehouseId) {
      const errorObj: JsonApiErrorObject = {
        status: "400",
        title: "Bad Request",
        detail: "No warehouse bound to this account.",
        code: "WAREHOUSE_NOT_FOUND",
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 400, message: "Bad Request" });
    }

    // Ambil metrik
    const [totalReady, totalDispatched, totalHandedOver, totalCancelled] = await Promise.all([
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.READY_TO_SHIP, deletedAt: null } }),
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.DISPATCH_SCANNED, deletedAt: null } }),
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.HANDED_OVER, deletedAt: null } }),
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.CANCELLED, deletedAt: null } }),
    ]);

    // Recent batches (5)
    const recentBatches = await prisma.handoverBatch.findMany({
      where: { warehouseId },
      take: 5,
      orderBy: { handedOverAt: "desc" },
      include: {
        vendor: { select: { id: true, name: true } },
        dispatcher: { select: { id: true, name: true } },
        _count: { select: { items: true } },
      },
    });

    // Recent scan logs (5)
    const recentLogs = await prisma.scanLog.findMany({
      where: { awb: { warehouseId } },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        awb: { select: { id: true, awbNumber: true } },
        user: { select: { id: true, name: true } },
      },
    });

    const baseUrl = `${req.nextUrl.protocol}//${req.nextUrl.host}`;
    const selfUrl = `${baseUrl}${req.nextUrl.pathname}`;

    const metaPayload = {
      metrics: {
        readyToShip: totalReady,
        dispatchScanned: totalDispatched,
        handedOver: totalHandedOver,
        cancelled: totalCancelled,
        totalProcessed: totalReady + totalDispatched + totalHandedOver + totalCancelled,
      },
      recentBatches: recentBatches.map((batch) => ({
        id: batch.id,
        handoverCode: batch.handoverCode,
        courierName: batch.courierName,
        vehiclePlate: batch.vehiclePlate,
        handedOverAt: batch.handedOverAt.toISOString(),
        notes: batch.notes,
        vendor: {
          id: batch.vendor.id,
          name: batch.vendor.name,
        },
        dispatcher: {
          id: batch.dispatcher.id,
          name: batch.dispatcher.name,
        },
        itemCount: batch._count.items,
        links: {
          self: `${baseUrl}/api/v1/handover-batches/${batch.id}`,
        },
      })),
      recentLogs: recentLogs.map((log) => ({
        id: log.id,
        awbNumber: log.awb.awbNumber,
        awbId: log.awb.id,
        operator: log.user?.name || "System",
        operatorId: log.user?.id || null,
        actor: log.actor,
        previousStatus: log.previousStatus,
        newStatus: log.newStatus,
        notes: log.notes,
        createdAt: log.createdAt.toISOString(),
        links: {
          self: `${baseUrl}/api/v1/scan-logs/${log.id}`,
          related: `${baseUrl}/api/v1/awb/${log.awb.id}`,
        },
      })),
    };

    const links = {
      self: selfUrl,
    };

    return JsonApiResponse.success({
      meta: metaPayload,
      links,
      statusCode: 200,
      message: "Dashboard data retrieved successfully",
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    const errorObj: JsonApiErrorObject = {
      status: "500",
      title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "An unexpected error occurred.",
      code: "INTERNAL_ERROR",
    };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}