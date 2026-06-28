"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { StatusDistribution } from "../../_types";

const COLORS: Record<string, string> = {
  READY_TO_SHIP: "#3b82f6", // blue
  HANDED_OVER: "#10b981",   // emerald
  DELIVERED: "#8b5cf6",     // violet
  FAILED: "#ef4444",        // red
};

export function StatusDonut({ data }: { data: StatusDistribution[] }) {
  const chartData = useMemo(() => data || [], [data]);

  if (chartData.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground border border-dashed rounded-xl border-border bg-muted/20">
        Belum ada data distribusi status.
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="45%"
            innerRadius={70}
            outerRadius={100}
            paddingAngle={5}
            dataKey="count"
            nameKey="status"
            animationDuration={1000}
            animationEasing="ease-out"
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={COLORS[entry.status] || `hsl(${index * 40}, 70%, 50%)`} 
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value, name) => [value, (name as string).replace(/_/g, ' ')]}
            contentStyle={{ 
              backgroundColor: "hsl(var(--card))", 
              borderRadius: "12px", 
              border: "1px solid hsl(var(--border))",
              color: "hsl(var(--foreground))",
              fontWeight: "bold"
            }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            formatter={(value) => <span className="text-xs font-semibold text-foreground ml-1">{value.replace(/_/g, ' ')}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
