"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Home, Grid, LogOut } from "lucide-react";

interface MobileBottomNavProps {
  onMenuClick: () => void;
  onHomeClick?: () => void; // BARU: Fungsi pemicu penutupan menu dari luar
  isMenuOpen: boolean;
}

export function MobileBottomNav({ onMenuClick, onHomeClick, isMenuOpen }: MobileBottomNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggingOut, setIsLoggingOut] = React.useState<boolean>(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      router.push("/login");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  };

  // BARU: Menangani aksi klik tombol Beranda agar menu tertutup dahulu
  const handleHomeNavigation = () => {
    if (onHomeClick) onHomeClick();
    router.push("/");
  };

  const isHomeActive = pathname === "/";

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/60 bg-background/80 pb-safe backdrop-blur-xl shrink-0 select-none">
      <div className="flex items-center justify-around h-14 px-2">
        
        {/* 1. TOMBOL BERANDA (Diperbarui dengan fungsi handler baru) */}
        <button
          onClick={handleHomeNavigation}
          className={`flex flex-col items-center justify-center w-20 h-full transition-all active:scale-90 cursor-pointer ${
            isHomeActive && !isMenuOpen ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Home className="w-4.5 h-4.5" />
          <span className="text-[10px] mt-1 tracking-tight">Beranda</span>
        </button>

        {/* 2. TOMBOL MENU OPERASIONAL */}
        <button
          onClick={onMenuClick}
          className={`flex flex-col items-center justify-center w-20 h-full transition-all active:scale-90 cursor-pointer ${
            isMenuOpen ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <div className={`p-1 rounded-xl transition-colors ${isMenuOpen ? "bg-primary/10" : ""}`}>
            <Grid className="w-4.5 h-4.5" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Menu</span>
        </button>

        {/* 3. TOMBOL LOGOUT */}
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex flex-col items-center justify-center w-20 h-full text-destructive/80 hover:text-destructive transition-all active:scale-90 cursor-pointer disabled:opacity-50"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span className="text-[10px] mt-1 tracking-tight">
            {isLoggingOut ? "Keluar.." : "Keluar"}
          </span>
        </button>

      </div>
    </nav>
  );
}
