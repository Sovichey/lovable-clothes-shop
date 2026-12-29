"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGridPagination } from "@/components/product/product-grid-pagination";
import { ProductFilters } from "@/components/product/product-filters";
import { MobileSortPanel } from "@/components/product/mobile-sort-panel";
import { ProductResultsSummary } from "@/components/product/product-results-summary";
import { ProductFilterChips } from "@/components/product/product-filter-chips";
import type { Product, FilterOptions } from "@/lib/types";
import { getAccessoriesProducts } from "@/lib/data/products";
import {
  matchesProductCategory,
  matchesProductSearch,
} from "@/lib/utils/product-search";
import { useSearchParams } from "next/navigation";

export default function AccessoriesProductsPage() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const categoryQuery = searchParams.get("category") || "";
  const accessoriesProducts = useMemo(() => getAccessoriesProducts(), []); // Get all accessories products initially
  const [products, setProducts] = useState<Product[]>(accessoriesProducts);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [sortBy, setSortBy] = useState<string>("name");

  // Extract unique values for filters (sub-categories based on product names/types)
  const availableCategories = [
    "bag",
    "cap",
    "belt",
    "sunglasses",
    "scarf",
    "wallet",
    "watch",
    "backpack",
    "tie",
    "phone case",
  ];
  const availableSizes = [
    ...new Set(
      accessoriesProducts.flatMap((p) => p.variants.map((v) => v.size))
    ),
  ];
  const availableColors = [
    ...new Set(
      accessoriesProducts.flatMap((p) => p.variants.map((v) => v.color))
    ),
  ];
  const availableMaterials = [
    ...new Set(accessoriesProducts.map((p) => p.material).filter(Boolean)),
  ];

  // Filter and sort products
  useEffect(() => {
    let filteredProducts = [...accessoriesProducts]; // Start with all accessories products

    // Apply search filter
    if (searchQuery) {
      filteredProducts = filteredProducts.filter(
        (product) => matchesProductSearch(product, searchQuery)
      );
    }

    if (categoryQuery) {
      filteredProducts = filteredProducts.filter((product) =>
        matchesProductCategory(product, categoryQuery)
      );
    }

    // Apply other filters
    if (filters.categories?.length) {
      filteredProducts = filteredProducts.filter((product) =>
        filters.categories!.some(
          (cat) =>
            product.name.toLowerCase().includes(cat.toLowerCase()) ||
            product.shortDescription?.toLowerCase().includes(cat.toLowerCase())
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
        case "rating":
          return (b.averageRating || 0) - (a.averageRating || 0);
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setProducts(filteredProducts);
  }, [filters, sortBy, searchQuery, categoryQuery, accessoriesProducts]);

  return (
    <div className="container mx-auto -mx-4 px-2 py-8 md:mx-auto md:px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-[1px] uppercase mb-4">
          {categoryQuery === "bag" ? "Bags" : "Accessories Collection"}
        </h1>
        {!categoryQuery && (
          <p className="font-xs tracking-wide text-[#071F2A]">
            Complete your look with our premium accessories.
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
              <MobileSortPanel sortBy={sortBy} onSortChange={setSortBy} />
              <div className="hidden md:block">
                <label className="relative block w-48">
                  <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort products" className="h-10 w-full appearance-none border border-gray-300 bg-white py-0 pl-3 pr-9 text-xs font-semibold uppercase tracking-wide text-[#071F2A] outline-none hover:bg-gray-100 focus:border-[#071F2A]">
                    <option value="name">Name (A-Z)</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="newest">Newest</option>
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
                No products found matching your criteria.
              </p>
              <Button
                size="lg"
                className="shrink-0 rounded-none border border-[#071F2A] bg-[#071F2A] text-xs font-bold tracking-wide text-white transition hover:border-[#071F2A] hover:bg-transparent hover:text-[#071F2A]"
                onClick={() => setFilters({})}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
