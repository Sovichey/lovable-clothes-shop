"use client";

import { useEffect, useState } from "react";
import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useCurrency } from "@/lib/context/currency-context";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FilterOptions } from "@/lib/types";

interface ProductFiltersProps {
  display?: "both" | "desktop" | "mobile";
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  availableCategories: string[];
  availableSizes: string[];
  availableColors: string[];
  availableMaterials: string[];
}

export function ProductFilters({
  display = "both",
  filters,
  onFiltersChange,
  availableCategories,
  availableSizes,
  availableColors,
  availableMaterials,
}: ProductFiltersProps) {
  const { currency } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<FilterOptions>(filters);
  const [priceRange, setPriceRange] = useState<[number, number]>(
    filters.priceRange || [0, 1000]
  );
  const [priceInputValues, setPriceInputValues] = useState<[string, string]>([
    String(filters.priceRange?.[0] ?? 0),
    String(filters.priceRange?.[1] ?? 1000),
  ]);
  const [openSections, setOpenSections] = useState<string[]>([]);
  const activeFilters = display === "mobile" ? draftFilters : filters;
  const hasActiveFilters = Object.values(activeFilters).some((value) =>
    Array.isArray(value) ? value.length > 0 : value !== undefined
  );
  const handleAccordionChange = (value: string[]) => setOpenSections(value);
  const displayedPrice = (price: number) =>
    String(currency === "USD" ? price : Math.round(price * 4000));
  const syncPriceInputs = (range: [number, number]) =>
    setPriceInputValues([displayedPrice(range[0]), displayedPrice(range[1])]);
  const commitPriceInput = (index: 0 | 1) => {
    const parsed = Number(priceInputValues[index]);
    if (!priceInputValues[index].trim() || !Number.isFinite(parsed)) {
      syncPriceInputs(priceRange);
      return;
    }

    const amount = currency === "USD" ? parsed : parsed / 4000;
    const nextRange: [number, number] = [...priceRange];
    if (index === 0) {
      nextRange[0] = Math.max(0, Math.min(amount, priceRange[1]));
    } else {
      nextRange[1] = Math.max(priceRange[0], amount);
    }
    setPriceRange(nextRange);
    syncPriceInputs(nextRange);
    handleFilterChange("priceRange", nextRange);
  };

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const nextFilters = { ...activeFilters, [key]: value };
    if (display === "mobile") {
      setDraftFilters(nextFilters);
    } else {
      onFiltersChange(nextFilters);
    }
  };

  const handlePriceInputChange = (index: 0 | 1, value: string) => {
    setPriceInputValues((current) => {
      const next: [string, string] = [...current];
      next[index] = value;
      return next;
    });

    if (!value.trim()) return;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return;

    const amount = currency === "USD" ? parsed : parsed / 4000;
    const nextRange: [number, number] = [...priceRange];
    if (index === 0) {
      nextRange[0] = Math.max(0, Math.min(amount, priceRange[1]));
    } else {
      nextRange[1] = Math.max(priceRange[0], amount);
    }
    setPriceRange(nextRange);
    handleFilterChange("priceRange", nextRange);
  };

  const handleArrayFilterChange = (
    key: keyof FilterOptions,
    value: string,
    checked: boolean
  ) => {
    const currentArray = (activeFilters[key] as string[]) || [];
    const newArray = checked
      ? [...currentArray, value]
      : currentArray.filter((item) => item !== value);

    handleFilterChange(key, newArray.length > 0 ? newArray : undefined);
  };

  const clearFilters = () => {
    if (display === "mobile") {
      setDraftFilters({});
    } else {
      onFiltersChange({});
    }
    setPriceRange([0, 1000]);
    syncPriceInputs([0, 1000]);
  };

  useEffect(() => {
    if (isOpen) {
      setDraftFilters(filters);
      const nextPriceRange = filters.priceRange || [0, 1000];
      setPriceRange(nextPriceRange);
      syncPriceInputs(nextPriceRange);
    }
  }, [isOpen, filters]);

  const filterContent = (
    <div className="space-y-6">
      {display !== "mobile" && (
        <div className="flex items-center justify-between">
          <h3 className="font-semibold uppercase tracking-[1px]">Filters</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
          >
            Clear All
          </Button>
        </div>
      )}

      <Accordion
        type="multiple"
        value={openSections}
        onValueChange={handleAccordionChange}
      >
        {/* Categories */}
        <AccordionItem value="categories">
          <AccordionTrigger>Categories</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3">
              {availableCategories.map((category) => (
                <div key={category} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${category}`}
                    checked={activeFilters.categories?.includes(category) || false}
                    onCheckedChange={(checked) =>
                      handleArrayFilterChange(
                        "categories",
                        category,
                        checked as boolean
                      )
                    }
                  />
                  <Label
                    htmlFor={`category-${category}`}
                    className="text-sm capitalize"
                  >
                    {category}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Sizes */}
        <AccordionItem value="sizes">
          <AccordionTrigger>Sizes</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-3 gap-2">
              {availableSizes.map((size) => (
                <div key={size} className="flex items-center space-x-2">
                  <Checkbox
                    id={`size-${size}`}
                    checked={activeFilters.sizes?.includes(size) || false}
                    onCheckedChange={(checked) =>
                      handleArrayFilterChange("sizes", size, checked as boolean)
                    }
                  />
                  <Label htmlFor={`size-${size}`} className="text-sm">
                    {size}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Colors */}
        <AccordionItem value="colors">
          <AccordionTrigger>Colors</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3">
              {availableColors.map((color) => (
                <div key={color} className="flex items-center space-x-2">
                  <Checkbox
                    id={`color-${color}`}
                    checked={activeFilters.colors?.includes(color) || false}
                    onCheckedChange={(checked) =>
                      handleArrayFilterChange(
                        "colors",
                        color,
                        checked as boolean
                      )
                    }
                  />
                  <Label
                    htmlFor={`color-${color}`}
                    className="text-sm capitalize"
                  >
                    {color}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Materials */}
        <AccordionItem value="materials">
          <AccordionTrigger>Materials</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3">
              {availableMaterials.map((material) => (
                <div key={material} className="flex items-center space-x-2">
                  <Checkbox
                    id={`material-${material}`}
                    checked={activeFilters.materials?.includes(material) || false}
                    onCheckedChange={(checked) =>
                      handleArrayFilterChange(
                        "materials",
                        material,
                        checked as boolean
                      )
                    }
                  />
                  <Label htmlFor={`material-${material}`} className="text-sm">
                    {material}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Price Range */}
        <AccordionItem value="price">
          <AccordionTrigger>Price Range</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4">
              <Slider
                value={
                  currency === "USD"
                    ? priceRange
                    : priceRange.map((amount) => Math.round(amount * 4000))
                }
                onValueChange={(value) => {
                  const usdRange = (currency === "USD"
                    ? value
                    : value.map((amount) => amount / 4000)) as [number, number];
                  setPriceRange(usdRange);
                  syncPriceInputs(usdRange);
                  handleFilterChange("priceRange", usdRange);
                }}
                max={currency === "USD" ? Math.max(1000, priceRange[1]) : Math.round(Math.max(1000, priceRange[1]) * 4000)}
                min={0}
                step={currency === "USD" ? 5 : 5000}
                className="w-full"
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5 text-xs text-muted-foreground">
                  <span>From</span>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      {currency === "USD" ? "$" : "\u17db"}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={priceInputValues[0]}
                      onChange={(event) => handlePriceInputChange(0, event.target.value)}
                      onBlur={() => commitPriceInput(0)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") event.currentTarget.blur();
                      }}
                      className="h-10 w-full rounded-none border border-gray-200 bg-background pl-7 pr-3 text-sm text-foreground outline-none focus:border-[#071F2A]"
                      aria-label="Minimum price"
                    />
                  </div>
                </label>
                <label className="space-y-1.5 text-xs text-muted-foreground">
                  <span>To</span>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      {currency === "USD" ? "$" : "\u17db"}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={priceInputValues[1]}
                      onChange={(event) => handlePriceInputChange(1, event.target.value)}
                      onBlur={() => commitPriceInput(1)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") event.currentTarget.blur();
                      }}
                      className="h-10 w-full rounded-none border border-gray-200 bg-background pl-7 pr-3 text-sm text-foreground outline-none focus:border-[#071F2A]"
                      aria-label="Maximum price"
                    />
                  </div>
                </label>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );

  return (
    <>
      {/* Desktop Filters */}
      <div className={`relative z-20 hidden w-64 space-y-6 ${display === "mobile" ? "" : "lg:block"}`}>
        {filterContent}
      </div>

      {/* Mobile Filters */}
      {display !== "desktop" && <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            className="h-10 gap-2 rounded-none border-gray-300 bg-white px-3 text-xs font-semibold uppercase tracking-wide text-[#071F2A] shadow-none hover:bg-gray-100 hover:text-[#071F2A] lg:hidden"
          >
            <Filter className="h-4 w-4" />
            <span>Filter</span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="flex w-[85vw] max-w-sm flex-col gap-0 p-0 [&>button]:right-4 [&>button]:top-3 [&>button]:flex [&>button]:h-10 [&>button]:w-10 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-none [&>button]:border-0 [&>button]:p-2 [&>button]:opacity-100 [&>button]:text-[#071F2A] [&>button>svg]:h-6 [&>button>svg]:w-6"
        >
          <SheetHeader className="border-b px-5 py-4 pr-12 text-left">
            <SheetTitle className="text-left text-lg">Filters</SheetTitle>
          </SheetHeader>
          <div
            className="min-h-0 flex-1 overflow-y-auto px-5 py-4 scrollbar-none"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {filterContent}
          </div>
          <div className="flex gap-3 border-t bg-background p-4">
            <Button
              variant="outline"
              className="flex-1 rounded-none border border-[#071F2A] bg-white font-bold tracking-wide text-[#071F2A] hover:bg-[#071F2A] hover:text-white"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
            >
              Clear All
            </Button>
            <Button
              className="flex-1 rounded-none border border-[#071F2A] font-bold tracking-wide hover:bg-white hover:text-[#071F2A]"
              onClick={() => {
                onFiltersChange(draftFilters);
                setIsOpen(false);
              }}
            >
              View items
            </Button>
          </div>
        </SheetContent>
      </Sheet>}
    </>
  );
}
