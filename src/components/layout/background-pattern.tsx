"use client";

import { useApp } from "@/providers/app-provider";
import { cn } from "@/lib/utils";

export function BackgroundPattern() {
  const { isBlurred } = useApp();

  return (
    <div className={cn(
      "fixed inset-0 -z-50 pointer-events-none transition-all duration-700",
      isBlurred ? "opacity-30 scale-[1.02]" : "opacity-100",
      // CSS Dots Grid Pattern
      "bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:24px_24px]"
    )} />
  );
}