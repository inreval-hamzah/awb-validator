"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Download, Plus, RefreshCw, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  onSearchChange?: (val: string) => void;
  onRefresh?: () => void;
  onAdd?: () => void;
  onExport?: () => void;
  onImport?: () => void;
}

export default function Header({
  title,
  showBackButton = false,
  onSearchChange,
  onRefresh,
  onAdd,
  onExport,
  onImport,
}: HeaderProps) {
  const router = useRouter();

  return (
    <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-5">
      {/* Kolom Judul */}
      <div className="flex items-center gap-3">
        {showBackButton && (
          <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 rounded-lg border-border">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        <h1 className="text-2xl font-black tracking-tight text-foreground">{title}</h1>
      </div>

      {/* Kolom Kontrol & Pencarian */}
      <div className="flex flex-wrap items-center gap-3 md:max-w-3xl w-full md:w-auto justify-start md:justify-end flex-1">
        {onSearchChange && (
          <div className="relative w-full sm:max-w-xs flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
            <Input 
              type="text" 
              placeholder="Search serial node..." 
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 text-xs bg-card border-border focus-visible:ring-primary w-full"
            />
          </div>
        )}

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh} className="h-9 gap-1.5 border-border">
              <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="hidden sm:inline">Sync</span>
            </Button>
          )}
          {onImport && (
            <Button variant="outline" size="sm" onClick={onImport} className="h-9 gap-1.5 border-border">
              <Upload className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="hidden sm:inline">Import</span>
            </Button>
          )}
          {onExport && (
            <Button variant="outline" size="sm" onClick={onExport} className="h-9 gap-1.5 border-border">
              <Download className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          )}
          {onAdd && (
            <Button size="sm" onClick={onAdd} className="h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-xs">
              <Plus className="h-4 w-4" />
              <span>Create Entry</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
