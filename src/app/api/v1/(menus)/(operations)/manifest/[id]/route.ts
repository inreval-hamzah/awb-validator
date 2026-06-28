import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const batch = await prisma.handoverBatch.findUnique({
      where: { id },
      include: {
        vendor: { select: { id: true, name: true } },
        dispatcher: { select: { id: true, name: true } },
        warehouse: { select: { id: true, name: true, code: true, address: true } },
        items: {
          include: {
            awb: { select: { id: true, awbNumber: true, status: true } },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!batch) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Manifest tidak ditemukan." };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Not Found" });
    }

    const data: JsonApiResource = {
      type: "handoverBatches",
      id: batch.id,
      attributes: {
        handoverCode: batch.handoverCode,
        courierName: batch.courierName,
        vehiclePlate: batch.vehiclePlate,
        notes: batch.notes,
        handedOverAt: batch.handedOverAt.toISOString(),
        createdAt: batch.createdAt.toISOString(),
        vendor: { id: batch.vendor.id, name: batch.vendor.name },
        dispatcher: { id: batch.dispatcher.id, name: batch.dispatcher.name },
        warehouse: {
          id: batch.warehouse.id,
          name: batch.warehouse.name,
          code: batch.warehouse.code,
          address: batch.warehouse.address,
        },
        items: batch.items.map((item) => ({
          id: item.id,
          awb: { id: item.awb.id, awbNumber: item.awb.awbNumber, status: item.awb.status },
        })),
      },
    };

    return JsonApiResponse.success({ data, statusCode: 200, message: "Berhasil mengambil detail manifest" });
  } catch (error) {
    console.error("[GET /manifest/:id]", error);
    const err: JsonApiErrorObject = {
      status: "500", title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "Sistem error",
    };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
