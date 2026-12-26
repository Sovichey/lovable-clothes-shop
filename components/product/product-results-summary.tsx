import type { FilterOptions } from "@/lib/types";

interface ProductResultsSummaryProps {
  searchQuery: string;
  filters: FilterOptions;
  sortBy: string;
}

const sortLabels: Record<string, string> = {
  name: "Name (A-Z)",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  newest: "Newest",
  rating: "Highest Rated",
  featured: "Featured Products",
  "best-sellers": "Best Sellers",
};

export function ProductResultsSummary({
  searchQuery,
  filters,
  sortBy,
}: ProductResultsSummaryProps) {
  const filterDetails = [
    filters.categories?.length && "Categories: " + filters.categories.join(", "),
    filters.sizes?.length && "Sizes: " + filters.sizes.join(", "),
    filters.colors?.length && "Colors: " + filters.colors.join(", "),
    filters.materials?.length && "Materials: " + filters.materials.join(", "),
    filters.priceRange &&
      "Price: " + filters.priceRange[0] + "–" + filters.priceRange[1],
  ].filter((value): value is string => Boolean(value));

  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
      {searchQuery && <span>Search for: “{searchQuery}”</span>}
      {filterDetails.length > 0 && (
        <span className="hidden md:inline">
          Filter for: {filterDetails.join(" · ")}
        </span>
      )}
      <span className="hidden md:inline">
        Sort for: {sortLabels[sortBy] ?? sortBy}
      </span>
    </div>
  );
}
