"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGridPagination } from "@/components/product/product-grid-pagination";
import { ProductFilters } from "@/components/product/product-filters";
import { MobileSortPanel } from "@/components/product/mobile-sort-panel";
import { ProductResultsSummary } from "@/components/product/product-results-summary";
import { ProductFilterChips } from "@/components/product/product-filter-chips";
import type { Product, FilterOptions } from "@/lib/types";
import { allProducts } from "@/lib/data/products";
import {
  matchesProductCategory,
  matchesProductSearch,
} from "@/lib/utils/product-search";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const categoryQuery = searchParams.get("category") || "";
  const requestedSort = searchParams.get("sort") || "name";
  const [products, setProducts] = useState<Product[]>(allProducts);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [sortBy, setSortBy] = useState<string>(requestedSort);
  const categoryRailRef = useRef<HTMLDivElement>(null);

  const scrollCategoryRail = (direction: -1 | 1) => {
    const rail = categoryRailRef.current;
    const firstCard = rail?.firstElementChild as HTMLElement | null;
    if (!rail || !firstCard) return;
    rail.scrollBy({ left: direction * (firstCard.offsetWidth + 16), behavior: "smooth" });
  };

  useEffect(() => {
    setSortBy(requestedSort);
  }, [requestedSort]);

  // Extract unique values for filters
  // These are now top-level categories, sub-categories will be filtered by name/description
  const availableCategories = ["men", "women", "accessories"];
  const availableSizes = [
    ...new Set(allProducts.flatMap((p) => p.variants.map((v) => v.size))),
  ];
  const availableColors = [
    ...new Set(allProducts.flatMap((p) => p.variants.map((v) => v.color))),
  ];
  const availableMaterials = [
    ...new Set(allProducts.map((p) => p.material).filter(Boolean)),
  ];

  // Filter and sort products
  useEffect(() => {
    let filteredProducts = [...allProducts];

    // Apply search filter
    if (searchQuery) {
      filteredProducts = filteredProducts.filter((product) =>
        matchesProductSearch(product, searchQuery)
      );
    }

    // Apply category filter from URL (now using top-level category IDs)
    if (categoryQuery) {
      filteredProducts = filteredProducts.filter((product) => {
        const categoryMap: { [key: string]: number[] } = {
          men: [1],
          women: [2],
          accessories: [3],
        };
        const categoryIds = categoryMap[categoryQuery];
        return categoryIds
          ? categoryIds.includes(product.categoryId)
          : matchesProductCategory(product, categoryQuery);
      });
    }

    // Apply other filters
    if (filters.categories?.length) {
      filteredProducts = filteredProducts.filter((product) =>
        filters.categories!.some(
          (cat) =>
            (cat === "men" && product.categoryId === 1) ||
            (cat === "women" && product.categoryId === 2) ||
            (cat === "accessories" && product.categoryId === 3)
        )
      );
    }

    if (filters.sizes?.length) {
      filteredProducts = filteredProducts.filter((product) =>
        product.variants.some((variant) =>
          filters.sizes!.includes(variant.size)
        )
      );
    }

    if (filters.colors?.length) {
      filteredProducts = filteredProducts.filter((product) =>
        product.variants.some((variant) =>
          filters.colors!.includes(variant.color)
        )
      );
    }

    if (filters.materials?.length) {
      filteredProducts = filteredProducts.filter((product) =>
        filters.materials!.some((material) =>
          product.material?.toLowerCase().includes(material.toLowerCase())
        )
      );
    }

    if (filters.priceRange) {
      const [min, max] = filters.priceRange;
      filteredProducts = filteredProducts.filter((product) => {
        const price = product.salePrice || product.price;
        return price >= min && price <= max;
      });
    }

    // Apply sorting
    filteredProducts.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return (a.salePrice || a.price) - (b.salePrice || b.price);
        case "price-desc":
          return (b.salePrice || b.price) - (a.salePrice || a.price);
        case "newest":
          return b.id - a.id;
        case "featured":
          return Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name);
        case "best-sellers":
          return (b.reviewCount || 0) - (a.reviewCount || 0);
        case "rating":
          return (b.averageRating || 0) - (a.averageRating || 0);
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setProducts(filteredProducts);
  }, [filters, sortBy, searchQuery, categoryQuery]);

  return (
    <div className="container mx-auto -mx-4 px-2 py-8 md:mx-auto md:px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-[1px] uppercase mb-4">
          {searchQuery
            ? "Search Results"
            : categoryQuery === "tops"
            ? "Tops"
            : categoryQuery === "shoes"
            ? "Shoes"
            : categoryQuery === "men"
            ? "Men's Collection"
            : categoryQuery === "women"
            ? "Women's Collection"
            : categoryQuery === "accessories"
            ? "Accessories"
            : "All Products"}
        </h1>
        {!searchQuery && !categoryQuery && (
          <p className="font-xs tracking-wide text-[#071F2A]">
            Discover our complete collection of premium clothing and accessories.
          </p>
        )}
        <ProductResultsSummary searchQuery={searchQuery} filters={filters} sortBy={sortBy} />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <ProductFilters
          display="desktop"
          filters={filters}
          onFiltersChange={setFilters}
          availableCategories={availableCategories}
          availableSizes={availableSizes as string[]}
          availableColors={availableColors as string[]}
          availableMaterials={availableMaterials as string[]}
        />

        {/* Products Grid */}
        <div className="flex-1">
          {/* Sort and Results Header */}
          <div className="sticky top-16 z-40 -mx-2 mb-6 flex flex-row items-center justify-between gap-2 bg-white/95 px-2 py-2 backdrop-blur-sm md:static md:mx-0 md:bg-transparent md:px-0 md:py-0">
            <p className="order-2 text-right text-sm text-muted-foreground sm:order-1 sm:text-left">
              <span className="sm:hidden">{products.length} items</span>
              <span className="hidden sm:inline">Showing {products.length} products</span>
            </p>

            <div className="relative z-20 order-1 flex shrink-0 items-center gap-2 sm:order-2 sm:gap-4">
              <ProductFilters
                display="mobile"
                filters={filters}
                onFiltersChange={setFilters}
                availableCategories={availableCategories}
                availableSizes={availableSizes as string[]}
                availableColors={availableColors as string[]}
                availableMaterials={availableMaterials as string[]}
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
          <ProductFilterChips filters={filters} onFiltersChange={setFilters} />

          {/* Products Grid */}
          {products.length > 0 ? (
            <ProductGridPagination products={products} />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {searchQuery
                  ? `No products found for “${searchQuery}”. Try a different search.`
                  : "No products found matching your criteria."}
              </p>
              {searchQuery ? (
                <Button
                  asChild
                  size="lg"
                  className="shrink-0 rounded-none border border-[#071F2A] bg-[#071F2A] text-xs font-bold tracking-wide text-white transition hover:border-[#071F2A] hover:bg-transparent hover:text-[#071F2A]"
                >
                  <Link href="/products" onClick={() => setFilters({})}>Clear Search</Link>
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="shrink-0 rounded-none border border-[#071F2A] bg-[#071F2A] text-xs font-bold tracking-wide text-white transition hover:border-[#071F2A] hover:bg-transparent hover:text-[#071F2A]"
                  onClick={() => setFilters({})}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <section className="mt-16 border-t border-gray-200 pt-12" aria-labelledby="other-categories-heading">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="other-categories-heading"
            className="text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl"
          >
            Explore More Collections
          </h2>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Show previous fashion categories"
              onClick={() => scrollCategoryRail(-1)}
              className="grid h-9 w-9 place-items-center border border-gray-300 text-[#071F2A] transition hover:border-[#071F2A]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Show more fashion categories"
              onClick={() => scrollCategoryRail(1)}
              className="grid h-9 w-9 place-items-center border border-gray-300 text-[#071F2A] transition hover:border-[#071F2A]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div
          ref={categoryRailRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {[
            {
              title: "Men's Fashion",
              description: "Explore modern menswear, easy layers, and versatile pieces for work or weekends.",
              href: "/products/men",
              image: "/category/hero-shortcuts/mens-fashion.png",
            },
            {
              title: "Women's Fashion",
              description: "Discover elegant outfits and versatile wardrobe staples for work, weekends, and beyond.",
              href: "/products/women",
              image: "/category/hero-shortcuts/womens-fashion.png",
            },
            {
              title: "Clothing Essentials",
              description: "Browse easy-to-style tops and wardrobe basics made for everyday outfits.",
              href: "/products?category=tops",
              image: "/category/hero-shortcuts/clothing-essentials.png",
            },
            {
              title: "Shoes Fashion",
              description: "Step into comfortable sneakers and polished footwear for every occasion.",
              href: "/products?category=shoes",
              image: "/category/hero-shortcuts/shoes-fashion.png",
            },
            {
              title: "Bags & Accessories",
              description: "Explore practical bags and finishing touches that bring everyday outfits together.",
              href: "/products/accessories?category=bag",
              image: "/category/hero-shortcuts/bags-accessories.png",
            },
          ].map((category) => (
            <Link
              key={category.title}
              href={category.href}
              className="group flex h-48 w-[85%] shrink-0 overflow-hidden border border-gray-200 bg-white sm:h-56 sm:w-[calc((100%-1rem)/2)] lg:h-64"
            >
              <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-[#071F2A] sm:text-base lg:text-lg">
                  {category.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
                  {category.description}
                </p>
                <span className="mt-3 inline-flex h-9 w-fit items-center justify-center border border-[#071F2A] bg-[#071F2A] px-3 text-[10px] font-bold uppercase tracking-[0.6px] text-white transition-colors hover:bg-white hover:text-[#071F2A] sm:h-10 sm:px-4 sm:text-xs">
                  Explore collection
                </span>
              </div>
              <div className="relative w-[38%] shrink-0 overflow-hidden bg-gray-50">
                <Image
                  src={category.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 38vw, 15vw"
                  className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
                    ["Men's Fashion", "Women's Fashion", "Clothing Essentials"].includes(category.title)
                      ? "object-top"
                      : "object-center"
                  }`}
                  unoptimized
                />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
