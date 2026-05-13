// src/app/api/v1/(menus)/profile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { profileSchema, securitySchema } from "@/app/(pages)/(menus)/profile/_types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

/**
 * UTALITAS HELPER: Ekstrak & Verifikasi Identitas User dari Sesi Token Cookie
 */
async function authenticateOperator(req: NextRequest): Promise<string | null> {
  const accessToken = req.cookies.get("inreval_access_token")?.value;
  if (!accessToken) return null;

  try {
    const { payload } = await jwtVerify(accessToken, JWT_SECRET);
    return (payload.userId as string) || null;
  } catch {
    return null;
  }
}

/**
 * 1. PUT /api/v1/profile (Opsi Integrasi Tunggal atau Deteksi via URL/Action)
 * Untuk mendukung pemisahan fungsi di _services, kita buat handler dinamis 
 * yang bisa membedakan pembaruan Identitas vs Keamanan dalam satu berkas route.
 */
export async function PUT(req: NextRequest) {
  try {
    // 1. Cek Autentikasi Pengguna
    const userId = await authenticateOperator(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized node access token" }, { status: 401 });
    }

    const body = await req.json();

    // 2. DETEKSI MODE: Apakah request untuk mengubah password atau identitas biasa?
    const isSecurityRotation = "currentPassword" in body;

    if (isSecurityRotation) {
      /*

      |--------------------------------------------------------------------------
      | PROSES ROTASI KATA SANDI KEAMANAN
      |--------------------------------------------------------------------------
      */
      const validation = securitySchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { error: validation.error.issues[0].message },
          { status: 400 }
        );
      }

      const { currentPassword, newPassword } = validation.data;

      // Cari user di database untuk mencocokkan password lama
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return NextResponse.json({ error: "Operator cluster node not found" }, { status: 404 });
      }

      // Bandingkan hash password lama
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        return NextResponse.json({ error: "Invalid current passphrase certificate" }, { status: 400 });
      }

      // Enkripsi password baru dengan salt round 12 (Standar Industri B-Crypt)
      const newPasswordHash = await bcrypt.hash(newPassword, 12);

      // Mutasi database secara atomik
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });

      return NextResponse.json({
        success: true,
        message: "Cryptographic credentials mutated successfully.",
      });

    } else {
      /*

      |--------------------------------------------------------------------------
      | PROSES PEMBARUAN IDENTITAS OPERATOR
      |--------------------------------------------------------------------------
      */
      const validation = profileSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { error: validation.error.issues[0].message },
          { status: 400 }
        );
      }

      const { name, email } = validation.data;

      // Cek apakah email baru sudah digunakan oleh akun operator lain (Mencegah Duplikasi)
      const emailConflict = await prisma.user.findFirst({
        where: {
          email,
          NOT: { id: userId },
        },
      });

      if (emailConflict) {
        return NextResponse.json({ error: "Email network access point already allocated" }, { status: 409 });
      }

      // Eksekusi pembaruan record di PostgreSQL
      await prisma.user.update({
        where: { id: userId },
        data: { name, email },
      });

      return NextResponse.json({
        success: true,
        message: "Operational node call-sign calibrated successfully.",
      });
    }

  } catch (error) {
    console.error("Profile Router Mutation Error:", error);
    return NextResponse.json(
      { error: "Internal cluster network handshake disruption" },
      { status: 500 }
    );
  }
}
