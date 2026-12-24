"use client";

import { useState } from "react";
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
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  availableCategories: string[];
  availableSizes: string[];
  availableColors: string[];
  availableMaterials: string[];
}

export function ProductFilters({
  filters,
  onFiltersChange,
  availableCategories,
  availableSizes,
  availableColors,
  availableMaterials,
}: ProductFiltersProps) {
  const { currency, formatCurrency } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>(
    filters.priceRange || [0, 200]
  );
  const [openSections, setOpenSections] = useState<string[]>([]);
  const handleAccordionChange = (value: string[]) => setOpenSections(value);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const handleArrayFilterChange = (
    key: keyof FilterOptions,
    value: string,
    checked: boolean
  ) => {
    const currentArray = (filters[key] as string[]) || [];
    const newArray = checked
      ? [...currentArray, value]
      : currentArray.filter((item) => item !== value);

    handleFilterChange(key, newArray.length > 0 ? newArray : undefined);
  };

  const clearFilters = () => {
    onFiltersChange({});
    setPriceRange([0, 200]);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filters</h3>
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          Clear All
        </Button>
      </div>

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
                    checked={filters.categories?.includes(category) || false}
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
                    checked={filters.sizes?.includes(size) || false}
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
                    checked={filters.colors?.includes(color) || false}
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
                    checked={filters.materials?.includes(material) || false}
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
      <div className="relative z-20 hidden w-64 space-y-6 lg:block">
        <FilterContent />
      </div>

      {/* Mobile Filters */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="lg:hidden bg-transparent">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 [&>button]:top-6">
          <SheetHeader className="flex h-6 flex-row items-center justify-start space-y-0 pr-8 text-left">
            <SheetTitle className="text-left text-sm font-bold uppercase tracking-[0.08em]">Fashion Haven</SheetTitle>
          </SheetHeader>
          <div
            className="mt-6 overflow-y-auto max-h-[80vh] scrollbar-none"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <FilterContent />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
