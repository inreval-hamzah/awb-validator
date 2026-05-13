import { NextRequest, NextResponse } from "next/server";
import * as bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { prisma } from "@/lib/prisma";

// Kunci rahasia JWT dari environment variables
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    // 1. Validasi input dasar
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // 2. Cari user aktif di database berikut relasi gudangnya
    const user = await prisma.user.findUnique({
      where: { email },
      include: { warehouse: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Invalid credentials or account is suspended" },
        { status: 401 }
      );
    }

    // 3. Verifikasi Password Hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // 4. Buat Access Token JWT (Berlaku 15 Menit untuk keamanan optimal)
    const accessToken = await new SignJWT({
      userId: user.id,
      email: user.email,
      role: user.role,
      warehouseId: user.warehouseId,
      warehouseCode: user.warehouse?.code || null,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(JWT_SECRET);

    // 5. Buat Refresh Token acak & simpan hash ke database (Berlaku 7 Hari)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Generate token string unik tiruan menggunakan UUID v4 bawaan crypto node
    const rawRefreshToken = crypto.randomUUID();
    const tokenHash = await bcrypt.hash(rawRefreshToken, 10);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: tokenHash,
        expiresAt,
      },
    });

    // 6. Susun Response dan Tanamkan HTTP-Only Cookies demi mencegah serangan XSS
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        warehouse: user.warehouse ? { code: user.warehouse.code, name: user.warehouse.name } : null,
      },
    });

    // Pasang cookie Access Token
    response.cookies.set("inreval_access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60, // 15 Menit dalam hitungan detik
      path: "/",
    });

    // Pasang cookie Refresh Token
    response.cookies.set("inreval_refresh_token", rawRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 Hari dalam hitungan detik
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Auth API Error:", error);
    return NextResponse.json(
      { error: "Internal server error during authentication" },
      { status: 500 }
    );
  }
}
