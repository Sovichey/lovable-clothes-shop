import type React from "react";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/context/cart-context";
import { ToastProvider } from "@/components/ui/toast";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AnimatedBackground } from "@/components/ui/animated-background";
import { PageTransition } from "@/components/ui/page-transition";
import { WishlistProvider } from "@/lib/context/wishlist-context";
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";

export const metadata: Metadata = {
  title: "Fashion Haven - Premium Clothing Store",
  description:
    "Discover premium clothing for the modern lifestyle. Quality, comfort, and style in every piece.",
  keywords: "clothing, fashion, premium, men, women, accessories",
  authors: [{ name: "Fashion Haven Team" }],
  openGraph: {
    title: "Fashion Haven - Premium Clothing Store",
    description: "Discover premium clothing for the modern lifestyle.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/favicon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/favicon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon.png" />
      </head>
      <body className="min-h-screen bg-white text-foreground antialiased">
        <CartProvider>
          <WishlistProvider>
            <ToastProvider>
              {/* Removed 'bg-background' from this div to ensure body's background is primary */}
              <div className="flex flex-col min-h-screen relative z-10">
                <Header />
                <main className="flex-1">
                  <div className="px-4 md:mx-[5%]">
                    <PageTransition>{children}</PageTransition>
                  </div>
                </main>
                <Footer />
                <ScrollToTopButton />
              </div>
            </ToastProvider>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
