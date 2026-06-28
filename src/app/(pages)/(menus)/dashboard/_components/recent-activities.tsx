"use client";

import { motion } from "framer-motion";
import { Clock, CheckCircle2, ArrowRightCircle, PackageSearch } from "lucide-react";
import { ActivityLog } from "../_types";

export function RecentActivities({ activities }: { activities: ActivityLog[] }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="flex h-[300px] flex-col items-center justify-center text-sm text-muted-foreground border border-dashed rounded-xl border-border bg-muted/20">
        <PackageSearch className="h-10 w-10 mb-3 opacity-30" />
        <p>Belum ada aktivitas terekam.</p>
      </div>
    );
  }

  const getActorIcon = (actor: string) => {
    switch (actor) {
      case "ADMIN": return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case "DISPATCHER": return <ArrowRightCircle className="h-4 w-4 text-blue-500" />;
      default: return <Clock className="h-4 w-4 text-zinc-500" />;
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemAnim = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 }
  };

  return (
    <div className="h-[300px] overflow-y-auto pr-2 custom-scrollbar">
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
        {activities.map((log) => (
          <motion.div 
            key={log.id} 
            variants={itemAnim}
            className="flex gap-4 items-start p-3 rounded-xl hover:bg-muted/50 transition-colors border border-transparent hover:border-border"
          >
            {/* Avatar / Icon */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background border border-border shadow-xs">
              {getActorIcon(log.actor)}
            </div>
            
            {/* Content */}
            <div className="flex-1 space-y-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                Resi <span className="font-mono bg-muted px-1.5 py-0.5 rounded-md text-xs">{log.awbNumber}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{log.userName}</span> 
                {log.newStatus === "READY_TO_SHIP" ? " meregistrasi (inbound)" : " menyerahkan ke kurir (dispatch)"}.
              </p>
              {log.notes && (
                <p className="text-[10px] text-muted-foreground italic mt-1 bg-muted/30 p-1.5 rounded-md border border-border/50 inline-block">
                  "{log.notes}"
                </p>
              )}
            </div>

            {/* Time */}
            <div className="shrink-0 text-right">
              <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-1 rounded-full uppercase tracking-wider">
                {new Date(log.createdAt).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
