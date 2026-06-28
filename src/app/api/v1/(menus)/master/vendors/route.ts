import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const isActiveStr = searchParams.get("isActive");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }
    if (isActiveStr !== null && isActiveStr !== "") {
      where.isActive = isActiveStr === "true";
    }

    const [vendors, totalCount] = await Promise.all([
      prisma.vendor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { handoverBatches: true },
          },
        },
      }),
      prisma.vendor.count({ where }),
    ]);

    const data: JsonApiResource[] = vendors.map((vendor) => ({
      type: "vendors",
      id: vendor.id,
      attributes: {
        name: vendor.name,
        isActive: vendor.isActive,
        createdAt: vendor.createdAt.toISOString(),
        handoverBatchCount: vendor._count.handoverBatches,
      },
    }));

    return JsonApiResponse.success({
      data,
      meta: {
        pagination: { page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) },
      },
      statusCode: 200,
      message: "Berhasil mengambil data vendor",
    });
  } catch (error) {
    console.error("[GET /vendors]", error);
    const errorObj: JsonApiErrorObject = {
      status: "500",
      title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem.",
    };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, isActive } = body;

    if (!name) {
      const errorObj: JsonApiErrorObject = {
        status: "400", title: "Bad Request", detail: "Nama vendor wajib diisi.",
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 400, message: "Validasi Gagal" });
    }

    const existing = await prisma.vendor.findUnique({ where: { name } });
    if (existing) {
      const errorObj: JsonApiErrorObject = {
        status: "409", title: "Conflict", detail: `Vendor dengan nama "${name}" sudah terdaftar.`,
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 409, message: "Validasi Gagal" });
    }

    const vendor = await prisma.vendor.create({
      data: {
        name,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    const resource: JsonApiResource = {
      type: "vendors",
      id: vendor.id,
      attributes: {
        name: vendor.name,
        isActive: vendor.isActive,
      },
    };

    return JsonApiResponse.success({ data: resource, statusCode: 201, message: "Vendor berhasil dibuat" });
  } catch (error) {
    console.error("[POST /vendors]", error);
    const errorObj: JsonApiErrorObject = {
      status: "500", title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem.",
    };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}
