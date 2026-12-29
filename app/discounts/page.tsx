"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGridPagination } from "@/components/product/product-grid-pagination";
import { ProductFilters } from "@/components/product/product-filters";
import { MobileSortPanel } from "@/components/product/mobile-sort-panel";
import { ProductResultsSummary } from "@/components/product/product-results-summary";
import { ProductFilterChips } from "@/components/product/product-filter-chips";
import { allProducts } from "@/lib/data/products";
import type { FilterOptions } from "@/lib/types";

const discountProducts = allProducts.filter(
  (product) => product.salePrice && product.salePrice < product.price,
);
const highestDiscount = Math.max(
  0,
  ...discountProducts.map((product) =>
    Math.round(((product.price - product.salePrice!) / product.price) * 100),
  ),
);
const availableCategories = ["men", "women", "accessories"];
const availableSizes = [...new Set(discountProducts.flatMap((product) => product.variants.map((variant) => variant.size)))];
const availableColors = [...new Set(discountProducts.flatMap((product) => product.variants.map((variant) => variant.color)))];
const availableMaterials = [...new Set(discountProducts.map((product) => product.material).filter((material): material is string => Boolean(material)))];

export default function DiscountsPage() {
  const [filters, setFilters] = useState<FilterOptions>({});
  const [sortBy, setSortBy] = useState("name");

  const products = useMemo(() => {
    let filtered = [...discountProducts];

    if (filters.categories?.length) {
      filtered = filtered.filter((product) =>
        filters.categories!.some(
          (category) =>
            (category === "men" && product.categoryId === 1) ||
            (category === "women" && product.categoryId === 2) ||
            (category === "accessories" && product.categoryId === 3),
        ),
      );
    }
    if (filters.sizes?.length) {
      filtered = filtered.filter((product) =>
        product.variants.some((variant) => filters.sizes!.includes(variant.size)),
      );
    }
    if (filters.colors?.length) {
      filtered = filtered.filter((product) =>
        product.variants.some((variant) => filters.colors!.includes(variant.color)),
      );
    }
    if (filters.materials?.length) {
      filtered = filtered.filter((product) =>
        filters.materials!.some((material) =>
          product.material?.toLowerCase().includes(material.toLowerCase()),
        ),
      );
    }
    if (filters.priceRange) {
      const [minimum, maximum] = filters.priceRange;
      filtered = filtered.filter((product) => {
        const price = product.salePrice || product.price;
        return price >= minimum && price <= maximum;
      });
    }

    filtered.sort((first, second) => {
      switch (sortBy) {
        case "price-asc":
          return (first.salePrice || first.price) - (second.salePrice || second.price);
        case "price-desc":
          return (second.salePrice || second.price) - (first.salePrice || first.price);
        case "newest":
          return second.id - first.id;
        case "featured":
          return Number(second.featured) - Number(first.featured) || first.name.localeCompare(second.name);
        case "best-sellers":
          return (second.reviewCount || 0) - (first.reviewCount || 0);
        case "rating":
          return (second.averageRating || 0) - (first.averageRating || 0);
        default:
          return first.name.localeCompare(second.name);
      }
    });
    return filtered;
  }, [filters, sortBy]);

  return (
    <main className="container mx-auto px-4 pb-12 pt-0 sm:pb-16">
      <section className="relative left-1/2 mb-10 grid h-[300px] w-screen -translate-x-1/2 grid-cols-[0.7fr_1.6fr_0.7fr] overflow-hidden sm:mb-14 sm:h-[380px] lg:h-[460px] lg:grid-cols-[1fr_1.15fr_1fr]" aria-label="Special discounts promotion">
        <div className="relative overflow-hidden bg-gray-200">
          <Image
            src="/category/mencollection.png"
            alt="Men's fashion collection"
            fill
            priority
            sizes="(max-width: 640px) 20vw, 34vw"
            className="object-cover object-top grayscale"
            unoptimized
          />
        </div>
        <div
          className="flex flex-col items-center justify-center bg-[#841b2a] px-3 text-center text-white sm:px-6 lg:px-10"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 25% 18%, rgba(205, 91, 77, 0.58), transparent 44%), radial-gradient(ellipse at 82% 86%, rgba(59, 9, 24, 0.2), transparent 56%), linear-gradient(135deg, #9c2936 0%, #8a2030 54%, #7b1d2c 100%)",
          }}
        >
          <div className="mb-2 flex items-center gap-2 sm:mb-4">
            <span className="h-px w-4 bg-white/70 sm:w-8" />
            <p className="text-[9px] font-bold uppercase tracking-[1.5px] sm:text-xs sm:tracking-[2px]">
              Sale Event
            </p>
            <span className="h-px w-4 bg-white/70 sm:w-8" />
          </div>
          <h1 className="text-4xl font-bold uppercase leading-[0.9] tracking-[1px] sm:text-6xl lg:text-7xl">
            Sale
          </h1>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[2px] sm:mt-5 sm:text-sm">
            Up to
          </p>
          <div className="mt-1 flex items-start justify-center gap-1 sm:gap-2">
            <span className="text-5xl font-black leading-[0.8] tracking-[-2px] sm:text-7xl lg:text-8xl">
              {highestDiscount}
            </span>
            <span className="text-2xl font-bold leading-none sm:text-4xl lg:text-5xl">%</span>
          </div>
          <p className="mt-1 text-lg font-bold uppercase leading-none tracking-[2px] sm:text-2xl lg:text-3xl">
            Off
          </p>
          <Button
            asChild
            className="mt-5 h-9 rounded-none border border-white bg-white px-4 text-[10px] font-bold uppercase tracking-[1px] text-[#d01345] hover:bg-transparent hover:text-white sm:mt-7 sm:h-11 sm:px-6 sm:text-xs"
          >
            <Link
              href="#discounted-products"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById("discounted-products")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
            >
              Shop now
            </Link>
          </Button>
        </div>
        <div className="relative overflow-hidden bg-gray-200">
          <Image
            src="/hero/model2.png"
            alt="Fashion model in a light denim jacket"
            fill
            priority
            sizes="(max-width: 640px) 20vw, 34vw"
            className="object-cover object-[center_25%] grayscale"
            unoptimized
          />
        </div>
      </section>

      <div className="flex flex-col gap-8 lg:flex-row">
        <ProductFilters
          display="desktop"
          filters={filters}
          onFiltersChange={setFilters}
          availableCategories={availableCategories}
          availableSizes={availableSizes}
          availableColors={availableColors}
          availableMaterials={availableMaterials}
        />

        <div className="min-w-0 flex-1">
          <div className="sticky top-16 z-40 -mx-2 mb-5 flex flex-row items-center justify-between gap-2 bg-white/95 px-2 py-2 backdrop-blur-sm md:static md:mx-0 md:bg-transparent md:px-0 md:py-0">
            <p className="order-2 text-right text-sm text-muted-foreground sm:order-1 sm:text-left">
              <span className="sm:hidden">{products.length} items</span>
              <span className="hidden sm:inline">Showing {products.length} discounted products</span>
            </p>
            <div className="relative z-20 order-1 flex shrink-0 items-center gap-2 sm:order-2 sm:gap-4">
              <ProductFilters
                display="mobile"
                filters={filters}
                onFiltersChange={setFilters}
                availableCategories={availableCategories}
                availableSizes={availableSizes}
                availableColors={availableColors}
                availableMaterials={availableMaterials}
              />
              <span className="hidden text-sm font-medium sm:inline">Sort by:</span>
              <MobileSortPanel
                sortBy={sortBy}
                onSortChange={setSortBy}
                additionalOptions={[
                  { value: "featured", label: "Featured Products" },
                  { value: "best-sellers", label: "Best Sellers" },
                ]}
              />
              <div className="hidden md:block">
                <label className="relative block w-48">
                  <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort products" className="h-10 w-full appearance-none border border-gray-300 bg-white py-0 pl-3 pr-9 text-xs font-semibold uppercase tracking-wide text-[#071F2A] outline-none hover:bg-gray-100 focus:border-[#071F2A]">
                    <option value="name">Name (A-Z)</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="newest">Newest</option>
                    <option value="featured">Featured Products</option>
                    <option value="best-sellers">Best Sellers</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                  <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#071F2A]" />
                </label>
              </div>
            </div>
          </div>

          <ProductResultsSummary searchQuery="" filters={filters} sortBy={sortBy} />
          <div className="mt-4">
            <ProductFilterChips filters={filters} onFiltersChange={setFilters} />
          </div>

          {products.length > 0 ? (
            <div id="discounted-products" className="scroll-mt-24">
              <ProductGridPagination products={products} />
            </div>
          ) : (
            <div className="py-16 text-center">
              <p className="text-sm text-muted-foreground">No discounted products match these filters.</p>
              <Button
                variant="outline"
                className="mt-4 rounded-none border-[#071F2A] text-[#071F2A] hover:bg-[#071F2A] hover:text-white"
                onClick={() => setFilters({})}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
