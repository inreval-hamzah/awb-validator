"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface StatItem {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  colorClass?: string;
}

interface StatsProps {
  items: StatItem[];
}

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
} as const;

export default function Stats({ items }: StatsProps) {
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full"
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <motion.div key={idx} variants={itemVariants}>
            <Card className="border-border bg-card shadow-xs hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 p-4">
                <CardTitle className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </CardTitle>
                <Icon className={`h-4 w-4 ${item.colorClass || "text-muted-foreground"}`} />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-foreground tracking-tight">{item.value}</div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
