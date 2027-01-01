"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { allProducts } from "@/lib/data/products";
import { useCurrency } from "@/lib/context/currency-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const RECENT_SEARCHES_KEY = "fashion-haven-recent-searches";
const discountedProducts = allProducts
  .filter((product) => product.salePrice && product.salePrice < product.price)
  .slice(0, 9);

export default function SearchPage() {
  const router = useRouter();
  const { formatCurrency } = useCurrency();
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedSearches = JSON.parse(
        window.localStorage.getItem(RECENT_SEARCHES_KEY) || "[]"
      );
      if (Array.isArray(savedSearches)) {
        setRecentSearches(savedSearches.filter((item) => typeof item === "string").slice(0, 5));
      }
    } catch {
      setRecentSearches([]);
    }
  }, []);

  const searchFor = (searchTerm: string) => {
    const trimmedTerm = searchTerm.trim();
    if (!trimmedTerm) return;

    const nextSearches = [
      trimmedTerm,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== trimmedTerm.toLowerCase()
      ),
    ].slice(0, 5);
    setRecentSearches(nextSearches);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextSearches));
    router.push(`/products?search=${encodeURIComponent(trimmedTerm)}`);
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

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-5xl px-4 py-8 sm:py-12">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          searchFor(query);
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
        <Input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products, styles, and accessories"
          aria-label="Search products, styles, and accessories"
          className="h-12 rounded-none border-[#071F2A] pl-12 pr-24 text-base"
        />
        <Button
          type="submit"
          className="absolute right-0 top-0 h-12 rounded-none px-5"
          aria-label="Submit search"
        >
          Search
        </Button>
      </form>

      <section className="mt-8" aria-labelledby="recent-searches-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-searches-heading" className="text-sm font-semibold uppercase tracking-[1px]">
            Recent searches
          </h2>
          {recentSearches.length > 0 && (
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-xs text-gray-600 underline underline-offset-4 hover:text-[#071F2A]"
            >
              Clear all
            </button>
          )}
        </div>
        {recentSearches.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item) => (
              <div key={item} className="inline-flex items-center border border-gray-300 text-sm hover:border-[#071F2A]">
                <button
                  type="button"
                  onClick={() => searchFor(item)}
                  className="inline-flex min-w-0 items-center gap-2 py-2 pl-3 text-left"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-gray-500" />
                  <span>{item}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeRecentSearch(item)}
                  aria-label={`Remove recent search ${item}`}
                  className="ml-1 grid h-8 w-8 shrink-0 place-items-center text-gray-500 hover:text-[#071F2A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">Your recent searches will appear here.</p>
        )}
      </section>

      <section className="mt-10" aria-labelledby="discounts-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="discounts-heading" className="text-sm font-semibold uppercase tracking-[1px]">
            Featured discounts
          </h2>
          <Link href="/products" className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.6px] underline underline-offset-4">
            Shop all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {discountedProducts.map((product) => {
            const image = product.images.find((item) => item.isPrimary) || product.images[0];
            return (
              <Link key={product.id} href={`/products/${product.slug}`} className="group min-w-0">
                <div className="relative aspect-[3/4] overflow-hidden bg-white">
                  <Image
                    src={image?.imageUrl || "/placeholders/placeholder.svg"}
                    alt={image?.altText || product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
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
    </main>
  );
}
