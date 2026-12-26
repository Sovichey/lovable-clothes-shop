"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const shortcuts = [
  { label: "Women", href: "/products/women", image: "/category/hero-shortcuts/women.png" },
  { label: "Men", href: "/products/men", image: "/category/hero-shortcuts/men.png" },
  { label: "Dresses", href: "/products/women?category=dress", image: "/category/hero-shortcuts/dresses.png" },
  { label: "Tops", href: "/products?category=tops", image: "/category/hero-shortcuts/tops.png" },
  { label: "Shoes", href: "/products?category=shoes", image: "/category/hero-shortcuts/shoes.png" },
  { label: "Bags", href: "/products/accessories?category=bag", image: "/category/hero-shortcuts/bags.png" },
  { label: "Accessories", href: "/products/accessories", image: "/category/hero-shortcuts/accessories.png" },
];

export function CategoryShortcuts() {
  const shortcutsRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const scroller = shortcutsRef.current;
    if (!scroller) return;

    const updateScrollControls = () => {
      setCanScrollLeft(scroller.scrollLeft > 1);
      setCanScrollRight(
        scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1
      );
    };

    updateScrollControls();
    scroller.addEventListener("scroll", updateScrollControls, { passive: true });
    window.addEventListener("resize", updateScrollControls);

    return () => {
      scroller.removeEventListener("scroll", updateScrollControls);
      window.removeEventListener("resize", updateScrollControls);
    };
  }, []);

  return (
    <nav
      aria-label="Shop by category"
      className="relative left-1/2 w-screen -translate-x-1/2 bg-white pt-8 pb-4"
    >
      <div className="w-full px-4 md:px-[5%]">
        <div className="flex w-full min-w-0 items-center gap-1">
          <button
            type="button"
            aria-label="Scroll categories left"
            aria-hidden={!canScrollLeft}
            disabled={!canScrollLeft}
            onClick={() => shortcutsRef.current?.scrollBy({ left: -220, behavior: "smooth" })}
            className={`-ml-4 inline-flex h-10 w-7 shrink-0 items-center justify-center text-[#071F2A] transition-all duration-300 ease-out ${
              canScrollLeft
                ? "translate-x-0 opacity-100"
                : "-translate-x-1 pointer-events-none opacity-0"
            }`}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div
            ref={shortcutsRef}
            className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
          <div className="flex min-w-max justify-between gap-5 sm:min-w-0 sm:gap-6">
            {shortcuts.map((shortcut) => (
              <Link
                key={shortcut.label}
                href={shortcut.href}
                className="group flex w-24 shrink-0 flex-col items-center gap-2 text-center sm:w-28"
              >
                <span
                  aria-hidden="true"
                  className={`relative grid h-[88px] w-[88px] place-items-center overflow-hidden rounded-full border border-gray-200 transition-colors group-hover:border-gray-400 sm:h-[104px] sm:w-[104px] ${
                    shortcut.label === "Bags"
                      ? "bg-[#f2f2f2]"
                      : ["Women", "Men", "Dresses", "Accessories"].includes(shortcut.label)
                        ? "bg-white"
                        : "bg-gray-100"
                  }`}
                >
                  <Image
                    src={shortcut.image}
                    alt=""
                    fill
                    sizes="104px"
                    className={`${
                      ["Women", "Men", "Dresses", "Bags", "Accessories"].includes(shortcut.label)
                        ? "object-contain p-1"
                        : "object-cover"
                    } ${
                      shortcut.label === "Women"
                        ? "scale-95"
                        : shortcut.label === "Bags"
                        ? "scale-110"
                        : ""
                    }`}
                  />
                </span>
                <span className="text-sm font-normal uppercase tracking-[1px] text-[#071F2A] group-hover:underline">
                  {shortcut.label}
                </span>
              </Link>
            ))}
          </div>
          </div>
          <button
            type="button"
            aria-label="Scroll categories right"
            aria-hidden={!canScrollRight}
            disabled={!canScrollRight}
            onClick={() => shortcutsRef.current?.scrollBy({ left: 220, behavior: "smooth" })}
            className={`-mr-4 inline-flex h-10 w-7 shrink-0 items-center justify-center text-[#071F2A] transition-all duration-300 ease-out ${
              canScrollRight
                ? "translate-x-0 opacity-100"
                : "translate-x-1 pointer-events-none opacity-0"
            }`}
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </div>
    </nav>
  );
}
