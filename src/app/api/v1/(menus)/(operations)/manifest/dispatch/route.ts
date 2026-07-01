import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";
import { AwbStatus, ScanActor } from "@/generated/prisma";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { awbIds, vendorId, courierName, vehiclePlate, notes, warehouseId, dispatcherId } = body;

    if (!Array.isArray(awbIds) || awbIds.length === 0) {
      const err: JsonApiErrorObject = { status: "400", title: "Bad Request", detail: "Daftar resi kosong." };
      return JsonApiResponse.error({ errors: [err], statusCode: 400, message: "Validasi Gagal" });
    }

    if (!vendorId || !courierName || !vehiclePlate || !warehouseId || !dispatcherId) {
      const err: JsonApiErrorObject = { status: "400", title: "Bad Request", detail: "Semua kolom form wajib diisi." };
      return JsonApiResponse.error({ errors: [err], statusCode: 400, message: "Validasi Gagal" });
    }

    // Ambil kode gudang untuk prefix manifest
    const warehouse = await prisma.warehouse.findUnique({ where: { id: warehouseId } });
    if (!warehouse) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Gudang tidak ditemukan." };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Validasi Gagal" });
    }

    // Generate Handover Code: HO-{WH_CODE}-{YYMMDD}-{RANDOM_4_HEX}
    const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, ""); // YYMMDD
    const randomHex = crypto.randomBytes(2).toString("hex").toUpperCase();
    const handoverCode = `HO-${warehouse.code}-${dateStr}-${randomHex}`;

    let handoverBatch: { id: string; handoverCode: string } | undefined;

    // Transaksi database agar HandoverBatch, Item, AWB Update, dan Log dilakukan atomically
    await prisma.$transaction(async (tx) => {
      // 1. Validasi AWB apakah semuanya dalam status READY_TO_SHIP
      const awbs = await tx.awb.findMany({
        where: { id: { in: awbIds } },
        select: { id: true, status: true, awbNumber: true },
      });

      const invalidAwbs = awbs.filter(a => a.status !== AwbStatus.READY_TO_SHIP);
      if (invalidAwbs.length > 0) {
        throw new Error(`Beberapa resi tidak valid untuk diserahterimakan: ${invalidAwbs.map(a => a.awbNumber).join(", ")}`);
      }

      if (awbs.length !== awbIds.length) {
        throw new Error("Beberapa ID resi tidak valid atau tidak ditemukan.");
      }

      // 2. Buat HandoverBatch
      handoverBatch = await tx.handoverBatch.create({
        data: {
          handoverCode,
          warehouseId,
          vendorId,
          dispatcherId,
          courierName,
          vehiclePlate,
          notes: notes || null,
        }
      });

      // 3. Buat HandoverItem
      await tx.handoverItem.createMany({
        data: awbIds.map((awbId: string) => ({
          handoverBatchId: handoverBatch!.id,
          awbId,
        }))
      });

      // 4. Update status AWB menjadi HANDED_OVER
      const now = new Date();
      await tx.awb.updateMany({
        where: { id: { in: awbIds } },
        data: {
          status: AwbStatus.HANDED_OVER,
          dispatcherScannerId: dispatcherId,
          dispatcherScannedAt: now,
          handedOverAt: now,
        }
      });

      // 5. Catat log pemindaian
      await tx.scanLog.createMany({
        data: awbIds.map((awbId: string) => ({
          awbId,
          userId: dispatcherId,
          actor: ScanActor.DISPATCHER,
          previousStatus: AwbStatus.READY_TO_SHIP,
          newStatus: AwbStatus.HANDED_OVER,
          notes: `Diserahterimakan via Manifest ${handoverCode}`,
          ipAddress: req.headers.get('x-forwarded-for') || null,
          userAgent: req.headers.get('user-agent') || null,
        }))
      });
    });

    return JsonApiResponse.success({
      statusCode: 201,
      message: "Serah terima berhasil.",
      data: {
        type: "handoverBatches",
        id: handoverBatch!.id,
        attributes: { handoverCode: handoverBatch!.handoverCode },
      }
    });

  } catch (error) {
    console.error("[POST /manifest/dispatch]", error);
    const err: JsonApiErrorObject = { 
      status: "500", 
      title: "Internal Server Error", 
      detail: error instanceof Error ? error.message : String(error) 
    };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Validasi Gagal / Kesalahan Sistem" });
  }
}
