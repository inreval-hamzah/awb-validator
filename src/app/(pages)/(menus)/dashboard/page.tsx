import { Suspense } from "react";
import DesktopDashboard from "./_components/desktop";
import MobileDashboard from "./_components/mobile";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Operations Control Center | AWB Validator",
  description: "Real-time dashboard for warehouse AWB validator monitoring and logistics telemetry.",
};

export default function DashboardPage() {
  return (
    <main className="w-full max-w-7xl mx-auto p-4 md:p-6 space-y-6 antialiased">
      <Suspense fallback={<GlobalDashboardFallback />}>
        {/* Konten Desktop: Diaktifkan lewat instruksi utilitas kelas 'hidden lg:block' */}
        <DesktopDashboard />
        
        {/* Konten Mobile: Diaktifkan lewat instruksi utilitas kelas 'lg:hidden' */}
        <MobileDashboard />
      </Suspense>
    </main>
  );
}

/**
 * Komponen Fallback Global jika TanStack Query / React Suspense 
 * mendeteksi pemuatan chunk asinkronus pertama kali.
 */
function GlobalDashboardFallback() {
  return (
    <div className="w-full space-y-6 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48 bg-muted/60" />
          <Skeleton className="h-4 w-72 bg-muted/40" />
        </div>
        <Skeleton className="h-9 w-24 bg-muted/50" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl bg-muted/40" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-72 rounded-xl bg-muted/30" />
        <Skeleton className="h-72 rounded-xl bg-muted/30" />
      </div>
    </div>
  );
}
