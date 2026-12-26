"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductCard } from "@/components/product/product-card";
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
  const [products, setProducts] = useState<Product[]>(allProducts);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [sortBy, setSortBy] = useState<string>("name");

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
          <p className="font-xs tracking-wide text-black">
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
              <MobileSortPanel sortBy={sortBy} onSortChange={setSortBy} />
              <div className="hidden md:block">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name (A-Z)</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <ProductFilterChips filters={filters} onFiltersChange={setFilters} />

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="-mx-2 grid grid-cols-2 gap-[2px] md:mx-0 md:gap-4 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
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
                  className="shrink-0 rounded-none border border-black bg-black text-xs font-bold tracking-wide text-white transition hover:border-black hover:bg-transparent hover:text-black"
                >
                  <Link href="/products" onClick={() => setFilters({})}>Clear Search</Link>
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="shrink-0 rounded-none border border-black bg-black text-xs font-bold tracking-wide text-white transition hover:border-black hover:bg-transparent hover:text-black"
                  onClick={() => setFilters({})}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
