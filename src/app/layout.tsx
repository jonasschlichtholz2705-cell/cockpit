import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Schrift wie im Pro-Design der alten App: Inter überall
const inter = Inter({ variable: "--font-text", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cockpit",
  description: "Cockpit von Jonas: Umsatz, Termine und Akquise aus Elite Call und Team-App",
  applicationName: "Cockpit",
  appleWebApp: { capable: true, title: "Cockpit", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0709",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
