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
  const { currency, formatCurrency } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<FilterOptions>(filters);
  const [priceRange, setPriceRange] = useState<[number, number]>(
    filters.priceRange || [0, 200]
  );
  const [openSections, setOpenSections] = useState<string[]>([]);
  const activeFilters = display === "mobile" ? draftFilters : filters;
  const hasActiveFilters = Object.values(activeFilters).some((value) =>
    Array.isArray(value) ? value.length > 0 : value !== undefined
  );
  const handleAccordionChange = (value: string[]) => setOpenSections(value);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const nextFilters = { ...activeFilters, [key]: value };
    if (display === "mobile") {
      setDraftFilters(nextFilters);
    } else {
      onFiltersChange(nextFilters);
    }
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
    setPriceRange([0, 200]);
  };

  useEffect(() => {
    if (isOpen) {
      setDraftFilters(filters);
      setPriceRange(filters.priceRange || [0, 200]);
    }
  }, [isOpen, filters]);

  const FilterContent = () => (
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
                  handleFilterChange("priceRange", usdRange);
                }}
                max={currency === "USD" ? 200 : 800000}
                min={0}
                step={currency === "USD" ? 5 : 5000}
                className="w-full"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{formatCurrency(priceRange[0])}</span>
                <span>{formatCurrency(priceRange[1])}</span>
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
        <FilterContent />
      </div>

      {/* Mobile Filters */}
      {display !== "desktop" && <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="h-10 gap-2 bg-transparent px-3 lg:hidden">
            <Filter className="h-4 w-4" />
            <span>Filter</span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="flex w-[85vw] max-w-sm flex-col gap-0 p-0 [&>button]:right-4 [&>button]:top-5 [&>button]:flex [&>button]:h-6 [&>button]:w-6 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-none [&>button]:border [&>button]:border-black [&>button]:opacity-100 [&>button]:text-black"
        >
          <SheetHeader className="border-b px-5 py-4 pr-12 text-left">
            <SheetTitle className="text-left text-lg">Filters</SheetTitle>
          </SheetHeader>
          <div
            className="min-h-0 flex-1 overflow-y-auto px-5 py-4 scrollbar-none"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <FilterContent />
          </div>
          <div className="flex gap-3 border-t bg-background p-4">
            <Button
              variant="outline"
              className="flex-1 rounded-none border border-black bg-white font-bold tracking-wide text-black hover:bg-black hover:text-white"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
            >
              Clear All
            </Button>
            <Button
              className="flex-1 rounded-none border border-black font-bold tracking-wide hover:bg-white hover:text-black"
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
