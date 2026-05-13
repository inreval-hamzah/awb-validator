import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import { ThemeProvider } from "@/providers/theme";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://inreval.com"),

  title: {
    default: "Inreval | AWB Validator",
    template: "%s | Inreval",
  },

  description:
    "Realtime AWB validation and handover management system for warehouse and dispatcher operations. Optimize your logistics tracking today.",

  applicationName: "Inreval",

  keywords: [
    "awb",
    "awb validator",
    "cek resi otomatis",
    "resi",
    "logistics",
    "warehouse management",
    "handover system",
    "dispatcher tool",
    "tracking shipment",
    "supply chain",
  ],

  authors: [
    {
      name: "Inreval Team",
      url: "https://inreval.com",
    },
  ],

  creator: "Inreval",
  publisher: "Inreval",

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en",
      "id-ID": "/id",
    },
  },

  openGraph: {
    title: "Inreval | AWB Validator",
    description:
      "Realtime AWB validation and handover management system for warehouse and dispatcher operations.",
    url: "https://inreval.com",
    siteName: "Inreval",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Inreval AWB Validator Dashboard",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Inreval | AWB Validator",
    description:
      "Realtime AWB validation and handover management system for warehouse and dispatcher operations.",
    creator: "@inreval",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },

  manifest: "/site.webmanifest",
  
  category: "technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: "#ffffff",
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: "#09090b",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={150}>
            {children}
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
