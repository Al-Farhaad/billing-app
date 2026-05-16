import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { InstallBanner } from "@/components/layout/InstallBanner";
import { Providers } from "@/components/layout/Providers";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} Invoice Manager`,
  description: "Digital invoice management for Milad Dairy",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#16a34a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${poppins.variable}`}>
      <body className="min-h-full bg-slate-50 text-slate-950">
        <Providers>
          <InstallBanner />
          {children}
        </Providers>
      </body>
    </html>
  );
}
