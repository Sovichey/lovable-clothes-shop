"use client";

import type React from "react";

import Image from "next/image";
import Link from "next/link";
import { Heart, Star, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types";
import { useState } from "react";
import { useCart } from "@/lib/context/cart-context";
import { useToast } from "@/components/ui/toast";
import { useWishlist } from "@/lib/context/wishlist-context";
import { useCurrency } from "@/lib/context/currency-context";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { addToast } = useToast();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const { formatCurrency } = useCurrency();

  const primaryImage =
    product.images.find((img) => img.isPrimary) || product.images[0];
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const rating = product.averageRating ?? 0;
  const discountPercentage = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;
  const defaultVariant = product.variants[0]; // Use first variant as default
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation to product page
    e.stopPropagation();

    if (defaultVariant) {
      addItem(product, defaultVariant, 1);
      addToast({
        type: "success",
        message: `${product.name} added to cart!`,
      });
    }
  };

  return (
    <div className="group relative bg-card border overflow-hidden hover:shadow-lg transition-shadow">
      {/* Wishlist Button */}
      <Button
        variant="ghost"
        size="icon"
          className="absolute right-2 top-2 z-10 h-10 w-10 rounded-full border border-white/40 bg-white/25 p-0 text-black shadow-lg backdrop-blur-md transition-colors hover:bg-white/40"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (wishlisted) {
            removeFromWishlist(product.id);
          } else {
            addToWishlist(product);
          }
        }}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart
          className={`!h-5 !w-5 text-black transition-colors ${
            wishlisted ? "fill-black" : "fill-none"
          }`}
          strokeWidth={1.25}
        />
      </Button>

      {/* Sale Badge */}
      {hasDiscount && (
        <Badge className="absolute left-0 top-0 z-10 rounded-none border border-red-600 bg-red-600 px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-red-700">
          -{discountPercentage}%
        </Badge>
      )}

      {/* Product Image */}
      <Link href={`/products/${product.slug}`}>
        <div className="group relative aspect-[5/6] overflow-hidden">
          <Image
            src={
              primaryImage?.imageUrl || "/placeholders/placeholder.svg?height=200&width=200"
            }
            alt={primaryImage?.altText || product.name}
            width={200}
            height={200}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            unoptimized
          />
          {/* Quick View Overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer pointer-events-none">
            <span className="rounded-none border border-black bg-white/80 px-4 py-1 text-xs font-bold tracking-wide text-black pointer-events-auto hover:underline">
              QUICK VIEW
            </span>
          </div>
        </div>
      </Link>

      {/* Product Info */}
      <div className="pt-2 pb-4 space-y-2 text-center">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-bold tracking-wide text-xs hover:text-primary transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <div
          className="flex items-center justify-center gap-1"
          aria-label={`Rated ${rating.toFixed(1)} out of 5`}
        >
          <span className="flex items-center" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} className="relative inline-block h-3 w-3">
                <Star className="absolute inset-0 h-3 w-3 text-gray-300" />
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{
                    width: `${Math.max(0, Math.min(1, rating - index)) * 100}%`,
                  }}
                >
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </span>
              </span>
            ))}
          </span>
          <span className="text-xs font-medium">{rating.toFixed(1)}</span>
        </div>
        {product.brand && (
          <p className="text-xs text-muted-foreground">{product.brand}</p>
        )}
        {/* Price */}
        <div className="flex items-center justify-center space-x-2">
          <span className="font-semibold text-sm">
            {formatCurrency(product.salePrice || product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
        {/* Available Colors */}
        {product.variants && product.variants.length > 0 && (
          <div className="flex justify-center space-x-1">
            {[...new Set(product.variants.map((v) => v.colorHex))]
              .slice(0, 4)
              .map((colorHex, index) => (
                <div
                  key={index}
                  className="w-5 h-5 rounded-full border border-gray-400"
                  style={{ backgroundColor: colorHex || "#ccc" }}
                />
              ))}
            {[...new Set(product.variants.map((v) => v.colorHex))].length >
              4 && (
              <span className="text-xs text-muted-foreground">
                +
                {[...new Set(product.variants.map((v) => v.colorHex))].length -
                  4}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
