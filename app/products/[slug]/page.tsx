"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import Image from "next/image";
import {
  Star,
  Heart,
  Share2,
  Truck,
  Shield,
  RefreshCw,
  Plus,
  Minus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCart } from "@/lib/context/cart-context";
import { useToast } from "@/components/ui/toast";
import type { Product } from "@/lib/types";
import { allProducts } from "@/lib/data/products";
import Link from "next/link";
import { useWishlist } from "@/lib/context/wishlist-context";
import { useCurrency } from "@/lib/context/currency-context";
import { useRouter } from "next/navigation";

export default function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("Black");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isReviewsOpen, setIsReviewsOpen] = useState(false);

  const { addItem } = useCart();
  const { addToast } = useToast();
  const { formatCurrency } = useCurrency();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const router = useRouter();

  const product = allProducts.find((p) => p.slug === params.slug);
  if (!product) {
    return <div className="p-8 text-center text-lg">Product not found</div>;
  }
  const rating = product.averageRating ?? 0;

  const availableColors = [...new Set(product.variants.map((v) => v.color))];
  const availableSizes = product.variants
    .filter((v) => v.color === selectedColor)
    .map((v) => ({ size: v.size, stock: v.stockQuantity }));

  const selectedVariant = product.variants.find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );

  const handleAddToCart = () => {
    if (!selectedSize) {
      addToast({
        type: "error",
        message: "Please select a size",
      });
      return;
    }

    if (!selectedVariant) {
      addToast({
        type: "error",
        message: "Selected variant not available",
      });
      return;
    }

    addItem(product, selectedVariant, quantity);
    addToast({
      type: "success",
      message: "Added to cart successfully!",
    });
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: product.shortDescription || product.description,
          url: shareUrl,
        });
        addToast({ type: "success", message: "Product shared!" });
      } catch (err) {
        addToast({ type: "error", message: "Share cancelled or failed." });
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        addToast({ type: "success", message: "Link copied to clipboard!" });
      } catch (err) {
        addToast({ type: "error", message: "Failed to copy link." });
      }
    }
  };

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Product Images */}
        <div className="mx-auto w-full max-w-md space-y-4 lg:max-w-[26rem] xl:max-w-[28rem]">
          {/* Main Image */}
          <div className="mx-auto aspect-[4/5] w-full max-h-[70vh] overflow-hidden rounded-lg border bg-muted/20">
            <Image
              src={
                product.images[selectedImage]?.imageUrl ||
                "/placeholders/placeholder.svg?height=600&width=600"
              }
              alt={product.images[selectedImage]?.altText || product.name}
              width={600}
              height={600}
              className="h-full w-full object-cover"
              unoptimized
            />
          </div>

          {/* Thumbnail Images */}
          <div className="flex justify-start gap-2 overflow-x-auto">
            {product.images.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setSelectedImage(index)}
                className={`flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${
                  selectedImage === index ? "border-primary" : "border-muted"
                }`}
              >
                <Image
                  src={image.imageUrl || "/placeholders/placeholder.svg"}
                  alt={image.altText || `${product.name} ${index + 1}`}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="min-w-0 space-y-6">
          {/* Header */}
          <div>
            <h1 className="mb-2 text-2xl font-bold tracking-wide uppercase">
              {product.name}
            </h1>
            <button
              type="button"
              className="mb-3 flex items-center gap-1.5 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
              aria-label={`Read ${product.reviewCount ?? 0} reviews. Rated ${rating.toFixed(1)} out of 5 stars.`}
              onClick={() => setIsReviewsOpen(true)}
            >
              <span className="flex items-center" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => (
                  <span key={index} className="relative inline-block h-4 w-4">
                    <Star className="absolute inset-0 h-4 w-4 text-gray-300" />
                    <span
                      className="absolute inset-y-0 left-0 overflow-hidden"
                      style={{
                        width: `${Math.max(0, Math.min(1, rating - index)) * 100}%`,
                      }}
                    >
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    </span>
                  </span>
                ))}
              </span>
              <span className="text-sm font-medium">{rating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground underline underline-offset-2">
                Read {product.reviewCount ?? 0} reviews
              </span>
            </button>
            <p className="text-sm text-muted-foreground mb-4">Fashion Haven</p>
            {/* ...rest of header... */}
          </div>

          {/* Color Selection */}
          <div className="space-y-3">
            <h3 className="font-bold tracking-wide mb-2">Available Colors</h3>
            <div className="grid w-full max-w-sm grid-cols-2 gap-3">
              {availableColors.map((color) => {
                const colorVariant = product.variants.find(
                  (v) => v.color === color
                );
                return (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color);
                      setSelectedSize("");
                      setQuantity(1);
                    }}
                    className={`flex min-w-0 flex-col items-center justify-center rounded-none border bg-background p-4 shadow-sm transition-all
                      ${
                        selectedColor === color
                          ? "border-primary"
                          : "border-gray-200 hover:border-primary"
                      }
                    `}
                    title={color}
                  >
                    <span
                      className="w-8 h-8 rounded-full border border-gray-300 mb-2"
                      style={{
                        backgroundColor: colorVariant?.colorHex || "#ccc",
                      }}
                    />
                    <span
                      className={`whitespace-nowrap text-sm ${
                        selectedColor === color
                          ? "font-bold text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {color}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold tracking-wide">Size</h3>
              <Button asChild variant="link" className="p-0 h-auto">
                <Link href="/size-guide">Size Guide</Link>
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map(({ size, stock }) => (
                <button
                  key={size}
                  onClick={() => {
                    setSelectedSize(size);
                    setQuantity(1);
                  }}
                  disabled={stock === 0}
                  className={`min-w-14 whitespace-nowrap rounded-none border border-black px-3 py-2 text-sm transition-colors ${
                    selectedSize === size
                      ? "border-primary bg-primary text-primary-foreground"
                      : stock === 0
                      ? "border-muted bg-muted text-muted-foreground cursor-not-allowed"
                      : "border-muted hover:border-primary"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="space-y-3">
            <h3 className="font-bold tracking-wide">Quantity</h3>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="icon"
                className="rounded-none"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                className="rounded-none"
                onClick={() => {
                  if (
                    selectedVariant &&
                    quantity < selectedVariant.stockQuantity
                  ) {
                    setQuantity(quantity + 1);
                  }
                }}
                disabled={
                  !selectedVariant ||
                  quantity >= (selectedVariant?.stockQuantity || 1)
                }
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {selectedVariant && (
              <p className="text-sm text-muted-foreground">
                {selectedVariant.stockQuantity} in stock
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Button
              size="lg"
              className="w-full font-bold rounded-none hover:text-black hover:bg-transparent border-2 border-black hover:bordor-black tracking-wide"
              onClick={handleAddToCart}
              disabled={
                !selectedSize ||
                !selectedVariant ||
                selectedVariant.stockQuantity === 0
              }
            >
              Add to Cart - {formatCurrency((product.salePrice || product.price) * quantity)}
            </Button>

            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <Button
                variant="outline"
                size="lg"
                className="w-full min-w-0 bg-white font-bold border-black rounded-none hover:bg-black hover:text-white tracking-wide"
                onClick={() => {
                  if (wishlisted) {
                    removeFromWishlist(product.id);
                  } else {
                    addToWishlist(product);
                  }
                }}
              >
                <Heart
                  className={`h-4 w-4 mr-2 text-black hover:text-white ${
                    wishlisted
                      ? "fill-red-500 text-red-500"
                      : "text-muted-foreground"
                  }`}
                />
                {wishlisted ? "Wishlisted" : "Add to Wishlist"}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full bg-white font-bold border-black rounded-none hover:bg-black hover:text-white tracking-wide sm:w-auto"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 gap-4 border-t py-6 sm:grid-cols-3">
            <div className="text-center space-y-2">
              <Truck className="h-6 w-6 mx-auto text-primary" />
              <div>
                <p className="font-medium text-sm">Free Shipping</p>
                <p className="text-xs text-muted-foreground">
                  On orders over $50
                </p>
              </div>
            </div>
            <div className="text-center space-y-2">
              <RefreshCw className="h-6 w-6 mx-auto text-primary" />
              <div>
                <p className="font-medium text-sm">Easy Returns</p>
                <p className="text-xs text-muted-foreground">30-day policy</p>
              </div>
            </div>
            <div className="text-center space-y-2">
              <Shield className="h-6 w-6 mx-auto text-primary" />
              <div>
                <p className="font-medium text-sm">Quality Guarantee</p>
                <p className="text-xs text-muted-foreground">
                  Premium materials
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="mt-16">
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="h-auto justify-start gap-2 rounded-none border-b border-gray-200 bg-transparent p-0 text-black">
            <TabsTrigger
              value="description"
              className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:text-black data-[state=active]:shadow-none"
            >
              Description
            </TabsTrigger>
            <TabsTrigger
              value="details"
              className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:text-black data-[state=active]:shadow-none"
            >
              Details & Care
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <div className="prose max-w-none">
              <p className="text-muted-foreground leading-relaxed text-left">
                {product.description}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="details" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-4">Product Details</h3>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Material:</dt>
                    <dd>{product.material}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">SKU:</dt>
                    <dd>{product.sku}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Brand:</dt>
                    <dd>{product.brand}</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="font-semibold mb-4">Care Instructions</h3>
                <ul className="space-y-2 text-muted-foreground">
                  {(product.careInstructions || "Follow the care label for this item.")
                    .split("\n")
                    .map((instruction, index) => (
                      <li key={index} className="flex gap-2">
                        <span aria-hidden="true">•</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </TabsContent>

        </Tabs>
      </div>

      <Dialog open={isReviewsOpen} onOpenChange={setIsReviewsOpen}>
        <DialogContent className="flex h-[100dvh] max-h-[100dvh] w-screen max-w-none flex-col items-stretch justify-start gap-4 overflow-y-auto rounded-none border-0 p-4 sm:h-auto sm:max-h-[85vh] sm:w-full sm:max-w-2xl sm:border sm:p-6">
          <DialogHeader>
            <DialogTitle className="pr-8 text-left font-bold uppercase tracking-wide">
              Customer reviews
            </DialogTitle>
            <p className="text-left text-xs text-muted-foreground">
              Demo content only. Replace these examples with verified customer feedback.
            </p>
          </DialogHeader>
          <div className="space-y-4">
            {[
                {
                  name: "Maya R.",
                  date: "June 12, 2025",
                  rating: 4.8,
                  title: "Lovely quality",
                  comment:
                    "The fabric feels soft and well made, and the piece looks just like the photos.",
                },
                {
                  name: "Amelia T.",
                  date: "May 28, 2025",
                  rating: 4.5,
                  title: "A great wardrobe staple",
                  comment:
                    "Comfortable to wear and easy to style. I would happily recommend it.",
                },
                {
                  name: "Jordan P.",
                  date: "May 9, 2025",
                  rating: 4.2,
                  title: "Fits beautifully",
                  comment:
                    "The fit is comfortable and the finish feels thoughtful. Very pleased with the look.",
                },
            ].map((review) => (
                <article
                  key={review.name}
                  className="border border-gray-200 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Image
                        src="/placeholders/placeholder-user.jpg"
                        alt={`${review.name} profile`}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-full border border-gray-200 object-cover"
                      />
                      <div>
                      <h4 className="font-semibold">{review.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {review.name}
                      </p>
                      </div>
                    </div>
                    <time className="text-xs text-muted-foreground">
                      {review.date}
                    </time>
                  </div>
                  <div
                    className="mt-3 flex items-center gap-1"
                    aria-label={`${review.rating.toFixed(1)} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <span key={index} className="relative inline-block h-4 w-4">
                        <Star className="absolute inset-0 h-4 w-4 text-gray-300" aria-hidden="true" />
                        <span
                          className="absolute inset-y-0 left-0 overflow-hidden"
                          style={{
                            width: `${Math.max(0, Math.min(1, review.rating - index)) * 100}%`,
                          }}
                        >
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                        </span>
                      </span>
                    ))}
                    <span className="ml-1 text-sm font-medium">
                      {review.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                </article>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
