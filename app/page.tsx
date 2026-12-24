import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { HeroSection } from "@/components/sections/hero-section";
import { CategorySection } from "@/components/sections/category-section";
import { CategoryShortcuts } from "@/components/sections/category-shortcuts";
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
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-center font-bold uppercase tracking-[0.1em] text-lg mb-2">
          Featured Products
        </h2>
        <p className="text-center text-black max-w-2xl mx-auto mb-2 text-sm tracking-[0.1em]">
          Discover our handpicked selection of premium clothing items that
          define modern style and comfort.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 mt-9">
          {featuredProducts.map((product, idx) => (
            <div key={product.id} className="flex flex-col items-center">
              <div className="text-center font-bold uppercase tracking-[0.1em] text-lg mb-4">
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
                className="mt-6 mb-3 text-sm text-black hover:underline text-center font-bold tracking-[0.1em] normal-case"
              >
                SHOP NOW
              </a>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button
            size="lg"
            className="text-xs bg-black text-white border border-black rounded-none hover:text-black hover:bg-transparent hover:border-black font-bold tracking-wide transition"
            asChild
          >
            <Link href="/products">View All Products</Link>
          </Button>
        </div>
      </section>

      {/* Latest Drops */}
      <section className="container mx-auto px-4 py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold uppercase leading-none tracking-tight sm:text-4xl lg:text-5xl">
            Latest Drops
          </h2>
          <Link
            href="/products"
            className="inline-flex h-11 shrink-0 items-end gap-2 px-2 pb-1 text-xs font-bold uppercase tracking-wide hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5 lg:gap-5">
          {latestProducts.map((product) => (
            <div key={product.id} className="min-w-[72%] snap-start sm:min-w-0">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="container mx-auto px-4 pb-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold uppercase leading-none tracking-tight sm:text-4xl lg:text-5xl">
            Best Sellers
          </h2>
          <Link
            href="/products"
            className="inline-flex h-11 shrink-0 items-end gap-2 px-2 pb-1 text-xs font-bold uppercase tracking-wide hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5 lg:gap-5">
          {bestSellingProducts.map((product) => (
            <div key={product.id} className="min-w-[72%] snap-start sm:min-w-0">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Find Your Style */}
      <CategorySection />

      {/* Newsletter */}
      <section className="bg-white">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center mb-2">
            <h2 className="text-center font-bold uppercase tracking-[0.1em] text-lg mb-2">
              Step Up Your Style Game
            </h2>
            <p className="text-center text-black max-w-2xl mx-auto mb-5 text-sm tracking-[0.1em]">
              Sign up for exclusive updates on new arrivals, seasonal
              collections, and special offers delivered straight to your inbox.
            </p>
            <form className="max-w-md mx-auto">
              <div className="flex w-full items-stretch">
                <input
                  type="email"
                  placeholder="Enter your e-mail."
                  className="flex-1 border border-black border-r-0 text-sm px-4 font-normal focus:outline-none focus:ring-0 rounded-none bg-[#f7f7f7] h-10"
                />
                <button
                  type="submit"
                  aria-label="Submit email address"
                  className="group flex h-10 w-10 items-center justify-center rounded-none border border-black bg-black text-white transition-colors duration-200 hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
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
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-white/70">
                The Fashion Haven story
              </p>
              <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
                More Than Just Clothes
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
                Thoughtful pieces for everyday life. Find your fit, build your
                wardrobe, and make every look your own.
              </p>
              <Button
                asChild
                variant="outline"
                className="mt-6 h-10 rounded-none border-white bg-transparent px-5 text-xs font-bold uppercase tracking-wide text-white hover:bg-white hover:text-black"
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
