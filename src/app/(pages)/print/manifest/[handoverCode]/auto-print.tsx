"use client";

import { useEffect } from "react";

export function AutoPrint() {
  useEffect(() => {
    // Memberikan waktu agar barcode dan font termuat sebelum dialog print muncul
    const timer = setTimeout(() => {
      window.print();
    }, 500);

    // Mendaftarkan event pada tombol print manual jika ditekan lagi
    const btn = document.getElementById("print-btn");
    if (btn) {
      btn.onclick = () => window.print();
    }

    return () => clearTimeout(timer);
  }, []);

  return null;
}
