"use client";

import { SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface VendorFilterProps {
  search: string;
  setSearch: (val: string) => void;
  isActive: string;
  setIsActive: (val: string) => void;
}

export function VendorFilter({ search, setSearch, isActive, setIsActive }: VendorFilterProps) {
  return (
    <div className="w-full flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border bg-card/50 backdrop-blur-xs">
      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Filters</span>
      </div>
      <Input
        placeholder="Cari nama vendor..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-8 w-full sm:max-w-xs text-xs bg-background border-border"
      />
      <Select value={isActive} onValueChange={setIsActive}>
        <SelectTrigger className="h-8 w-40 text-xs bg-background border-border">
          <SelectValue placeholder="Semua Status" />
        </SelectTrigger>
        <SelectContent className="bg-card border border-border text-xs">
          <SelectItem value="all">Semua Status</SelectItem>
          <SelectItem value="true">Aktif</SelectItem>
          <SelectItem value="false">Nonaktif</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
