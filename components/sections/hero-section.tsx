"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { SparklesText } from "@/components/ui/sparkles-text";
import { GetStartedButton } from "@/components/ui/get-started-button";

const heroImages = ["/hero/model3.png", "/hero/model4.png"];

export function HeroSection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 2000); // Change image every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full">
      <section className="relative flex min-h-[calc(100svh_-_5rem)] w-full items-center overflow-hidden z-10">
        {/* Background Image Carousel */}
        <div className="absolute inset-0 w-full h-full z-0">
          <div className="absolute inset-0 w-full h-full">
            <Image
              src={heroImages[currentImageIndex] || "/placeholder.svg"}
              alt={`Fashion model ${currentImageIndex + 1}`}
              fill
              className="object-cover w-full h-full"
              priority={currentImageIndex === 0}
              unoptimized
            />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 z-[1] bg-black/25 shadow-[inset_0_0_120px_35px_rgba(0,0,0,0.3)]" />

        {/* Hero copy */}
        <div className="relative z-10 flex w-full items-center py-24 sm:py-28">
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-6 text-center sm:px-10 md:px-14 lg:px-20">
            {/* Main Heading */}
            <SparklesText
              text={"Refine Your Style"}
              className="text-4xl font-bold leading-tight text-white font-didot uppercase tracking-wide sm:text-5xl lg:text-7xl"
              sparklesCount={18}
              colors={{ first: "#9E7AFF", second: "#FE8BBB" }}
            />
            <p className="mt-5 max-w-xl text-sm font-medium leading-relaxed tracking-[0.06em] text-white sm:text-base lg:mt-6">
              Premium clothing designed for the modern lifestyle. Experience
              quality, comfort, and style in every piece of our carefully
              curated collection.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <GetStartedButton className="bg-gray-100 text-gray-900 hover:bg-gray-200 border-0 rounded-none" />
              <Button
                size="lg"
                className="text-xs bg-gray-100 text-gray-900 border rounded-none hover:text-white hover:bg-transparent hover:border-black font-bold tracking-wide"
                asChild
              >
                <Link href="/products/men" aria-label="Explore Collections">
                  EXPLORE COLLECTIONS
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Image Indicators (centered at bottom) */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentImageIndex ? "bg-white w-6" : "bg-white/50"
              }`}
              aria-label={`Show image ${index + 1}`}
            />
          ))}
        </div>

        {/* Decorative Elements */}
      </section>
    </div>
  );
}
