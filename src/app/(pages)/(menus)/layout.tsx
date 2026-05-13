// src/app/(pages)/(menus)/layout.tsx
import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

interface MenusLayoutProps {
  children: React.ReactNode;
}

export default function MenusLayout({ children }: MenusLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      {/* 1. Bar Navigasi Atas Global */}
      <Navbar />

      {/* 2. Kontainer Area Kerja Utama (Main Workspace Node) */}
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8 space-y-6">
        {/* Menggunakan Suspense untuk mengamankan rendering halaman internal yang membutuhkan status Client Component */}
        <Suspense
          fallback={
            <div className="flex h-[50vh] w-full items-center justify-center bg-transparent text-muted-foreground font-mono text-xs">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse mr-2" />
              Loading operations segment...
            </div>
          }
        >
          {children}
        </Suspense>
      </main>

      {/* 3. Catatan Kaki Global */}
      <Footer />
    </div>
  );
}
