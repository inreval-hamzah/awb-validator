import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";
import { AwbStatus, ScanActor } from "@/generated/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status") || "ALL";
    const search = searchParams.get("search") || "";

    const where: any = {};
    if (status !== "ALL") where.status = status;
    if (search) where.awbNumber = { contains: search, mode: "insensitive" };

    const [data, total] = await Promise.all([
      prisma.awb.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          handoverItem: {
            include: {
              handoverBatch: {
                include: { vendor: true }
              }
            }
          }
        }
      }),
      prisma.awb.count({ where }),
    ]);

    const stats = await prisma.awb.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    const readyCount = stats.find(s => s.status === 'READY_TO_SHIP')?._count.status || 0;
    const cancelledCount = stats.find(s => s.status === 'CANCELLED')?._count.status || 0;

    return JsonApiResponse.success({
      data: data.map(awb => ({
        type: "awb",
        id: awb.id,
        attributes: {
          ...awb,
          vendorName: awb.handoverItem?.handoverBatch?.vendor?.name || "N/A"
        }
      })),
      meta: {
        total,
        ready: readyCount,
        cancelled: cancelledCount
      }
    });

  } catch (error) {
    console.error("[GET /awbs]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { awbNumbers, userId, warehouseId } = body;

    if (!Array.isArray(awbNumbers) || awbNumbers.length === 0) {
      const err: JsonApiErrorObject = { status: "400", title: "Bad Request", detail: "Daftar resi kosong." };
      return JsonApiResponse.error({ errors: [err], statusCode: 400, message: "Validasi Gagal" });
    }

    if (!userId || !warehouseId) {
      const err: JsonApiErrorObject = { status: "400", title: "Bad Request", detail: "User ID dan Warehouse ID wajib diisi." };
      return JsonApiResponse.error({ errors: [err], statusCode: 400, message: "Akses Ditolak" });
    }

    const existingAwbs = await prisma.awb.findMany({
      where: { awbNumber: { in: awbNumbers } },
      select: { awbNumber: true },
    });
    const existingNumbers = new Set(existingAwbs.map(a => a.awbNumber));
    
    const newAwbNumbers = awbNumbers.filter(awb => !existingNumbers.has(awb));

    if (newAwbNumbers.length === 0) {
      return JsonApiResponse.success({
        statusCode: 200,
        message: "Semua resi yang dipindai sudah terdaftar sebelumnya.",
        meta: { registeredCount: 0, duplicateCount: awbNumbers.length }
      });
    }

    await prisma.$transaction(async (tx) => {
      const now = new Date();
      await tx.awb.createMany({
        data: newAwbNumbers.map(awb => ({
          awbNumber: awb,
          warehouseId,
          status: AwbStatus.READY_TO_SHIP,
          adminScannerId: userId,
          adminScannedAt: now,
        })),
        skipDuplicates: true,
      });

      const createdAwbs = await tx.awb.findMany({
        where: { awbNumber: { in: newAwbNumbers } },
        select: { id: true, awbNumber: true },
      });

      await tx.scanLog.createMany({
        data: createdAwbs.map(awb => ({
          awbId: awb.id,
          userId,
          actor: ScanActor.ADMIN,
          previousStatus: null,
          newStatus: AwbStatus.READY_TO_SHIP,
          notes: "Registrasi awal resi masuk",
          ipAddress: req.headers.get('x-forwarded-for') || null,
          userAgent: req.headers.get('user-agent') || null,
        }))
      });
    });

    return JsonApiResponse.success({
      statusCode: 201,
      message: `${newAwbNumbers.length} resi berhasil diregistrasi.`,
      meta: { registeredCount: newAwbNumbers.length, duplicateCount: existingNumbers.size }
    });

  } catch (error) {
    console.error("[POST /awbs]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
