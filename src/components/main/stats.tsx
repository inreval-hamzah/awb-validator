"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatItem {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  colorClass?: string;
}

interface StatsProps {
  items: StatItem[];
  className?: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.98 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 20 } 
  },
} as const;

export default function Stats({ items, className }: StatsProps) {
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={cn(
        "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 w-full",
        className
      )}
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        
        return (
          <motion.div
            key={idx}
            variants={cardVariants}
            whileHover={{ y: -2 }}
            className="group"
          >
            <Card className="relative overflow-hidden bg-card border border-border shadow-sm transition-all duration-300 hover:border-primary/50 hover:shadow-md h-full">
              
              <CardContent className="p-4 flex flex-col justify-between h-full space-y-4">
                {/* Header: Label & Icon */}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                    {item.label}
                  </span>
                  
                  <div className={cn(
                    "p-1.5 rounded-lg border border-border/50",
                    "group-hover:bg-primary/10 group-hover:border-primary/20 transition-all"
                  )}>
                    <Icon className={cn(
                      "h-3.5 w-3.5",
                      item.colorClass || "text-muted-foreground"
                    )} />
                  </div>
                </div>

                {/* Body: Metric Value */}
                <div className="space-y-0.5">
                  <div className="text-2xl font-black text-foreground tracking-tight tabular-nums">
                    {typeof item.value === "number" ? item.value.toLocaleString("id-ID") : item.value}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}