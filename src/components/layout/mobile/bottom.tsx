"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Home, Grid, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  onMenuClick: () => void;
  onHomeClick?: () => void;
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
      // Standardisasi ke /api/v1/logout agar sinkron dengan TopBar
      await fetch("/api/v1/logout", {
        method: "POST",
        credentials: "include",
      });
      router.push("/login");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  };

  const handleHomeNavigation = () => {
    if (onHomeClick) onHomeClick();
    router.push("/");
  };

  const isHomeActive = pathname === "/";

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background pb-safe shrink-0 select-none shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-around h-14">
        
        {/* 1. TOMBOL BERANDA */}
        <button
          onClick={handleHomeNavigation}
          className={cn(
            "flex flex-col items-center justify-center w-full h-full transition-all active:scale-95 cursor-pointer",
            isHomeActive && !isMenuOpen ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Home className="h-5 w-5" />
          <span className="text-[9px] font-bold mt-1 uppercase tracking-wider">Home</span>
        </button>

        {/* 2. TOMBOL MENU */}
        <button
          onClick={onMenuClick}
          className={cn(
            "flex flex-col items-center justify-center w-full h-full transition-all active:scale-95 cursor-pointer",
            isMenuOpen ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div className={cn(
            "p-1 rounded-lg transition-colors",
            isMenuOpen ? "bg-primary/10" : ""
          )}>
            <Grid className="h-5 w-5" />
          </div>
          <span className="text-[9px] font-bold mt-0.5 uppercase tracking-wider">Menu</span>
        </button>

        {/* 3. TOMBOL LOGOUT */}
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex flex-col items-center justify-center w-full h-full text-destructive/70 hover:text-destructive transition-all active:scale-95 cursor-pointer disabled:opacity-50"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-[9px] font-bold mt-1 uppercase tracking-wider">
            {isLoggingOut ? "..." : "Keluar"}
          </span>
        </button>

      </div>
    </nav>
  );
}