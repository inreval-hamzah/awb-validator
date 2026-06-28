"use client";

import { SlidersHorizontal, FilterX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface ManifestFilterProps {
  search: string;
  onSearchChange: (v: string) => void;
  vendorId: string;
  onVendorChange: (v: string) => void;
  dateFrom: string;
  onDateFromChange: (v: string) => void;
  dateTo: string;
  onDateToChange: (v: string) => void;
  vendors: { id: string; name: string }[];
  onReset: () => void;
}

export function ManifestFilterBar({
  search, onSearchChange,
  vendorId, onVendorChange,
  dateFrom, onDateFromChange,
  dateTo, onDateToChange,
  vendors,
  onReset,
}: ManifestFilterProps) {
  const hasFilter = search || vendorId || dateFrom || dateTo;

  return (
    <div className="w-full flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border bg-card/50 backdrop-blur-xs">
      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Filters</span>
      </div>

      <Input
        placeholder="Cari kode manifest, kurir, plat..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="h-8 w-full sm:max-w-xs text-xs bg-background border-border"
      />

      <Select value={vendorId || "all"} onValueChange={(v) => onVendorChange(v === "all" ? "" : v)}>
        <SelectTrigger className="h-8 w-44 text-xs bg-background border-border">
          <SelectValue placeholder="Semua Ekspedisi" />
        </SelectTrigger>
        <SelectContent className="bg-card border border-border text-xs">
          <SelectItem value="all">Semua Ekspedisi</SelectItem>
          {vendors.map((v) => (
            <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={dateFrom}
          onChange={(e) => onDateFromChange(e.target.value)}
          className="h-8 w-36 text-xs bg-background border-border"
        />
        <span className="text-xs text-muted-foreground">s/d</span>
        <Input
          type="date"
          value={dateTo}
          onChange={(e) => onDateToChange(e.target.value)}
          className="h-8 w-36 text-xs bg-background border-border"
        />
      </div>

      {hasFilter && (
        <Button
          size="sm"
          variant="ghost"
          onClick={onReset}
          className="h-8 gap-1.5 text-xs text-destructive hover:bg-destructive/10"
        >
          <FilterX className="h-3.5 w-3.5" />
          Reset
        </Button>
      )}
    </div>
  );
}
