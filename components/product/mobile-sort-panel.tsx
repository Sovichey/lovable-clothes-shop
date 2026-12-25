"use client";

import { useState } from "react";
import { ArrowDownUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const sortOptions = [
  { value: "name", label: "Name (A-Z)" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Highest Rated" },
];

interface MobileSortPanelProps {
  sortBy: string;
  onSortChange: (sortBy: string) => void;
}

export function MobileSortPanel({
  sortBy,
  onSortChange,
}: MobileSortPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftSort, setDraftSort] = useState(sortBy);

  const handleOpenChange = (open: boolean) => {
    if (open) setDraftSort(sortBy);
    setIsOpen(open);
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-10 gap-2 bg-transparent px-3 md:hidden">
          <ArrowDownUp className="h-4 w-4" />
          <span className="whitespace-nowrap">
            {"Sort: " +
              (sortOptions.find((option) => option.value === sortBy)?.label ??
                sortBy)}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[85vw] max-w-sm flex-col gap-0 p-0 [&>button]:right-4 [&>button]:top-5 [&>button]:flex [&>button]:h-6 [&>button]:w-6 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-none [&>button]:border [&>button]:border-black [&>button]:opacity-100 [&>button]:text-black"
      >
        <SheetHeader className="border-b px-5 py-4 pr-12 text-left">
          <SheetTitle className="text-left text-lg">Sort</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <div role="radiogroup" aria-label="Sort products">
            {sortOptions.map((option) => {
              const selected = draftSort === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setDraftSort(option.value)}
                  className="flex min-h-12 w-full items-center justify-between border-b border-gray-200 text-left text-sm"
                >
                  <span>{option.label}</span>
                  <span
                    aria-hidden="true"
                    className={selected
                      ? "grid h-5 w-5 place-items-center rounded-full border border-black"
                      : "grid h-5 w-5 place-items-center rounded-full border border-gray-400"}
                  >
                    {selected && <span className="h-2.5 w-2.5 rounded-full bg-black" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="border-t bg-background p-4">
          <Button
            className="w-full rounded-none border border-black font-bold tracking-wide hover:bg-white hover:text-black"
            onClick={() => {
              onSortChange(draftSort);
              setIsOpen(false);
            }}
          >
            View items
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
