import { NextRequest } from "next/server";
import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return JsonApiResponse.error({
        statusCode: 400,
        message: "Validasi Gagal",
        errors: [{
          status: "400",
          code: "EMAIL_REQUIRED",
          title: "Missing Email",
          detail: "Email wajib diisi."
        }]
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Untuk mencegah email enumeration, kita selalu mengembalikan pesan sukses
    // meskipun email tidak ditemukan di database.
    if (!user) {
      return JsonApiResponse.success({
        statusCode: 200,
        message: "Jika email tersebut terdaftar, tautan reset password akan dikirim.",
      });
    }

    // Buat token acak yang aman (32 bytes = 64 karakter hex)
    const rawToken = randomBytes(32).toString('hex');
    
    // Hash token menggunakan SHA-256 agar bisa di-query (deterministik)
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    
    // Masa berlaku 30 menit
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 30);

    await prisma.passwordResetToken.create({
      data: {
        email: user.email,
        tokenHash,
        expiresAt,
      },
    });

    // Mockup pengiriman email (karena belum ada provider email di package.json)
    console.log(`\n======================================================`);
    console.log(`[EMAIL MOCK] Mengirim email reset sandi ke: ${user.email}`);
    console.log(`[EMAIL MOCK] Token Reset (Gunakan token ini): ${rawToken}`);
    console.log(`======================================================\n`);

    return JsonApiResponse.success({
      statusCode: 200,
      message: "Jika email tersebut terdaftar, tautan reset password akan dikirim.",
    });

  } catch (error) {
    console.error("Forgot Password API Error:", error);
    return JsonApiResponse.error({
      statusCode: 500,
      message: "Gagal memproses permintaan",
      errors: [{
        status: "500",
        code: "INTERNAL_SERVER_ERROR",
        title: "Internal Server Error",
        detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem internal."
      }]
    });
  }
}
