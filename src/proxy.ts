// src/proxy.ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Kunci rahasia JWT dari environment variables
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

/**
 * Handler Proxy Global Next.js v15/v16 untuk Proteksi Rute Operasional Logistik
 * Menghilangkan flicker dengan validasi server-side penuh sebelum render halaman.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  
  // Mengambil token otentikasi dari cookie browser operator
  const accessToken = req.cookies.get("inreval_access_token")?.value;

  // 1. Tambahkan rute akar "/" ke dalam proteksi wajib jika ditujukan sebagai area operasional internal
  const isProtectedPath = 
    pathname === "/" ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/awb-registration") ||
    pathname.startsWith("/awb-search") ||
    pathname.startsWith("/dispatch") ||
    pathname.startsWith("/manifest-check") ||
    pathname.startsWith("/audit-logs") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/profile");

  if (isProtectedPath) {
    if (!accessToken) {
      // PERBAIKAN FLICKER: Alihkan instan tanpa mengirim data halaman ke client
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }

    try {
      // Validasi token dan periksa masa kedaluwarsa via runtime edge
      await jwtVerify(accessToken, JWT_SECRET);
      return NextResponse.next();
    } catch (error) {
      // Jika token rusak atau kedaluwarsa, bersihkan kuki langsung dari server dan tendang ke login
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("reason", "session_expired");
      
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("inreval_access_token");
      return response;
    }
  }

  // 2. Proteksi Balik: Jika sesi masih aktif & valid, dilarang mengakses form login
  if (pathname === "/login" && accessToken) {
    try {
      await jwtVerify(accessToken, JWT_SECRET);
      return NextResponse.redirect(new URL("/dashboard", req.url));
    } catch {
      // Jika token rusak saat di-login, bersihkan kuki agar form login bersih tanpa gangguan loop
      const response = NextResponse.next();
      response.cookies.delete("inreval_access_token");
      return response;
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
     * Cocokkan semua jalur permintaan termasuk root "/" kecuali untuk:
     * - File statis internal Next.js (_next/static, _next/image, chunk berkas)
     * - File manifest, aset favicon, berkas aset gambar logo .webp/.png
     */
    "/((?!_next/static|_next/image|favicon.ico|site.webmanifest|og-image.png|inreval.webp|logo-text.png).*)",
  ],
};
