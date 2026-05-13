import { NextRequest} from "next/server";
import * as bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiResource } from "@/lib/api-response";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    // 1. Validasi input dasar menggunakan format error JSON:API
    if (!email || !password) {
      return JsonApiResponse.error({
        statusCode: 400,
        message: "Validasi Gagal",
        errors: [{
          status: "400",
          code: "AUTH_FIELDS_REQUIRED",
          title: "Missing Credentials",
          detail: "Email dan password wajib diisi secara lengkap."
        }]
      });
    }

    // 2. Cari user aktif di database berikut relasi gudangnya
    const user = await prisma.user.findUnique({
      where: { email },
      include: { warehouse: true },
    });

    // Pengecekan keaktifan user (di seeder Anda belum ada properti isActive, namun kita ikuti logika model DB Anda)
    // Jika di skema prisma User tidak ada isActive, Anda bisa hapus kondisi `|| !user.isActive`
    if (!user) {
      return JsonApiResponse.error({
        statusCode: 401,
        message: "Otentikasi Gagal",
        errors: [{
          status: "401",
          code: "INVALID_CREDENTIALS",
          title: "Authentication Failed",
          detail: "Kredensial yang Anda masukkan salah atau akun ditangguhkan."
        }]
      });
    }

    // 3. Verifikasi Password Hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return JsonApiResponse.error({
        statusCode: 401,
        message: "Otentikasi Gagal",
        errors: [{
          status: "401",
          code: "INVALID_CREDENTIALS",
          title: "Authentication Failed",
          detail: "Email atau password yang Anda masukkan salah."
        }]
      });
    }

    // 4. Buat Access Token JWT (Berlaku 15 Menit)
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

    const rawRefreshToken = crypto.randomUUID();
    const tokenHash = await bcrypt.hash(rawRefreshToken, 10);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: tokenHash,
        expiresAt,
      },
    });

    // 6. Susun Primary Resource & Included Document Sesuai Standar JSON:API Hibrida
    const primaryData: JsonApiResource = {
      type: "users",
      id: user.id,
      attributes: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
      relationships: {
        warehouse: {
          data: user.warehouse ? { type: "warehouses", id: user.warehouse.id } : null
        }
      }
    };

    const includedResources: JsonApiResource[] = [];
    if (user.warehouse) {
      includedResources.push({
        type: "warehouses",
        id: user.warehouse.id,
        attributes: {
          code: user.warehouse.code,
          name: user.warehouse.name,
        }
      });
    }

    // Eksekusi generator instans NextResponse lewat helper kelas kita
    const response = JsonApiResponse.success({
      statusCode: 200,
      message: "Otentikasi berhasil, sesi baru telah diterbitkan",
      data: primaryData,
      included: includedResources.length > 0 ? includedResources : undefined
    });

    // 7. Tanamkan HTTP-Only Cookies demi mencegah serangan pencurian token (XSS)
    response.cookies.set("inreval_access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60, 
      path: "/",
    });

    response.cookies.set("inreval_refresh_token", rawRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, 
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Auth API Error:", error);
    return JsonApiResponse.error({
      statusCode: 500,
      message: "Gagal memproses otentikasi",
      errors: [{
        status: "500",
        code: "AUTH_SERVER_ERROR",
        title: "Internal Server Error",
        detail: error instanceof Error ? error.message : "Terjadi kesalahan sistem internal saat memproses data login."
      }]
    });
  }
}
