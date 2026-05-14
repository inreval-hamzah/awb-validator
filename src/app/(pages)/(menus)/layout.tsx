"use client";

import * as React from "react";
import { useViewport } from "@/providers/app-provider";

// Komponen Tata Letak Desktop
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

// Komponen Tata Letak Mobile
import { MobileTopBar } from "@/components/layout/mobile/top";
import { MobileBottomNav } from "@/components/layout/mobile/bottom";
import { Menus } from "@/components/layout/mobile/menus";

// UI Tambahan
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface MenusLayoutProps {
  children: React.ReactNode;
}

export default function MenusLayout({ children }: MenusLayoutProps) {
  const { isMobile } = useViewport();
  const [isMenuOpen, setIsMenuOpen] = React.useState<boolean>(false);

  // Mencegah scroll pada body ketika modal menu mobile sedang terbuka
  React.useEffect(() => {
    if (isMobile && isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen, isMobile]);

  // --- RENDERING TAMPILAN MOBILE ---
  // --- PADA BAGIAN LAYOUT MOBILE DI FILE src/app/(pages)/(menus)/layout.tsx ---
  if (isMobile) {
    return (
      <div className="relative flex min-h-screen flex-col bg-background select-none">
        <MobileTopBar />

        <main className="flex-1 w-full px-4 py-4 pb-20 overflow-x-hidden">
          <React.Suspense fallback={<LayoutSegmentFallback />}>
            {children}
          </React.Suspense>
        </main>

        {/* BERUBAH: Panel Menu diletakkan di z-40 agar berada di bawah Bottom Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
              />

              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="fixed inset-x-0 bottom-0 z-40 flex flex-col max-h-[75vh] min-h-[50vh] bg-background rounded-t-3xl border-t border-border shadow-xl pb-14"
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-border/60 shrink-0">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-black text-foreground">Menu Operasional</h3>
                    <p className="text-[10px] text-muted-foreground">Pilih aksi stasiun hub logistik</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  <Menus onClose={() => setIsMenuOpen(false)} />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* BERUBAH: Mengunci posisi Bottom Nav di kelas z-50 (Selalu Paling Atas) */}
        <div className="relative z-50">
          <MobileBottomNav
            onMenuClick={() => setIsMenuOpen(!isMenuOpen)}
            onHomeClick={() => setIsMenuOpen(false)} // BARU: Memaksa menu menutup saat beranda ditekan
            isMenuOpen={isMenuOpen}
          />
        </div>
      </div>
    );
  }


  // --- RENDERING TAMPILAN DESKTOP (ORIGINAL) ---
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1 w-full px-4 py-4 md:px-6 md:py-6">
        <React.Suspense fallback={<LayoutSegmentFallback />}>
          {children}
        </React.Suspense>
      </main>

      <Footer />
    </div>
  );
}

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
