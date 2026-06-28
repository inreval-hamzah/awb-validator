import { NextRequest } from "next/server";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";
import { UserRole } from "@/generated/prisma";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") as UserRole | null;
    const isActiveStr = searchParams.get("isActive");

    // Pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }
    if (role && Object.values(UserRole).includes(role)) {
      where.role = role;
    }
    if (isActiveStr !== null && isActiveStr !== undefined && isActiveStr !== "") {
      where.isActive = isActiveStr === "true";
    }

    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { warehouse: { select: { id: true, name: true, code: true } } },
      }),
      prisma.user.count({ where }),
    ]);

    const data: JsonApiResource[] = users.map((user) => ({
      type: "users",
      id: user.id,
      attributes: {
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
      },
      relationships: {
        warehouse: {
          data: user.warehouse ? { type: "warehouses", id: user.warehouse.id } : null,
        },
      },
    }));

    const included: JsonApiResource[] = [];
    users.forEach((user) => {
      if (user.warehouse && !included.find((inc) => inc.id === user.warehouse!.id)) {
        included.push({
          type: "warehouses",
          id: user.warehouse.id,
          attributes: {
            name: user.warehouse.name,
            code: user.warehouse.code,
          },
        });
      }
    });

    return JsonApiResponse.success({
      data,
      included: included.length > 0 ? included : undefined,
      meta: {
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      },
      statusCode: 200,
      message: "Berhasil mengambil data pengguna",
    });
  } catch (error) {
    console.error("Fetch Users API Error:", error);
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
    const { name, email, password, role, warehouseId, isActive } = body;

    if (!name || !email || !password || !role) {
      const errorObj: JsonApiErrorObject = {
        status: "400",
        title: "Bad Request",
        detail: "Nama, email, password, dan role wajib diisi.",
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 400, message: "Validasi Gagal" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      const errorObj: JsonApiErrorObject = {
        status: "409",
        title: "Conflict",
        detail: "Email sudah terdaftar di sistem.",
      };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 409, message: "Validasi Gagal" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: role as UserRole,
        warehouseId: warehouseId || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    const resource: JsonApiResource = {
      type: "users",
      id: newUser.id,
      attributes: {
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isActive: newUser.isActive,
      },
    };

    return JsonApiResponse.success({
      data: resource,
      statusCode: 201,
      message: "Berhasil mendaftarkan pengguna baru",
    });

  } catch (error) {
    console.error("Create User API Error:", error);
    const errorObj: JsonApiErrorObject = {
      status: "500",
      title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem.",
    };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}
