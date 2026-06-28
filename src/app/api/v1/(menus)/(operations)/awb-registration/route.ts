import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";
import { AwbStatus, ScanActor } from "@/generated/prisma";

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

    // Cari AWB yang sudah ada di database untuk mencegah duplikat
    const existingAwbs = await prisma.awb.findMany({
      where: { awbNumber: { in: awbNumbers } },
      select: { awbNumber: true },
    });
    const existingNumbers = new Set(existingAwbs.map(a => a.awbNumber));
    
    // Filter out AWB yang sudah teregistrasi
    const newAwbNumbers = awbNumbers.filter(awb => !existingNumbers.has(awb));

    if (newAwbNumbers.length === 0) {
      return JsonApiResponse.success({
        statusCode: 200,
        message: "Semua resi yang dipindai sudah terdaftar sebelumnya.",
        meta: { registeredCount: 0, duplicateCount: awbNumbers.length }
      });
    }

    // Proses registrasi resi baru di dalam transaction untuk keutuhan data
    await prisma.$transaction(async (tx) => {
      // 1. Buat AWB baru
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

      // 2. Ambil ID dari AWB yang baru saja dibuat
      const createdAwbs = await tx.awb.findMany({
        where: { awbNumber: { in: newAwbNumbers } },
        select: { id: true, awbNumber: true },
      });

      // 3. Catat ke ScanLog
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
    console.error("[POST /awb-registration]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
