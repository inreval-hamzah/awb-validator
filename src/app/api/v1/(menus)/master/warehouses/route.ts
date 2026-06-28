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
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { code: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
      ];
    }
    if (isActiveStr !== null && isActiveStr !== "") {
      where.isActive = isActiveStr === "true";
    }

    const [warehouses, totalCount] = await Promise.all([
      prisma.warehouse.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { users: true, awbs: true },
          },
        },
      }),
      prisma.warehouse.count({ where }),
    ]);

    const data: JsonApiResource[] = warehouses.map((wh) => ({
      type: "warehouses",
      id: wh.id,
      attributes: {
        code: wh.code,
        name: wh.name,
        address: wh.address,
        timezone: wh.timezone,
        isActive: wh.isActive,
        createdAt: wh.createdAt.toISOString(),
        userCount: wh._count.users,
        awbCount: wh._count.awbs,
      },
    }));

    return JsonApiResponse.success({
      data,
      meta: {
        pagination: { page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) },
      },
      statusCode: 200,
      message: "Berhasil mengambil data gudang",
    });
  } catch (error) {
    console.error("[GET /warehouses]", error);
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
    const { code, name, address, timezone, isActive } = body;

    if (!code || !name) {
      const errorObj: JsonApiErrorObject = {
        status: "400", title: "Bad Request", detail: "Kode dan nama gudang wajib diisi.",
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 400, message: "Validasi Gagal" });
    }

    const existing = await prisma.warehouse.findUnique({ where: { code } });
    if (existing) {
      const errorObj: JsonApiErrorObject = {
        status: "409", title: "Conflict", detail: `Kode gudang "${code}" sudah terdaftar.`,
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 409, message: "Validasi Gagal" });
    }

    const warehouse = await prisma.warehouse.create({
      data: {
        code: code.toUpperCase(),
        name,
        address: address || null,
        timezone: timezone || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    const resource: JsonApiResource = {
      type: "warehouses",
      id: warehouse.id,
      attributes: {
        code: warehouse.code,
        name: warehouse.name,
        address: warehouse.address,
        timezone: warehouse.timezone,
        isActive: warehouse.isActive,
      },
    };

    return JsonApiResponse.success({ data: resource, statusCode: 201, message: "Gudang berhasil dibuat" });
  } catch (error) {
    console.error("[POST /warehouses]", error);
    const errorObj: JsonApiErrorObject = {
      status: "500", title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem.",
    };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}
