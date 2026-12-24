"use client";

import Link from "next/link";
import Image from "next/image";
import { ScrollAnimation } from "@/components/ui/scroll-animation";

const categories = [
  {
    title: "Men's Collection",
    description: "Discover masculine style",
    href: "/products/men",
    image: "/category/mencollection.png",
  },
  {
    title: "Women's Collection",
    description: "Elegant and modern",
    href: "/products/women",
    image: "/category/womencollection.png",
  },
  {
    title: "Accessories",
    description: "Complete your look",
    href: "/products/accessories",
    image: "/category/accessories.png",
  },
];

export function CategorySection() {
  return (
    <ScrollAnimation animation="fadeInUp">
      <section id="collections" className="container mx-auto scroll-mt-24 px-4 py-6">
        <div className="mb-2 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <h2 className="text-center text-3xl font-bold uppercase leading-none tracking-tight sm:text-left sm:text-4xl lg:text-5xl">
            Find Your Style
          </h2>
          <p className="mx-auto max-w-sm text-center text-xs leading-relaxed tracking-wide text-black sm:mx-0 sm:text-right">
            Explore thoughtfully selected clothing and accessories for every
            occasion. Find versatile pieces, fresh seasonal looks, and the
            details that make your style your own.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
          {categories.map((category, index) => (
            <ScrollAnimation
              key={category.title}
              animation={
                index === 0
                  ? "fadeInLeft"
                  : index === 2
                  ? "fadeInRight"
                  : "fadeInUp"
              }
              delay={100 + index * 100}
            >
              <Link
                href={category.href}
                className="group relative block h-80 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
                <Image
                  src={category.image || "/placeholders/placeholder.svg"}
                  alt={category.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  unoptimized
                />
                <div className="absolute inset-0 z-20 flex items-end p-8">
                  <div className="text-white text-center w-full">
                    <h3 className="text-lg font-bold mb-2 transition-colors tracking-[0.1em] uppercase">
                      {category.title}
                    </h3>
                    <p className="text-xs text-white/90 group-hover:text-white transition-colors tracking-[0.1em] uppercase">
                      {category.description}
                    </p>
                  </div>
                </div>
                <div className="absolute inset-0 z-30 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300" />
              </Link>
            </ScrollAnimation>
          ))}
        </div>
      </section>
    </ScrollAnimation>
  );
}
