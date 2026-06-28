import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

type Params = Promise<{ id: string }>;

export async function GET(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id },
      include: { _count: { select: { users: true, awbs: true } } },
    });
    if (!warehouse) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Gudang tidak ditemukan." };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Not Found" });
    }

    const data: JsonApiResource = {
      type: "warehouses",
      id: warehouse.id,
      attributes: {
        code: warehouse.code,
        name: warehouse.name,
        address: warehouse.address,
        timezone: warehouse.timezone,
        isActive: warehouse.isActive,
        createdAt: warehouse.createdAt.toISOString(),
        userCount: warehouse._count.users,
        awbCount: warehouse._count.awbs,
      },
    };

    return JsonApiResponse.success({ data, statusCode: 200, message: "Berhasil mengambil detail gudang" });
  } catch (error) {
    console.error("[GET /warehouses/:id]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  try {
    const body = await req.json();
    const { code, name, address, timezone, isActive } = body;

    const existing = await prisma.warehouse.findUnique({ where: { id } });
    if (!existing) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Gudang tidak ditemukan." };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Not Found" });
    }

    if (code && code !== existing.code) {
      const codeExists = await prisma.warehouse.findUnique({ where: { code: code.toUpperCase() } });
      if (codeExists) {
        const err: JsonApiErrorObject = {
          status: "409", title: "Conflict", detail: `Kode gudang "${code}" sudah digunakan oleh gudang lain.`,
        };
        return JsonApiResponse.error({ errors: [err], statusCode: 409, message: "Validasi Gagal" });
      }
    }

    const updateData: any = {};
    if (code !== undefined) updateData.code = code.toUpperCase();
    if (name !== undefined) updateData.name = name;
    if (address !== undefined) updateData.address = address || null;
    if (timezone !== undefined) updateData.timezone = timezone || null;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updated = await prisma.warehouse.update({ where: { id }, data: updateData });

    const resource: JsonApiResource = {
      type: "warehouses",
      id: updated.id,
      attributes: {
        code: updated.code,
        name: updated.name,
        address: updated.address,
        timezone: updated.timezone,
        isActive: updated.isActive,
      },
    };

    return JsonApiResponse.success({ data: resource, statusCode: 200, message: "Data gudang berhasil diperbarui" });
  } catch (error) {
    console.error("[PATCH /warehouses/:id]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  try {
    const existing = await prisma.warehouse.findUnique({ where: { id } });
    if (!existing) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Gudang tidak ditemukan." };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Not Found" });
    }

    await prisma.warehouse.update({ where: { id }, data: { isActive: false } });
    return JsonApiResponse.success({ statusCode: 200, message: "Gudang berhasil dinonaktifkan" });
  } catch (error) {
    console.error("[DELETE /warehouses/:id]", error);
    const err: JsonApiErrorObject = { status: "500", title: "Internal Server Error", detail: String(error) };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}
