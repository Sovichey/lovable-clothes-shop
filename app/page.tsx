import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { HeroSection } from "@/components/sections/hero-section";
import { CategorySection } from "@/components/sections/category-section";
import { allProducts } from "@/lib/data/products";
import Link from "next/link";

// Keep the homepage callouts paired with products that fit their themes.
const featuredProductSlugs = [
  "womens-trench-coat",
  "mens-denim-jacket",
  "womens-blazer",
];
const featuredProducts = featuredProductSlugs
  .map((slug) => allProducts.find((product) => product.slug === slug))
  .filter((product): product is (typeof allProducts)[number] => Boolean(product));

export default function HomePage() {
  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <HeroSection />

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

      {/* Categories */}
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
    </div>
  );
}
