import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const vendorId = searchParams.get("vendorId") || "";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { handoverCode: { contains: search, mode: "insensitive" } },
        { courierName: { contains: search, mode: "insensitive" } },
        { vehiclePlate: { contains: search, mode: "insensitive" } },
      ];
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    if (dateFrom || dateTo) {
      where.handedOverAt = {};
      if (dateFrom) where.handedOverAt.gte = new Date(dateFrom);
      if (dateTo) {
        const endDate = new Date(dateTo);
        endDate.setHours(23, 59, 59, 999);
        where.handedOverAt.lte = endDate;
      }
    }

    const [batches, totalCount] = await Promise.all([
      prisma.handoverBatch.findMany({
        where,
        skip,
        take: limit,
        orderBy: { handedOverAt: "desc" },
        include: {
          vendor: { select: { id: true, name: true } },
          dispatcher: { select: { id: true, name: true } },
          warehouse: { select: { id: true, name: true, code: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.handoverBatch.count({ where }),
    ]);

    const data: JsonApiResource[] = batches.map((batch) => ({
      type: "handoverBatches",
      id: batch.id,
      attributes: {
        handoverCode: batch.handoverCode,
        courierName: batch.courierName,
        vehiclePlate: batch.vehiclePlate,
        notes: batch.notes,
        handedOverAt: batch.handedOverAt.toISOString(),
        createdAt: batch.createdAt.toISOString(),
        itemCount: batch._count.items,
        vendor: { id: batch.vendor.id, name: batch.vendor.name },
        dispatcher: { id: batch.dispatcher.id, name: batch.dispatcher.name },
        warehouse: { id: batch.warehouse.id, name: batch.warehouse.name, code: batch.warehouse.code },
      },
    }));

    return JsonApiResponse.success({
      data,
      meta: {
        pagination: { page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) },
      },
      statusCode: 200,
      message: "Berhasil mengambil data manifest",
    });
  } catch (error) {
    console.error("[GET /manifest]", error);
    const err: JsonApiErrorObject = {
      status: "500", title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem.",
    };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
