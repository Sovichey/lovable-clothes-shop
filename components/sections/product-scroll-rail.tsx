"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/lib/types";

interface ProductScrollRailProps {
  products: Product[];
  lightProgress?: boolean;
  insetMobile?: boolean;
  equalCardHeight?: boolean;
}

export function ProductScrollRail({
  products,
  lightProgress = false,
  insetMobile = false,
  equalCardHeight = false,
}: ProductScrollRailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateProgress = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || products.length < 2) {
      setActiveIndex(0);
      return;
    }

    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const progress = maxScroll > 0 ? scroller.scrollLeft / maxScroll : 0;
    setActiveIndex(Math.round(progress * (products.length - 1)));
  }, [products.length]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    updateProgress();
    scroller.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      scroller.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [updateProgress]);

  const scrollToProduct = (index: number) => {
    const scroller = scrollerRef.current;
    const target = scroller?.children.item(index) as HTMLElement | null;
    if (!scroller || !target) return;

    scroller.scrollTo({
      left:
        scroller.scrollLeft +
        target.getBoundingClientRect().left -
        scroller.getBoundingClientRect().left,
      behavior: "smooth",
    });
  };

  return (
    <>
      <div
        ref={scrollerRef}
        className={`${insetMobile ? "mx-0 px-0" : "-mx-4 px-4"} flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5 lg:gap-5`}
      >
        {products.map((product) => (
          <div key={product.id} className="min-w-[72%] snap-start sm:min-w-0">
          <ProductCard product={product} equalHeight={equalCardHeight} />
          </div>
        ))}
      </div>

      {products.length > 1 && (
        <div
          className="mt-4 flex items-center justify-center gap-1 sm:hidden"
          role="group"
          aria-label="Product scrolling progress"
        >
          {products.map((product, index) => (
            <button
              key={product.id}
              type="button"
              aria-label={`Show product ${index + 1} of ${products.length}`}
              aria-current={activeIndex === index ? "true" : undefined}
              onClick={() => scrollToProduct(index)}
              className="grid h-5 w-5 shrink-0 place-items-center"
            >
              <span
                className={`h-2 w-2 rounded-full transition-transform duration-200 ${activeIndex === index ? "scale-[2]" : "scale-100"}`}
                style={{
                  backgroundColor: lightProgress
                    ? activeIndex === index
                      ? "#ffffff"
                      : "rgba(255, 255, 255, 0.5)"
                    : activeIndex === index
                      ? "#071F2A"
                      : "#9ca3af",
                }}
              />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
