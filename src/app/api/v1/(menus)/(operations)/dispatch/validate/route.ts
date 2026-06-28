import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";
import { AwbStatus } from "@/generated/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { awbNumber, warehouseId } = body;

    if (!awbNumber || !warehouseId) {
      const err: JsonApiErrorObject = { status: "400", title: "Bad Request", detail: "awbNumber dan warehouseId wajib diisi." };
      return JsonApiResponse.error({ errors: [err], statusCode: 400, message: "Validasi Gagal" });
    }

    const awb = await prisma.awb.findUnique({
      where: { awbNumber },
      select: { id: true, awbNumber: true, status: true, warehouseId: true },
    });

    if (!awb) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: `Resi ${awbNumber} tidak ditemukan di sistem.` };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Tidak Ditemukan" });
    }

    if (awb.warehouseId !== warehouseId) {
      const err: JsonApiErrorObject = { status: "403", title: "Forbidden", detail: `Resi ${awbNumber} bukan milik gudang ini.` };
      return JsonApiResponse.error({ errors: [err], statusCode: 403, message: "Akses Ditolak" });
    }

    if (awb.status !== AwbStatus.READY_TO_SHIP) {
      const err: JsonApiErrorObject = { 
        status: "409", 
        title: "Conflict", 
        detail: `Status resi tidak valid untuk serah terima (Status saat ini: ${awb.status}).` 
      };
      return JsonApiResponse.error({ errors: [err], statusCode: 409, message: "Status Tidak Valid" });
    }

    return JsonApiResponse.success({
      statusCode: 200,
      message: "Resi valid untuk diserahterimakan.",
      data: { type: "awbs", id: awb.id, attributes: { awbNumber: awb.awbNumber, status: awb.status } }
    });

  } catch (error) {
    console.error("[POST /dispatch/validate]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
