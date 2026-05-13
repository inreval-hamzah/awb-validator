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
  className?: string; // Menyediakan celah untuk overwrite susunan grid-cols via props
}

// Variasi animasi kontainer utama (Memicu efek stagger beruntun)
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

// Variasi animasi per item kartu dengan efek bouncy spring yang eye-catchy
const cardVariants = {
  hidden: { opacity: 0, y: 25, scale: 0.95 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { 
      type: "spring", 
      stiffness: 260, 
      damping: 18 
    } 
  },
} as const;

export default function Stats({ items, className }: StatsProps) {
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={cn(
        // Default layout grid jika props className tidak diisi
        "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 w-full",
        className
      )}
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        
        return (
          <motion.div
            key={idx}
            variants={cardVariants}
            whileHover={{ 
              y: -5, 
              scale: 1.02,
              transition: { duration: 0.2, ease: "easeOut" }
            }}
            whileTap={{ scale: 0.98 }}
            className="group cursor-pointer"
          >
            <Card className="relative overflow-hidden border-border bg-card/60 backdrop-blur-xs shadow-xs transition-all duration-300 group-hover:shadow-lg group-hover:border-primary/30 group-hover:bg-card">
              
              {/* Ornamen visual gradien halus saat di-hover (Eye Catchy Background Layer) */}
              <div className="absolute inset-0 bg-linear-to-br from-primary/0 via-primary/0 to-primary/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <CardContent className="p-4 space-y-3">
                {/* Atas: Label & Kontainer Ikon dengan Efek Glow */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground/90 group-hover:text-foreground transition-colors duration-300">
                    {item.label}
                  </span>
                  
                  {/* Badge Pembungkus Ikon */}
                  <div className="p-2 rounded-xl bg-muted/50 border border-border/40 group-hover:border-primary/20 group-hover:bg-primary/5 transition-all duration-300 shadow-2xs">
                    <Icon className={cn(
                      "h-4 w-4 transition-transform duration-500 group-hover:rotate-12",
                      item.colorClass || "text-muted-foreground"
                    )} />
                  </div>
                </div>

                {/* Bawah: Nilai Angka Metrik Utama */}
                <div className="space-y-0.5">
                  <div className="text-2xl md:text-3xl font-black text-foreground tracking-tight tabular-nums group-hover:text-primary transition-colors duration-300">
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