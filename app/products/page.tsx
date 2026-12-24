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
import type { Product, FilterOptions } from "@/lib/types";
import { allProducts } from "@/lib/data/products";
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
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          product.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.material?.toLowerCase().includes(searchQuery.toLowerCase())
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
        return (
          categoryMap[categoryQuery]?.includes(product.categoryId) ||
          product.name.toLowerCase().includes(categoryQuery.toLowerCase()) ||
          product.material?.toLowerCase().includes(categoryQuery.toLowerCase())
        );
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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-wide mb-4">
          {searchQuery ? "Search Results" : "All Products"}
        </h1>
        <p className="font-xs tracking-wide text-black">
          {searchQuery
            ? `Showing results for “${searchQuery}”`
            : "Discover our complete collection of premium clothing and accessories."}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <ProductFilters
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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <p className="text-sm text-muted-foreground">
              Showing {products.length} products
            </p>

            <div className="relative z-20 flex items-center gap-4">
              <span className="text-sm font-medium">Sort by:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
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
                <Button asChild>
                  <Link href="/products" onClick={() => setFilters({})}>Clear Search</Link>
                </Button>
              ) : (
                <Button onClick={() => setFilters({})}>Clear Filters</Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
