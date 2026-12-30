"use client";

export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, TouchEvent } from "react";
import Image from "next/image";
import {
  Star,
  BadgeCheck,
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
import { ProductScrollRail } from "@/components/sections/product-scroll-rail";

export default function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = allProducts.find((item) => item.slug === params.slug);
  const primaryImageColor =
    product?.images.find((image) => image.isPrimary)?.color ??
    product?.images[0]?.color ??
    product?.variants[0]?.color ??
    "";
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(primaryImageColor);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isReviewsOpen, setIsReviewsOpen] = useState(false);
  const [isCartConfirmationOpen, setIsCartConfirmationOpen] = useState(false);
  const cartSheetTouchStartY = useRef<number | null>(null);
  const cartSheetCurrentDragY = useRef(0);
  const [cartSheetDragY, setCartSheetDragY] = useState(0);
  const [reportedReviews, setReportedReviews] = useState<string[]>([]);

  useEffect(() => {
    setSelectedImage(0);
    setSelectedColor(primaryImageColor);
    setSelectedSize("");
    setQuantity(1);
  }, [params.slug, primaryImageColor]);

  const { addItem } = useCart();
  const { addToast } = useToast();
  const { formatCurrency } = useCurrency();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const router = useRouter();

  const handleCartSheetTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (window.matchMedia("(min-width: 640px)").matches) return;
    cartSheetTouchStartY.current = event.touches[0]?.clientY ?? null;
  };
  const handleCartSheetTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (cartSheetTouchStartY.current === null) return;
    const dragY = Math.max(0, event.touches[0].clientY - cartSheetTouchStartY.current);
    cartSheetCurrentDragY.current = dragY;
    setCartSheetDragY(dragY);
  };
  const handleCartSheetTouchEnd = () => {
    if (cartSheetCurrentDragY.current > 100) setIsCartConfirmationOpen(false);
    cartSheetCurrentDragY.current = 0;
    setCartSheetDragY(0);
    cartSheetTouchStartY.current = null;
  };

  if (!product) {
    return <div className="p-8 text-center text-lg">Product not found</div>;
  }
  const rating = product.averageRating ?? 0;
  const recommendedProducts = allProducts
    .filter((candidate) => candidate.id !== product.id && candidate.categoryId === product.categoryId)
    .sort(
      (first, second) =>
        Number(second.featured) - Number(first.featured) ||
        (second.reviewCount ?? 0) - (first.reviewCount ?? 0),
    )
    .slice(0, 5);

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
    setIsCartConfirmationOpen(true);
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
  const breadcrumbCategory =
    product.categoryId === 1
      ? { label: "Men", href: "/products/men" }
      : product.categoryId === 2
      ? { label: "Women", href: "/products/women" }
      : { label: "Accessories", href: "/products/accessories" };
  const normalizedProductName = product.name.toLowerCase();
  const breadcrumbSubcategory =
    product.categoryId === 2 && normalizedProductName.includes("dress")
      ? { label: "Dresses", href: "/products/women?category=dress" }
      : /shoe|sneaker|boot/.test(normalizedProductName)
      ? { label: "Shoes", href: "/products?category=shoes" }
      : /bag|backpack|tote|purse/.test(normalizedProductName)
      ? { label: "Bags", href: "/products/accessories?category=bag" }
      : /shirt|tee|hoodie|sweater|cardigan|blouse|polo|top/.test(
          normalizedProductName
        )
      ? { label: "Tops", href: "/products?category=tops" }
      : null;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
        <Link href="/" className="shrink-0 hover:text-[#071F2A]">
          Home
        </Link>
        <span aria-hidden="true">›</span>
        <Link href={breadcrumbCategory.href} className="shrink-0 hover:text-[#071F2A]">
          {breadcrumbCategory.label}
        </Link>
        {breadcrumbSubcategory && (
          <>
            <span aria-hidden="true">›</span>
            <Link href={breadcrumbSubcategory.href} className="shrink-0 hover:text-[#071F2A]">
              {breadcrumbSubcategory.label}
            </Link>
          </>
        )}
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="truncate font-medium text-[#071F2A]">
          {product.name}
        </span>
      </nav>
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Product Images */}
        <div className="mx-auto w-full max-w-md space-y-4 lg:max-w-[26rem] xl:max-w-[28rem]">
          {/* Main Image */}
          <div className="mx-auto aspect-[4/5] w-full max-h-[70vh] overflow-hidden rounded-none border bg-white">
            <Image
              src={
                product.images[selectedImage]?.imageUrl ||
                "/placeholders/placeholder.svg?height=600&width=600"
              }
              alt={product.images[selectedImage]?.altText || product.name}
              width={600}
              height={600}
              className="h-full w-full object-contain"
              unoptimized
            />
          </div>

          {/* Thumbnail Images */}
          <div className="flex justify-start gap-2 overflow-x-auto">
            {product.images.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setSelectedImage(index)}
                className={`flex-shrink-0 w-20 h-20 rounded-none overflow-hidden border-2 ${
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
            <h1 className="mb-2 text-2xl font-bold tracking-[1px] uppercase">
              {product.name}
            </h1>
            <button
              type="button"
              className="mb-3 flex items-center gap-1.5 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#071F2A] focus-visible:ring-offset-2"
              aria-label={`Read ${product.reviewCount ?? 0} reviews. Rated ${rating.toFixed(1)} out of 5 stars.`}
              onClick={() => setIsReviewsOpen(true)}
            >
              <span className="flex items-center" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => (
                  <span key={index} className="relative inline-block h-5 w-5">
                    <Star className="absolute inset-0 h-5 w-5 text-[#071F2A]" />
                    <span
                      className="absolute inset-y-0 left-0 overflow-hidden"
                      style={{
                        width: `${Math.max(0, Math.min(1, rating - index)) * 100}%`,
                      }}
                    >
                      <Star className="h-5 w-5 fill-[#071F2A] text-[#071F2A]" />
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
            <p className="mb-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              {hasDiscount ? (
                <>
                  <span className="text-2xl font-bold uppercase tracking-[0.6px] text-[rgb(208,19,69)]">
                    Now
                  </span>
                  <span className="text-2xl font-bold text-[rgb(208,19,69)]">
                    {formatCurrency(product.salePrice!)}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="inline-flex self-center items-center bg-[rgb(208,19,69)] px-2 py-1 text-xs font-bold text-white">
                    -{Math.round(((product.price - product.salePrice!) / product.price) * 100)}%
                  </span>
                </>
              ) : (
                <span className="text-2xl font-bold">
                  {formatCurrency(product.price)}
                </span>
              )}
            </p>
            {/* ...rest of header... */}
          </div>

          {/* Color Selection */}
          <div className="space-y-3">
            <h3 className="font-bold tracking-wide mb-2 uppercase">Available Colors</h3>
            <div className="flex flex-wrap gap-2">
              {availableColors.map((color) => {
                const colorVariant = product.variants.find(
                  (v) => v.color === color
                );
                return (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color);
                      const colorImageIndex = product.images.findIndex(
                        (image) => image.color === color
                      );
                      if (colorImageIndex >= 0) setSelectedImage(colorImageIndex);
                      setSelectedSize("");
                      setQuantity(1);
                    }}
                    className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-2 rounded-none border bg-background p-2 shadow-sm transition-all
                      ${
                        selectedColor === color
                          ? "border-primary"
                          : "border-gray-200 hover:border-primary"
                      }
                    `}
                    title={color}
                  >
                    <span
                      className="h-8 w-8 rounded-full border border-gray-300"
                      style={{
                        background: colorVariant?.colorHex || "#ccc",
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
              <h3 className="font-bold tracking-wide uppercase">Size</h3>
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
                  className={`min-w-14 whitespace-nowrap rounded-none border border-[#071F2A] px-3 py-2 text-sm transition-colors ${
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
            <h3 className="font-bold tracking-wide uppercase">Quantity</h3>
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
              className="w-full font-bold rounded-none hover:text-[#071F2A] hover:bg-transparent border-2 border-[#071F2A] tracking-wide uppercase"
              onClick={handleAddToCart}
              disabled={
                !selectedSize ||
                !selectedVariant ||
                selectedVariant.stockQuantity === 0
              }
            >
              Add to Cart
            </Button>

            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <Button
                variant="outline"
                size="lg"
                className="w-full min-w-0 bg-white font-bold border-[#071F2A] rounded-none hover:bg-[#071F2A] hover:text-white tracking-wide uppercase"
                onClick={() => {
                  if (wishlisted) {
                    removeFromWishlist(product.id);
                  } else {
                    addToWishlist(product);
                  }
                }}
              >
                <Heart
                  className={`h-4 w-4 mr-2 text-[#071F2A] hover:text-white ${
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
                className="w-full bg-white font-bold border-[#071F2A] rounded-none hover:bg-[#071F2A] hover:text-white tracking-wide uppercase sm:w-auto"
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
          <TabsList className="h-auto justify-start gap-2 rounded-none border-b border-gray-200 bg-transparent p-0 text-[#071F2A]">
            <TabsTrigger
              value="description"
              className="rounded-none border-b-2 border-transparent px-4 py-3 uppercase data-[state=active]:border-[#071F2A] data-[state=active]:bg-transparent data-[state=active]:text-[#071F2A] data-[state=active]:shadow-none"
            >
              Description
            </TabsTrigger>
            <TabsTrigger
              value="details"
              className="rounded-none border-b-2 border-transparent px-4 py-3 uppercase data-[state=active]:border-[#071F2A] data-[state=active]:bg-transparent data-[state=active]:text-[#071F2A] data-[state=active]:shadow-none"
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
                <h3 className="font-semibold mb-4 uppercase">Product Details</h3>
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
                <h3 className="font-semibold mb-4 uppercase">Care Instructions</h3>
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

      {recommendedProducts.length > 0 && (
        <section className="mt-16 border-t border-gray-200 pt-12" aria-labelledby="recommended-products-heading">
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2
              id="recommended-products-heading"
              className="text-2xl font-bold uppercase leading-none tracking-[1px] sm:text-3xl lg:text-4xl"
            >
              You May Also Like
            </h2>
            <Button
              asChild
              size="lg"
              className="shrink-0 rounded-none border border-[#071F2A] bg-[#071F2A] text-xs font-bold tracking-wide text-white transition hover:bg-white hover:text-[#071F2A]"
            >
              <Link href={breadcrumbCategory.href}>SHOP COLLECTION</Link>
            </Button>
          </div>
          <ProductScrollRail products={recommendedProducts} />
        </section>
      )}

      <Dialog open={isReviewsOpen} onOpenChange={setIsReviewsOpen}>
        <DialogContent className="flex h-[100dvh] max-h-[100dvh] w-screen max-w-none flex-col gap-0 overflow-hidden rounded-none border-0 bg-white p-0 sm:h-auto sm:max-h-[85vh] sm:w-[calc(100%-1.5rem)] sm:max-w-3xl sm:border sm:border-gray-200">
          <DialogHeader className="shrink-0 border-b border-gray-200 px-5 py-5 pr-12 text-left sm:px-7 sm:py-6 sm:pr-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <DialogTitle className="text-left text-xl font-bold uppercase tracking-[1px] sm:text-2xl">
                  Customer Reviews
                </DialogTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Feedback for {product.name}
                </p>
              </div>
              <div className="flex items-center gap-3 self-start sm:self-auto">
                <span className="text-3xl font-bold leading-none">
                  {rating.toFixed(1)}
                </span>
                <div>
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${rating.toFixed(1)} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <span key={index} className="relative inline-block h-4 w-4">
                        <Star className="absolute inset-0 h-4 w-4 text-[#071F2A]" aria-hidden="true" />
                        <span
                          className="absolute inset-y-0 left-0 overflow-hidden"
                          style={{
                            width: `${Math.max(0, Math.min(1, rating - index)) * 100}%`,
                          }}
                        >
                          <Star className="h-4 w-4 fill-[#071F2A] text-[#071F2A]" aria-hidden="true" />
                        </span>
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {product.reviewCount ?? 0} reviews
                  </p>
                </div>
              </div>
            </div>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-7">
            <div className="divide-y divide-gray-200">
            {[
                {
                  name: "Maya R.",
                  avatar: "/avatars/a2.png",
                  verifiedPurchase: true,
                  date: "June 12, 2025",
                  rating: 4.8,
                  title: "Lovely quality",
                  comment:
                    "The fabric feels soft and well made, and the piece looks just like the photos.",
                  id: "maya-r",
                  photos: product.images.slice(0, 2),
                },
                {
                  name: "Amelia T.",
                  avatar: "/avatars/a3.png",
                  verifiedPurchase: true,
                  date: "May 28, 2025",
                  rating: 4.5,
                  title: "A great wardrobe staple",
                  comment:
                    "Comfortable to wear and easy to style. I would happily recommend it.",
                  id: "amelia-t",
                  photos: [],
                },
                {
                  name: "Jordan P.",
                  avatar: "/avatars/a1.png",
                  verifiedPurchase: false,
                  date: "May 9, 2025",
                  rating: 4.2,
                  title: "Fits beautifully",
                  comment:
                    "The fit is comfortable and the finish feels thoughtful. Very pleased with the look.",
                  id: "jordan-p",
                  photos: [],
                },
            ].map((review) => (
                <article
                  key={review.name}
                  className="py-5 first:pt-5 last:pb-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Image
                        src={review.avatar}
                        alt={`${review.name} profile photo`}
                        width={40}
                        height={40}
                        className="h-10 w-10 shrink-0 rounded-full border border-gray-200 object-cover object-top"
                        unoptimized
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-semibold">{review.name}</h4>
                          {review.verifiedPurchase && (
                            <span
                              className="inline-flex items-center text-[#0799e5]"
                              title="Verified account"
                              aria-label="Verified account"
                            >
                              <BadgeCheck className="h-[18px] w-[18px] fill-[#0799e5] text-white" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {review.verifiedPurchase
                            ? "Verified Purchaser"
                            : "Customer review"}
                        </p>
                      </div>
                    </div>
                    <time className="text-xs text-muted-foreground">
                      {review.date}
                    </time>
                  </div>
                  <div
                    className="mt-4 flex items-center gap-1"
                    aria-label={`${review.rating.toFixed(1)} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <span key={index} className="relative inline-block h-5 w-5">
                        <Star className="absolute inset-0 h-5 w-5 text-[#071F2A]" aria-hidden="true" />
                        <span
                          className="absolute inset-y-0 left-0 overflow-hidden"
                          style={{
                            width: `${Math.max(0, Math.min(1, review.rating - index)) * 100}%`,
                          }}
                        >
                          <Star className="h-5 w-5 fill-[#071F2A] text-[#071F2A]" aria-hidden="true" />
                        </span>
                      </span>
                    ))}
                    <span className="ml-1 text-xs font-medium">
                      {review.rating.toFixed(1)}
                    </span>
                  </div>
                  <h4 className="mt-3 font-semibold uppercase tracking-[0.6px]">
                    {review.title}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                  {review.photos.length > 0 && (
                    <div className="mt-4 flex gap-3" aria-label="Review photos">
                      {review.photos.map((photo) => (
                        <Image
                          key={photo.id}
                          src={photo.imageUrl}
                          alt={photo.altText || `${product.name} review photo`}
                          width={96}
                          height={96}
                          className="h-20 w-20 border border-gray-200 object-cover sm:h-24 sm:w-24"
                          unoptimized
                        />
                      ))}
                    </div>
                  )}
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      disabled={reportedReviews.includes(review.id)}
                      onClick={() => {
                        setReportedReviews((current) => [...current, review.id]);
                        addToast({
                          title: "Review reported",
                          message: "Thanks for letting us know. We’ll review this comment.",
                          type: "success",
                        });
                      }}
                      className="text-xs text-muted-foreground underline hover:text-foreground disabled:cursor-default"
                    >
                      {reportedReviews.includes(review.id) ? "Reported" : "Report"}
                    </button>
                  </div>
                </article>
            ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={isCartConfirmationOpen} onOpenChange={setIsCartConfirmationOpen}>
        <DialogContent
          style={{ "--cart-sheet-drag-y": `${cartSheetDragY}px` } as CSSProperties}
          onTouchStart={handleCartSheetTouchStart}
          onTouchMove={handleCartSheetTouchMove}
          onTouchEnd={handleCartSheetTouchEnd}
          className={`fixed left-1/2 top-auto bottom-0 z-[120] flex max-h-[90dvh] w-full max-w-none translate-x-[-50%] translate-y-[var(--cart-sheet-drag-y)] flex-col gap-5 overflow-y-auto rounded-t-2xl border border-gray-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-full data-[state=open]:duration-300 sm:top-1/2 sm:bottom-auto sm:w-[calc(100%-1.5rem)] sm:max-w-md sm:-translate-y-1/2 sm:rounded-none sm:border-[#071F2A] sm:p-6 sm:pb-6 sm:shadow-lg sm:data-[state=open]:slide-in-from-top-4 ${cartSheetDragY > 0 ? "transition-none" : "transition-transform duration-300 ease-out"}`}
        >
          <div aria-hidden="true" className="mx-auto -mb-2 h-1 w-10 shrink-0 rounded-full bg-gray-300 sm:hidden" />
          <DialogHeader className="items-start text-left">
            <DialogTitle className="w-full text-left text-xl font-bold uppercase tracking-[1px]">
              Added to your cart
            </DialogTitle>
            <p className="w-full text-left text-sm text-muted-foreground">
              {quantity} × {product.name} is ready for checkout.
            </p>
          </DialogHeader>
          <div className="flex items-center gap-4 border-y border-gray-200 py-4">
            <div className="h-24 w-20 shrink-0 bg-white">
              <Image
                src={product.images[selectedImage]?.imageUrl || "/placeholders/placeholder.svg?height=120&width=120"}
                alt={product.images[selectedImage]?.altText || product.name}
                width={120}
                height={120}
                className="h-full w-full object-contain"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[#071F2A]">{product.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedColor}{selectedSize ? ` · Size ${selectedSize}` : ""} · Qty {quantity}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-lg font-semibold text-[#071F2A]">
                  {formatCurrency((product.salePrice || product.price) * quantity)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatCurrency(product.price * quantity)}
                  </span>
                )}
                <span className="w-full text-xs text-muted-foreground">
                  Each: {formatCurrency(product.salePrice || product.price)}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              asChild
              className="rounded-none border border-[#071F2A] font-bold uppercase tracking-wide hover:bg-white hover:text-[#071F2A]"
            >
              <Link href="/cart">Go to Cart</Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsCartConfirmationOpen(false)}
              className="rounded-none border-[#071F2A] bg-white font-bold uppercase tracking-wide hover:bg-[#071F2A] hover:text-white"
            >
              Continue Shopping
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
