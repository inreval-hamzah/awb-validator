"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/providers/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { useIsMobile } from "@/hooks/use-mobile";

// 1. Buat Context khusus untuk mendistribusikan status viewport secara global
const ViewportContext = React.createContext<{ isMobile: boolean }>({ isMobile: false });

export const useViewport = () => React.useContext(ViewportContext);

interface AppProviderProps {
  children: React.ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  // 2. Inisialisasi QueryClient yang aman dari risiko re-instantiation pada Next.js Client Rendering
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // Cache default dianggap segar selama 5 menit
            gcTime: 1000 * 60 * 10,    // Garbage collection menghapus cache mati setelah 10 menit
            refetchOnWindowFocus: false, // Mencegah refetch agresif saat tab berganti fokus
            retry: 1, // Batas maksimal mencoba ulang jika request gagal
          },
        },
      })
  );

  // 3. Panggil hook pendeteksi breakpoint dari shadcn secara tunggal di root level
  const isMobile = useIsMobile();

  return (
    <QueryClientProvider client={queryClient}>
      <ViewportContext.Provider value={{ isMobile }}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={150}>
            {children}
            {/* Toaster diaktifkan di sini agar bisa dipanggil dari pages manapun */}
            <Toaster position="top-right" richColors closeButton />
          </TooltipProvider>
        </ThemeProvider>
      </ViewportContext.Provider>
    </QueryClientProvider>
  );
}
