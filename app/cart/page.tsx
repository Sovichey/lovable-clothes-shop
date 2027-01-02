"use client"

import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag, TicketPercent } from "lucide-react"
import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { CART_COUPON_STORAGE_KEY, getCouponSavings, MEMBER_COUPON_CODE } from "@/lib/utils/coupons"
import { useCart } from "@/lib/context/cart-context"
import { useToast } from "@/components/ui/toast"
import { useCurrency } from "@/lib/context/currency-context"

export default function CartPage() {
  const { items, total, itemCount, updateQuantity, removeItem } = useCart()
  const { addToast } = useToast()
  const { formatCurrency } = useCurrency()
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string } | null>(null)
  const [couponInput, setCouponInput] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState("")
  const [couponMessage, setCouponMessage] = useState("")
  const [isCouponOpen, setIsCouponOpen] = useState(false)
  const [membershipDiscount, setMembershipDiscount] = useState(15)
  const [membershipTierName, setMembershipTierName] = useState("Gold")

  useEffect(() => {
    const savedCoupon = window.localStorage.getItem(CART_COUPON_STORAGE_KEY) || ""
    if (savedCoupon.trim().toUpperCase() === MEMBER_COUPON_CODE) {
      setAppliedCoupon(savedCoupon)
      setCouponInput(savedCoupon)
    } else if (savedCoupon) {
      window.localStorage.removeItem(CART_COUPON_STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    try {
      const savedMembership = JSON.parse(window.localStorage.getItem("fashion-haven-membership") || "null") as { rollingSpend?: unknown } | null
      const spend = typeof savedMembership?.rollingSpend === "number" ? Math.max(3800, savedMembership.rollingSpend) : 3800
      const tier = [
        { name: "Bronze", threshold: 0, discount: 0 },
        { name: "Silver", threshold: 1000, discount: 10 },
        { name: "Gold", threshold: 3000, discount: 15 },
        { name: "Platinum", threshold: 6000, discount: 20 },
        { name: "Diamond", threshold: 10000, discount: 30 },
      ].reverse().find((level) => spend >= level.threshold)
      setMembershipDiscount(tier?.discount ?? 0)
      setMembershipTierName(tier?.name ?? "Bronze")
    } catch {
      setMembershipDiscount(15)
      setMembershipTierName("Gold")
    }
  }, [])

  const membershipDiscountAmount = items.reduce((sum, item) => {
    const isSaleItem = Boolean(item.product.salePrice && item.product.salePrice < item.product.price)
    return sum + (isSaleItem ? 0 : item.product.price * item.quantity * membershipDiscount / 100)
  }, 0)
  const tierDiscountedSubtotal = Math.max(0, total - membershipDiscountAmount)
  const couponSavings = getCouponSavings(appliedCoupon, tierDiscountedSubtotal)
  const discountedSubtotal = tierDiscountedSubtotal - couponSavings
  const deliveryCost = 0
  const tax = discountedSubtotal * 0.08
  const orderTotal = discountedSubtotal + deliveryCost + tax

  const applyCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedCoupon = couponInput.trim().toUpperCase()
    if (getCouponSavings(normalizedCoupon, tierDiscountedSubtotal) <= 0) {
      setCouponMessage("That coupon code isn’t valid.")
      return
    }
    setAppliedCoupon(normalizedCoupon)
    setCouponInput(normalizedCoupon)
    setCouponMessage("Coupon applied successfully.")
    window.localStorage.setItem(CART_COUPON_STORAGE_KEY, normalizedCoupon)
  }

  const handleQuantityChange = (id: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(id)
      addToast({
        type: "info",
        message: "Item removed from cart",
      })
    } else {
      updateQuantity(id, newQuantity)
    }
  }

  const handleRemoveItem = (id: number) => {
    removeItem(id)
    addToast({
      type: "info",
      message: "Item removed from cart",
    })
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center">
        <div className="space-y-6">
          <ShoppingBag aria-hidden="true" className="mx-auto h-14 w-14 text-[#071F2A]" strokeWidth={1.5} />
          <h1 className="text-2xl text-[#071F2A] font-bold tracking-[1px] uppercase">Your Cart is Empty!</h1>
          <p className="text-muted-foreground text-sm mt-3">Looks like you haven't added any items to your cart yet.</p>
          <Button asChild className="rounded-none font-bold tracking-wide border border-[#071F2A] hover:text-[#071F2A] hover:bg-white">
            <Link href="/products">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Continue Shopping
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2 tracking-[1px] uppercase">Shopping Cart</h1>
        <p className="text-muted-foreground">
          {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const isSaleItem = Boolean(item.product.salePrice && item.product.salePrice < item.product.price)
            const currentPrice = isSaleItem ? item.product.salePrice! : item.product.price * (1 - membershipDiscount / 100)
            const hasDiscount = isSaleItem || membershipDiscount > 0
            const discountPercentage = isSaleItem
              ? Math.round(((item.product.price - item.product.salePrice!) / item.product.price) * 100)
              : membershipDiscount
            const primaryImage = item.product.images.find((img) => img.isPrimary) || item.product.images[0]

            return (
              <div key={item.id} className="flex gap-4 border p-4">
                {/* Product Image */}
                <div className="flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setZoomedImage({
                      src: primaryImage?.imageUrl || "/placeholders/placeholder.svg?height=120&width=120",
                      alt: primaryImage?.altText || item.product.name,
                    })}
                    aria-label={`View larger image of ${item.product.name}`}
                    className="block h-24 w-24 bg-white"
                  >
                    <Image
                      src={primaryImage?.imageUrl || "/placeholders/placeholder.svg?height=120&width=120"}
                      alt={primaryImage?.altText || item.product.name}
                      width={120}
                      height={120}
                      className="h-full w-full object-contain"
                      unoptimized
                    />
                  </button>
                </div>

                {/* Product Details */}
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-medium">
                        <Link href={`/products/${item.product.slug}`} className="hover:text-primary transition-colors">
                          {item.product.name}
                        </Link>
                      </h3>
                      {item.product.brand && <p className="text-sm text-muted-foreground">{item.product.brand}</p>}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <span>Size: {item.variant.size}</span>
                    <span>Color: {item.variant.color}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-none bg-transparent"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-none bg-transparent"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.variant.stockQuantity}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className={`text-base font-semibold ${hasDiscount ? "text-[rgb(208,19,69)]" : "text-[#071F2A]"}`}>
                        {formatCurrency(currentPrice * item.quantity)}
                      </p>
                      {hasDiscount && (
                        <p className="text-xs text-muted-foreground">
                          <span className="line-through">
                            {formatCurrency(item.product.price * item.quantity)}
                          </span>{" "}
                          <span className="font-semibold text-[rgb(208,19,69)]">-{discountPercentage}%</span>
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Each: {formatCurrency(currentPrice)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div style={{ overflowAnchor: "none" }} className="space-y-5 border p-5 sm:p-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
            <h2 className="text-xl font-semibold uppercase">Order Summary</h2>

            <div className="border-y py-4">
              <button
                type="button"
                aria-expanded={isCouponOpen}
                aria-controls="cart-coupon-form"
                onClick={() => setIsCouponOpen((open) => !open)}
                className="flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-3">
                  <TicketPercent aria-hidden="true" className="h-5 w-5 shrink-0 text-[#071F2A]" />
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold">Promo code / offer</span>
                    <span className="text-xs text-muted-foreground">
                      {couponSavings > 0 ? `${appliedCoupon} applied` : "Add here to apply"}
                    </span>
                  </span>
                </span>
                <Plus aria-hidden="true" className={`h-5 w-5 shrink-0 transition-transform ${isCouponOpen ? "rotate-45" : ""}`} />
              </button>
              {isCouponOpen && (
                <form id="cart-coupon-form" onSubmit={applyCoupon} className="mt-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      id="cart-coupon"
                      value={couponInput}
                      onChange={(event) => {
                        setCouponInput(event.target.value)
                        setCouponMessage("")
                      }}
                      placeholder="Enter code"
                      autoComplete="off"
                      className="h-10 min-w-0 flex-1 border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]"
                    />
                    <Button type="submit" variant="outline" className="h-10 rounded-none border-[#071F2A] px-4">
                      Apply
                    </Button>
                  </div>
                  <p aria-live="polite" className={`min-h-4 text-xs ${couponSavings > 0 ? "text-emerald-700" : "text-muted-foreground"}`}>
                    {couponMessage || `Try ${MEMBER_COUPON_CODE} for 10% off.`}
                  </p>
                </form>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Subtotal ({itemCount} items)</span>
                <span>{formatCurrency(total)}</span>
              </div>
              {membershipDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>{membershipTierName} member discount ({membershipDiscount}%)</span>
                  <span>−{formatCurrency(membershipDiscountAmount)}</span>
                </div>
              )}
              {couponSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({appliedCoupon})</span>
                  <span>−{formatCurrency(couponSavings)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{formatCurrency(deliveryCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatCurrency(orderTotal)}</span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 p-3">
              <p className="text-sm text-muted-foreground">Choose your delivery method at checkout.</p>
            </div>

            <div className="grid gap-4">
              <Button size="lg" className="w-full rounded-none font-bold tracking-wide border border-[#071F2A] hover:text-[#071F2A] hover:bg-white" asChild>
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>

              <Button variant="outline" size="lg" className="w-full bg-white rounded-none font-bold tracking-wide border border-[#071F2A] hover:text-white hover:bg-[#071F2A]" asChild>
                <Link href="/products">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Continue Shopping
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Dialog open={zoomedImage !== null} onOpenChange={(open) => !open && setZoomedImage(null)}>
        <DialogContent className="flex h-[90dvh] w-[calc(100vw-2rem)] max-w-4xl items-center justify-center rounded-none bg-white p-4">
          {zoomedImage && (
            <Image
              src={zoomedImage.src}
              alt={zoomedImage.alt}
              width={1600}
              height={1600}
              className="max-h-[82dvh] max-w-full object-contain"
              unoptimized
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
