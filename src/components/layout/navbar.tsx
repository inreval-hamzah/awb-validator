"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useViewport } from "@/providers/app-provider"; // Menggunakan hook pendeteksi viewport global proyek Anda
import { LogOut, User, Warehouse, ChevronDown } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ModeChanger } from "../utils/mode-changer";

// Definisikan tipe skema menu data navigasi
interface NavItem {
  label: string;
  href?: string;
  permission?: string;
  children?: { label: string; href: string; permission: string }[];
}

export default function Navbar() {
  const { isMobile } = useViewport(); // Sinkronisasi deteksi dengan layout global
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  // State pengguna riil yang diintegrasikan langsung dengan kembalian JSON:API dari database
  const [userData, setUserData] = React.useState({
    name: "Loading...",
    roleName: "User",
    fallback: "??",
    stationCode: "LOADING...",
    permissions: [] as string[]
  });

  // Sinkronisasi data profil pengguna riil dari endpoint /api/v1/me
  React.useEffect(() => {
    async function fetchUserProfile() {
      try {
        const res = await fetch("/api/v1/me", { method: "GET" });
        if (res.ok) {
          const json = await res.json();

          // Parsing data primer dari atribut JSON:API
          const userAttributes = json.data.attributes;
          const userRole = userAttributes.role; // SUPER_ADMIN, ADMIN, DISPATCHER

          // Identifikasi data stasiun gudang dari objek compound data (included)
          const warehouseData = json.included?.find((inc: any) => inc.type === "warehouses");
          const stationCode = warehouseData ? warehouseData.attributes.code : "UNKNOWN";

          // Pemetaan izin menu dinamis (Permissions Mapping) berdasarkan UserRole dari schema.prisma
          let rules: string[] = [];
          if (userRole === "SUPER_ADMIN") {
            rules = ["dashboard", "master:users", "master:warehouses", "master:vendors", "operational:awb-validation", "operational:manifests"];
          } else if (userRole === "ADMIN") {
            rules = ["dashboard", "master:warehouses", "operational:awb-validation"];
          } else if (userRole === "DISPATCHER") {
            rules = ["dashboard", "operational:awb-validation", "operational:manifests"];
          }

          // Konstruksi inisial nama untuk Avatar Fallback (contoh: Amir Hamzah -> AH)
          const nameParts = userAttributes.name.trim().split(" ");
          const fallbackLetters = nameParts.length > 1
            ? `${nameParts[0][0]}${nameParts[1][0]}`
            : `${nameParts[0][0] || "U"}`;

          setUserData({
            name: userAttributes.name,
            roleName: userRole.replace("_", " "), // Mengubah SUPER_ADMIN menjadi SUPER ADMIN
            fallback: fallbackLetters.toUpperCase(),
            stationCode: stationCode,
            permissions: rules
          });
        } else {
          // Jika tidak terotentikasi, paksa bersihkan sesi dan tendang ke halaman login via middleware proxy
          router.push("/login");
        }
      } catch (err) {
        console.error("Gagal sinkronisasi data sesi basis data:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUserProfile();
  }, [router]);

  // Skema menu dinamis tengah berdasarkan rancangan operasional logistik AWB Validator
  const navigationConfig: NavItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      permission: "dashboard"
    },
    {
      label: "Master",
      permission: "master",
      children: [
        { label: "Users List", href: "/master/users", permission: "master:users" },
        { label: "Warehouses Hub", href: "/master/warehouses", permission: "master:warehouses" },
        { label: "Vendors Fleet", href: "/master/vendors", permission: "master:vendors" },
      ]
    },
    {
      label: "Operational",
      permission: "operational",
      children: [
        { label: "AWB Registration", href: "/awb-registration", permission: "operational:awb-validation" },
        { label: "Dispatch", href: "/dispatch", permission: "operational:manifests" },
        { label: "Manifests", href: "/manifest", permission: "operational:manifests" },
      ]
    }
  ];

  // Fungsi utilitas helper untuk mengecek izin akses menu
  const hasPermission = (item: NavItem) => {
    if (item.href && item.permission) {
      return userData.permissions.includes(item.permission);
    }
    if (item.children) {
      return item.children.some(child => userData.permissions.includes(child.permission));
    }
    return false;
  };

  const filteredNavigation = navigationConfig.filter(hasPermission);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/v1/logout", { method: "POST" });
      if (res.ok) {
        document.cookie = "inreval_access_token=; max-age=0; path=/;";
        router.push("/login");
        router.refresh();
      }
    } catch (err) {
      console.error("Gagal melakukan proses penutupan sesi:", err);
    }
  };

  // JIKA INPUT VIEWPORT MOBILE AKTIF: Jangan tampilkan Navbar desktop (Layout global yang akan menangani)
  if (isMobile) return null;

  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md px-6 h-16 flex items-center justify-between select-none"
    >
      {/* SISI KIRI: Logo & Brand Name */}
      <div className="flex items-center gap-6">
        {/* Refactor: Menggunakan rute relatif dinamis aman produksi */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <Image
            src="/inreval.webp"
            alt="Inreval Logo"
            width={32}
            height={32}
            className="rounded-lg object-cover shadow-2xs"
            priority
          />
          <span className="text-base font-black tracking-tight text-foreground whitespace-nowrap">
            AWB <span className="text-primary font-normal">Validator</span>
          </span>
        </Link>

        {/* Indikator Gudang Aktif dari Database */}
        {!isLoading && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted/60 border border-border/80 text-xs font-medium text-muted-foreground">
            <Warehouse className="h-3.5 w-3.5 text-primary" />
            <span>Station:</span>
            <span className="font-mono font-bold text-foreground">{userData.stationCode}</span>
          </div>
        )}
      </div>

      {/* SISI TENGAH: Menu Navigasi Sesuai Role & Permission */}
      <div className="flex items-center gap-1">
        {filteredNavigation.map((item, idx) => (
          <div key={idx} className="relative">
            {item.href ? (
              <Link href={item.href}>
                <Button variant="ghost" className="text-sm font-medium px-3 h-9 text-muted-foreground hover:text-foreground cursor-pointer rounded-lg">
                  {item.label}
                </Button>
              </Link>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-sm font-medium px-3 h-9 text-muted-foreground hover:text-foreground gap-1 cursor-pointer rounded-lg focus-visible:ring-0">
                    {item.label} <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48 bg-card border border-border mt-1 rounded-xl shadow-md">
                  {item.children?.filter(child => userData.permissions.includes(child.permission)).map((child, cIdx) => (
                    <DropdownMenuItem key={cIdx} asChild className="focus:bg-muted cursor-pointer text-foreground text-xs rounded-lg font-medium py-2">
                      <Link href={child.href}>{child.label}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        ))}
      </div>

      {/* SISI KANAN: User Profile & Tema Pengubah */}
      <div className="flex items-center gap-2">
        <ModeChanger />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 p-1.5 h-auto hover:bg-muted/80 rounded-full focus-visible:ring-0 cursor-pointer">
              <Avatar className="h-8 w-8 border border-border">
                <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
                  {userData.fallback}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-left leading-none pr-1">
                <span className="text-xs font-bold text-foreground max-w-[120px] truncate">{userData.name}</span>
                <span className="text-[10px] text-muted-foreground mt-0.5 capitalize">{userData.roleName.toLowerCase()}</span>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 bg-card border border-border mt-1 rounded-xl shadow-md">
            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/80 py-2">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border/60" />
            {/* Refactor: Menggunakan rute relatif dinamis aman produksi */}
            <DropdownMenuItem asChild className="gap-2 text-xs font-medium text-foreground focus:bg-muted cursor-pointer rounded-lg py-2">
              <Link href="/profile">
                <User className="h-3.5 w-3.5 text-muted-foreground" /> Profile Saya
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border/60" />
            <DropdownMenuItem onClick={handleLogout} className="gap-2 text-xs text-destructive focus:bg-destructive/10 cursor-pointer font-bold rounded-lg py-2">
              <LogOut className="h-3.5 w-3.5" /> Keluar Sesi
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.nav>
  );
}
