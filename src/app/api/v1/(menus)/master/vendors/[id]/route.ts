import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: { _count: { select: { handoverBatches: true } } },
    });

    if (!vendor) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Vendor tidak ditemukan" };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Not Found" });
    }

    const data: JsonApiResource = {
      type: "vendors",
      id: vendor.id,
      attributes: {
        name: vendor.name,
        isActive: vendor.isActive,
        createdAt: vendor.createdAt.toISOString(),
        handoverBatchCount: vendor._count.handoverBatches,
      },
    };

    return JsonApiResponse.success({ data, statusCode: 200, message: "Berhasil mengambil detail vendor" });
  } catch (error) {
    console.error("[GET /vendors/:id]", error);
    const err: JsonApiErrorObject = {
      status: "500", title: "Internal Server Error", detail: error instanceof Error ? error.message : "Sistem error",
    };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, isActive } = body;

    const existing = await prisma.vendor.findUnique({ where: { id } });
    if (!existing) {
      const err: JsonApiErrorObject = { status: "404", title: "Not Found", detail: "Vendor tidak ditemukan" };
      return JsonApiResponse.error({ errors: [err], statusCode: 404, message: "Not Found" });
    }

    if (name && name !== existing.name) {
      const conflict = await prisma.vendor.findUnique({ where: { name } });
      if (conflict) {
        const err: JsonApiErrorObject = {
          status: "409", title: "Conflict", detail: `Vendor dengan nama "${name}" sudah ada.`,
        };
        return JsonApiResponse.error({ errors: [err], statusCode: 409, message: "Validasi Gagal" });
      }
    }

    const updated = await prisma.vendor.update({
      where: { id },
      data: {
        name: name !== undefined ? name : existing.name,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      },
    });

    const data: JsonApiResource = {
      type: "vendors",
      id: updated.id,
      attributes: { name: updated.name, isActive: updated.isActive },
    };

    return JsonApiResponse.success({ data, statusCode: 200, message: "Vendor berhasil diubah" });
  } catch (error) {
    console.error("[PUT /vendors/:id]", error);
    const err: JsonApiErrorObject = {
      status: "500", title: "Internal Server Error", detail: error instanceof Error ? error.message : "Sistem error",
    };
    return JsonApiResponse.error({ errors: [err], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.vendor.delete({ where: { id } });
    return JsonApiResponse.success({ statusCode: 200, message: "Vendor berhasil dihapus" });
  } catch (error: any) {
    console.error("[DELETE /vendors/:id]", error);
    if (error.code === 'P2003' || error.code === 'P2014') {
      const errObj: JsonApiErrorObject = {
        status: "409", title: "Conflict",
        detail: "Tidak dapat menghapus vendor ini karena masih terhubung dengan dokumen serah terima resi.",
      };
      return JsonApiResponse.error({ errors: [errObj], statusCode: 409, message: "Gagal Menghapus" });
    }
    const errObj: JsonApiErrorObject = {
      status: "500", title: "Internal Server Error", detail: error.message || "Sistem error",
    };
    return JsonApiResponse.error({ errors: [errObj], statusCode: 500, message: "Internal Server Error" });
  }
}
