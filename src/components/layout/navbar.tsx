"use client";

import { motion } from "framer-motion";
import { QrCode, LogOut, User, Warehouse, ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const handleLogout = () => {
    // Jalankan logika penghapusan session cookie di sini
    document.cookie = "inreval_access_token=; max-age=0; path=/;";
    window.location.href = "/login";
  };

  return (
    <motion.nav 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md px-6 h-16 flex items-center justify-between"
    >
      {/* Sisi Kiri: Brand & Logo */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm">
            <QrCode className="h-5 w-5" />
          </div>
          <span className="text-lg font-black tracking-tight text-foreground">
            Inreval<span className="text-muted-foreground font-light">.com</span>
          </span>
        </div>

        {/* Indikator Gudang Aktif */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-muted/60 border border-border/80 text-xs font-medium text-muted-foreground">
          <Warehouse className="h-3.5 w-3.5 text-primary" />
          <span>Station:</span>
          <span className="font-mono font-bold text-foreground">WH-JKT-001</span>
        </div>
      </div>

      {/* Sisi Kanan: Menu Profil */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex items-center gap-2 p-1.5 h-auto hover:bg-muted/80 rounded-full">
            <Avatar className="h-8 w-8 border border-border">
              <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">AH</AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col items-start text-left leading-none">
              <span className="text-xs font-bold text-foreground">Amir Hamzah</span>
              <span className="text-[10px] text-muted-foreground mt-0.5">Super Admin</span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden md:inline" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 bg-card border border-border">
          <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">My Account</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-border/60" />
          <DropdownMenuItem className="gap-2 text-sm text-foreground focus:bg-muted cursor-pointer">
            <User className="h-4 w-4" /> Profile Node
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-border/60" />
          <DropdownMenuItem onClick={handleLogout} className="gap-2 text-sm text-destructive focus:bg-destructive/10 cursor-pointer font-medium">
            <LogOut className="h-4 w-4" /> Terminate Session
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.nav>
  );
}
