import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const vendors = await prisma.vendor.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });

    const data: JsonApiResource[] = vendors.map(v => ({
      type: "vendors",
      id: v.id,
      attributes: { name: v.name },
    }));

    return JsonApiResponse.success({
      data,
      statusCode: 200,
      message: "Berhasil mengambil opsi vendor",
    });
  } catch (error) {
    console.error("[GET /vendors/options]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
