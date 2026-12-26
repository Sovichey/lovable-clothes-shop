"use client"

import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/context/cart-context"
import { useToast } from "@/components/ui/toast"
import { useCurrency } from "@/lib/context/currency-context"

export default function CartPage() {
  const { items, total, itemCount, updateQuantity, removeItem } = useCart()
  const { addToast } = useToast()
  const { formatCurrency } = useCurrency()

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
            const hasDiscount = item.product.salePrice && item.product.salePrice < item.product.price
            const currentPrice = item.product.salePrice || item.product.price
            const primaryImage = item.product.images.find((img) => img.isPrimary) || item.product.images[0]

            return (
              <div key={item.id} className="flex gap-4 p-4 border rounded-lg">
                {/* Product Image */}
                <div className="flex-shrink-0">
                  <Image
                    src={primaryImage?.imageUrl || "/placeholders/placeholder.svg?height=120&width=120"}
                    alt={primaryImage?.altText || item.product.name}
                    width={120}
                    height={120}
                    className="w-24 h-24 object-cover rounded-md"
                    unoptimized
                  />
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

                  <div className="flex items-center justify-between">
                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 bg-transparent"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 bg-transparent"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.variant.stockQuantity}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className={`text-base font-medium ${hasDiscount ? "text-[rgb(208,19,69)]" : ""}`}>{formatCurrency(currentPrice * item.quantity)}</p>
                      <p className="text-base text-muted-foreground">{formatCurrency(currentPrice)} each</p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="border rounded-lg p-6 space-y-4 sticky top-4">
            <h2 className="text-xl font-semibold uppercase">Order Summary</h2>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal ({itemCount} items)</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{total >= 50 ? "Free" : formatCurrency(5.99)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatCurrency(total * 0.08)}</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatCurrency(total + (total >= 50 ? 0 : 5.99) + total * 0.08)}</span>
                </div>
              </div>
            </div>

            {total < 50 && (
              <div className="bg-muted/50 p-3 rounded-md">
                <p className="text-sm text-muted-foreground">Add {formatCurrency(50 - total)} more for free shipping!</p>
              </div>
            )}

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
  )
}
