"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/providers/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { useIsMobile } from "@/hooks/use-mobile";

// Context Global
const AppContext = React.createContext<{ 
  isMobile: boolean; 
  isBlurred: boolean; 
  setIsBlurred: (val: boolean) => void;
} | undefined>(undefined);

export const useApp = () => {
  const context = React.useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 10, refetchOnWindowFocus: false, retry: 1 },
    },
  }));

  const isMobile = useIsMobile();
  const [isBlurred, setIsBlurred] = React.useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider value={{ isMobile, isBlurred, setIsBlurred }}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider delayDuration={150}>
            {children}
            <Toaster position="top-right" richColors closeButton />
          </TooltipProvider>
        </ThemeProvider>
      </AppContext.Provider>
    </QueryClientProvider>
  );
}