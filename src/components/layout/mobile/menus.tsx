"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { QrCode, Truck, LucideIcon } from "lucide-react";

interface MenusProps {
  onClose?: () => void;
}

interface MenuItem {
  name: string;
  path: string;
  description: string;
  icon: LucideIcon;
  colorClass: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    name: "Registrasi AWB",
    path: "/awb-registration",
    description: "Validasi & registrasi masuk resi stasiun",
    icon: QrCode,
    colorClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400"
  },
  {
    name: "Handover AWB",
    path: "/dispatch",
    description: "Serah terima paket ke kurir luar",
    icon: Truck,
    colorClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
  }
];

export function Menus({ onClose }: MenusProps) {
  const router = useRouter();

  const handleMenuClick = (path: string) => {
    router.push(path);
    if (onClose) onClose();
  };

  return (
    <div className="w-full px-1 pb-6">
      {/* Grid 2 kolom yang presisi untuk layar mobile */}
      <div className="grid grid-cols-2 gap-3">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.name}
            onClick={() => handleMenuClick(item.path)}
            className="group flex flex-col justify-between items-start p-4 rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 active:scale-95 active:bg-muted/50 text-left cursor-pointer hover:border-primary/30"
          >
            {/* Ikon */}
            <div className={`p-3 rounded-xl shrink-0 transition-transform group-hover:scale-105 ${item.colorClass}`}>
              <item.icon className="h-5 w-5 stroke-[2]" />
            </div>

            {/* Teks */}
            <div className="mt-5 space-y-0.5 w-full">
              <div className="font-black text-xs text-foreground tracking-tight line-clamp-1">
                {item.name}
              </div>
              <div className="text-[10px] text-muted-foreground leading-snug line-clamp-2">
                {item.description}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}