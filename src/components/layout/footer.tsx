export default function Footer() {
  return (
    <footer className="w-full border-t border-border/40 bg-card/20 py-5 mt-auto backdrop-blur-xs text-center">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-muted-foreground">
        <div>
          &copy; {new Date().getFullYear()} <span className="font-semibold text-foreground">Inreval Operations</span>. All rights reserved.
        </div>
        <div className="flex items-center gap-4 font-mono">
          <span>Sys-Ver: <span className="text-foreground font-bold">1.0.0-Live</span></span>
          <span className="hidden sm:inline text-border/80">|</span>
          <span>Node Execution: <span className="text-emerald-500 font-bold">Secure ACID Sync</span></span>
        </div>
      </div>
    </footer>
  );
}
