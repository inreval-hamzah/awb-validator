"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  PackageCheck,
  PackageSearch,
  QrCode,
  Truck,
  History,
  Settings,
  LucideIcon
} from "lucide-react";

interface MenusProps {
  onClose?: () => void;
}

interface MobileMenuItem {
  name: string;
  path: string;
  description: string;
  icon: LucideIcon;
  colorClass: string;
}

interface MenuSection {
  category: string;
  items: MobileMenuItem[];
}

const MENU_SECTIONS: MenuSection[] = [
  {
    category: "Offline Management",
    items: [
      {
        name: "Scan Registrasi",
        path: "/awb-registration",
        description: "Registrasi & validasi awal masuk resi stasiun",
        icon: QrCode,
        colorClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400"
      },
      {
        name: "Cek Status AWB",
        path: "/awb-search",
        description: "Pelacakan & inspeksi status internal paket",
        icon: PackageSearch,
        colorClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400"
      }
    ]
  },
  {
    category: "Online Management",
    items: [
      {
        name: "Dispatch Handover",
        path: "/dispatch",
        description: "Pemindaian serah terima paket ke kurir luar",
        icon: Truck,
        colorClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      },
      {
        name: "Manifes Kurir",
        path: "/manifest-check",
        description: "Verifikasi berkas akumulasi manifes kurir",
        icon: PackageCheck,
        colorClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400"
      }
    ]
  },
  {
    category: "Utilitas Stasiun",
    items: [
      {
        name: "Riwayat Audit",
        path: "/audit-logs",
        description: "Log kronologis aktivitas operator stasiun",
        icon: History,
        colorClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400"
      },
      {
        name: "Pengaturan Hub",
        path: "/settings",
        description: "Konfigurasi periferal alat & profil stasiun",
        icon: Settings,
        colorClass: "bg-slate-500/10 text-slate-600 dark:text-slate-400"
      }
    ]
  }
];

export function Menus({ onClose }: MenusProps) {
  const router = useRouter();

  const handleMenuClick = (path: string) => {
    router.push(path);
    if (onClose) onClose();
  };

  return (
    /* pb-6 memastikan konten terbawah menu grid tidak terpotong oleh bar navigasi bawah */
    <div className="w-full space-y-5 px-1 pb-6 antialiased">
      {MENU_SECTIONS.map((section) => (
        <div key={section.category} className="space-y-2">
          <h2 className="text-[10px] font-black tracking-wider text-muted-foreground uppercase px-1">
            {section.category}
          </h2>

          <div className="grid grid-cols-2 gap-2.5">
            {section.items.map((item) => (
              <button
                key={item.name}
                onClick={() => handleMenuClick(item.path)}
                className="group flex flex-col justify-between items-start p-3.5 rounded-2xl border border-border bg-card shadow-3xs transition-all duration-200 active:scale-95 active:bg-muted text-left cursor-pointer"
              >
                <div className={`p-2.5 rounded-xl shrink-0 transition-transform group-hover:scale-105 ${item.colorClass}`}>
                  <item.icon className="h-5 w-5 stroke-[1.8]" />
                </div>

                <div className="mt-4 space-y-0.5 w-full">
                  <div className="font-bold text-xs text-foreground tracking-tight line-clamp-1">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-muted-foreground/80 leading-snug line-clamp-2">
                    {item.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
