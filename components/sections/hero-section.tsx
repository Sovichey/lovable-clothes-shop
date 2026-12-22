"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { StarBorder } from "@/components/ui/star-border"; // Import StarBorder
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
    <div className="min-h-[80vh] md:min-h-[70vh] lg:min-h-[60vh] xl:min-h-screen w-full flex items-center justify-center relative p-0">
      <section className="relative min-h-[80vh] md:min-h-[70vh] lg:min-h-[60vh] xl:min-h-screen w-full flex items-center justify-center overflow-hidden z-10 p-0">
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

        {/* Top Overlay Content */}
        <div className="relative z-10 w-full h-full min-h-[80vh] md:min-h-[70vh] lg:min-h-[60vh] xl:min-h-screen flex flex-col">
          <div className="w-full max-w-4xl px-4 mx-auto flex flex-col items-center text-center md:items-start md:text-left md:mt-4 md:ml-4">
            {/* Main Heading */}
            <SparklesText
              text={"Refine Your Style"}
              className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white font-didot uppercase tracking-wide"
              sparklesCount={18}
              colors={{ first: "#9E7AFF", second: "#FE8BBB" }}
            />
            <p className="text-sm text-white leading-relaxed max-w-lg mt-6 tracking-[0.1em] font-bold">
              Premium clothing designed for the modern lifestyle. Experience
              quality, comfort, and style in every piece of our carefully
              curated collection.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center md:justify-start">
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
        <div className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full blur-xl z-10" />
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-gradient-to-br from-secondary/20 to-secondary/5 rounded-full blur-xl z-10" />
      </section>
    </div>
  );
}
