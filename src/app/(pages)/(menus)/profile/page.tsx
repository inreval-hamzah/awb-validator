// src/app/(pages)/(menus)/profile/page.tsx
import { Suspense } from "react";
import { PROFILE_TEXTS } from "./_constants";
import DesktopProfileView from "./_components/desktop";
import MobileProfileView from "./_components/mobile";

export const metadata = {
  title: "Operator Security Node Profile",
  description: "Secure cryptographic terminal profile management grid for Inreval.",
};

export default async function ProfilePage() {
  return (
    <div className="w-full space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-2xl font-black tracking-tight text-foreground">{PROFILE_TEXTS.title}</h1>
        <p className="text-xs text-muted-foreground mt-1">{PROFILE_TEXTS.subtitle}</p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 flex items-center justify-center text-xs font-mono text-muted-foreground">
            Calibrating node telemetry data...
          </div>
        }
      >
        <DesktopProfileView />
        <MobileProfileView />
      </Suspense>
    </div>
  );
}