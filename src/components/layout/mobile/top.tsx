"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ModeChanger } from "@/components/utils/mode-changer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type SessionUser = {
  name: string;
  email: string;
  fallback: string;
} | null;

// PERBAIKAN: Menggunakan endpoint /api/v1/me dan parsing JSON:API secara tepat
async function fetchMe(): Promise<SessionUser> {
  try {
    const res = await fetch("/api/v1/me", {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = await res.json();
    
    // Pemetaan data berdasarkan standarisasi JSON:API dari database backend Anda
    const attributes = json.data?.attributes;
    if (!attributes) return null;

    // Kontruksi inisial nama penanda avatar fallback
    const nameParts = attributes.name.trim().split(" ");
    const fallbackLetters = nameParts.length > 1 
      ? `${nameParts[0][0]}${nameParts[1][0]}` 
      : `${nameParts[0][0] || "U"}`;

    return {
      name: attributes.name,
      email: attributes.email || "operator@inreval.com", // Fallback jika email kosong di database
      fallback: fallbackLetters.toUpperCase()
    };
  } catch {
    return null;
  }
}

export function MobileTopBar() {
  const router = useRouter();
  const [user, setUser] = React.useState<SessionUser>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [isLoggingOut, setIsLoggingOut] = React.useState<boolean>(false);

  React.useEffect(() => {
    let active = true;

    async function loadUser() {
      const u = await fetchMe();
      if (active) {
        setUser(u);
        setLoading(false);
      }
    }

    loadUser();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      // PERBAIKAN: Menggunakan rute penutupan sesi /api/v1/logout agar sinkron dengan kuki proxy
      const res = await fetch("/api/v1/logout", { method: "POST" });
      if (res.ok) {
        document.cookie = "inreval_access_token=; max-age=0; path=/;";
        router.push("/login");
        router.refresh();
      } else {
        setIsLoggingOut(false);
      }
    } catch {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl shrink-0 select-none">
      <div className="flex items-center gap-2">
        <Image 
          src="/inreval.webp" 
          alt="Inreval" 
          width={24} 
          height={24} 
          className="rounded-lg object-cover shadow-2xs"
          priority
        />
        <div className="flex flex-col leading-tight">
          <span className="text-xs font-black tracking-tight text-foreground">
            AWB <span className="text-primary font-normal">Validator</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <ModeChanger />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex h-9 w-9 items-center justify-center rounded-full active:scale-95 transition-transform cursor-pointer focus-visible:ring-0">
              <Avatar className="h-7 w-7 border border-border/80">
                <AvatarFallback className="text-[10px] font-bold uppercase bg-muted/60 text-primary">
                  {loading ? ".." : user?.fallback || "U"}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52 mt-1 rounded-xl shadow-md border-border bg-card">
            <DropdownMenuLabel className="font-normal py-2.5">
              <div className="flex flex-col space-y-0.5">
                <p className="text-xs font-bold text-foreground">
                  {loading ? "Memuat Sesi..." : user?.name || "Operasional Guest"}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {loading ? "sinkronisasi..." : user?.email}
                </p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="bg-border/60" />

            <DropdownMenuItem asChild className="text-xs font-medium cursor-pointer rounded-lg py-2">
              <Link href="/profile" className="flex items-center w-full">
                <User className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                Profil Saya
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="text-xs font-bold text-destructive focus:text-destructive cursor-pointer rounded-lg py-2"
            >
              <LogOut className="mr-2 h-3.5 w-3.5" />
              {isLoggingOut ? "Keluar Sesi..." : "Keluar Aplikasi"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
