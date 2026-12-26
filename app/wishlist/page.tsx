"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/lib/context/wishlist-context";
import { ProductCard } from "@/components/product/product-card";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  const { items } = useWishlist();
  return (
    <div className="container mx-auto flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center">
      {items.length === 0 ? (
        <>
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
        </>
      ) : (
        <div className="w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
