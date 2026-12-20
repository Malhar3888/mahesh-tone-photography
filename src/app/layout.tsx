import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import { GoogleAnalytics } from "@/components/shared/google-analytics";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wedding Photographer in Satara | Mahesh Tone Photography",
  description:
    "Looking for a wedding photographer in Satara? Mahesh Tone Photography brings 28 years of experience in wedding photography, cinematic wedding videos and family occasions. Contact us to capture your special moments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen bg-[#FAF9F6] text-[#262626] antialiased selection:bg-[#A58B70]/20 selection:text-[#262626]">
        {children}
        <Toaster position="top-right" richColors closeButton />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
