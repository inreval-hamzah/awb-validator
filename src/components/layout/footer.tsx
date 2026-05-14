export default function Footer() {
  return (
    <footer className="sticky bottom-0 z-40 border-t border-border/40 bg-background shrink-0">
      <div className="flex w-full px-4 md:px-6 antialiased h-14 items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5 font-bold text-foreground">
          <span>AWB</span> <span className="text-primary font-normal">Validator</span>
          <span className="text-[10px] text-muted-foreground font-normal border-l border-border pl-2">© {new Date().getFullYear()} Inreval</span>
        </div>
        <p className="hidden sm:block text-[11px] font-medium">Sistem validasi operasional & handover logistik hub cerdas.</p>
      </div>
    </footer>
  );
}
