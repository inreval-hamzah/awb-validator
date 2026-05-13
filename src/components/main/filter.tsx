"use client";

import { FilterX, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    <div className="w-full flex items-center justify-between p-3 rounded-xl border border-border bg-card/50 backdrop-blur-xs gap-4 overflow-x-auto">
      <div className="flex items-center gap-3 min-w-max">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Filters</span>
        </div>

        {/* Filter Status */}
        <Select value={selectedStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="w-40 h-8 text-xs bg-background border-border">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent className="bg-card border border-border text-xs">
            <SelectItem value="ALL">All Status</SelectItem>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Filter Vendor */}
        <Select value={selectedVendor} onValueChange={onVendorChange}>
          <SelectTrigger className="w-44 h-8 text-xs bg-background border-border">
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

      {hasActiveFilter && (
        <Button size="sm" variant="ghost" onClick={onReset} className="h-8 gap-1.5 text-xs text-destructive hover:bg-destructive/10">
          <FilterX className="h-3.5 w-3.5" />
          Clear Filters
        </Button>
      )}
    </div>
  );
}
