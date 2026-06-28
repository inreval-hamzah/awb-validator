"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  delay?: number;
  colorClass?: string;
}

export function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  subtitle, 
  trend, 
  trendValue, 
  delay = 0,
  colorClass = "text-primary"
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow group"
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-primary/5 to-transparent opacity-50 group-hover:scale-110 transition-transform duration-500" />
      
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-black tracking-tight text-foreground">{value}</h3>
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">
              {trendValue && (
                <span className={`mr-1 font-semibold ${trend === 'up' ? 'text-emerald-500' : trend === 'down' ? 'text-destructive' : 'text-zinc-500'}`}>
                  {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•'} {trendValue}
                </span>
              )}
              {subtitle}
            </p>
          )}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-muted ${colorClass}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
}
