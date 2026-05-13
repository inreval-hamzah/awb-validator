import { Suspense } from "react";
import DesktopLoginView from "./_components/desktop";
import MobileLoginView from "./_components/mobile";

export default function LoginPage() {
  return (
    // Membungkus halaman dengan Suspense untuk mengisolasi pembacaan useSearchParams() saat proses build
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground font-mono text-xs">
        Loading gateway secure nodes...
      </div>
    }>
      <DesktopLoginView />
      <MobileLoginView />
    </Suspense>
  );
}
