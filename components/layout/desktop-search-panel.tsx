"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { allProducts } from "@/lib/data/products";
import { useCurrency } from "@/lib/context/currency-context";

const RECENT_SEARCHES_KEY = "fashion-haven-recent-searches";
const discountedProducts = allProducts
  .filter((product) => product.salePrice && product.salePrice < product.price)
  .slice(0, 9);

export function DesktopSearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isClosing, setIsClosing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const discountsRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closingRef = useRef(false);
  const router = useRouter();
  const { formatCurrency } = useCurrency();

  const closePanel = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setIsClosing(true);
    closeTimerRef.current = setTimeout(onClose, 200);
  }, [onClose]);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    inputRef.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [closePanel]);

  useEffect(() => {
    try {
      const savedSearches = JSON.parse(window.localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
      if (Array.isArray(savedSearches)) {
        setRecentSearches(savedSearches.filter((item) => typeof item === "string").slice(0, 5));
      }
    } catch {
      setRecentSearches([]);
    }
  }, []);

  const searchFor = (searchTerm: string) => {
    const term = searchTerm.trim();
    if (!term) return;
    const nextSearches = [
      term,
      ...recentSearches.filter((item) => item.toLowerCase() !== term.toLowerCase()),
    ].slice(0, 5);
    setRecentSearches(nextSearches);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextSearches));
    closePanel();
    router.push(`/products?search=${encodeURIComponent(term)}`);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const removeRecentSearch = (searchTerm: string) => {
    const nextSearches = recentSearches.filter((item) => item !== searchTerm);
    setRecentSearches(nextSearches);
    if (nextSearches.length > 0) {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextSearches));
    } else {
      window.localStorage.removeItem(RECENT_SEARCHES_KEY);
    }
  };

  const scrollDiscounts = (direction: -1 | 1) => {
    const container = discountsRef.current;
    if (!container) return;
    container.scrollBy({ left: direction * container.clientWidth, behavior: "smooth" });
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    searchFor(query);
  };

  return (
    <div className="absolute left-0 right-0 top-full z-[60] h-[calc(100vh-4rem)]">
      <button
        type="button"
        aria-label="Close search"
        onClick={closePanel}
        className="absolute inset-0 bg-[#071F2A]/35 backdrop-blur-sm"
      />
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Product search"
      className={`relative z-10 max-h-[calc(100dvh-4rem)] w-full overflow-y-auto overscroll-contain bg-white pb-4 shadow-xl ${isClosing ? "animate-out fade-out-0 slide-out-to-top-4 duration-200 ease-in" : "animate-in fade-in-0 slide-in-from-top-4 duration-500 ease-out"}`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-6 border-b border-gray-200 px-8 py-5 lg:px-12">
        <form onSubmit={submitSearch} className="relative flex w-full max-w-xl items-center border-b-2 border-[#071F2A]">
          <Search className="mr-3 h-5 w-5 shrink-0 text-gray-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="What are you looking for?"
            aria-label="What are you looking for?"
            className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-gray-500"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="px-2 py-1 text-xs text-gray-600 underline underline-offset-4 hover:text-[#071F2A]">
              Clear
            </button>
          )}
        </form>
        <button
          type="button"
          onClick={closePanel}
          aria-label="Close search"
          className="shrink-0 p-2 text-gray-700 hover:text-[#071F2A]"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="mx-auto max-w-[1440px] px-8 lg:px-12">
        <section className="border-b border-gray-200 py-4" aria-labelledby="recent-searches-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="recent-searches-heading" className="text-sm font-semibold uppercase tracking-[1px]">
              Recent searches
            </h2>
            {recentSearches.length > 0 && (
              <button type="button" onClick={clearRecentSearches} className="text-xs text-gray-600 underline underline-offset-4 hover:text-[#071F2A]">
                Clear all
              </button>
            )}
          </div>
          {recentSearches.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-1">
              {recentSearches.map((item) => (
                <div key={item} className="inline-flex shrink-0 items-center border border-gray-300 text-sm hover:border-[#071F2A]">
                  <button type="button" onClick={() => searchFor(item)} className="inline-flex min-w-0 items-center gap-2 py-2 pl-3 text-left">
                    <Search className="h-3.5 w-3.5 shrink-0 text-gray-500" />
                    <span>{item}</span>
                  </button>
                  <button type="button" onClick={() => removeRecentSearch(item)} aria-label={`Remove recent search ${item}`} className="ml-1 grid h-8 w-8 shrink-0 place-items-center text-gray-500 hover:text-[#071F2A]">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">Your recent searches will appear here.</p>
          )}
        </section>

        <section className="pb-4 pt-4" aria-labelledby="discounts-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="discounts-heading" className="text-sm font-semibold uppercase tracking-[1px]">
              Featured discounts
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Show previous discounts"
                onClick={() => scrollDiscounts(-1)}
                className="grid h-8 w-8 place-items-center border border-gray-300 hover:border-[#071F2A]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Show more discounts"
                onClick={() => scrollDiscounts(1)}
                className="grid h-8 w-8 place-items-center border border-gray-300 hover:border-[#071F2A]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div
            ref={discountsRef}
            className="grid grid-flow-col auto-cols-[calc((100%-1rem)/2)] gap-4 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:auto-cols-[calc((100%-2rem)/3)] lg:auto-cols-[calc((100%-5rem)/6)]"
          >
            {discountedProducts.map((product) => {
              const image = product.images.find((item) => item.isPrimary) || product.images[0];
              return (
                <Link key={product.id} href={`/products/${product.slug}`} onClick={closePanel} className="group min-w-0">
                  <div className="search-discount-image relative aspect-[3/4] overflow-hidden bg-white">
                    <Image
                      src={image?.imageUrl || "/placeholders/placeholder.svg"}
                      alt={image?.altText || product.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-contain transition-transform duration-300 group-hover:scale-105"
                      unoptimized
                    />
                  </div>
                  <p className="mt-2 truncate text-sm font-medium">{product.name}</p>
                  <p className="mt-1 text-sm">
                    <span className="text-base font-semibold text-[rgb(208,19,69)]">{formatCurrency(product.salePrice || product.price)}</span>{" "}
                    <span className="text-gray-500 line-through">{formatCurrency(product.price)}</span>
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
    </div>
  );
}
