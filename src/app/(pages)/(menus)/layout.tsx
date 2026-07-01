"use client";

import * as React from "react";
import { useApp } from "@/providers/app-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { MobileTopBar } from "@/components/layout/mobile/top";
import { MobileBottomNav } from "@/components/layout/mobile/bottom";
import { Menus } from "@/components/layout/mobile/menus";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export default function MenusLayout({ children }: { children: React.ReactNode }) {
  const { isMobile } = useApp();
  const [isMenuOpen, setIsMenuOpen] = React.useState<boolean>(false);

  if (isMobile) {
    return (
      <div className="relative flex h-[100dvh] flex-col bg-background select-none overflow-hidden">
        <MobileTopBar />
        {/* Konten Mobile: h-[calc(100dvh-56px-56px)] */}
        <main className="flex-1 overflow-y-auto w-full px-4 py-4">
          {children}
        </main>
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setIsMenuOpen(false)} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" />
              <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 220 }} className="fixed inset-x-0 bottom-0 z-40 flex flex-col max-h-[75vh] bg-background rounded-t-[2rem] border-t border-border shadow-2xl pb-14 overflow-hidden">
                <div className="w-full flex justify-center pt-3 shrink-0"><div className="w-12 h-1.5 bg-muted rounded-full" /></div>
                <div className="flex items-center justify-between px-6 py-3 border-b border-border/40">
                  <h3 className="text-sm font-black text-foreground">Menu Operasional</h3>
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 rounded-full bg-secondary text-muted-foreground"><X className="w-4 h-4" /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-5"><Menus onClose={() => setIsMenuOpen(false)} /></div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
        <MobileBottomNav onMenuClick={() => setIsMenuOpen(!isMenuOpen)} onHomeClick={() => setIsMenuOpen(false)} isMenuOpen={isMenuOpen} />
      </div>
    );
  }

  return (
    <div className="relative flex h-[100dvh] flex-col bg-background overflow-hidden">
      <Navbar />
      {/* 
        Main Content Desktop:
        Tinggi dihitung presisi: 100vh - Navbar(72px) - Footer(56px) = 128px total statis
      */}
      <main className="flex-1 w-full overflow-y-auto scroll-smooth">
        <div className="mx-auto max-w-7xl px-8 py-6 h-full">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}