"use client";

import { FilterX, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterProps {
  statusOptions: FilterOption[];
  vendorOptions: FilterOption[];
  selectedStatus: string;
  selectedVendor: string;
  onStatusChange: (val: string) => void;
  onVendorChange: (val: string) => void;
  onReset: () => void;
}

export default function Filter({
  statusOptions,
  vendorOptions,
  selectedStatus,
  selectedVendor,
  onStatusChange,
  onVendorChange,
  onReset
}: FilterProps) {
  const hasActiveFilter = selectedStatus !== "ALL" || selectedVendor !== "ALL";

  return (
    <div className="w-full flex items-center justify-between p-3 rounded-xl border border-border bg-card shadow-sm gap-4 overflow-x-auto transition-all">
      <div className="flex items-center gap-4 min-w-max">
        {/* Label Filter */}
        <div className="flex items-center gap-2 px-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Filters</span>
        </div>

        {/* Separator */}
        <div className="w-[1px] h-6 bg-border" />

        {/* Filter Status */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase hidden sm:block">Status</span>
          <Select value={selectedStatus} onValueChange={onStatusChange}>
            <SelectTrigger className="w-40 h-8 text-xs bg-background border-border hover:border-primary/50 transition-colors">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="bg-card border border-border text-xs">
              <SelectItem value="ALL">All Status</SelectItem>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Filter Vendor */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase hidden sm:block">Vendor</span>
          <Select value={selectedVendor} onValueChange={onVendorChange}>
            <SelectTrigger className="w-44 h-8 text-xs bg-background border-border hover:border-primary/50 transition-colors">
              <SelectValue placeholder="All Vendors" />
            </SelectTrigger>
            <SelectContent className="bg-card border border-border text-xs">
              <SelectItem value="ALL">All Vendors</SelectItem>
              {vendorOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tombol Reset (Hanya muncul jika filter aktif) */}
      {hasActiveFilter && (
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={onReset} 
          className="h-8 gap-1.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <FilterX className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  );
}