// src/app/(pages)/(menus)/dashboard/page.tsx
import { Suspense } from "react";
import DesktopDashboardView from "./_components/desktop";
import MobileDashboardView from "./_components/mobile";

export const metadata = {
  title: "Warehouse Operations Dashboard",
  description: "Real-time metrics control grid for Inreval supply-chain validation nodes.",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground font-mono text-xs">
        Connecting grid telemetry nodes...
      </div>
    }>
      <DesktopDashboardView />
      <MobileDashboardView />
    </Suspense>
  );
}
