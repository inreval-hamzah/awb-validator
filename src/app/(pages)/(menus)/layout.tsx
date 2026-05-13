import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Skeleton } from "@/components/ui/skeleton";

interface MenusLayoutProps {
  children: React.ReactNode;
}

export default function MenusLayout({ children }: MenusLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* 1. Bar Navigasi Atas Global */}
      <Navbar />

      {/* 2. Kontainer Area Kerja Utama (Main Workspace Node) */}
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8 space-y-6">
        {/* Menggunakan Suspense untuk mengamankan rendering proses asinkronus komponen halaman internal */}
        <Suspense fallback={<LayoutSegmentFallback />}>
          {children}
        </Suspense>
      </main>

      {/* 3. Catatan Kaki Global */}
      <Footer />
    </div>
  );
}

/**
 * Komponen Fallback Representatif Saat Segment Halaman Berpindah.
 * Menggunakan rancangan berbasis skeleton agar transisi UI terlihat halus & profesional.
 */
function LayoutSegmentFallback() {
  return (
    <div className="w-full space-y-6 animate-pulse">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48 bg-muted/60" />
        <Skeleton className="h-4 w-72 bg-muted/40" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Skeleton className="h-28 rounded-xl bg-muted/40" />
        <Skeleton className="h-28 rounded-xl bg-muted/40" />
        <Skeleton className="h-28 rounded-xl bg-muted/40" />
      </div>
      <Skeleton className="h-64 rounded-xl bg-muted/30 w-full" />
    </div>
  );
}
