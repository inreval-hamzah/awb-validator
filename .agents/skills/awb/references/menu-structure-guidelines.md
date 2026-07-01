# Standar Pengembangan Fitur (Menu)

Dokumen ini berfungsi sebagai "kontrak" arsitektur untuk menjaga konsistensi kode, kemudahan *maintenance*, dan performa aplikasi, khususnya dalam konte konteks Next.js dan optimasi untuk perangkat **Zebra TC-26**.

## 1. Struktur Direktori (Colocation Pattern)

Setiap menu baru harus mengikuti struktur direktori di bawah `src/app/(pages)/(menus)/[nama-fitur]/`:

| Folder / File | Deskripsi & Fungsi |
| --- | --- |
| `page.tsx` | **Orchestrator.** Hanya berisi layout dan integrasi hook/komponen. Dilarang menaruh logika bisnis mentah di sini. |
| `_components/` | Komponen UI spesifik fitur (e.g., `desktop/`, `mobile/`). Gunakan *barrel export* (`index.ts`). |
| `_modals/` | Komponen Dialog/Popup untuk input/edit data. |
| `_services/` | **Data Layer.** Berisi fungsi `fetch` ke API. *Single source of truth* untuk mutasi data. |
| `_hooks/` | **Logic Layer.** *Custom hooks* untuk manajemen state (`useState`, `useEffect`, `react-query`). |
| `_types/` | **Type Definitions.** Interface TypeScript untuk model data (sesuai API response). |
| `_constants/` | **Config.** Hardcoded values (Filter options, messages, config object). |

## 2. Aturan Styling & CSS

* **Tailwind CSS:** Gunakan *utility-first classes*. Dilarang menggunakan CSS Modules terpisah kecuali untuk animasi yang sangat kompleks.
* **Fungsi `cn()`:** Selalu gunakan helper `import { cn } from "@/lib/utils"` untuk menggabungkan class conditionally.
* **State Styling:** Hindari *hover-only* styling karena perangkat Zebra TC-26 adalah *touch-screen* (tidak ada kursor mouse). Fokus pada state `:active`, `:focus-visible`, dan `:disabled`.

## 3. Optimasi Perangkat: Zebra TC-26

Zebra TC-26 memiliki layar 5-inci (720x1280). Ini adalah *mobile-first constraint*:

* **Touch Targets:** Pastikan semua tombol memiliki ukuran minimal `h-10 w-10` atau setara `44px` untuk kemudahan tap dengan jari.
* **Viewport Handling:**
    * Gunakan `viewport` meta tag yang tepat.
    * Hindari elemen yang keluar dari lebar layar (*horizontal scroll* yang tidak disengaja).
* **Input Handling:**
    * Gunakan tipe input yang sesuai (`type="number"`, `type="email"`) untuk memicu *virtual keyboard* yang tepat pada Android Zebra.
    * Hindari *dropdown* yang terlalu panjang dan sulit di-*scroll* dengan jari. Gunakan *Searchable Select* jika opsi > 10.
* **Contrast:** Karena lingkungan kerja gudang sering kali memiliki pencahayaan ekstrem (sangat terang atau gelap), pastikan kontras teks terhadap background tinggi (gunakan standar WCAG AA).

## 4. Best Practices Next.js

* **Server vs Client:** Gunakan `'use client'` hanya di *top-level* komponen yang membutuhkan state/hook. Komponen kecil (button, badge) sebaiknya menjadi Server Components (tanpa `'use client'`) jika memungkinkan.
* **Data Fetching:**
    * Gunakan `fetch` dengan standar JSON:API.
    * Selalu gunakan `try/catch` dan *error handling* yang mengirim feedback ke `sonner` (Toast).
* **Barrel Exports (`index.ts`):** Gunakan file `index.ts` di folder `_components` agar import di `page.tsx` menjadi bersih:
```typescript
// Contoh:
import { UserTable } from "./_components/desktop";
```

## 5. Alur Kerja (Workflow) saat Membuat Fitur Baru

1. **Definisikan Tipe:** Tulis `_types/feature.types.ts` terlebih dahulu.
2. **Buat Service:** Tulis `_services/feature.service.ts` untuk komunikasi API.
3. **Buat Hook:** Bungkus logika state di `_hooks/use-feature.ts`.
4. **UI Components:** Bangun komponen di `_components/` dan `_modals/`.
5. **Assemble:** Satukan di `page.tsx`.

---

### Contoh Visual Layout (Zebra TC-26)

* **Header:** Tinggi `h-14` atau `h-16`, harus memiliki *padding* yang cukup.
* **List/Datatable:** Gunakan card-view atau *mobile-friendly table*. Jangan paksa kolom desktop muncul di mobile. Sembunyikan kolom tidak esensial (`md:table-cell`).
* **Action Buttons:** Posisikan tombol penting (`Add`, `Submit`) di area yang mudah dijangkau jempol (area tengah bawah atau atas kanan).

---

*Dokumen ini adalah standar hidup. Jika ditemukan pola baru yang lebih efisien, dokumentasi ini harus diperbarui.*
