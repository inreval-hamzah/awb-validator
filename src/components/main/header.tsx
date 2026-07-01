"use client";

import * as React from "react";
import { Search, Plus, RefreshCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title: string;
  onRefresh: () => void;
  onAdd: () => void;
  onSearchChange?: (value: string) => void;
  isFilterOpen?: boolean;
  onToggleFilter?: () => void;
  onSearch?: (value: string) => void;
  className?: string;
}

export default function Header({
  title,
  onRefresh,
  onAdd,
  onSearchChange,
  isFilterOpen,
  onToggleFilter,
  onSearch,
  className,
}: HeaderProps) {
  return (
    <header className={cn(
      "sticky top-0 z-20 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border/40 px-6 py-4",
      className
    )}>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-black tracking-tight text-foreground">{title}</h1>

        <div className="flex items-center gap-2">
          {/* Search Input */}
          {(onSearch || onSearchChange) && (
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari..."
                className="pl-9 h-9 w-full"
                onChange={(e) => {
                  if (onSearch) onSearch(e.target.value);
                  if (onSearchChange) onSearchChange(e.target.value);
                }}
              />
            </div>
          )}

          {/* Action Buttons */}
          <Button variant="outline" size="icon" onClick={onRefresh} title="Refresh">
            <RefreshCcw className="h-4 w-4" />
          </Button>

          {onToggleFilter && (
            <Button 
              variant={isFilterOpen ? "default" : "outline"} 
              size="icon" 
              onClick={onToggleFilter}
              title="Toggle Filter"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          )}

          <Button onClick={onAdd} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah
          </Button>
        </div>
      </div>
    </header>
  );
}