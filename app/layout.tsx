import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Nav from "@/components/ui/Nav";
import Cursor from "@/components/ui/Cursor";
import RouteProgress from "@/components/ui/RouteProgress";
import AppLoader from "@/components/ui/AppLoader";
import AudioHUDLoader from "@/components/audio/AudioHUDLoader";
import ScrollProvider from "@/components/scroll/ScrollProvider";

/* Primary typeface (UX spec sec 7): Satoshi was dropped — it's become the
   new Inter, overused across portfolios. Geist is free, self-hosted by
   Next at build time (no external requests, no license cost), and reads
   as a deliberate engineering choice rather than a template default. */
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dominik Pawlikowski — I map complexity into products people understand",
  description:
    "Senior Frontend & Product Engineer. 10 years building AI platforms, real-time systems, fintech products and enterprise software.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={geist.variable}>
      <body suppressHydrationWarning>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <RouteProgress />
        <AppLoader />
        <AudioHUDLoader />
        <Cursor />
        <ScrollProvider>
          <Nav />
          {children}
        </ScrollProvider>
      </body>
    </html>
  );
}
