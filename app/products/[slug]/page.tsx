"use client";

export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, FormEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, TouchEvent } from "react";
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
  Check,
  ChevronDown,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const [imageZoom, setImageZoom] = useState<1 | 1.5 | 2>(1);
  const [zoomDirection, setZoomDirection] = useState<"in" | "out">("in");
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [isImageDragging, setIsImageDragging] = useState(false);
  const isImagePointerDown = useRef(false);
  const hasDraggedImage = useRef(false);
  const imagePointerStart = useRef({ x: 0, y: 0 });
  const imagePanStart = useRef({ x: 0, y: 0 });
  const [imagePan, setImagePan] = useState({ x: 0, y: 0 });
  const [selectedColor, setSelectedColor] = useState(primaryImageColor);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isCartConfirmationOpen, setIsCartConfirmationOpen] = useState(false);
  const cartSheetTouchStartY = useRef<number | null>(null);
  const cartSheetCurrentDragY = useRef(0);
  const [cartSheetDragY, setCartSheetDragY] = useState(0);
  const [submittedReviews, setSubmittedReviews] = useState<Array<{
    id: string;
    name: string;
    avatar?: string;
    verifiedPurchase?: boolean;
    rating: number;
    title?: string;
    comment: string;
    date: string;
    photos: string[];
  }>>([]);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([]);
  const [reviewSort, setReviewSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [reportedReviews, setReportedReviews] = useState<string[]>([]);
  const [isAllReviewsOpen, setIsAllReviewsOpen] = useState(false);
  const reviewCommentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setSelectedImage(0);
    setImageZoom(1);
    setZoomDirection("in");
    setZoomOrigin("50% 50%");
    setImagePan({ x: 0, y: 0 });
    setSelectedColor(primaryImageColor);
    setSelectedSize("");
    setQuantity(1);
  }, [params.slug, primaryImageColor]);

  useEffect(() => {
    try {
      const savedReviews = window.localStorage.getItem(`product-reviews-${params.slug}`);
      const parsedReviews = savedReviews ? JSON.parse(savedReviews) : [];
      setSubmittedReviews(Array.isArray(parsedReviews) ? parsedReviews : []);
    } catch {
      setSubmittedReviews([]);
    }
  }, [params.slug]);

  const { addItem } = useCart();
  const { addToast } = useToast();
  const { formatCurrency } = useCurrency();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const router = useRouter();

  const getImageOrigin = (element: HTMLDivElement, clientX: number, clientY: number) => {
    const bounds = element.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - bounds.top) / bounds.height) * 100));
    return { x, y };
  };

  const handleMainImageClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (hasDraggedImage.current) {
      hasDraggedImage.current = false;
      return;
    }
    const origin = getImageOrigin(event.currentTarget, event.clientX, event.clientY);
    setZoomOrigin(`${origin.x}% ${origin.y}%`);
    setImagePan({ x: 0, y: 0 });
    if (zoomDirection === "in") {
      const nextZoom = imageZoom === 1 ? 1.5 : 2;
      setImageZoom(nextZoom);
      if (nextZoom === 2) setZoomDirection("out");
    } else {
      const nextZoom = imageZoom === 2 ? 1.5 : 1;
      setImageZoom(nextZoom);
      if (nextZoom === 1) {
        setZoomOrigin("50% 50%");
        setZoomDirection("in");
      }
    }
  };

  const clampImagePan = (x: number, y: number, bounds: DOMRect, origin: { x: number; y: number }) => {
    const originX = (origin.x / 100) * bounds.width;
    const originY = (origin.y / 100) * bounds.height;
    const maxX = originX * (imageZoom - 1);
    const minX = -(bounds.width - originX) * (imageZoom - 1);
    const maxY = originY * (imageZoom - 1);
    const minY = -(bounds.height - originY) * (imageZoom - 1);
    return {
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y)),
    };
  };

  const handleMainImagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (imageZoom > 1) event.preventDefault();
    isImagePointerDown.current = true;
    hasDraggedImage.current = false;
    setIsImageDragging(false);
    imagePointerStart.current = { x: event.clientX, y: event.clientY };
    imagePanStart.current = imagePan;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleMainImagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isImagePointerDown.current) return;
    const deltaX = event.clientX - imagePointerStart.current.x;
    const deltaY = event.clientY - imagePointerStart.current.y;
    const dragDistance = Math.hypot(deltaX, deltaY);
    if (dragDistance > 5) hasDraggedImage.current = true;
    if (dragDistance > 0 && imageZoom > 1) setIsImageDragging(true);
    if (dragDistance === 0 || imageZoom === 1) return;
    const origin = zoomOrigin.split(" ").map((value) => Number.parseFloat(value));
    const bounds = event.currentTarget.getBoundingClientRect();
    setImagePan(clampImagePan(
      imagePanStart.current.x + deltaX,
      imagePanStart.current.y + deltaY,
      bounds,
      { x: origin[0] ?? 50, y: origin[1] ?? 50 }
    ));
  };

  const handleMainImagePointerUp = () => {
    isImagePointerDown.current = false;
    setIsImageDragging(false);
  };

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

  const handleSubmitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = reviewName.trim();
    const comment = reviewComment.trim();
    if (!name || !comment) return;

    setSubmittedReviews((current) => {
      const nextReviews = [{
      id: `review-${Date.now()}`,
      name,
      avatar: window.localStorage.getItem("fashion-haven-profile-avatar") || "/avatars/a1.png",
      rating: reviewRating,
      comment,
      date: new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }),
      photos: reviewPhotos,
      }, ...current];
      window.localStorage.setItem(`product-reviews-${product?.slug}`, JSON.stringify(nextReviews));
      return nextReviews;
    });
    setReviewName("");
    setReviewComment("");
    setReviewRating(5);
    setReviewPhotos([]);
    addToast({ type: "success", title: "Review submitted", message: "Thanks for sharing your feedback." });
  };

  const handleReviewPhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length > 2) {
      addToast({ type: "error", title: "Too many photos", message: "Choose up to two photos for your review." });
    }
    const selectedFiles = files.slice(0, 2);
    const validFiles = selectedFiles.filter((file) => file.type.startsWith("image/") && file.size <= 512 * 1024);
    if (validFiles.length !== selectedFiles.length) {
      addToast({ type: "error", title: "Photo too large", message: "Each review photo must be an image under 512 KB." });
    }
    try {
      const photoData = await Promise.all(validFiles.map((file) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Unable to read image"));
        reader.onerror = () => reject(new Error("Unable to read image"));
        reader.readAsDataURL(file);
      })));
      setReviewPhotos(photoData);
    } catch {
      addToast({ type: "error", title: "Photo upload failed", message: "Please choose the images again." });
    }
  };

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const displayedReviewCount = (product.reviewCount ?? 0) + submittedReviews.length;
  const displayedRating = displayedReviewCount
    ? (((rating * (product.reviewCount ?? 0)) + submittedReviews.reduce((sum, review) => sum + review.rating, 0)) / displayedReviewCount)
    : rating;
  const seedReviews = [
    { id: "maya-r", name: "Maya R.", avatar: "/avatars/a2.png", verifiedPurchase: true, date: "June 12, 2025", rating: 4.8, comment: "The fabric feels soft and well made, and the piece looks just like the photos.", photos: product.images[0] ? [product.images[0].imageUrl] : [] },
    { id: "amelia-t", name: "Amelia T.", avatar: "/avatars/a3.png", verifiedPurchase: true, date: "May 28, 2025", rating: 4.5, comment: "Comfortable to wear and easy to style. I would happily recommend it.", photos: product.images[1] ? [product.images[1].imageUrl] : [] },
    { id: "jordan-p", name: "Jordan P.", avatar: "/avatars/a1.png", verifiedPurchase: false, date: "May 9, 2025", rating: 4.2, comment: "The fit is comfortable and the finish feels thoughtful. Very pleased with the look.", photos: [] },
  ];
  const reviewList = [...submittedReviews, ...seedReviews].sort((first, second) => {
    if (reviewSort === "highest") return second.rating - first.rating || Date.parse(second.date) - Date.parse(first.date);
    if (reviewSort === "lowest") return first.rating - second.rating || Date.parse(second.date) - Date.parse(first.date);
    return Date.parse(second.date) - Date.parse(first.date);
  });
  const renderReviewCard = (review: (typeof reviewList)[number]) => (
    <article key={review.id} className="border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Image src={review.avatar || "/avatars/a1.png"} alt={`${review.name} profile photo`} width={40} height={40} className="h-10 w-10 rounded-full object-cover object-top" />
          <div><div className="flex items-center gap-1.5"><h3 className="text-sm font-semibold text-[#1E293B]">{review.name}</h3>{review.verifiedPurchase && <span className="inline-flex items-center text-[#0799e5]" aria-label="Verified purchaser"><BadgeCheck className="h-[18px] w-[18px] fill-[#0799e5] text-white" aria-hidden="true" /></span>}</div><p className="mt-0.5 text-xs text-slate-500">{review.verifiedPurchase ? "Verified Purchaser" : "Customer review"}</p></div>
        </div>
        <time className="shrink-0 text-right text-xs text-slate-500">{review.date}</time>
      </div>
      <div className="mt-4 flex items-center gap-1" aria-label={`${review.rating.toFixed(1)} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, index) => <span key={index} className="relative inline-block h-4 w-4"><Star className="absolute inset-0 h-4 w-4 text-slate-300" /><span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, review.rating - index)) * 100}%` }}><Star className="h-4 w-4 fill-[#1E293B] text-[#1E293B]" /></span></span>)}
        <span className="ml-1 text-xs font-medium text-[#1E293B]">{review.rating.toFixed(1)}</span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[#1E293B]">{review.comment}</p>
      {!!review.photos?.length && <div className="mt-4 flex flex-wrap gap-2">{review.photos.map((photo, index) => <Image key={`${review.id}-${index}`} src={photo} alt={`Photo ${index + 1} attached to ${review.name}'s review`} width={96} height={96} unoptimized className="h-20 w-20 border border-slate-200 object-cover" />)}</div>}
      <div className="mt-3 flex justify-end">
        <button type="button" disabled={reportedReviews.includes(review.id)} onClick={() => { setReportedReviews((current) => [...current, review.id]); addToast({ type: "success", title: "Review reported", message: "Thanks for letting us know. We’ll review this comment." }); }} className="text-xs text-slate-500 underline hover:text-[#1E293B] disabled:cursor-default">{reportedReviews.includes(review.id) ? "Reported" : "Report"}</button>
      </div>
    </article>
  );
  const scrollToReviews = (focusComment = false) => {
    document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (focusComment) window.setTimeout(() => reviewCommentRef.current?.focus({ preventScroll: true }), 450);
  };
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
          <div
            className={`relative mx-auto aspect-[4/5] w-full max-h-[70vh] overflow-hidden rounded-none border bg-white select-none ${isImageDragging ? "cursor-grabbing" : zoomDirection === "in" ? "cursor-zoom-in" : "cursor-zoom-out"}`}
            onClick={handleMainImageClick}
            onPointerDown={handleMainImagePointerDown}
            onPointerMove={handleMainImagePointerMove}
            onPointerUp={handleMainImagePointerUp}
            onPointerCancel={handleMainImagePointerUp}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 z-10 h-12 w-12 rounded-full border border-gray-300 bg-white text-[#071F2A] shadow-lg backdrop-blur-sm transition-colors hover:bg-white"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                if (wishlisted) {
                  removeFromWishlist(product.id);
                } else {
                  addToWishlist(product);
                }
              }}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wishlisted}
            >
              <Heart
                className={`!h-7 !w-7 transition-colors ${wishlisted ? "fill-[#071F2A] text-[#071F2A]" : "fill-none text-[#071F2A]"}`}
                strokeWidth={1.5}
              />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute bottom-3 left-3 z-10 h-11 w-11 rounded-full border border-gray-300 bg-white text-[#071F2A] shadow-lg backdrop-blur-sm transition-colors hover:bg-white"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                setIsImageExpanded(true);
              }}
              aria-label="Expand product image"
            >
              <Maximize2 className="h-5 w-5" />
            </Button>
            <Image
              src={
                product.images[selectedImage]?.imageUrl ||
                "/placeholders/placeholder.svg?height=600&width=600"
              }
              alt={product.images[selectedImage]?.altText || product.name}
              width={600}
              height={600}
              draggable={false}
              onDragStart={(event) => event.preventDefault()}
              className={`h-full w-full select-none object-contain [-webkit-user-drag:none] ${isImageDragging ? "transition-none" : "transition-transform duration-200 ease-out"}`}
              style={{ transform: `translate(${imagePan.x}px, ${imagePan.y}px) scale(${imageZoom})`, transformOrigin: zoomOrigin }}
              unoptimized
            />
          </div>
          <Dialog open={isImageExpanded} onOpenChange={setIsImageExpanded}>
            <DialogContent className="flex max-h-[90vh] w-[calc(100vw-2rem)] max-w-5xl items-center justify-center border-0 bg-white p-3 sm:p-6">
              <Image
                src={product.images[selectedImage]?.imageUrl || "/placeholders/placeholder.svg?height=600&width=600"}
                alt={product.images[selectedImage]?.altText || product.name}
                width={1200}
                height={1500}
                className="max-h-[82vh] w-auto max-w-full select-none object-contain [-webkit-user-drag:none]"
                draggable={false}
                onDragStart={(event) => event.preventDefault()}
                unoptimized
              />
            </DialogContent>
          </Dialog>

          {/* Thumbnail Images */}
          <div className="flex justify-start gap-2 overflow-x-auto">
            {product.images.map((image, index) => (
              <button
                key={image.id}
                onClick={() => {
                  setSelectedImage(index);
                  setImageZoom(1);
                  setZoomDirection("in");
                  setZoomOrigin("50% 50%");
                  setImagePan({ x: 0, y: 0 });
                }}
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
            <p className="mb-2 text-sm font-semibold uppercase tracking-[1.5px] text-muted-foreground">
              {product.brand || "Fashion Haven"}
            </p>
            <h1 className="mb-2 text-2xl font-bold tracking-[1px] uppercase">
              {product.name}
            </h1>
            <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#071F2A] focus-visible:ring-offset-2"
                aria-label={`Read ${displayedReviewCount} reviews. Rated ${displayedRating.toFixed(1)} out of 5 stars.`}
                onClick={() => scrollToReviews()}
              >
                <span className="flex items-center" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <span key={index} className="relative inline-block h-5 w-5">
                      <Star className="absolute inset-0 h-5 w-5 text-[#071F2A]" />
                      <span
                        className="absolute inset-y-0 left-0 overflow-hidden"
                        style={{
                          width: `${Math.max(0, Math.min(1, displayedRating - index)) * 100}%`,
                        }}
                      >
                        <Star className="h-5 w-5 fill-[#071F2A] text-[#071F2A]" />
                      </span>
                    </span>
                  ))}
                </span>
                <span className="text-sm font-medium">{displayedRating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground underline underline-offset-2">
                  READ {displayedReviewCount} REVIEWS
                </span>
              </button>
            </div>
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
            <h3 className="font-bold tracking-wide mb-2 uppercase">Colour</h3>
            <div className="flex flex-wrap items-center gap-4">
              {availableColors.map((color) => {
                const colorVariant = product.variants.find(
                  (v) => v.color === color
                );
                return (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Select ${color} colour`}
                    aria-pressed={selectedColor === color}
                    onClick={() => {
                      setSelectedColor(color);
                      const colorImageIndex = product.images.findIndex(
                        (image) => image.color === color
                      );
                      if (colorImageIndex >= 0) {
                        setSelectedImage(colorImageIndex);
                        setImageZoom(1);
                        setZoomDirection("in");
                        setZoomOrigin("50% 50%");
                        setImagePan({ x: 0, y: 0 });
                      }
                      setSelectedSize("");
                      setQuantity(1);
                    }}
                    className={`inline-flex min-h-14 shrink-0 cursor-pointer items-center gap-3 rounded-full border px-3 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#071F2A] focus-visible:ring-offset-2 ${
                      selectedColor === color
                        ? "border-[#071F2A] bg-gray-50"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                    title={color}
                  >
                    <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full">
                      <span
                        className="h-9 w-9 rounded-full border border-gray-200"
                        style={{
                          background: colorVariant?.colorHex || "#ccc",
                        }}
                      />
                      {selectedColor === color && <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-[#071F2A] text-white shadow-sm"><Check className="h-3 w-3" strokeWidth={3} /></span>}
                    </span>
                    <span className={`whitespace-nowrap text-sm ${selectedColor === color ? "font-semibold text-[#071F2A]" : "text-muted-foreground"}`}>{color}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold tracking-wide uppercase">Size</h3>
              <Button asChild variant="link" className="p-0 h-auto underline underline-offset-4">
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

        </div>

      </div>

      <div className="mt-12 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)]" aria-label="Shopping benefits">
        <div className="grid w-full grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(n+3)]:border-t sm:[&>*:nth-child(n+3)]:border-slate-200 sm:[&>*:nth-child(odd)]:border-r sm:[&>*:nth-child(odd)]:border-slate-200 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,1.6fr)] lg:divide-x lg:divide-y-0 lg:[&>*:nth-child(n+3)]:border-t-0 lg:[&>*:nth-child(odd)]:border-r-0">
          <div className="flex min-h-48 min-w-0 flex-col items-center justify-center gap-4 p-6 text-center text-[#071F2A]">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gray-100 text-[#071F2A]"><Truck className="h-9 w-9" aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="text-sm font-bold uppercase tracking-[1px] text-[#071F2A]">Free Delivery</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">On orders over $50</p>
            </div>
          </div>
          <div className="flex min-h-48 min-w-0 flex-col items-center justify-center gap-4 p-6 text-center text-[#071F2A]">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gray-100 text-[#071F2A]"><RefreshCw className="h-9 w-9" aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="text-sm font-bold uppercase tracking-[1px] text-[#071F2A]">Easy Returns</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">30-day policy</p>
            </div>
          </div>
          <div className="flex min-h-48 min-w-0 flex-col items-center justify-center gap-4 p-6 text-center text-[#071F2A]">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gray-100 text-[#071F2A]"><Shield className="h-9 w-9" aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="text-sm font-bold uppercase tracking-[1px] text-[#071F2A]">Quality Guarantee</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">Premium materials</p>
            </div>
          </div>
          <div className="grid min-h-48 min-w-0 grid-cols-[1.1fr_0.9fr] overflow-hidden bg-white text-[#071F2A]">
            <div className="flex min-w-0 flex-col justify-center p-4 sm:p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-slate-500">Our Story</p>
              <h3 className="mt-2 text-sm font-bold uppercase leading-tight tracking-[0.5px] sm:text-base">Made for Everyday</h3>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">Thoughtful style. Quality you can feel. Pieces you’ll reach for again.</p>
            </div>
            <div className="relative m-3 min-w-0 overflow-hidden rounded-l-full bg-slate-100 sm:m-4">
              <Image src="/banners/delivery.png" alt="Delivery scooter carrying a package" fill sizes="(max-width: 640px) 25vw, (max-width: 1024px) 12.5vw, 12.5vw" className="object-contain object-[160%_center] p-1 sm:object-right" />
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

      <section id="reviews" aria-labelledby="reviews-heading" className="mt-16 scroll-mt-24 border-t border-slate-200 pt-10 text-[#1E293B] sm:pt-12">
        <div className="mb-4 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(280px,1fr)_minmax(0,1fr)] lg:gap-10">
          <div>
            <h2 id="reviews-heading" className="mt-2 text-2xl font-bold uppercase tracking-[1px] text-[#1E293B] sm:text-3xl">Customer Reviews</h2>
            <p className="mt-2 text-sm text-slate-600">See what customers are saying about this product.</p>
          </div>
          <div className="text-left lg:text-right">
            <div className="mt-2 flex flex-wrap items-center justify-start gap-3 lg:justify-end">
              <span className="text-4xl font-bold leading-none text-[#1E293B]">{displayedRating.toFixed(1)}</span>
              <span className="flex items-center gap-0.5" aria-label={`${displayedRating.toFixed(1)} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, index) => <span key={index} className="relative inline-block h-5 w-5"><Star className="absolute inset-0 h-5 w-5 text-slate-300" /><span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, displayedRating - index)) * 100}%` }}><Star className="h-5 w-5 fill-[#1E293B] text-[#1E293B]" /></span></span>)}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">Based on {displayedReviewCount} reviews</p>
          </div>
        </div>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(280px,1fr)_minmax(0,1fr)] lg:gap-10">
          <div className="order-2 lg:order-1 lg:sticky lg:top-24 lg:self-start">
            <form onSubmit={handleSubmitReview} className="border border-slate-200 bg-[#F1F5F9] p-5 sm:p-6">
              <h3 className="text-sm font-semibold uppercase tracking-[1px] text-[#1E293B]">Write a Review</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">Your feedback helps others choose with confidence.</p>
              <fieldset className="mt-5">
                <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#1E293B]">Your rating</legend>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {Array.from({ length: 5 }, (_, index) => <span key={index} className="relative inline-block h-6 w-6"><Star className="absolute inset-0 h-6 w-6 text-slate-300" /><span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, reviewRating - index)) * 100}%` }}><Star className="h-6 w-6 fill-[#1E293B] text-[#1E293B]" /></span></span>)}
                  </div>
                  <span className="text-xs font-medium text-[#1E293B]">{reviewRating.toFixed(1)} / 5</span>
                </div>
                <label htmlFor="review-rating" className="sr-only">Choose a rating from 1 to 5 stars</label>
                <input id="review-rating" type="range" min="1" max="5" step="0.1" value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))} className="mt-3 h-2 w-full cursor-pointer accent-[#1E293B]" />
              </fieldset>
              <div className="mt-4 space-y-3">
                <input required maxLength={80} value={reviewName} onChange={(event) => setReviewName(event.target.value)} aria-label="Your name" placeholder="Your name" className="h-11 w-full border border-slate-300 bg-white px-3 text-sm text-[#1E293B] outline-none placeholder:text-slate-500 focus:border-[#1E293B]" />
                <Textarea ref={reviewCommentRef} required maxLength={1200} value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} aria-label="Your comment" placeholder="Share your experience" className="min-h-32 resize-y rounded-none border-slate-300 bg-white text-sm text-[#1E293B] placeholder:text-slate-500 focus-visible:ring-[#1E293B]" />
                <div className="space-y-2">
                  <label htmlFor="review-photos" className="block text-xs font-semibold uppercase tracking-wide text-[#1E293B]">Add photos <span className="font-normal normal-case tracking-normal text-slate-600">(up to 2, 512 KB each)</span></label>
                  <input id="review-photos" type="file" accept="image/*" multiple onChange={handleReviewPhotoChange} className="block w-full text-xs text-slate-600 file:mr-3 file:border file:border-slate-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-wide file:text-[#1E293B] hover:file:bg-slate-100" />
                  {!!reviewPhotos.length && <div className="flex flex-wrap gap-2">{reviewPhotos.map((photo, index) => <div key={photo} className="relative"><Image src={photo} alt={`Review photo preview ${index + 1}`} width={80} height={80} unoptimized className="h-20 w-20 border border-slate-300 object-cover" /><button type="button" onClick={() => setReviewPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))} aria-label={`Remove photo ${index + 1}`} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-slate-300 bg-white text-sm text-[#1E293B] shadow-sm">×</button></div>)}</div>}
                </div>
              </div>
              <Button type="submit" className="mt-5 h-11 w-full rounded-none border border-[#1E293B] bg-[#1E293B] text-xs font-semibold uppercase tracking-[1px] text-white transition-colors hover:!bg-white hover:!text-[#1E293B]">Submit Review</Button>
            </form>
          </div>

          <div className="order-1 min-w-0 lg:order-2">
            <div className="space-y-3">
              {reviewList.slice(0, 3).map((review) => (
                <article key={review.id} className="border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Image src={review.avatar || "/avatars/a1.png"} alt={`${review.name} profile photo`} width={40} height={40} className="h-10 w-10 rounded-full object-cover object-top" />
                      <div><div className="flex items-center gap-1.5"><h3 className="text-sm font-semibold text-[#1E293B]">{review.name}</h3>{review.verifiedPurchase && <span className="inline-flex items-center text-[#0799e5]" aria-label="Verified purchaser"><BadgeCheck className="h-[18px] w-[18px] fill-[#0799e5] text-white" aria-hidden="true" /></span>}</div><p className="mt-0.5 text-xs text-slate-500">{review.verifiedPurchase ? "Verified Purchaser" : "Customer review"}</p></div>
                    </div>
                    <time className="shrink-0 text-right text-xs text-slate-500">{review.date}</time>
                  </div>
                  <div className="mt-4 flex items-center gap-1" aria-label={`${review.rating.toFixed(1)} out of 5 stars`}>
                    {Array.from({ length: 5 }, (_, index) => <span key={index} className="relative inline-block h-4 w-4"><Star className="absolute inset-0 h-4 w-4 text-slate-300" /><span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, review.rating - index)) * 100}%` }}><Star className="h-4 w-4 fill-[#1E293B] text-[#1E293B]" /></span></span>)}
                    <span className="ml-1 text-xs font-medium text-[#1E293B]">{review.rating.toFixed(1)}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#1E293B]">{review.comment}</p>
                  {!!review.photos?.length && <div className="mt-4 flex flex-wrap gap-2">{review.photos.map((photo, index) => <Image key={`${review.id}-${index}`} src={photo} alt={`Photo ${index + 1} attached to ${review.name}'s review`} width={96} height={96} unoptimized className="h-20 w-20 border border-slate-200 object-cover" />)}</div>}
                  <div className="mt-3 flex justify-end">
                    <button type="button" disabled={reportedReviews.includes(review.id)} onClick={() => { setReportedReviews((current) => [...current, review.id]); addToast({ type: "success", title: "Review reported", message: "Thanks for letting us know. We’ll review this comment." }); }} className="text-xs text-slate-500 underline hover:text-[#1E293B] disabled:cursor-default">{reportedReviews.includes(review.id) ? "Reported" : "Report"}</button>
                  </div>
                </article>
              ))}
            </div>
            <Button type="button" variant="outline" onClick={() => setIsAllReviewsOpen(true)} className="mt-4 w-full rounded-none border-[#1E293B] text-xs font-semibold uppercase tracking-wide text-[#1E293B] hover:bg-[#1E293B] hover:text-white">View All Reviews</Button>
          </div>
        </div>
      </section>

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

      <Dialog open={isAllReviewsOpen} onOpenChange={setIsAllReviewsOpen}>
        <DialogContent className="max-h-[85vh] max-w-3xl gap-5 overflow-y-auto border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between sm:pr-8">
            <DialogHeader className="space-y-0">
              <DialogTitle className="text-left text-xl font-bold uppercase tracking-[1px] text-[#1E293B]">All Reviews ({displayedReviewCount})</DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-3">
              <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-600">Sort reviews</span>
              <label className="relative block w-36 shrink-0 text-xs font-medium uppercase tracking-wide text-gray-600 sm:w-40">
                <span className="sr-only">Sort reviews</span>
                <select value={reviewSort} onChange={(event) => setReviewSort(event.target.value as "newest" | "highest" | "lowest")} aria-label="Sort reviews" className="h-10 w-full appearance-none border border-gray-300 bg-white py-0 pl-3 pr-9 text-xs font-semibold uppercase tracking-wide text-[#071F2A] outline-none hover:bg-gray-100 focus:border-[#071F2A]">
                  <option value="newest">Newest</option>
                  <option value="highest">Highest Rated</option>
                  <option value="lowest">Lowest Rated</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#071F2A]" />
              </label>
            </div>
          </div>
          <div className="space-y-3">{reviewList.map(renderReviewCard)}</div>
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
