// src/app/api/v1/dashboard/route.ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { AwbStatus } from "@/generated/prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

export async function GET(req: NextRequest) {
  try {
    // 1. Ekstrak dan verifikasi token akses dari cookie
    const accessToken = req.cookies.get("inreval_access_token")?.value;
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized access node" }, { status: 401 });
    }

    const { payload } = await jwtVerify(accessToken, JWT_SECRET);
    const warehouseId = (payload.warehouseId as string) || null;

    if (!warehouseId) {
      return NextResponse.json({ error: "No warehouse station bound to this account" }, { status: 400 });
    }

    // 2. Ambil metrik ringkasan status AWB harian secara paralel
    const [totalReady, totalDispatched, totalHandedOver, totalCancelled] = await Promise.all([
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.READY_TO_SHIP, deletedAt: null } }),
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.DISPATCH_SCANNED, deletedAt: null } }),
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.HANDED_OVER, deletedAt: null } }),
      prisma.awb.count({ where: { warehouseId, status: AwbStatus.CANCELLED, deletedAt: null } }),
    ]);

    // 3. Tarik data riwayat manifes serah terima (Handover Batches) terbaru
    const recentBatches = await prisma.handoverBatch.findMany({
      where: { warehouseId },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        vendor: { select: { name: true } },
        dispatcher: { select: { name: true } },
        _count: { select: { items: true } },
      },
    });

    // 4. Ambil aktivitas log pemindaian (ScanLog) teranyar di gudang terkait
    const recentLogs = await prisma.scanLog.findMany({
      where: { awb: { warehouseId } },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        awb: { select: { awbNumber: true } },
        user: { select: { name: true } },
      },
    });

    return NextResponse.json({
      success: true,
      metrics: {
        readyToShip: totalReady,
        dispatchScanned: totalDispatched,
        handedOver: totalHandedOver,
        cancelled: totalCancelled,
        totalProcessed: totalReady + totalDispatched + totalHandedOver + totalCancelled,
      },
      recentBatches: recentBatches.map(b => ({
        id: b.id,
        code: b.handoverCode,
        courier: b.courierName,
        plate: b.vehiclePlate,
        vendor: b.vendor.name,
        dispatcher: b.dispatcher.name,
        itemCount: b._count.items,
        time: b.handedOverAt,
      })),
      recentLogs: recentLogs.map(l => ({
        id: l.id,
        awbNumber: l.awb.awbNumber,
        operator: l.user?.name || "System Automated",
        actor: l.actor,
        previousStatus: l.previousStatus,
        newStatus: l.newStatus,
        time: l.createdAt,
      })),
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json({ error: "Internal node network disruption" }, { status: 500 });
  }
}
