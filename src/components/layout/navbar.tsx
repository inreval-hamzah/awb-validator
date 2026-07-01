"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/providers/app-provider";
import { LogOut, User, Warehouse, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
} from "@/components/ui/dialog";
import { ModeChanger } from "../utils/mode-changer";

interface NavItem {
  label: string;
  href?: string;
  permission?: string;
  children?: { label: string; href: string; permission: string }[];
}

export default function Navbar() {
  const { isMobile, setIsBlurred } = useApp();
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  
  // State untuk animasi Hover Navigasi (Sliding Pill & Dropdown)
  const [hoveredMenu, setHoveredMenu] = React.useState<string | null>(null);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  
  // State untuk kontrol Modal User
  const [isUserModalOpen, setIsUserModalOpen] = React.useState(false);

  const [userData, setUserData] = React.useState({
    name: "Loading...",
    roleName: "User",
    fallback: "??",
    stationCode: "LOADING...",
    permissions: [] as string[]
  });

  React.useEffect(() => {
    async function fetchUserProfile() {
      try {
        const res = await fetch("/api/v1/me", { method: "GET" });
        if (res.ok) {
          const json = await res.json();
          const userAttributes = json.data.attributes;
          const userRole = userAttributes.role; 

          const warehouseData = json.included?.find((inc: any) => inc.type === "warehouses");
          const stationCode = warehouseData ? warehouseData.attributes.code : "UNKNOWN";

          let rules: string[] = [];
          if (userRole === "SUPER_ADMIN") {
            rules = ["dashboard", "master:users", "master:warehouses", "master:vendors", "operational:awb-validation", "operational:manifests"];
          } else if (userRole === "ADMIN") {
            rules = ["dashboard", "master:warehouses", "operational:awb-validation"];
          } else if (userRole === "DISPATCHER") {
            rules = ["dashboard", "operational:awb-validation", "operational:manifests"];
          }

          const nameParts = userAttributes.name.trim().split(" ");
          const fallbackLetters = nameParts.length > 1
            ? `${nameParts[0][0]}${nameParts[1][0]}`
            : `${nameParts[0][0] || "U"}`;

          setUserData({
            name: userAttributes.name,
            roleName: userRole.replace("_", " "), 
            fallback: fallbackLetters.toUpperCase(),
            stationCode: stationCode,
            permissions: rules
          });
        } else {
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
        { label: "AWBs List", href: "/awbs", permission: "operational:manifests" },
        { label: "Dispatch", href: "/dispatch", permission: "operational:manifests" },
        { label: "Manifests", href: "/manifest", permission: "operational:manifests" },
      ]
    }
  ];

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

  // Helper untuk UX Hover Dropdown agar tidak berkedip jika mouse meleset sedikit
  const handleMouseEnter = (label: string) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setHoveredMenu(label);
    setIsBlurred(true); // <--- AKTIFKAN BLUR
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredMenu(null);
      setIsBlurred(false); // <--- MATIKAN BLUR
    }, 150);
  };

  if (isMobile) return null;

  return (
    <motion.nav
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 w-full px-8 h-[72px] flex items-center justify-between select-none bg-background border-b border-border shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_20px_-10px_rgba(0,0,0,0.5)] transition-all duration-300"
    >
      {/* SISI KIRI: Logo & Brand Name */}
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
          <Image
            src="/inreval.webp"
            alt="Inreval Logo"
            width={36}
            height={36}
            className="rounded-xl object-cover shadow-sm border border-border"
            priority
          />
          <span className="text-lg font-bold tracking-tight text-foreground whitespace-nowrap">
            AWB <span className="cyber-title ml-1">Validator</span>
          </span>
        </Link>

        {/* Indikator Gudang Aktif */}
        {!isLoading && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary border border-border shadow-sm"
          >
            <Warehouse className="h-3.5 w-3.5 text-primary" />
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Station</span>
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="font-mono text-xs font-bold text-foreground">{userData.stationCode}</span>
          </motion.div>
        )}
      </div>

      {/* SISI TENGAH: Menu Navigasi Animasi Premium */}
      <div className="flex items-center gap-2 relative">
        {filteredNavigation.map((item, idx) => (
          <div 
            key={idx} 
            className="relative"
            onMouseEnter={() => handleMouseEnter(item.label)}
            onMouseLeave={handleMouseLeave}
          >
            {/* Sliding Hover Pill Animasi */}
            {hoveredMenu === item.label && (
              <motion.div
                layoutId="navbar-hover-pill"
                className="absolute inset-0 bg-secondary rounded-xl z-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            
            {/* Navigasi Label Utama */}
            {item.href ? (
              <Link 
                href={item.href}
                className="relative z-10 flex items-center px-4 h-9 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {item.label}
              </Link>
            ) : (
              <div className="relative z-10 flex items-center gap-1.5 px-4 h-9 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer group">
                {item.label} 
                <ChevronDown 
                  className={`h-3.5 w-3.5 opacity-70 transition-transform duration-300 ${hoveredMenu === item.label ? "rotate-180 text-primary" : ""}`} 
                />
              </div>
            )}

            {/* Dropdown Menu (Muncul on Hover) */}
            <AnimatePresence>
              {!item.href && hoveredMenu === item.label && (
                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
                  className="absolute top-full left-0 mt-3 w-56 p-2 rounded-2xl shadow-xl border border-border bg-background z-50 overflow-hidden"
                >
                  <div className="flex flex-col gap-1">
                    {item.children?.filter(child => userData.permissions.includes(child.permission)).map((child, cIdx) => (
                      <Link 
                        key={cIdx} 
                        href={child.href}
                        className="group/item flex items-center px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground transition-all duration-200"
                        onClick={() => setHoveredMenu(null)}
                      >
                        <span className="transform translate-x-0 group-hover/item:translate-x-1 transition-transform duration-200">
                          {child.label}
                        </span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* SISI KANAN: Mode Changer & User Modal */}
      <div className="flex items-center gap-4">
        <ModeChanger />

        <div className="w-[1px] h-6 bg-border rounded-full" />

        <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
          <DialogTrigger asChild>
            <Button 
              variant="ghost" 
              className="flex items-center gap-3 p-1.5 pr-4 h-auto hover:bg-secondary border border-transparent hover:border-border rounded-full focus-visible:ring-2 focus-visible:ring-primary transition-all duration-300 cursor-pointer"
            >
              <Avatar className="h-9 w-9 border-2 border-background shadow-sm ring-1 ring-border transition-transform duration-300 hover:scale-105">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-black">
                  {userData.fallback}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-left leading-none">
                <span className="text-sm font-bold text-foreground max-w-[130px] truncate">{userData.name}</span>
                <span className="text-[11px] font-semibold text-muted-foreground mt-1 tracking-wide">{userData.roleName}</span>
              </div>
            </Button>
          </DialogTrigger>
          
          <DialogContent className="sm:max-w-sm p-0 rounded-[2rem] overflow-hidden border-border bg-background shadow-[0_0_50px_-12px_rgba(0,0,0,0.25)]">
            <DialogTitle className="sr-only">User Menu</DialogTitle>
            
            {/* Header Modal - Visual Profile */}
            <div className="relative pt-10 pb-6 px-6 flex flex-col items-center text-center bg-gradient-to-b from-secondary/50 to-background">
              <div className="absolute top-0 inset-x-0 h-1 bg-primary" />
              <Avatar className="h-24 w-24 border-4 border-background shadow-xl ring-2 ring-primary/20 mb-4">
                <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-black">
                  {userData.fallback}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-black text-foreground tracking-tight">{userData.name}</h2>
              <p className="text-xs font-bold text-primary uppercase tracking-[0.2em] mt-1.5">
                {userData.roleName}
              </p>
              
              <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-background/50">
                <Warehouse className="w-3 h-3 text-muted-foreground" />
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">Station Code: <span className="text-foreground font-mono ml-1">{userData.stationCode}</span></span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-6 pt-2 flex flex-col gap-3">
              <Button 
                variant="outline" 
                className="h-14 rounded-2xl border-border hover:bg-secondary hover:text-foreground font-bold text-base justify-start px-6 transition-all"
                onClick={() => {
                  setIsUserModalOpen(false);
                  router.push('/profile');
                }}
              >
                <User className="mr-3 h-5 w-5 text-primary" />
                Masuk ke Halaman Profil
              </Button>
              
              <Button 
                variant="destructive" 
                className="h-14 rounded-2xl font-bold text-base justify-start px-6 shadow-lg shadow-destructive/20 hover:shadow-destructive/40 hover:-translate-y-0.5 transition-all"
                onClick={() => {
                  setIsUserModalOpen(false);
                  handleLogout();
                }}
              >
                <LogOut className="mr-3 h-5 w-5" />
                Keluar dari Sesi
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </motion.nav>
  );
}