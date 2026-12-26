import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { HeroSection } from "@/components/sections/hero-section";
import { CategorySection } from "@/components/sections/category-section";
import { CategoryShortcuts } from "@/components/sections/category-shortcuts";
import { ProductScrollRail } from "@/components/sections/product-scroll-rail";
import { allProducts } from "@/lib/data/products";
import Link from "next/link";
import Image from "next/image";

// Keep the homepage callouts paired with products that fit their themes.
const featuredProductSlugs = [
  "womens-trench-coat",
  "mens-denim-jacket",
  "womens-blazer",
];
const featuredProducts = featuredProductSlugs
  .map((slug) => allProducts.find((product) => product.slug === slug))
  .filter((product): product is (typeof allProducts)[number] => Boolean(product));
const latestProducts = [...allProducts].sort((a, b) => b.id - a.id).slice(0, 5);
const discountProducts = allProducts
  .filter((product) => product.salePrice && product.salePrice < product.price)
  .slice(0, 5);
const highestDiscount = Math.max(
  0,
  ...discountProducts.map((product) =>
    Math.round(((product.price - product.salePrice!) / product.price) * 100),
  ),
);
const bestSellingProducts = [...allProducts]
  .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
  .slice(0, 5);

export default function HomePage() {
  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <HeroSection />

      {/* Circular category shortcuts */}
      <CategoryShortcuts />

      {/* Featured Products */}
      <section id="featured-products" className="container mx-auto scroll-mt-24 px-4 py-16">
        <h2 className="text-center font-bold uppercase tracking-[1px] text-lg mb-2">
          Featured Products
        </h2>
        <p className="text-center text-[#071F2A] max-w-2xl mx-auto mb-2 text-sm tracking-[0.6px]">
          Discover our handpicked selection of premium clothing items that
          define modern style and comfort.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 mt-9">
          {featuredProducts.map((product, idx) => (
            <div key={product.id} className="flex flex-col items-center">
              <div className="text-center font-bold uppercase tracking-[1px] text-lg mb-4">
                {
                  [
                    "NEW JETSET STYLE",
                    "FRESH SEASONAL STYLES",
                    "STYLISH WOMAN SEASON",
                  ][idx]
                }
              </div>
              <ProductCard product={product} />
              <a
                href="/products"
                className="mt-6 mb-3 text-sm text-[#071F2A] hover:underline text-center font-bold tracking-[0.6px] normal-case"
              >
                SHOP NOW
              </a>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button
            size="lg"
            className="text-xs bg-[#071F2A] text-white border border-[#071F2A] rounded-none hover:text-[#071F2A] hover:bg-transparent hover:border-[#071F2A] font-bold tracking-wide uppercase transition"
            asChild
          >
            <Link href="/products">View All Products</Link>
          </Button>
        </div>
      </section>

      {/* Discount picks */}
      <section id="sale-edit" className="container mx-auto scroll-mt-24 px-4 py-10 sm:py-16">
        <div className="relative left-1/2 w-screen -translate-x-1/2 bg-[#d01345] px-4 py-7 text-white sm:static sm:w-auto sm:translate-x-0 sm:px-7 sm:py-9 lg:px-9">
          <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[2px] text-white/80">
                The sale edit
              </p>
              <h2 className="text-3xl font-bold uppercase leading-[0.95] tracking-[1px] sm:text-5xl lg:text-6xl">
                Up to {highestDiscount}% off
              </h2>
              <p className="mt-3 text-xs font-medium uppercase tracking-[1.5px] text-white/90 sm:text-sm">
                Special prices on selected styles
              </p>
            </div>
            <Button
              size="lg"
              className="w-fit shrink-0 rounded-none border border-white bg-white text-xs font-bold tracking-wide text-[#d01345] transition hover:bg-transparent hover:text-white"
              asChild
            >
              <Link href="/discounts">SHOP ALL DISCOUNTS</Link>
            </Button>
          </div>
          <ProductScrollRail
            products={discountProducts}
            lightProgress
            insetMobile
            equalCardHeight
          />
        </div>
      </section>

      {/* Latest Drops */}
      <section id="latest-drops" className="container mx-auto scroll-mt-24 px-4 py-16">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold uppercase leading-none tracking-[1px] sm:text-3xl lg:text-4xl">
            Latest Drops
          </h2>
          <Button
            size="lg"
            className="shrink-0 rounded-none border border-[#071F2A] bg-[#071F2A] text-xs font-bold tracking-wide text-white transition hover:border-[#071F2A] hover:bg-transparent hover:text-[#071F2A]"
            asChild
          >
            <Link href="/products">SHOP NOW</Link>
          </Button>
        </div>
        <ProductScrollRail products={latestProducts} />
      </section>

      {/* Best Sellers */}
      <section id="best-sellers" className="container mx-auto scroll-mt-24 px-4 pb-16">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold uppercase leading-none tracking-[1px] sm:text-3xl lg:text-4xl">
            Best Sellers
          </h2>
          <Button
            size="lg"
            className="shrink-0 rounded-none border border-[#071F2A] bg-[#071F2A] text-xs font-bold tracking-wide text-white transition hover:border-[#071F2A] hover:bg-transparent hover:text-[#071F2A]"
            asChild
          >
            <Link href="/products">SHOP NOW</Link>
          </Button>
        </div>
        <ProductScrollRail products={bestSellingProducts} />
      </section>

      {/* Find Your Style */}
      <CategorySection />

      {/* Newsletter */}
      <section className="bg-white">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center mb-2">
            <h2 className="text-center font-bold uppercase tracking-[1px] text-lg mb-2">
              Step Up Your Style Game
            </h2>
            <p className="text-center text-[#071F2A] max-w-2xl mx-auto mb-5 text-sm tracking-[0.6px]">
              Sign up for exclusive updates on new arrivals, seasonal
              collections, and special offers delivered straight to your inbox.
            </p>
            <form className="max-w-md mx-auto">
              <div className="flex w-full items-stretch">
                <input
                  type="email"
                  placeholder="Enter your e-mail."
                  className="flex-1 border border-[#071F2A] border-r-0 text-sm px-4 font-normal focus:outline-none focus:ring-0 rounded-none bg-[#f7f7f7] h-10"
                />
                <button
                  type="submit"
                  aria-label="Submit email address"
                  className="group flex h-10 w-10 items-center justify-center rounded-none border border-[#071F2A] bg-[#071F2A] text-white transition-colors duration-200 hover:bg-white hover:text-[#071F2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#071F2A] focus-visible:ring-offset-2"
                >
                  <span className="sr-only">Submit</span>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Full-width promotion banner above the footer */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 bg-[#111111] text-white">
        <div className="grid w-full md:min-h-[360px] md:grid-cols-2">
          <div className="relative h-64 overflow-hidden sm:h-80 md:h-full md:min-h-[360px]">
          <Image
            src="/banners/banner.png"
            alt="Fashion Haven collection campaign"
            width={1200}
            height={830}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="h-full w-full object-cover object-center"
            unoptimized
          />
          </div>
          <div className="flex items-center px-7 py-12 sm:px-12 md:px-14 lg:px-16">
            <div className="max-w-lg">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[1px] text-white/70">
                The Fashion Haven story
              </p>
              <h2 className="text-3xl font-bold leading-tight uppercase tracking-[1px] sm:text-4xl">
                More Than Just Clothes
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
                Thoughtful pieces for everyday life. Find your fit, build your
                wardrobe, and make every look your own.
              </p>
              <Button
                asChild
                variant="outline"
                className="mt-6 h-10 rounded-none border-white bg-transparent px-5 text-xs font-bold uppercase tracking-[1px] text-white hover:bg-white hover:text-[#071F2A]"
              >
                <Link href="/about">
                  Learn more <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}


