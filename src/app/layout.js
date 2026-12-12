import localFont from "next/font/local";
import "./globals.css";
import { themeInitScript, THEME_COLORS } from "@/lib/theme";
import AuthSync from "@/components/AuthSync";

// Font disimpan di proyek: versi next/font/google mengunduh dari Google tiap build dan bisa menggagalkan deploy
const figtree = localFont({
  src: "../fonts/figtree-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-figtree",
});

export const metadata = {
  title: "FinTrack - Kelola Keuanganmu",
  description: "Aplikasi pencatat pengeluaran harian yang modern dan mudah digunakan.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FinTrack",
  },
  icons: {
    icon: "/icons/icon-192x192.png",
    apple: "/icons/icon-192x192.png",
  },
};

export const viewport = {
  themeColor: THEME_COLORS.light,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Next hanya menulis versi tanpa awalan "apple-"; iOS lama masih butuh yang ini */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className={`${figtree.variable} bg-page font-sans text-ink tabular-nums antialiased`}>
        <AuthSync />
        {children}
      </body>
    </html>
  );
}
