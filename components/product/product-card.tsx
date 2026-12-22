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

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { addToast } = useToast();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  const primaryImage =
    product.images.find((img) => img.isPrimary) || product.images[0];
  const hasDiscount = product.salePrice && product.salePrice < product.price;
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
        className="absolute top-2 right-2 z-10 h-8 w-8 bg-transparent border border-grey rounded-full hover:bg-black/5 transition-colors"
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
          className={`h-4 w-4 transition-colors ${
            wishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"
          }`}
        />
      </Button>

      {/* Sale Badge */}
      {hasDiscount && (
        <Badge className="absolute top-2 left-2 z-10 bg-red-500 hover:bg-red-600">
          Sale
        </Badge>
      )}

      {/* Product Image */}
      <Link href={`/products/${product.slug}`}>
        <div className="aspect-square overflow-hidden relative group">
          <Image
            src={
              primaryImage?.imageUrl || "/placeholder.svg?height=200&width=200"
            }
            alt={primaryImage?.altText || product.name}
            width={200}
            height={200}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            unoptimized
          />
          {/* Quick View Overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer pointer-events-none">
            <span className="text-xs font-bold tracking-wide text-black rounded-sm border-1 border-black px-4 py-1 bg-white/80 pointer-events-auto hover:underline">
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
        {product.brand && (
          <p className="text-xs text-muted-foreground">{product.brand}</p>
        )}
        {/* Price */}
        <div className="flex items-center justify-center space-x-2">
          <span className="font-semibold text-sm">
            ${product.salePrice || product.price}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              ${product.price}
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
