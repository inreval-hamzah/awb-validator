// src/proxy.ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Kunci rahasia JWT dari environment variables
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

/**
 * Handler Proxy Global Next.js v16 untuk Proteksi Rute Operasional Logistik
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  
  // Mengambil token otentikasi dari cookie browser operator
  const accessToken = req.cookies.get("inreval_access_token")?.value;

  // 1. Daftar rute operasi logistik, data master, dan panel profil yang wajib dilindungi
  const isProtectedPath = 
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/audits") ||
    pathname.startsWith("/users") ||
    pathname.startsWith("/vendors") ||
    pathname.startsWith("/warehouses") ||
    pathname.startsWith("/profile");

  if (isProtectedPath) {
    if (!accessToken) {
      // Alihkan paksa kurir/operator ke halaman login jika token kosong
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }

    try {
      // Validasi token dan periksa masa kedaluwarsa via runtime edge
      await jwtVerify(accessToken, JWT_SECRET);
      return NextResponse.next();
    } catch (error) {
      // Jika token terindikasi manipulatif atau kedaluwarsa, bersihkan dan tendang ke halaman login
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("reason", "session_expired");
      
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("inreval_access_token");
      return response;
    }
  }

  // 2. Proteksi Ganda: Jika sesi masih aktif, dilarang mengakses kembali form login secara manual
  if (pathname === "/login" && accessToken) {
    try {
      await jwtVerify(accessToken, JWT_SECRET);
      return NextResponse.redirect(new URL("/dashboard", req.url));
    } catch {
      // Abaikan jika token rusak, biarkan operator melihat form login baru
    }
  }

  return NextResponse.next();
}

/**
 * Konfigurasi Matcher untuk menyaring rute spesifik yang dilewati oleh fungsi Proxy
 */
export const config = {
  matcher: [
    /*
     * Cocokkan semua jalur permintaan kecuali untuk:
     * - File statis internal Next.js (_next/static, _next/image)
     * - File manifest, aset favicon, ikon apple, dan OG branding image
     */
    "/((?!_next/static|_next/image|favicon.ico|site.webmanifest|og-image.png).*)",
  ],
};
