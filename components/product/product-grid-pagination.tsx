"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/lib/types";

export function ProductGridPagination({ products }: { products: Product[] }) {
  const [page, setPage] = useState(1);
  const [columns, setColumns] = useState(4);
  const previousPage = useRef(page);
  const pageSize = columns * 4;
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize));

  useEffect(() => {
    const updateColumns = () =>
      setColumns(window.matchMedia("(min-width: 1280px)").matches ? 4 : 2);
    updateColumns();
    window.addEventListener("resize", updateColumns);
    return () => window.removeEventListener("resize", updateColumns);
  }, []);

  useEffect(() => setPage(1), [products]);
  useEffect(() => setPage((current) => Math.min(current, pageCount)), [pageCount]);
  useLayoutEffect(() => {
    if (previousPage.current === page) return;
    previousPage.current = page;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const visibleProducts = products.slice((page - 1) * pageSize, page * pageSize);
  const edgeCount = columns === 4 ? 4 : 2;
  const pageNumbers = new Set<number>();
  for (let number = 1; number <= Math.min(edgeCount, pageCount); number += 1) {
    pageNumbers.add(number);
  }
  for (let number = Math.max(1, pageCount - edgeCount + 1); number <= pageCount; number += 1) {
    pageNumbers.add(number);
  }
  pageNumbers.add(page);

  const visiblePageNumbers = [...pageNumbers].sort((first, second) => first - second);
  const pages: Array<number | string> = [];
  visiblePageNumbers.forEach((number, index) => {
    const previous = visiblePageNumbers[index - 1];
    if (previous !== undefined && number - previous > 1) {
      pages.push(`ellipsis-${previous}-${number}`);
    }
    pages.push(number);
  });

  return (
    <>
      <div className="-mx-2 grid grid-cols-2 gap-[2px] md:mx-0 md:gap-4 xl:grid-cols-4">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {pageCount > 1 && (
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-4" aria-label="Product pages">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1}
            aria-label="Previous page"
            className="inline-flex h-10 items-center gap-2 rounded-none border border-[#071F2A] bg-white px-4 text-xs font-medium uppercase tracking-wide text-[#071F2A] transition hover:bg-[#071F2A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          {pages.map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                aria-label={`Page ${item}`}
                aria-current={page === item ? "page" : undefined}
                className={`grid h-9 min-w-9 place-items-center rounded-full px-2 text-sm text-[#071F2A] transition ${
                  page === item ? "bg-[#071F2A] font-semibold text-white" : "bg-white hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ) : (
              <span key={item} className="px-1 text-sm text-[#071F2A]" aria-hidden="true">
                …
              </span>
            ),
          )}
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            disabled={page === pageCount}
            aria-label="Next page"
            className="inline-flex h-10 items-center gap-2 rounded-none border border-[#071F2A] bg-white px-4 text-xs font-medium uppercase tracking-wide text-[#071F2A] transition hover:bg-[#071F2A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </>
  );
}
