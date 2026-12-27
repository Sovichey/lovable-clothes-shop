"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/lib/context/wishlist-context";
import { ProductCard } from "@/components/product/product-card";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  const { items } = useWishlist();
  return (
    <div className="container mx-auto min-h-[calc(100vh-8rem)] px-4">
      {items.length === 0 ? (
        <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center text-center">
          <div className="mb-8">
            <Heart aria-hidden="true" className="h-14 w-14 text-[#071F2A]" strokeWidth={1.5} />
          </div>
          <div className="mb-8">
            <p className="text-lg font-semibold text-gray-700">
              <span className="text-[#071F2A] font-bold tracking-[1px] uppercase">
                Your wishlist is empty!
              </span>
            </p>
            <p className="text-muted-foreground text-sm mt-3">
              Start exploring and add products you love!
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="rounded-none font-bold tracking-wide border border-[#071F2A] hover:text-[#071F2A] hover:bg-white"
          >
            <Link href="/products">Browse Products</Link>
          </Button>
        </div>
      ) : (
        <div className="w-full">
          <div className="-mx-2 mt-8 grid grid-cols-2 gap-[2px] md:mx-0 md:gap-4 xl:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
