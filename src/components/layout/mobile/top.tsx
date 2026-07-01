"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LogOut, User, Settings, ChevronDown } from "lucide-react";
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
import { cn } from "@/lib/utils";

type SessionUser = {
  name: string;
  email: string;
  fallback: string;
} | null;

async function fetchMe(): Promise<SessionUser> {
  try {
    const res = await fetch("/api/v1/me", { method: "GET", cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    const attributes = json.data?.attributes;
    if (!attributes) return null;

    const nameParts = attributes.name.trim().split(" ");
    const fallbackLetters = nameParts.length > 1 
      ? `${nameParts[0][0]}${nameParts[1][0]}` 
      : `${nameParts[0][0] || "U"}`;

    return {
      name: attributes.name,
      email: attributes.email || "operator@inreval.com",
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
    return () => { active = false; };
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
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
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background px-4 shrink-0 select-none shadow-sm">
      {/* Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="relative h-8 w-8 rounded-lg overflow-hidden border border-border/50">
           <Image src="/inreval.webp" alt="Inreval" fill className="object-cover" priority />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-black text-foreground tracking-tight">INREVAL</span>
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Validator</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <ModeChanger />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-muted transition-colors active:scale-95">
              <Avatar className="h-7 w-7 border border-border">
                <AvatarFallback className="text-[10px] font-black bg-primary/10 text-primary">
                  {loading ? ".." : user?.fallback || "U"}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56 mt-2 rounded-xl p-2 border border-border shadow-xl">
            <DropdownMenuLabel className="p-2">
              <div className="flex flex-col space-y-0.5">
                <p className="text-xs font-black text-foreground">
                  {loading ? "Memuat..." : user?.name || "Guest"}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {loading ? "..." : user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            
            <DropdownMenuSeparator className="my-1" />
            
            <DropdownMenuItem asChild className="cursor-pointer rounded-lg hover:bg-muted py-2">
              <Link href="/profile" className="flex items-center">
                <User className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold">Profil Saya</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem 
              onClick={handleLogout} 
              disabled={isLoggingOut}
              className="cursor-pointer rounded-lg hover:bg-destructive/10 py-2 focus:bg-destructive/10 focus:text-destructive"
            >
              <LogOut className="mr-2 h-3.5 w-3.5 text-destructive" />
              <span className="text-xs font-semibold text-destructive">
                {isLoggingOut ? "Keluar..." : "Keluar Aplikasi"}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}