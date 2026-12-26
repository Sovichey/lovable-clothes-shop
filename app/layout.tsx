import type React from "react";
import { Suspense } from "react";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/context/cart-context";
import { ToastProvider } from "@/components/ui/toast";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AnimatedBackground } from "@/components/ui/animated-background";
import { PageTransition } from "@/components/ui/page-transition";
import { WishlistProvider } from "@/lib/context/wishlist-context";
import { CurrencyProvider } from "@/lib/context/currency-context";
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { PageTitle } from "@/components/layout/page-title";
import { SiteBreadcrumb } from "@/components/layout/site-breadcrumb";

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Fashion Haven",
    template: "Fashion Haven | %s",
  },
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
        <link rel="icon" type="image/png" href="/brand/fashion-haven-logo-2.png" />
        <link rel="apple-touch-icon" href="/brand/fashion-haven-logo-2.png" />
      </head>
      <body className={`${jost.variable} min-h-screen bg-white text-foreground antialiased`}>
        <PageTitle />
        <CartProvider>
          <WishlistProvider>
            <CurrencyProvider>
              <ToastProvider>
                {/* Removed 'bg-background' from this div to ensure body's background is primary */}
                <div className="relative z-10 flex min-h-screen w-full min-w-0 flex-col">
                  <AnnouncementBar />
                  <Header />
                  <Suspense fallback={null}>
                    <SiteBreadcrumb />
                  </Suspense>
                  <main className="w-full min-w-0 flex-1 min-h-[calc(100vh-4rem)]">
                    <div className="box-border w-full min-w-0 px-4 md:mx-[5%] md:w-[90%]">
                      <PageTransition>{children}</PageTransition>
                    </div>
                  </main>
                  <Footer />
                  <ScrollToTopButton />
                </div>
              </ToastProvider>
            </CurrencyProvider>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
