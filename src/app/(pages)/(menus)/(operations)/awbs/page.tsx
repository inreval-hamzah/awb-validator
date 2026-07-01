"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import DesktopView from "./_components/desktop/page";
import MobileScannerView from "./_components/mobile/page";

export default function AwbsPage() {
  const isMobile = useIsMobile();

  if (isMobile === undefined) return null; // Mencegah hydration mismatch

  return isMobile ? <MobileScannerView /> : <DesktopView />;
}
