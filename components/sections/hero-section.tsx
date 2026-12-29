"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const heroImages = [
  "/hero/model.png",
  "/hero/model1.png",
  "/hero/model2.png",
  "/hero/model5.png",
  "/hero/model6.png",
];
const SLIDE_DURATION_MS = 4000;
const IMAGE_HOLD_DURATION_MS = 3000;
const SLIDE_INTERVAL_MS = SLIDE_DURATION_MS + IMAGE_HOLD_DURATION_MS;
const heroTitles = [
  ["Make It", "Unforgettable"],
  ["Dress Up", "Shine Bright"],
  ["Celebrate in", "Style"],
  ["Step Into", "Spotlight"],
  ["Leave Some", "Sparkle"],
  ["Make It", "Legendary"],
  ["Glamour Meets", "Midnight"],
  ["Turn Heads", "Tonight"],
];

export function HeroSection() {
  const [slideState, setSlideState] = useState({
    current: 0,
    previous: heroImages.length - 1,
    animate: true,
  });
  const { current: currentImageIndex, previous: previousImageIndex } = slideState;
  const [titleIndex, setTitleIndex] = useState(0);
  const [titleVisible, setTitleVisible] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);

  useEffect(() => {
    const updateVisibility = () => {
      const visible = document.visibilityState === "visible";
      setIsPageVisible(visible);
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  const showImage = (nextIndex: number) => {
    setSlideState((current) =>
      current.current === nextIndex
        ? current
        : { current: nextIndex, previous: nextIndex, animate: false }
    );
  };

  const moveImage = (direction: -1 | 1) => {
    setSlideState((current) => ({
      previous: current.current,
      current: (current.current + direction + heroImages.length) % heroImages.length,
      animate: false,
    }));
  };

  useEffect(() => {
    if (!isPageVisible) return;

    const interval = setInterval(() => {
      setSlideState((current) => ({
        previous: current.current,
        current: (current.current + 1) % heroImages.length,
        animate: true,
      }));
    }, SLIDE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isPageVisible]);

  useEffect(() => {
    let swapTimeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setTitleVisible(false);
      swapTimeout = setTimeout(() => {
        setTitleIndex((current) => (current + 1) % heroTitles.length);
        setTitleVisible(true);
      }, 500);
    }, 3800);

    return () => {
      clearInterval(interval);
      if (swapTimeout) clearTimeout(swapTimeout);
    };
  }, []);

  return (
    <div className="relative left-1/2 w-screen -translate-x-1/2">
      <section className="relative flex min-h-[calc(100svh_-_5rem)] w-full items-center overflow-hidden z-10">
        {/* Background Image Carousel */}
        <div className="pointer-events-none absolute inset-0 z-0 h-full w-full">
          {heroImages.map((image, index) => (
            <Image
              key={image}
              src={image}
              alt={index === currentImageIndex ? `Fashion model ${index + 1}` : ""}
              fill
              sizes="100vw"
              loading="eager"
              className={`object-cover object-center will-change-transform ${
                slideState.animate && isPageVisible
                  ? "transition-transform [transition-duration:4000ms] ease-in-out motion-reduce:transition-none"
                  : "transition-none"
              } ${
                index === currentImageIndex
                  ? "z-20 translate-x-0"
                  : index === previousImageIndex
                    ? "z-10 -translate-x-full"
                    : "z-0 translate-x-full"
              }`}
              priority={index === 0}
            />
          ))}
        </div>

        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/65 via-black/25 to-black/10 shadow-[inset_0_0_100px_20px_rgba(0,0,0,0.2)]" />

        {/* Hero copy */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5 text-center">
          <div className="pointer-events-auto flex w-full max-w-[min(92vw,70rem)] flex-col items-center text-white">
            <div className="mb-4 flex items-center justify-center gap-3 sm:mb-6">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] sm:text-xs sm:tracking-[0.3em]">
                THE FINAL NIGHT · 2025 / 26
              </p>
            </div>
            <h1 aria-live="polite" className="max-w-full break-words text-[clamp(2.5rem,6.8vw,6.75rem)] font-semibold uppercase leading-[0.95] tracking-[-0.045em] drop-shadow-[0_3px_20px_rgba(0,0,0,0.35)]">
              <span className={`flex flex-col items-center gap-2 transition-[opacity,transform] duration-500 ease-in-out motion-reduce:transition-none sm:gap-3 ${titleVisible ? "scale-100 opacity-100" : "scale-[0.98] opacity-0"}`}>
                <span className="font-didot text-[clamp(2.75rem,7vw,6.75rem)] font-normal italic uppercase leading-[0.95] tracking-[-0.045em]">
                  {heroTitles[titleIndex][0]}
                </span>
                <span className="text-[clamp(1.25rem,3vw,2.5rem)] font-medium lowercase leading-tight tracking-[0.04em]">
                  {heroTitles[titleIndex][1]}
                </span>
              </span>
            </h1>
            <div className="mt-5 flex w-full max-w-3xl flex-col items-center gap-4 sm:mt-7 sm:gap-6">
              <p className="max-w-[42rem] text-sm leading-relaxed text-white/90 [text-wrap:pretty] sm:text-base lg:text-lg">
                One last look. One unforgettable entrance. Discover the statement-making pieces designed to turn every New Year's Eve moment into your own fashion moment.
              </p>
              <Button
                size="lg"
                className="h-11 shrink-0 rounded-none border border-white bg-white px-6 text-xs font-bold tracking-[0.16em] text-black hover:bg-transparent hover:text-white sm:h-12 sm:px-8"
                asChild
              >
                <Link href="/products" aria-label="Shop the New Year's Eve edit">SHOP THE NYE EDIT</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Image Indicators (centered at bottom) */}
        <div className="pointer-events-auto absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 space-x-2">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => showImage(index)}
              aria-pressed={index === currentImageIndex}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentImageIndex ? "bg-white w-6" : "bg-white/50"
              }`}
              aria-label={`Show image ${index + 1}`}
            />
          ))}
        </div>

        <div className="pointer-events-auto absolute bottom-5 right-4 z-20 hidden items-center gap-2 sm:bottom-8 sm:right-8 sm:flex">
          <button
            type="button"
            aria-label="Show previous hero image"
            onClick={() => moveImage(-1)}
            className="grid h-9 w-9 place-items-center border border-gray-300 text-white transition hover:border-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Show next hero image"
            onClick={() => moveImage(1)}
            className="grid h-9 w-9 place-items-center border border-gray-300 text-white transition hover:border-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Decorative Elements */}
      </section>
    </div>
  );
}
