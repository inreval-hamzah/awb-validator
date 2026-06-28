import { NextRequest } from "next/server";
import { createHash } from "crypto";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, newPassword } = body;

    if (!token || !newPassword) {
      return JsonApiResponse.error({
        statusCode: 400,
        message: "Validasi Gagal",
        errors: [{
          status: "400",
          code: "FIELDS_REQUIRED",
          title: "Missing Data",
          detail: "Token dan sandi baru wajib diisi."
        }]
      });
    }

    if (newPassword.length < 8) {
      return JsonApiResponse.error({
        statusCode: 400,
        message: "Validasi Gagal",
        errors: [{
          status: "400",
          code: "WEAK_PASSWORD",
          title: "Weak Password",
          detail: "Sandi baru harus terdiri dari minimal 8 karakter."
        }]
      });
    }

    // Hash token dari input user (karena yang disimpan di DB adalah hash-nya)
    const tokenHash = createHash('sha256').update(token).digest('hex');

    // Cari token di database
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetRecord) {
      return JsonApiResponse.error({
        statusCode: 400,
        message: "Reset Gagal",
        errors: [{
          status: "400",
          code: "INVALID_TOKEN",
          title: "Invalid Token",
          detail: "Tautan reset tidak valid."
        }]
      });
    }

    if (resetRecord.usedAt) {
      return JsonApiResponse.error({
        statusCode: 400,
        message: "Reset Gagal",
        errors: [{
          status: "400",
          code: "TOKEN_ALREADY_USED",
          title: "Token Used",
          detail: "Tautan reset ini sudah pernah digunakan."
        }]
      });
    }

    if (resetRecord.expiresAt < new Date()) {
      return JsonApiResponse.error({
        statusCode: 400,
        message: "Reset Gagal",
        errors: [{
          status: "400",
          code: "TOKEN_EXPIRED",
          title: "Token Expired",
          detail: "Tautan reset ini sudah kedaluwarsa. Silakan ajukan ulang."
        }]
      });
    }

    // Hash sandi baru dengan bcryptjs
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // Update sandi user, tandai token terpakai, dan (opsional) revoke semua refresh token
    // Kita jalankan dalam Prisma Transaction agar ACID compliant
    await prisma.$transaction(async (tx) => {
      // 1. Update sandi user
      const user = await tx.user.update({
        where: { email: resetRecord.email },
        data: { passwordHash },
      });

      // 2. Tandai token ini sebagai terpakai
      await tx.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      });

      // 3. Revoke / Hapus semua sesi (Refresh Tokens) agar perangkat lama ter-logout paksa
      await tx.refreshToken.deleteMany({
        where: { userId: user.id },
      });
    });

    return JsonApiResponse.success({
      statusCode: 200,
      message: "Kata sandi berhasil diatur ulang. Silakan login kembali dengan sandi baru Anda.",
    });

  } catch (error) {
    console.error("Reset Password API Error:", error);
    return JsonApiResponse.error({
      statusCode: 500,
      message: "Gagal mereset sandi",
      errors: [{
        status: "500",
        code: "INTERNAL_SERVER_ERROR",
        title: "Internal Server Error",
        detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem internal."
      }]
    });
  }
}
