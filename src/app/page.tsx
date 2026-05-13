// src/app/page.tsx

import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Truck,
  Warehouse,
} from "lucide-react"

export default function WelcomePage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.04)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <QrCode className="h-5 w-5" />
            </div>

            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-foreground">
                Inreval
              </span>
              <span className="text-[11px] text-muted-foreground">
                AWB Validation System
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Masuk
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-6 py-12 md:py-20">
        <div className="grid w-full grid-cols-1 items-center gap-14 lg:grid-cols-12">
          {/* Left Content */}
          <div className="flex flex-col space-y-7 text-center lg:col-span-7 lg:text-left">
            <div className="inline-flex items-center gap-2 self-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground lg:self-start">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Sistem Operasional Gudang Realtime
            </div>

            <div className="space-y-5">
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
                Sistem Validasi AWB
                <br className="hidden sm:inline" /> & Handover Barang
                Realtime
              </h1>

              <p className="mx-auto max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg lg:mx-0">
                Kelola proses scan resi, validasi pengiriman, dan handover
                kurir dalam satu dashboard terintegrasi untuk operasional gudang
                yang lebih cepat, akurat, dan terstruktur.
              </p>
            </div>

            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href="/dashboard"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90"
              >
                Mulai Scan AWB

                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="#fitur"
                className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3.5 text-base font-semibold text-card-foreground transition-colors hover:bg-muted"
              >
                Lihat Fitur
              </Link>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-4 pt-6 sm:grid-cols-4">
              <div className="rounded-2xl border border-border bg-card p-4 text-left">
                <p className="text-2xl font-bold tracking-tight">24K+</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  AWB Diproses
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 text-left">
                <p className="text-2xl font-bold tracking-tight">99.9%</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Validasi Akurat
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 text-left">
                <p className="text-2xl font-bold tracking-tight">Realtime</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Sinkronisasi Data
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 text-left">
                <p className="text-2xl font-bold tracking-tight">Audit</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Riwayat Lengkap
                </p>
              </div>
            </div>
          </div>

          {/* Right Scanner Mockup */}
          <div className="flex items-center justify-center lg:col-span-5">
            <div className="group relative w-full max-w-[400px] overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-2xl">
              {/* Scanner Laser */}
              <div className="pointer-events-none absolute left-0 z-10 h-[2px] w-full animate-scan bg-destructive opacity-80 shadow-[0_0_14px_#ef4444]" />

              {/* Glow */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-destructive/10 to-transparent" />

              {/* Top Header */}
              <div className="flex items-center justify-between border-b border-border pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
                    <Warehouse className="h-5 w-5 text-muted-foreground" />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Stasiun Aktif
                    </p>

                    <p className="text-sm font-bold text-foreground">
                      Gudang Utama Jakarta
                    </p>
                  </div>
                </div>

                <div className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-primary">
                  ONLINE
                </div>
              </div>

              {/* Scanner Preview */}
              <div className="my-6 flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-border bg-background">
                  <QrCode className="h-14 w-14 text-muted-foreground/60 stroke-[1.5]" />
                </div>

                <div className="mt-5 space-y-2">
                  <p className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
                    AWB-98327491-ID
                  </p>

                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    READY TO SHIP
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-border pt-5">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Aktivitas Hari Ini
                  </p>

                  <p className="mt-1 text-lg font-bold tracking-tight">
                    2,481 AWB
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
                  <PackageCheck className="h-4 w-4 text-primary" />

                  <span className="text-xs font-medium">
                    Sinkronisasi Aktif
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features */}
      <section
        id="fitur"
        className="border-t border-border/50 bg-muted/20 py-12"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold tracking-tight">
              Dirancang untuk Operasional Gudang Modern
            </h2>

            <p className="mt-3 text-sm text-muted-foreground">
              Fokus pada kecepatan scan, validasi data, dan kontrol handover
              barang secara realtime.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>

              <h3 className="text-sm font-bold text-foreground">
                Validasi Resi Otomatis
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Cegah resi ganda dan pastikan setiap AWB tervalidasi sebelum
                proses handover dilakukan.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted">
                <Truck className="h-5 w-5 text-primary" />
              </div>

              <h3 className="text-sm font-bold text-foreground">
                Sinkronisasi Handover Kurir
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Pantau proses serah terima barang dari gudang ke vendor kurir
                secara realtime dan terstruktur.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted">
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </div>

              <h3 className="text-sm font-bold text-foreground">
                Riwayat Aktivitas Lengkap
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Seluruh aktivitas scan dan handover tersimpan otomatis untuk
                kebutuhan audit operasional.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Inreval
            </p>

            <p className="text-xs text-muted-foreground">
              Sistem operasional validasi AWB dan handover barang.
            </p>
          </div>

          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Inreval. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  )
}