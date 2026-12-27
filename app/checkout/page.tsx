"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Lock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/lib/context/cart-context";
import { useToast } from "@/components/ui/toast";
import { useCurrency } from "@/lib/context/currency-context";
import { CART_COUPON_STORAGE_KEY, getCouponSavings, MEMBER_COUPON_CODE } from "@/lib/utils/coupons";

const additionalPaymentMethods = [
  { id: "acleda", label: "ACLEDA" },
  { id: "pipay", label: "Pi Pay" },
  { id: "mastercard", label: "Mastercard" },
  { id: "paypal", label: "PayPal" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const { addToast } = useToast();
  const { formatCurrency } = useCurrency();

  const [isProcessing, setIsProcessing] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("aba");
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);

  useEffect(() => {
    const savedCoupon = window.localStorage.getItem(CART_COUPON_STORAGE_KEY) || "";
    if (savedCoupon.trim().toUpperCase() === MEMBER_COUPON_CODE) {
      setAppliedCoupon(savedCoupon);
    }
  }, []);
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
    phone: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    nameOnCard: "",
    sameAsShipping: true,
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Clear cart and redirect
    clearCart();
    window.localStorage.removeItem(CART_COUPON_STORAGE_KEY);
    addToast({
      type: "success",
      title: "Order Placed Successfully!",
      message:
        "Thank you for your purchase. You will receive a confirmation email shortly.",
    });

    router.push("/order-confirmation");
    setIsProcessing(false);
  };

  const subtotal = total;
  const couponSavings = getCouponSavings(appliedCoupon, subtotal);
  const discountedSubtotal = subtotal - couponSavings;
  const shipping = total >= 50 ? 0 : 5.99;
  const tax = discountedSubtotal * 0.08;
  const finalTotal = discountedSubtotal + shipping + tax;

  if (items.length === 0) {
    router.push("/cart");
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <div className="mb-8 border-b border-gray-200 pb-6 sm:mb-10">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[2px] text-gray-500">Secure checkout</p>
        <h1 className="mb-2 text-2xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-3xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">Complete your order details below.</p>
        <div className="mt-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[#071F2A] sm:gap-5 sm:text-xs">
          <span className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center bg-[#071F2A] text-white">1</span> Information</span>
          <span aria-hidden="true" className="h-px flex-1 bg-gray-300" />
          <span className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center border border-[#071F2A]">2</span> Payment</span>
          <span aria-hidden="true" className="h-px flex-1 bg-gray-300" />
          <span className="flex items-center gap-2 text-gray-400"><span className="grid h-6 w-6 place-items-center border border-gray-300">3</span> Review</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] lg:gap-12">
          {/* Checkout Form */}
          <div className="space-y-5 sm:space-y-6">
            {/* Contact Information */}
            <section className="space-y-5 border border-gray-200 p-5 sm:p-7">
              <h2 className="border-b border-gray-200 pb-3 text-base font-semibold uppercase tracking-[1px]">Contact Information</h2>
              <div>
                <Label htmlFor="email" className="mb-2 block text-xs font-medium">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  required
                />
              </div>
            </section>

            {/* Shipping Address */}
            <section className="space-y-5 border border-gray-200 p-5 sm:p-7">
              <h2 className="border-b border-gray-200 pb-3 text-base font-semibold uppercase tracking-[1px]">Shipping Address</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="firstName" className="mb-2 block text-xs font-medium">First Name</Label>
                  <Input
                    id="firstName"
                    className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                    value={formData.firstName}
                    onChange={(e) =>
                      handleInputChange("firstName", e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName" className="mb-2 block text-xs font-medium">Last Name</Label>
                  <Input
                    id="lastName"
                    className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                    value={formData.lastName}
                    onChange={(e) =>
                      handleInputChange("lastName", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="address" className="mb-2 block text-xs font-medium">Address</Label>
                <Input
                  id="address"
                  className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="city" className="mb-2 block text-xs font-medium">City</Label>
                  <Input
                    id="city"
                    className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="state" className="mb-2 block text-xs font-medium">State</Label>
                  <Select
                    value={formData.state}
                    onValueChange={(value) => handleInputChange("state", value)}
                  >
                    <SelectTrigger className="h-11 rounded-none border-gray-300 focus:ring-[#071F2A]">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CA">California</SelectItem>
                      <SelectItem value="NY">New York</SelectItem>
                      <SelectItem value="TX">Texas</SelectItem>
                      <SelectItem value="FL">Florida</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="zipCode" className="mb-2 block text-xs font-medium">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                    value={formData.zipCode}
                    onChange={(e) =>
                      handleInputChange("zipCode", e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="mb-2 block text-xs font-medium">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* Payment Information */}
            <section className="space-y-5 border border-gray-200 p-5 sm:p-7">
              <h2 className="flex items-center border-b border-gray-200 pb-3 text-base font-semibold uppercase tracking-[1px]">
                <Lock className="mr-2 h-4 w-4" />
                Payment Information
              </h2>

              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                  <div className="relative flex min-h-36 flex-1 flex-col justify-between overflow-hidden bg-[#071F2A] p-5 text-white">
                    <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full border border-white/15" />
                    <div className="absolute -right-2 -top-4 h-24 w-24 rounded-full border border-white/10" />
                    <div className="relative flex items-start justify-between">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/65">Payment card</p>
                        <p className="mt-1 text-lg font-bold tracking-[1px]">
                          {paymentMethod === "aba" ? "ABA BANK" : additionalPaymentMethods.find((method) => method.id === paymentMethod)?.label || "ABA BANK"}
                        </p>
                      </div>
                      <CreditCard aria-hidden="true" className="h-5 w-5 text-white/80" />
                    </div>
                    <div className="relative">
                      <p className="text-sm tracking-[3px]">•••• •••• •••• 4826</p>
                      <p className="mt-2 text-[9px] uppercase tracking-[2px] text-white/65">Secure payment</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-expanded={showPaymentMethods}
                    onClick={() => setShowPaymentMethods((show) => !show)}
                    className="flex min-h-12 items-center justify-center gap-2 border border-[#071F2A] px-4 text-xs font-semibold uppercase tracking-wide text-[#071F2A] transition-colors hover:bg-[#071F2A] hover:text-white sm:min-w-44 sm:flex-col sm:gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{showPaymentMethods ? "Close methods" : "Add another method"}</span>
                  </button>
                </div>

                {showPaymentMethods && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Available payment methods">
                    {additionalPaymentMethods.map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        aria-pressed={paymentMethod === method.id}
                        onClick={() => {
                          setPaymentMethod(method.id);
                          setShowPaymentMethods(false);
                        }}
                        className={`min-h-12 border px-3 text-xs font-semibold transition-colors ${paymentMethod === method.id ? "border-[#071F2A] bg-[#071F2A] text-white" : "border-gray-300 bg-white text-[#071F2A] hover:border-[#071F2A]"}`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                )}

                {paymentMethod === "paypal" ? (
                  <div className="border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                    PayPal is selected. You can continue and complete payment with PayPal.
                  </div>
                ) : (
                <div className="space-y-4 pt-1">
                  <div>
                    <Label htmlFor="cardNumber" className="mb-2 block text-xs font-medium">Card Number</Label>
                    <div className="relative">
                      <Input
                        id="cardNumber"
                        className="h-11 rounded-none border-gray-300 pr-10 focus-visible:ring-[#071F2A]"
                        placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber}
                        onChange={(e) =>
                          handleInputChange("cardNumber", e.target.value)
                        }
                        required={paymentMethod !== "paypal"}
                      />
                      <CreditCard className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="expiryDate" className="mb-2 block text-xs font-medium">Expiry Date</Label>
                      <Input
                        id="expiryDate"
                        className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                        placeholder="MM/YY"
                        value={formData.expiryDate}
                        onChange={(e) =>
                          handleInputChange("expiryDate", e.target.value)
                        }
                        required={paymentMethod !== "paypal"}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cvv" className="mb-2 block text-xs font-medium">CVV</Label>
                      <Input
                        id="cvv"
                        className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                        placeholder="123"
                        value={formData.cvv}
                        onChange={(e) =>
                          handleInputChange("cvv", e.target.value)
                        }
                        required={paymentMethod !== "paypal"}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="nameOnCard" className="mb-2 block text-xs font-medium">Name on Card</Label>
                    <Input
                      id="nameOnCard"
                      className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                      value={formData.nameOnCard}
                      onChange={(e) =>
                        handleInputChange("nameOnCard", e.target.value)
                      }
                      required={paymentMethod !== "paypal"}
                    />
                  </div>
                </div>
                )}
              </div>
            </section>
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-24 lg:h-fit">
            <div className="space-y-5 border border-gray-200 p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3 border-b border-gray-200 pb-4">
                <h2 className="text-lg font-semibold uppercase tracking-[1px]">Order Summary</h2>
                <span className="text-xs text-muted-foreground">{items.length} {items.length === 1 ? "item" : "items"}</span>
              </div>

              {/* Order Items */}
              <div className="max-h-72 space-y-4 overflow-y-auto px-3 pt-2">
                {items.map((item) => {
                  const currentPrice =
                    item.product.salePrice || item.product.price;
                  const hasDiscount =
                    item.product.salePrice &&
                    item.product.salePrice < item.product.price;
                  const primaryImage =
                    item.product.images.find((img) => img.isPrimary) ||
                    item.product.images[0];

                  return (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative h-16 w-14 shrink-0 border border-gray-200 bg-white">
                        <img
                          src={
                            primaryImage?.imageUrl ||
                            "/placeholders/placeholder.svg?height=60&width=60"
                          }
                          alt={item.product.name}
                          className="h-full w-full object-contain"
                        />
                        <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-[#071F2A] text-xs text-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-[#071F2A]">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.variant.size} / {item.variant.color}
                        </p>
                        <p className={`mt-1 text-sm font-semibold ${hasDiscount ? "text-[rgb(208,19,69)]" : "text-[#071F2A]"}`}>
                          {formatCurrency(currentPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pricing Breakdown */}
              <div className="space-y-3 border-t border-gray-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {couponSavings > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Coupon ({appliedCoupon})</span>
                    <span>−{formatCurrency(couponSavings)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0 ? "Free" : formatCurrency(shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-base font-semibold text-[#071F2A]">
                    <span>Total</span>
                    <span>{formatCurrency(finalTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Place Order Button */}
              <Button
                type="submit"
                size="lg"
                className="h-12 w-full rounded-none border border-[#071F2A] bg-[#071F2A] font-bold uppercase tracking-[1px] text-white hover:bg-white hover:text-[#071F2A]"
                disabled={isProcessing}
              >
                {isProcessing
                  ? "Processing..."
                  : `Place Order - ${formatCurrency(finalTotal)}`}
              </Button>

              <p className="text-center text-[11px] leading-5 text-muted-foreground">
                By placing your order, you agree to our Terms of Service and
                Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
