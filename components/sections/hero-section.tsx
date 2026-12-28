"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { SparklesText } from "@/components/ui/sparkles-text";
import { GetStartedButton } from "@/components/ui/get-started-button";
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

export function HeroSection() {
  const [slideState, setSlideState] = useState({
    current: 0,
    previous: heroImages.length - 1,
    animate: true,
  });
  const { current: currentImageIndex, previous: previousImageIndex } = slideState;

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
    const interval = setInterval(() => {
      setSlideState((current) => ({
        previous: current.current,
        current: (current.current + 1) % heroImages.length,
        animate: true,
      }));
    }, SLIDE_INTERVAL_MS);

    return () => clearInterval(interval);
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
                slideState.animate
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

        <div className="pointer-events-none absolute inset-0 z-[1] bg-[#071F2A]/25 shadow-[inset_0_0_120px_35px_rgba(0,0,0,0.3)]" />

        {/* Hero copy */}
        <div className="relative z-10 flex w-full items-center py-24 sm:py-28">
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-6 text-center sm:px-10 md:px-14 lg:px-20">
            {/* Main Heading */}
            <SparklesText
              text={"Refine Your Style"}
              className="text-4xl font-bold leading-tight text-white font-didot uppercase tracking-[1px] sm:text-5xl lg:text-7xl"
              sparklesCount={18}
              colors={{ first: "#9E7AFF", second: "#FE8BBB" }}
            />
            <p className="mt-5 max-w-xl text-sm font-medium leading-relaxed tracking-[0.6px] text-white sm:text-base lg:mt-6">
              Premium clothing designed for the modern lifestyle. Experience
              quality, comfort, and style in every piece of our carefully
              curated collection.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <GetStartedButton className="bg-gray-100 text-gray-900 hover:bg-gray-200 border-0 rounded-none" />
              <Button
                size="lg"
                className="text-xs bg-gray-100 text-gray-900 border rounded-none hover:text-white hover:bg-transparent hover:border-[#071F2A] font-bold tracking-wide"
                asChild
              >
                <Link href="#collections" aria-label="Explore Collections">
                  EXPLORE COLLECTIONS
                </Link>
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
