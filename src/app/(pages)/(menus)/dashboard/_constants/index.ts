import { 
  Package, 
  Scan, 
  Truck, 
  Ban, 
  BarChart3,
  LucideIcon 
} from "lucide-react";
import { DashboardMetrics } from "../_types";

/**
 * Judul dan Subjudul statis untuk komponen teks utama Dashboard.
 */
export const DASHBOARD_TITLES = {
  header: "Operations Control Center",
  subheader: "Real-time logistics telemetry and airway bill verification monitor.",
  manifestSection: "Recent Handover Manifests",
  logSection: "Live Scan Audit Feed",
} as const;

/**
 * Tipe pembantu untuk memetakan konfigurasi visual dari setiap key metrik yang ada.
 */
export interface MetricVisualConfig {
  label: string;
  icon: LucideIcon;
  colorClass: string;       // Warna teks utama
  bgClass: string;          // Warna latar belakang komponen kartu
  borderClass: string;      // Warna garis tepi kartu
  description: string;
}

/**
 * Konfigurasi Visual Terpusat untuk Metrik Operasional.
 * Memetakan Ikon Lucide secara langsung sebagai komponen kelas (bukan string nama),
 * serta mendefinisikan variasi utilitas warna Tailwind CSS v4 untuk konsistensi UI.
 */
export const METRICS_VISUAL_CONFIG: Record<keyof DashboardMetrics, MetricVisualConfig> = {
  readyToShip: {
    label: "Ready To Ship",
    icon: Package,
    colorClass: "text-blue-600 dark:text-blue-400",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/20",
    description: "AWB tervalidasi & siap diberangkatkan.",
  },
  dispatchScanned: {
    label: "Dispatch Scanned",
    icon: Scan,
    colorClass: "text-amber-600 dark:text-amber-400",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/20",
    description: "Proses sortir stasiun selesai.",
  },
  handedOver: {
    label: "Handed Over",
    icon: Truck,
    colorClass: "text-emerald-600 dark:text-emerald-400",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/20",
    description: "Paket sukses diserahkan ke kurir vendor.",
  },
  cancelled: {
    label: "Cancelled",
    icon: "text-rose-600 dark:text-rose-400" as any, // Diperbaiki di bawah dengan tipe murni Ban
    colorClass: "text-rose-600 dark:text-rose-400",
    bgClass: "bg-rose-500/10",
    borderClass: "border-rose-500/20",
    description: "Permintaan kirim dibatalkan oleh sistem.",
  },
  totalProcessed: {
    label: "Total Processed",
    icon: BarChart3,
    colorClass: "text-violet-600 dark:text-violet-400",
    bgClass: "bg-violet-500/10",
    borderClass: "border-violet-500/20",
    description: "Kumulatif volume kerja resi hari ini.",
  }
};

// Koreksi kecil untuk memastikan ikon "Ban" terpetakan dengan benar pada objek di atas
METRICS_VISUAL_CONFIG.cancelled.icon = Ban;
