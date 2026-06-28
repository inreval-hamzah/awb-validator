import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const warehouses = await prisma.warehouse.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
      },
      orderBy: { name: "asc" },
    });

    const options = warehouses.map((wh) => ({
      type: "warehouses",
      id: wh.id,
      attributes: {
        name: wh.name,
        code: wh.code,
      },
    }));

    return JsonApiResponse.success({
      data: options,
      statusCode: 200,
      message: "Berhasil mengambil opsi gudang",
    });
  } catch (error) {
    console.error("Fetch Warehouse Options API Error:", error);
    const errorObj: JsonApiErrorObject = {
      status: "500",
      title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "Terjadi kesalahan pada sistem.",
      code: "INTERNAL_ERROR",
    };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Gagal mengambil data" });
  }
}
