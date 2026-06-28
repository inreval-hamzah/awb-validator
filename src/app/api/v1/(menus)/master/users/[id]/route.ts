import { NextRequest } from "next/server";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";
import { UserRole } from "@/generated/prisma";

type Params = Promise<{ id: string }>;

export async function GET(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { warehouse: true },
    });

    if (!user) {
      const errorObj: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Pengguna tidak ditemukan." };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 404, message: "Not Found" });
    }

    const data: JsonApiResource = {
      type: "users",
      id: user.id,
      attributes: { name: user.name, email: user.email, role: user.role, isActive: user.isActive },
      relationships: {
        warehouse: { data: user.warehouse ? { type: "warehouses", id: user.warehouse.id } : null },
      },
    };

    const included: JsonApiResource[] = [];
    if (user.warehouse) {
      included.push({
        type: "warehouses", id: user.warehouse.id,
        attributes: { name: user.warehouse.name, code: user.warehouse.code },
      });
    }

    return JsonApiResponse.success({
      data,
      included: included.length > 0 ? included : undefined,
      statusCode: 200,
      message: "Berhasil mengambil detail pengguna",
    });
  } catch (error) {
    console.error("[GET /users/:id]", error);
    const errorObj: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  try {
    const body = await req.json();
    const { name, email, password, role, warehouseId, isActive } = body;

    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      const errorObj: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Pengguna tidak ditemukan." };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 404, message: "Not Found" });
    }

    if (email && email !== existingUser.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) {
        const errorObj: JsonApiErrorObject = { status: "409", title: "Conflict", detail: "Email sudah digunakan oleh akun lain." };
        return JsonApiResponse.error({ errors: [errorObj], statusCode: 409, message: "Validasi Gagal" });
      }
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role as UserRole;
    if (warehouseId !== undefined) updateData.warehouseId = warehouseId === "" ? null : warehouseId;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (password) updateData.passwordHash = await bcrypt.hash(password, 10);

    const updatedUser = await prisma.user.update({ where: { id }, data: updateData });

    const resource: JsonApiResource = {
      type: "users",
      id: updatedUser.id,
      attributes: { name: updatedUser.name, email: updatedUser.email, role: updatedUser.role, isActive: updatedUser.isActive },
    };

    return JsonApiResponse.success({ data: resource, statusCode: 200, message: "Data pengguna berhasil diperbarui" });
  } catch (error) {
    console.error("[PATCH /users/:id]", error);
    const errorObj: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      const errorObj: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Pengguna tidak ditemukan." };
      return JsonApiResponse.error({ errors: [errorObj], statusCode: 404, message: "Not Found" });
    }

    await prisma.user.update({ where: { id }, data: { isActive: false } });
    return JsonApiResponse.success({ statusCode: 200, message: "Pengguna berhasil dinonaktifkan" });
  } catch (error) {
    console.error("[DELETE /users/:id]", error);
    const errorObj: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [errorObj], statusCode: 500, message: "Internal Server Error" });
  }
}
