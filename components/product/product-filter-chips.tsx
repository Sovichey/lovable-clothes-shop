"use client";

import { X } from "lucide-react";
import type { FilterOptions } from "@/lib/types";

interface ProductFilterChipsProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

const formatLabel = (value: string) => {
  if (value.toLowerCase() === "dress") return "Dresses";
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
};

export function ProductFilterChips({
  filters,
  onFiltersChange,
}: ProductFilterChipsProps) {
  const removeArrayValue = (
    key: "categories" | "sizes" | "colors" | "materials",
    value: string
  ) => {
    const nextValues = (filters[key] ?? []).filter((item) => item !== value);
    onFiltersChange({
      ...filters,
      [key]: nextValues.length > 0 ? nextValues : undefined,
    });
  };

  const chips = [
    ...(filters.categories ?? []).map((value) => ({
      key: "category-" + value,
      label: formatLabel(value),
      remove: () => removeArrayValue("categories", value),
    })),
    ...(filters.sizes ?? []).map((value) => ({
      key: "size-" + value,
      label: "Size " + value,
      remove: () => removeArrayValue("sizes", value),
    })),
    ...(filters.colors ?? []).map((value) => ({
      key: "color-" + value,
      label: formatLabel(value),
      remove: () => removeArrayValue("colors", value),
    })),
    ...(filters.materials ?? []).map((value) => ({
      key: "material-" + value,
      label: formatLabel(value),
      remove: () => removeArrayValue("materials", value),
    })),
    ...(filters.priceRange
      ? [
          {
            key: "price-range",
            label: "Price " + filters.priceRange[0] + "–" + filters.priceRange[1],
            remove: () =>
              onFiltersChange({ ...filters, priceRange: undefined }),
          },
        ]
      : []),
  ];

  if (chips.length === 0) return null;

  return (
    <div className="mb-4 -mt-3 flex flex-wrap gap-2 md:hidden">
      {chips.map((chip) => (
        <div
          key={chip.key}
          className="inline-flex h-9 items-center gap-2 bg-gray-100 px-2.5 text-xs text-[#071F2A]"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={chip.remove}
            aria-label={"Remove " + chip.label + " filter"}
            className="inline-flex h-5 w-5 items-center justify-center text-[#071F2A] transition-colors hover:text-gray-500"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
