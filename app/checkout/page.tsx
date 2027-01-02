"use client";

import type React from "react";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Bike, Check, ChevronLeft, ChevronRight, CreditCard, Lock, MapPin, Package, PencilLine, Plus, Trash2, Truck } from "lucide-react";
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
import { OrderSuccessModal } from "@/components/sections/order-success-modal";
import {
  initializeSavedDeliveryAddresses,
  initializeSavedPaymentMethods,
  ORDER_HISTORY_STORAGE_KEY,
  SAVED_PAYMENT_METHODS_STORAGE_KEY,
  type SavedDeliveryAddress,
} from "@/lib/utils/saved-checkout";

const paymentCards = [
  "/cards/Bank-card-1.png",
  "/cards/Bank-card-2.png",
  "/cards/Bank-card-3.png",
];
const ORDER_RECEIPT_STORAGE_KEY = "fashion-haven-last-order";
const ORDER_SUCCESS_PENDING_KEY = "fashion-haven-order-success-pending";

const exampleCardDetails = [
  { id: "sample-visa-1", brand: "Visa", lastFour: "7223", expiryDate: "03/26", nameOnCard: "John Doe", image: paymentCards[0] },
  { id: "sample-mastercard", brand: "Mastercard", lastFour: "7223", expiryDate: "03/26", nameOnCard: "John Doe", image: paymentCards[1] },
  { id: "sample-visa-2", brand: "Visa", lastFour: "7223", expiryDate: "03/26", nameOnCard: "John Doe", image: paymentCards[2] },
];

type DeliveryMethod = "standard" | "express" | "same-day";
type CambodiaCommune = { id: string; name: { en: string } };
type CambodiaDistrict = { id: string; name: { en: string }; commune: CambodiaCommune[] };
type CambodiaProvince = { id: string; name: { en: string }; district: CambodiaDistrict[] };
type SavedCard = { id: string; brand: string; lastFour: string; expiryDate: string; nameOnCard: string; isDefault?: boolean };
type MockCard = SavedCard & { image: string };

const paymentBrandImages: Record<string, string> = {
  Visa: "/payment/visa.png",
  Mastercard: "/payment/mastercard.png",
  UnionPay: "/payment/unionpay.png",
};

function getCardLogo(brand: string) {
  if (brand === "Mastercard") return "MC";
  if (brand === "American Express") return "AMEX";
  if (brand === "UnionPay") return "UP";
  if (brand === "Discover") return "DISC";
  if (brand === "JCB") return "JCB";
  return brand.toUpperCase();
}

function getCardBrand(cardNumber: string) {
  const digits = cardNumber.replace(/\D/g, "");
  const firstTwo = Number(digits.slice(0, 2));
  const firstFour = Number(digits.slice(0, 4));
  if (digits.startsWith("4")) return "Visa";
  if ((firstTwo >= 51 && firstTwo <= 55) || (firstFour >= 2221 && firstFour <= 2720)) return "Mastercard";
  if (digits.startsWith("34") || digits.startsWith("37")) return "American Express";
  if (digits.startsWith("62")) return "UnionPay";
  if (digits.startsWith("6011") || digits.startsWith("65")) return "Discover";
  if (firstFour >= 3528 && firstFour <= 3589) return "JCB";
  return "Card";
}

const cambodianProvinces = [
  ["01", "Banteay Meanchey"], ["02", "Battambang"], ["03", "Kampong Cham"],
  ["04", "Kampong Chhnang"], ["05", "Kampong Speu"], ["06", "Kampong Thom"],
  ["07", "Kampot"], ["08", "Kandal"], ["09", "Koh Kong"], ["10", "Kratié"],
  ["11", "Mondulkiri"], ["12", "Phnom Penh"], ["13", "Preah Vihear"],
  ["14", "Prey Veng"], ["15", "Pursat"], ["16", "Ratanakiri"], ["17", "Siem Reap"],
  ["18", "Preah Sihanouk"], ["19", "Stung Treng"], ["20", "Svay Rieng"],
  ["21", "Takéo"], ["22", "Oddar Meanchey"], ["23", "Kep"], ["24", "Pailin"],
  ["25", "Tboung Khmum"],
] as const;

function addBusinessDays(date: Date, amount: number) {
  const result = new Date(date);
  let added = 0;
  while (added < amount) {
    result.setDate(result.getDate() + 1);
    if (result.getDay() !== 0 && result.getDay() !== 6) added += 1;
  }
  return result;
}

function formatDeliveryDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

function getPhnomPenhMinutesAfterMidnight(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Phnom_Penh",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

function getPhnomPenhCalendarDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value ?? 0);
  return new Date(part("year"), part("month") - 1, part("day"), 12);
}

function formatPhnomPenhTimeAfter(minutesAhead: number) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Phnom_Penh",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(Date.now() + minutesAhead * 60_000));
}

function normalizeLocationName(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
}

function locationNameDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= right.length; column += 1) {
      current[column] = Math.min(
        current[column - 1] + 1,
        previous[column] + 1,
        previous[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1),
      );
    }
    for (let column = 0; column <= right.length; column += 1) previous[column] = current[column];
  }
  return previous[right.length];
}

function findClosestLocation<T extends { name: { en: string } }>(locations: T[], name: string) {
  const normalizedName = normalizeLocationName(name);
  const exact = locations.find((location) => normalizeLocationName(location.name.en) === normalizedName);
  if (exact) return exact;
  let closest: T | undefined;
  let closestDistance = Number.POSITIVE_INFINITY;
  for (const location of locations) {
    const candidateDistance = locationNameDistance(normalizedName, normalizeLocationName(location.name.en));
    if (candidateDistance < closestDistance) {
      closest = location;
      closestDistance = candidateDistance;
    }
  }
  return closestDistance <= 2 ? closest : undefined;
}

function formatCardExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length < 2) return digits;
  if (digits.length === 2) return `${digits}/`;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidCardExpiry(value: string) {
  const match = /^(0[1-9]|1[0-2])\/\d{2}$/.exec(value);
  if (!match) return false;
  const [month, year] = value.split("/").map(Number);
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  return year > currentYear || (year === currentYear && month >= now.getMonth() + 1);
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const { addToast } = useToast();
  const { formatCurrency } = useCurrency();

  const [isProcessing, setIsProcessing] = useState(false);
  const [orderFinished, setOrderFinished] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [membershipDiscount, setMembershipDiscount] = useState(15);
  const [membershipTierName, setMembershipTierName] = useState("Gold");
  const [processingStage, setProcessingStage] = useState<"checking" | "transferring" | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [showCardForm, setShowCardForm] = useState(false);
  const [showCardManagement, setShowCardManagement] = useState(false);
  const [mockCards, setMockCards] = useState<MockCard[]>(exampleCardDetails);
  const [savedCards, setSavedCards] = useState<SavedCard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [savedDeliveryAddresses, setSavedDeliveryAddresses] = useState<SavedDeliveryAddress[]>([]);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState("");
  const [showSavedAddressPicker, setShowSavedAddressPicker] = useState(false);
  const [showDeliveryAddressForm, setShowDeliveryAddressForm] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("standard");
  const [phnomPenhMinutes, setPhnomPenhMinutes] = useState<number | null>(null);
  const [cambodiaLocations, setCambodiaLocations] = useState<CambodiaProvince[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [locationsFailed, setLocationsFailed] = useState(false);
  const orderSummaryRef = useRef<HTMLDivElement>(null);
  const checkoutFormRef = useRef<HTMLDivElement>(null);
  const progressStepsRef = useRef<HTMLDivElement>(null);
  const contactSectionRef = useRef<HTMLElement>(null);
  const addressSectionRef = useRef<HTMLElement>(null);
  const deliveryMethodSectionRef = useRef<HTMLElement>(null);
  const paymentSectionRef = useRef<HTMLElement>(null);
  const [pinnedOrderSummaryStyle, setPinnedOrderSummaryStyle] = useState<React.CSSProperties | null>(null);

  const goToCheckoutStep = (step: 1 | 2 | 3, target?: React.RefObject<HTMLElement | null>) => {
    setCheckoutStep(step);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        (target?.current ?? progressStepsRef.current ?? checkoutFormRef.current)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  const handleLocationDropdownOpenChange = (open: boolean) => {
    if (!open) {
      setPinnedOrderSummaryStyle(null);
      return;
    }
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    const summaryBounds = orderSummaryRef.current?.getBoundingClientRect();
    if (!summaryBounds) return;
    setPinnedOrderSummaryStyle({
      position: "fixed",
      top: summaryBounds.top,
      left: summaryBounds.left,
      width: summaryBounds.width,
      maxHeight: "calc(100vh - 7rem)",
      overflowY: "auto",
      overflowAnchor: "none",
      zIndex: 40,
    });
  };

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://raw.githubusercontent.com/open-admin-data/cambodia-administrative-divisions/main/data/hierarchy.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load location data");
        return response.json();
      })
      .then((result: { data: CambodiaProvince[] }) => {
        setCambodiaLocations(result.data);
        setLocationsLoading(false);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setLocationsFailed(true);
        setLocationsLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const updateCambodiaTime = () => {
      const minutes = getPhnomPenhMinutesAfterMidnight();
      setPhnomPenhMinutes(minutes);
      if (minutes >= 17 * 60) setDeliveryMethod((current) => current === "same-day" ? "standard" : current);
    };
    updateCambodiaTime();
    const timer = window.setInterval(updateCambodiaTime, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const savedCoupon = window.localStorage.getItem(CART_COUPON_STORAGE_KEY) || "";
    if (savedCoupon.trim().toUpperCase() === MEMBER_COUPON_CODE) {
      setAppliedCoupon(savedCoupon);
    }
    try {
      const savedMembership = JSON.parse(window.localStorage.getItem("fashion-haven-membership") || "null") as { rollingSpend?: unknown } | null;
      const spend = typeof savedMembership?.rollingSpend === "number" ? Math.max(3800, savedMembership.rollingSpend) : 3800;
      const tier = [
        { name: "Bronze", threshold: 0, discount: 0 },
        { name: "Silver", threshold: 1000, discount: 10 },
        { name: "Gold", threshold: 3000, discount: 15 },
        { name: "Platinum", threshold: 6000, discount: 20 },
        { name: "Diamond", threshold: 10000, discount: 30 },
      ].reverse().find((level) => spend >= level.threshold);
      setMembershipDiscount(tier?.discount ?? 0);
      setMembershipTierName(tier?.name ?? "Bronze");
    } catch {
      setMembershipDiscount(15);
    }
  }, []);
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    province: "",
    district: "",
    commune: "",
    postalCode: "",
    country: "KH",
    phone: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    nameOnCard: "",
    sameAsDelivery: true,
  });

  useEffect(() => {
    const addresses = initializeSavedDeliveryAddresses();
    const allCards = initializeSavedPaymentMethods();
    const sampleIds = new Set(allCards.filter((card) => card.id.startsWith("sample-")).map((card) => card.id));
    const customCards = allCards.filter((card) => !card.id.startsWith("sample-"));
    const visibleMockCards = exampleCardDetails.filter((card) => sampleIds.has(card.id)).map((card) => ({
      ...card,
      isDefault: allCards.find((storedCard) => storedCard.id === card.id)?.isDefault,
    }));
    const defaultCard = allCards.find((card) => card.isDefault) ?? allCards[0];
    const defaultMockIndex = defaultCard?.id.startsWith("sample-") ? visibleMockCards.findIndex((card) => card.id === defaultCard.id) : -1;
    const defaultSavedIndex = defaultCard && !defaultCard.id.startsWith("sample-") ? customCards.findIndex((card) => card.id === defaultCard.id) : -1;
    setSavedDeliveryAddresses(addresses);
    const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
    if (defaultAddress) setSelectedSavedAddressId(defaultAddress.id);
    setMockCards(visibleMockCards);
    setSavedCards(customCards);
    setCurrentCardIndex(defaultMockIndex >= 0 ? defaultMockIndex : defaultSavedIndex >= 0 ? visibleMockCards.length + defaultSavedIndex : 0);
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveCard = () => {
    const digits = formData.cardNumber.replace(/\D/g, "");
    if (digits.length < 12 || digits.length > 19 || !isValidCardExpiry(formData.expiryDate) || !formData.cvv.trim() || !formData.nameOnCard.trim()) {
      addToast({ type: "error", title: "Check card details", message: "Enter a valid card number, expiry date (MM/YY), CVV, and cardholder name." });
      return;
    }

    const card = { id: crypto.randomUUID(), brand: getCardBrand(formData.cardNumber), lastFour: digits.slice(-4), expiryDate: formData.expiryDate, nameOnCard: formData.nameOnCard, isDefault: !mockCards.some((mockCard) => mockCard.isDefault) && !savedCards.some((savedCard) => savedCard.isDefault) };
    const nextCards = [...savedCards, card];
    setSavedCards(nextCards);
    const persistedCards = [...mockCards.map(({ image: _image, ...mockCard }) => mockCard), ...nextCards];
    window.localStorage.setItem(SAVED_PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(persistedCards));
    setCurrentCardIndex(mockCards.length + nextCards.length - 1);
    setFormData((prev) => ({ ...prev, cardNumber: "", cvv: "" }));
    setShowCardForm(false);
  };

  const handleDeleteCard = (cardId: string) => {
    const deletedDefault = [...mockCards, ...savedCards].find((card) => card.id === cardId)?.isDefault;
    let nextMockCards = mockCards.filter((card) => card.id !== cardId);
    let nextCards = savedCards.filter((card) => card.id !== cardId);
    if (deletedDefault) {
      if (nextMockCards[0]) nextMockCards = nextMockCards.map((card, index) => ({ ...card, isDefault: index === 0 }));
      else if (nextCards[0]) nextCards = nextCards.map((card, index) => ({ ...card, isDefault: index === 0 }));
    }
    setMockCards(nextMockCards);
    setSavedCards(nextCards);
    const persistedCards = [...nextMockCards.map(({ image: _image, ...mockCard }) => mockCard), ...nextCards];
    window.localStorage.setItem(SAVED_PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(persistedCards));
    setCurrentCardIndex(0);
    setFormData((prev) => ({ ...prev, cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" }));
  };

  const cardCount = mockCards.length + savedCards.length;
  const cardDepth = (index: number) => cardCount === 0 ? Number.POSITIVE_INFINITY : (index - currentCardIndex + cardCount) % cardCount;
  const cardDeckClass = (index: number) => {
    const depth = cardDepth(index);
    if (depth === 0) return "z-40 translate-x-0 translate-y-0 scale-100 opacity-100 brightness-100";
    if (depth === 1) return "z-30 translate-x-3 translate-y-5 scale-[0.96] opacity-90 brightness-90 sm:translate-x-4 sm:translate-y-6";
    if (depth === 2) return "z-20 translate-x-6 translate-y-10 scale-[0.92] opacity-80 brightness-75 sm:translate-x-8 sm:translate-y-12";
    return "z-10 translate-x-9 translate-y-15 scale-[0.88] opacity-70 brightness-75 sm:translate-x-12 sm:translate-y-[4.5rem]";
  };

  const selectedProvince = cambodiaLocations.find((province) => province.id === formData.province);
  const selectedDistrict = selectedProvince?.district.find((district) => district.id === formData.district);
  const selectedSavedAddress = savedDeliveryAddresses.find((address) => address.id === selectedSavedAddressId);

  useEffect(() => {
    if (!selectedSavedAddressId || cambodiaLocations.length === 0) return;
    const savedAddress = selectedSavedAddress;
    if (!savedAddress) return;
    const province = findClosestLocation(cambodiaLocations, savedAddress.province);
    const district = province && findClosestLocation(province.district, savedAddress.district);
    const commune = district && findClosestLocation(district.commune, savedAddress.commune);
    setFormData((previous) => ({
      ...previous,
      firstName: savedAddress.firstName,
      lastName: savedAddress.lastName,
      address: savedAddress.address,
      province: province?.id ?? "",
      district: district?.id ?? "",
      commune: commune?.id ?? "",
      postalCode: savedAddress.postalCode,
      phone: savedAddress.phone,
    }));
    if (province?.id !== "12") setDeliveryMethod((current) => current === "same-day" ? "standard" : current);
  }, [selectedSavedAddressId, savedDeliveryAddresses, cambodiaLocations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkoutStep === 1) {
      if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        addToast({ type: "error", title: "Check your email", message: "Enter a valid email address to continue." });
        return;
      }
      const hasDeliveryLocation = selectedSavedAddress
        ? Boolean(selectedSavedAddress.province.trim() && selectedSavedAddress.district.trim() && selectedSavedAddress.commune.trim())
        : Boolean(formData.province && formData.district && formData.commune);
      if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.address.trim() || !hasDeliveryLocation || !formData.phone.trim()) {
        addToast({ type: "error", title: "Complete your delivery details", message: "Add your name, phone, street address, province, district, and commune to continue." });
        return;
      }
      goToCheckoutStep(2);
      return;
    }
    if (checkoutStep === 2) {
      if (showCardForm) {
        addToast({ type: "warning", title: "Finish adding your card", message: "Save the card or cancel card entry before continuing." });
        return;
      }
      goToCheckoutStep(3);
      return;
    }

    setIsProcessing(true);
    setProcessingStage("checking");
    await new Promise((resolve) => setTimeout(resolve, 1300));
    setProcessingStage("transferring");
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setProcessingStage(null);
    setIsProcessing(false);
    finishOrder();
  };

  const finishOrder = () => {
    const selectedCard = mockCards[currentCardIndex] ?? savedCards[currentCardIndex - mockCards.length];
    const receipt = {
      orderNumber: `FH-${Date.now().toString().slice(-8)}`,
      createdAt: new Date().toISOString(),
      email: formData.email,
      customerName: `${formData.firstName} ${formData.lastName}`.trim(),
      address: formData.address,
      province: selectedSavedAddress?.province ?? selectedProvince?.name.en ?? "",
      district: selectedSavedAddress?.district ?? selectedDistrict?.name.en ?? "",
      commune: selectedSavedAddress?.commune ?? selectedDistrict?.commune.find((commune) => commune.id === formData.commune)?.name.en ?? "",
      phone: formData.phone,
      deliveryMethod,
      deliveryCost,
      paymentBrand: selectedCard?.brand ?? "Card",
      paymentLastFour: selectedCard?.lastFour ?? "",
      paymentNameOnCard: selectedCard?.nameOnCard ?? "",
      paymentExpiryDate: selectedCard?.expiryDate ?? "",
      items: items.map((item) => {
        const isSaleItem = Boolean(item.product.salePrice && item.product.salePrice < item.product.price);
        const unitPrice = isSaleItem
          ? item.product.salePrice!
          : item.product.price * (1 - membershipDiscount / 100);
        const primaryImage = item.product.images.find((img) => img.isPrimary) || item.product.images[0];
        return {
          productId: item.productId,
          variantId: item.variantId,
          name: item.product.name,
          quantity: item.quantity,
          size: item.variant.size,
          color: item.variant.color,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
          imageUrl: primaryImage?.imageUrl || "/placeholders/placeholder.svg?height=60&width=60",
        };
      }),
      subtotal,
      membershipDiscountAmount,
      membershipDiscountPercent: membershipDiscount,
      couponCode: appliedCoupon,
      couponSavings,
      tax,
      total: finalTotal,
    };
    window.localStorage.setItem(ORDER_RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
    let savedOrders: typeof receipt[] = [];
    try {
      const parsedOrders: unknown = JSON.parse(window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY) || "[]");
      if (Array.isArray(parsedOrders)) savedOrders = parsedOrders as typeof receipt[];
    } catch {
      savedOrders = [];
    }
    window.localStorage.setItem(ORDER_HISTORY_STORAGE_KEY, JSON.stringify([...savedOrders.filter((order) => order.orderNumber !== receipt.orderNumber), receipt]));
    try {
      const savedMembership = JSON.parse(window.localStorage.getItem("fashion-haven-membership") || "null") as { rollingSpend?: unknown; birthday?: unknown } | null;
      const currentSpend = typeof savedMembership?.rollingSpend === "number" ? Math.max(3800, savedMembership.rollingSpend) : 3800;
      window.localStorage.setItem("fashion-haven-membership", JSON.stringify({ ...savedMembership, rollingSpend: currentSpend + Math.max(0, discountedSubtotal) }));
    } catch {
      window.localStorage.setItem("fashion-haven-membership", JSON.stringify({ rollingSpend: 3800 + Math.max(0, discountedSubtotal) }));
    }
    window.localStorage.setItem(ORDER_SUCCESS_PENDING_KEY, "true");
    setOrderFinished(true);
    clearCart();
    window.localStorage.removeItem(CART_COUPON_STORAGE_KEY);
    setShowSuccess(true);
  };

  const subtotal = total;
  const membershipDiscountAmount = items.reduce((sum, item) => {
    const isSaleItem = Boolean(item.product.salePrice && item.product.salePrice < item.product.price);
    return sum + (isSaleItem ? 0 : item.product.price * item.quantity * membershipDiscount / 100);
  }, 0);
  const tierDiscountedSubtotal = Math.max(0, subtotal - membershipDiscountAmount);
  const hasFreeStandardDelivery = total > 50
    || (membershipTierName === "Gold" && tierDiscountedSubtotal >= 35)
    || membershipTierName === "Platinum"
    || membershipTierName === "Diamond";
  const hasFreeExpressDelivery = membershipTierName === "Diamond";
  const couponSavings = getCouponSavings(appliedCoupon, tierDiscountedSubtotal);
  const discountedSubtotal = tierDiscountedSubtotal - couponSavings;
  const today = getPhnomPenhCalendarDate();
  const standardArrival = `${formatDeliveryDate(addBusinessDays(today, 2))} – ${formatDeliveryDate(addBusinessDays(today, 3))}`;
  const expressArrival = formatDeliveryDate(addBusinessDays(today, 1));
  const isPhnomPenh = formData.province === "12" || normalizeLocationName(selectedSavedAddress?.province ?? "") === "phnompenh";
  const isSameDayAvailable = phnomPenhMinutes !== null && phnomPenhMinutes < 17 * 60;
  const sameDayArrival = `${formatPhnomPenhTimeAfter(120)}–${formatPhnomPenhTimeAfter(180)} today`;
  const deliveryCost = deliveryMethod === "same-day" && isPhnomPenh && isSameDayAvailable ? 4.5 : deliveryMethod === "express" ? (hasFreeExpressDelivery ? 0 : 3) : hasFreeStandardDelivery ? 0 : 1.5;
  const displayedDeliveryCost = checkoutStep === 1 ? 0 : deliveryCost;
  const SelectedDeliveryIcon = deliveryMethod === "same-day" ? Bike : deliveryMethod === "express" ? Truck : Package;
  const tax = discountedSubtotal * 0.08;
  const finalTotal = discountedSubtotal + displayedDeliveryCost + tax;

  if (items.length === 0 && !orderFinished) {
    router.push("/cart");
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <div className="mb-8 border-b border-gray-200 pb-6 sm:mb-10">
        <h1 className="mb-2 text-2xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-3xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">Complete your order details below.</p>
        <div ref={progressStepsRef} className="mt-6 scroll-mt-24 flex flex-col items-center gap-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[#071F2A] sm:flex-row sm:items-center sm:gap-5 sm:text-xs">
          <span className={`flex shrink-0 flex-col items-center gap-2 text-center sm:flex-row ${checkoutStep > 1 ? "text-emerald-700" : "text-[#071F2A]"}`}><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-center leading-none transition-transform duration-300 ${checkoutStep === 1 ? "animate-checkout-step" : ""} ${checkoutStep > 1 ? "border-emerald-600 bg-emerald-600 text-white" : "border-[#071F2A] bg-[#071F2A] text-white"}`}>{checkoutStep > 1 ? <Check className="h-4 w-4" strokeWidth={3} /> : "1"}</span> Information</span>
          <span aria-hidden="true" className="h-6 w-px flex-none bg-gray-300 sm:h-px sm:flex-1" />
          <span className={`flex shrink-0 flex-col items-center gap-2 text-center sm:flex-row ${checkoutStep > 2 ? "text-emerald-700" : checkoutStep === 2 ? "text-[#071F2A]" : "text-gray-500"}`}><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-center leading-none transition-transform duration-300 ${checkoutStep === 2 ? "animate-checkout-step" : ""} ${checkoutStep > 2 ? "border-emerald-600 bg-emerald-600 text-white" : checkoutStep === 2 ? "border-[#071F2A] bg-[#071F2A] text-white" : "border-gray-300"}`}>{checkoutStep > 2 ? <Check className="h-4 w-4" strokeWidth={3} /> : "2"}</span> Delivery &amp; Payment</span>
          <span aria-hidden="true" className="h-6 w-px flex-none bg-gray-300 sm:h-px sm:flex-1" />
          <span className={`flex shrink-0 flex-col items-center gap-2 text-center sm:flex-row ${checkoutStep === 3 ? "text-[#071F2A]" : "text-gray-400"}`}><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-center leading-none transition-transform duration-300 ${checkoutStep === 3 ? "animate-checkout-step border-[#071F2A] bg-[#071F2A] text-white" : "border-gray-300"}`}>3</span> Review</span>
        </div>
      </div>

      <form noValidate onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] lg:gap-12">
          {/* Checkout Form */}
          <div ref={checkoutFormRef} className="scroll-mt-24 space-y-5 sm:space-y-6">
            {checkoutStep === 1 && <>
            {/* Contact Information */}
            <section ref={contactSectionRef} className="scroll-mt-24 space-y-5 border border-gray-200 p-5 sm:p-7">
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

            {/* Delivery Address */}
            <section ref={addressSectionRef} className="scroll-mt-24 space-y-5 border border-gray-200 p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
                <h2 className="text-base font-semibold uppercase tracking-[1px]">Delivery Address</h2>
                <div className="flex shrink-0 gap-2">
                  <Button type="button" variant="outline" disabled={savedDeliveryAddresses.length === 0} onClick={() => setShowSavedAddressPicker(true)} className="h-9 rounded-none border-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-[#071F2A] hover:bg-[#071F2A] hover:text-white"><MapPin className="mr-1.5 h-3.5 w-3.5" />Choose Saved</Button>
                  <Button type="button" onClick={() => { setSelectedSavedAddressId(""); setShowDeliveryAddressForm(true); setFormData((previous) => ({ ...previous, firstName: "", lastName: "", address: "", province: "", district: "", commune: "", postalCode: "", phone: "" })); }} className="h-9 rounded-none bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545]"><Plus className="mr-1.5 h-3.5 w-3.5" />Add New</Button>
                </div>
              </div>
              {!showDeliveryAddressForm && !selectedSavedAddressId && <p className="border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">Choose a saved delivery address or add a new one to continue.</p>}
              {!showDeliveryAddressForm && selectedSavedAddressId && (() => {
                const selectedAddress = savedDeliveryAddresses.find((address) => address.id === selectedSavedAddressId);
                return selectedAddress ? <div className="flex items-start gap-3 border border-gray-200 bg-gray-50 p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-300 text-[#071F2A]"><MapPin className="h-5 w-5" strokeWidth={1.7} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">{selectedAddress.label}</p>{selectedAddress.isDefault && <span className="inline-flex h-[18px] shrink-0 items-center border border-gray-300 px-2 text-[9px] font-semibold uppercase leading-none tracking-wide text-gray-500">Default</span>}</div><p className="mt-2 text-sm text-gray-700">{selectedAddress.firstName} {selectedAddress.lastName}</p><p className="mt-1 text-xs leading-5 text-gray-600">{selectedAddress.address}<br />{selectedAddress.commune}, {selectedAddress.district}, {selectedAddress.province}<br />{selectedAddress.phone}</p><button type="button" onClick={() => setShowSavedAddressPicker(true)} className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#071F2A] underline underline-offset-4">Change saved address</button></div></div> : null;
              })()}
              {showDeliveryAddressForm && <>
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
                <Label htmlFor="address" className="mb-2 block text-xs font-medium">Street Address / Landmark</Label>
                <Input
                  id="address"
                  className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                  placeholder="House number, street, or nearby landmark"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="province" className="mb-2 block text-xs font-medium">Province / City</Label>
                <Select
                  name="province"
                  required
                  value={formData.province}
                  onOpenChange={handleLocationDropdownOpenChange}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, province: value, district: "", commune: "" }));
                    if (value !== "12" && deliveryMethod === "same-day") setDeliveryMethod("standard");
                  }}
                >
                  <SelectTrigger id="province" className="h-11 rounded-none border-gray-300 focus:ring-[#071F2A]">
                    <SelectValue placeholder="Select province or city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cambodianProvinces.map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="district" className="mb-2 block text-xs font-medium">District / Khan</Label>
                  <Select
                    name="district"
                    required
                    value={formData.district}
                    onOpenChange={handleLocationDropdownOpenChange}
                    disabled={!selectedProvince}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, district: value, commune: "" }))}
                  >
                    <SelectTrigger id="district" className="h-11 rounded-none border-gray-300 focus:ring-[#071F2A]">
                      <SelectValue placeholder={locationsLoading ? "Loading districts..." : formData.province ? "Select district or khan" : "Select a province first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedProvince?.district.map((district) => <SelectItem key={district.id} value={district.id}>{district.name.en}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="commune" className="mb-2 block text-xs font-medium">Commune / Sangkat</Label>
                  <Select
                    name="commune"
                    required
                    value={formData.commune}
                    onOpenChange={handleLocationDropdownOpenChange}
                    disabled={!selectedDistrict}
                    onValueChange={(value) => handleInputChange("commune", value)}
                  >
                    <SelectTrigger id="commune" className="h-11 rounded-none border-gray-300 focus:ring-[#071F2A]">
                      <SelectValue placeholder={formData.district ? "Select commune or sangkat" : "Select a district first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedDistrict?.commune.map((commune) => <SelectItem key={commune.id} value={commune.id}>{commune.name.en}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {locationsFailed && <p className="text-xs text-amber-700">Location lists could not load. Please refresh and try again.</p>}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="postalCode" className="mb-2 block text-xs font-medium">Postal Code (optional)</Label>
                  <Input
                    id="postalCode"
                    className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                    value={formData.postalCode}
                    onChange={(e) => handleInputChange("postalCode", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="mb-2 block text-xs font-medium">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                    placeholder="+855 12 345 678"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>
              </div>
              <Button type="button" variant="outline" onClick={() => { const defaultAddress = savedDeliveryAddresses.find((address) => address.isDefault) ?? savedDeliveryAddresses[0]; setShowDeliveryAddressForm(false); setSelectedSavedAddressId(defaultAddress?.id ?? ""); if (!defaultAddress) setFormData((previous) => ({ ...previous, firstName: "", lastName: "", address: "", province: "", district: "", commune: "", postalCode: "", phone: "" })); }} className="h-10 rounded-none border-gray-300 px-4 text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Cancel address entry</Button>
              </>}
            </section>

            </>}

            {checkoutStep === 2 && <>
            {/* Delivery Method */}
            <section ref={deliveryMethodSectionRef} className="scroll-mt-24 space-y-5 border border-gray-200 p-5 sm:p-7">
              <h2 className="border-b border-gray-200 pb-3 text-base font-semibold uppercase tracking-[1px]">Delivery Method</h2>
              <div className="space-y-3">
                {([
                  { id: "standard" as const, title: "Standard Delivery", icon: Package, price: hasFreeStandardDelivery ? "Free" : formatCurrency(1.5), arrival: `Estimated arrival ${standardArrival}`, detail: membershipTierName === "Platinum" || membershipTierName === "Diamond" ? `Free for ${membershipTierName} members` : membershipTierName === "Gold" ? "Free for Gold orders $35+; otherwise free over $50" : "Free for orders over $50" },
                  { id: "express" as const, title: "Express Delivery", icon: Truck, price: hasFreeExpressDelivery ? "Free" : formatCurrency(3), arrival: `Estimated arrival Tomorrow (${expressArrival})`, detail: hasFreeExpressDelivery ? "Included with Diamond membership" : "Next business day" },
                  { id: "same-day" as const, title: "Same-Day Delivery", icon: Bike, price: formatCurrency(4.5), arrival: isSameDayAvailable ? `Estimated arrival: ${sameDayArrival}` : "Same-day orders close at 5:00 PM Phnom Penh time", detail: !isPhnomPenh ? "Available in Phnom Penh only" : isSameDayAvailable ? "Usually delivered 2–3 hours after ordering; by 8:00 PM" : "Available again tomorrow", disabled: !isPhnomPenh || !isSameDayAvailable },
                ]).map((option) => (
                  <label
                    key={option.id}
                    className={`relative flex cursor-pointer items-start gap-3 border p-4 transition-colors ${deliveryMethod === option.id ? "border-[#071F2A] bg-gray-50" : "border-gray-200 hover:border-gray-400"} ${option.disabled ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${deliveryMethod === option.id ? "border-[#071F2A] text-[#071F2A]" : "border-gray-300 text-gray-500"}`} aria-hidden="true">
                      <option.icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-3 text-sm font-semibold text-[#071F2A]">
                        <span>{option.title}</span>
                        <span className="shrink-0">{option.price}</span>
                      </span>
                      <span className="mt-1 block pr-7 text-xs text-gray-600">{option.arrival}</span>
                      {option.detail && <span className="mt-1 block pr-7 text-[11px] text-gray-500">{option.detail}</span>}
                    </span>
                    <input
                      type="radio"
                      name="deliveryMethod"
                      aria-label={option.title}
                      value={option.id}
                      checked={deliveryMethod === option.id}
                      disabled={option.disabled}
                      onChange={() => setDeliveryMethod(option.id)}
                      className="absolute bottom-4 right-4 h-4 w-4 accent-[#071F2A]"
                    />
                  </label>
                ))}
              </div>
            </section>

            {/* Payment Information */}
            <section ref={paymentSectionRef} className="scroll-mt-24 space-y-5 border border-gray-200 p-5 sm:p-7">
              <h2 className="flex items-center justify-between gap-3 border-b border-gray-200 pb-3 text-base font-semibold uppercase tracking-[1px]">
                <span className="flex items-center"><Lock className="mr-2 h-4 w-4" />Payment Information</span>
                <Button type="button" variant="outline" aria-expanded={showCardManagement} onClick={() => {
                  if (showCardManagement) {
                    setShowCardManagement(false);
                    setShowCardForm(false);
                  } else {
                    setShowCardManagement(true);
                  }
                }} className="h-9 shrink-0 rounded-none border-[#071F2A] px-3 text-[10px] font-semibold tracking-wide text-[#071F2A] hover:bg-[#071F2A] hover:text-white sm:text-xs">
                  {showCardManagement ? "Close" : "Manage Cards"}
                </Button>
              </h2>

              {showCardManagement && (
                <div className="space-y-3 border border-gray-200 bg-gray-50 p-4">
                  {!showCardForm && (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Your cards</p>
                      {mockCards.map((card, index) => (
                        <div key={card.id} className="flex items-center justify-between gap-2 border border-gray-200 bg-white px-3 py-2 text-xs">
                          <button type="button" onClick={() => { setCurrentCardIndex(index); setShowCardManagement(false); }} className="flex min-w-0 flex-1 items-center gap-3 text-left transition hover:text-[#071F2A]">
                            <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gray-300 bg-white p-1">
                              <Image src={paymentBrandImages[card.brand]} alt={`${card.brand} logo`} width={30} height={30} className={`h-full w-full object-contain ${card.brand === "Visa" ? "scale-[1.65]" : card.brand === "Mastercard" ? "scale-[1.3]" : ""}`} />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium tracking-wide text-[#071F2A]">{"****  ****  ****  "}{card.lastFour}</span>
                              <span className="mt-1 block truncate text-[10px] normal-case text-gray-500">{card.nameOnCard} | Expires {card.expiryDate}</span>
                            </span>
                          </button>
                          <Button type="button" variant="ghost" onClick={() => handleDeleteCard(card.id)} aria-label={`Delete ${card.brand} sample card`} className="h-8 w-8 rounded-none p-0 text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></Button>
                        </div>
                      ))}
                      {savedCards.length === 0 && <p className="text-[11px] text-gray-500">Add a card to manage its details.</p>}
                  {savedCards.map((card, index) => (
                    <div key={card.id} className="flex flex-wrap items-center justify-between gap-2 border border-gray-200 bg-white px-3 py-2 text-xs">
                      <button type="button" onClick={() => { setCurrentCardIndex(mockCards.length + index); setShowCardManagement(false); }} className="flex min-w-0 flex-1 items-center gap-3 text-left font-medium text-[#071F2A]">
                        <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gray-300 bg-white p-1">
                          {paymentBrandImages[card.brand] ? <Image src={paymentBrandImages[card.brand]} alt={`${card.brand} logo`} width={30} height={30} className={`h-full w-full object-contain ${card.brand === "Visa" ? "scale-[1.65]" : card.brand === "Mastercard" ? "scale-[1.3]" : ""}`} /> : <span aria-label={`${card.brand} logo`} className="text-[8px] font-black italic text-[#071F2A]">{getCardLogo(card.brand)}</span>}
                        </span>
                        <span className="min-w-0">
                          <span className="block tracking-wide">{"****  ****  ****  "}{card.lastFour}</span>
                          <span className="mt-1 block truncate text-[10px] font-normal normal-case text-gray-500">{card.nameOnCard} | Expires {card.expiryDate}</span>
                        </span>
                      </button>
                      <Button type="button" variant="ghost" onClick={() => handleDeleteCard(card.id)} aria-label={`Delete card ending in ${card.lastFour}`} className="h-8 w-8 rounded-none p-0 text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => { setFormData((prev) => ({ ...prev, cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" })); setShowCardForm(true); }} className="h-9 w-full rounded-none border-[#071F2A] text-xs font-semibold uppercase tracking-wide text-[#071F2A]">
                    <Plus className="mr-2 h-4 w-4" /> Add Card
                  </Button>
                    </>
                  )}
                {showCardForm && (
                  <div className="space-y-4 pt-1">
                    <div>
                      <Label htmlFor="cardNumber" className="mb-2 block text-xs font-medium">Card Number</Label>
                      <div className="relative">
                        <Input id="cardNumber" className="h-11 rounded-none border-gray-300 pr-10 focus-visible:ring-[#071F2A]" placeholder="1234 5678 9012 3456" value={formData.cardNumber} onChange={(e) => handleInputChange("cardNumber", e.target.value)} required />
                        <CreditCard className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                      <Label htmlFor="expiryDate" className="mb-2 block text-xs font-medium">Expiry Date</Label>
                      <div className="relative">
                        <Input
                          id="expiryDate"
                          inputMode="numeric"
                          maxLength={5}
                          className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]"
                          placeholder="MM/YY"
                          value={formData.expiryDate}
                          onChange={(e) => handleInputChange("expiryDate", formatCardExpiry(e.target.value))}
                          onKeyDown={(e) => {
                            const input = e.currentTarget;
                            if (e.key === "Backspace" && input.value.endsWith("/") && input.selectionStart === input.value.length && input.selectionEnd === input.value.length) {
                              e.preventDefault();
                              const nextMonth = input.value.slice(0, 2).slice(0, -1);
                              handleInputChange("expiryDate", nextMonth);
                              window.requestAnimationFrame(() => {
                                const expiryInput = document.getElementById("expiryDate") as HTMLInputElement | null;
                                expiryInput?.focus();
                                expiryInput?.setSelectionRange(nextMonth.length, nextMonth.length);
                              });
                            }
                          }}
                          required
                        />
                      </div>
                      </div>
                      <div>
                        <Label htmlFor="cvv" className="mb-2 block text-xs font-medium">CVV</Label>
                        <Input id="cvv" className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]" placeholder="123" value={formData.cvv} onChange={(e) => handleInputChange("cvv", e.target.value)} required />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="nameOnCard" className="mb-2 block text-xs font-medium">Name on Card</Label>
                      <Input id="nameOnCard" className="h-11 rounded-none border-gray-300 focus-visible:ring-[#071F2A]" value={formData.nameOnCard} onChange={(e) => handleInputChange("nameOnCard", e.target.value)} required />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button type="button" onClick={handleSaveCard} className="h-11 rounded-none bg-[#071F2A] text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545]">
                        Save Card
                      </Button>
                      <Button type="button" variant="outline" onClick={() => {
                        setShowCardForm(false);
                        setFormData((prev) => ({ ...prev, cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" }));
                      }} className="h-11 rounded-none border-gray-300 text-xs font-semibold uppercase tracking-wide text-[#071F2A]">
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
                </div>
              )}

              <div className="space-y-2 sm:space-y-4">
                <div className="relative mx-auto h-[220px] w-full max-w-[600px] sm:h-[355px]">
                  {mockCards.map((card, index) => cardDepth(index) < 4 ? (
                    <div
                      key={card.id}
                      aria-hidden={index !== currentCardIndex}
                      className={`absolute inset-x-8 top-0 aspect-[1.49] overflow-hidden will-change-transform transition-[transform,opacity,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:inset-x-12 ${cardDeckClass(index)}`}
                    >
                      <Image src={card.image} alt={`${card.brand} card mockup`} fill sizes="(min-width: 1024px) 540px, 80vw" className="object-contain" />
                    </div>
                  ) : null)}
                  {savedCards.map((card, index) => {
                    const deckIndex = mockCards.length + index;
                    if (cardDepth(deckIndex) >= 4) return null;
                    return (
                      <div
                        key={card.id}
                        aria-hidden={deckIndex !== currentCardIndex}
                        className={`absolute inset-x-8 top-0 aspect-[1.49] overflow-visible will-change-transform transition-[transform,opacity,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:inset-x-12 ${cardDeckClass(deckIndex)}`}
                      >
                        <div className="absolute inset-x-[5%] bottom-[16%] top-0 flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0877bc] via-[#075c9b] to-[#063c68] p-4 text-white shadow-[0_18px_32px_rgba(7,31,42,0.28)] sm:p-6">
                          <div className="absolute -right-10 -top-12 h-48 w-48 rounded-full border-[24px] border-white/10" />
                          <div className="relative flex items-start justify-between gap-4">
                            <div>
                              <p className="text-lg tracking-wide sm:text-3xl">$34 000.00</p>
                              <p className="mt-4 text-xs tracking-[2px] sm:mt-8 sm:text-lg">{"****  ****  ****  "}{card.lastFour}</p>
                            </div>
                            <span className="text-right text-[10px] font-black italic sm:text-base">{card.brand}</span>
                          </div>
                          <div className="relative flex items-end justify-between gap-3 text-[9px] sm:text-xs">
                            <div className="min-w-0"><span className="text-white/65">Card Holder</span><p className="truncate text-xs sm:text-base">{card.nameOnCard}</p></div>
                            <div className="shrink-0"><span className="text-white/65">Expires</span><p className="text-xs sm:text-base">{card.expiryDate}</p></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    aria-label="Show previous card"
                    onClick={() => { if (cardCount > 0) setCurrentCardIndex((index) => (index - 1 + cardCount) % cardCount); }}
                    disabled={cardCount < 2}
                    className="absolute left-0 top-[38%] z-40 grid h-9 w-9 -translate-y-1/2 place-items-center border border-gray-300 bg-white text-[#071F2A] transition hover:border-[#071F2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#071F2A] disabled:cursor-not-allowed disabled:opacity-40 sm:left-1 sm:top-1/2 sm:h-10 sm:w-10"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Show next card"
                    onClick={() => { if (cardCount > 0) setCurrentCardIndex((index) => (index + 1) % cardCount); }}
                    disabled={cardCount < 2}
                    className="absolute right-0 top-[38%] z-40 grid h-9 w-9 -translate-y-1/2 place-items-center border border-gray-300 bg-white text-[#071F2A] transition hover:border-[#071F2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#071F2A] disabled:cursor-not-allowed disabled:opacity-40 sm:right-1 sm:top-1/2 sm:h-10 sm:w-10"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
                <p aria-live="polite" className="text-center text-xs font-medium tracking-wide text-gray-500">
                  {cardCount > 0 ? `${currentCardIndex + 1} / ${cardCount} cards` : "0 / 0 cards"}
                </p>
              </div>
            </section>
            </>}

            {checkoutStep === 3 && (
              <section className="space-y-5 border border-gray-200 p-5 sm:p-7">
                <h2 className="border-b border-gray-200 pb-3 text-base font-semibold uppercase tracking-[1px]">Review Your Order</h2>
                <div className="space-y-4 text-sm">
                  <div className="flex items-start justify-between gap-4"><div><p className="font-semibold text-[#071F2A]">Contact</p><p className="mt-1 text-gray-600">{formData.email}</p></div><button type="button" onClick={() => goToCheckoutStep(1, contactSectionRef)} className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4"><PencilLine className="h-3 w-3" />Edit</button></div>
                  <div className="border-t border-gray-200 pt-4"><div className="flex items-start justify-between gap-4"><div><p className="font-semibold text-[#071F2A]">Delivery address</p><p className="mt-1 text-gray-600">{formData.firstName} {formData.lastName}<br />{formData.address}<br />{selectedSavedAddress?.commune ?? selectedDistrict?.commune.find((commune) => commune.id === formData.commune)?.name.en}, {selectedSavedAddress?.district ?? selectedDistrict?.name.en}, {selectedSavedAddress?.province ?? selectedProvince?.name.en}<br />{formData.phone}</p></div><button type="button" onClick={() => goToCheckoutStep(1, addressSectionRef)} className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4"><PencilLine className="h-3 w-3" />Edit</button></div></div>
                  <div className="border-t border-gray-200 pt-4"><div className="flex items-start justify-between gap-4"><div className="min-w-0"><p className="font-semibold text-[#071F2A]">Delivery method</p><div className="mt-2 flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-300 text-[#071F2A]"><SelectedDeliveryIcon className="h-5 w-5" strokeWidth={1.7} /></span><p className="text-gray-600">{deliveryMethod === "standard" ? "Standard Delivery" : deliveryMethod === "express" ? "Express Delivery" : "Same-Day Delivery"} · {deliveryCost === 0 ? "Free" : formatCurrency(deliveryCost)}</p></div></div><button type="button" onClick={() => goToCheckoutStep(2, deliveryMethodSectionRef)} className="inline-flex shrink-0 items-center gap-1.5 text-xs underline underline-offset-4"><PencilLine className="h-3 w-3" />Edit</button></div></div>
                  <div className="border-t border-gray-200 pt-4"><div className="flex items-start justify-between gap-4"><div className="min-w-0"><p className="font-semibold text-[#071F2A]">Payment</p>{cardCount > 0 ? (() => {
                    const selectedMockCard = mockCards[currentCardIndex];
                    const selectedSavedCard = savedCards[currentCardIndex - mockCards.length];
                    const selectedCard = selectedMockCard ?? selectedSavedCard;
                    return selectedCard ? <div className="mt-2 flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gray-300 bg-white p-1">
                        {paymentBrandImages[selectedCard.brand] ? <Image src={paymentBrandImages[selectedCard.brand]} alt={`${selectedCard.brand} logo`} width={30} height={30} className={`h-full w-full object-contain ${selectedCard.brand === "Visa" ? "scale-[1.65]" : selectedCard.brand === "Mastercard" ? "scale-[1.3]" : ""}`} /> : <span className="text-[8px] font-black italic text-[#071F2A]">{getCardLogo(selectedCard.brand)}</span>}
                      </span>
                      <span className="min-w-0"><span className="block text-sm font-medium text-gray-700">{selectedCard.brand}</span><span className="block tracking-wide text-gray-600">{"****  ****  ****  "}{selectedCard.lastFour}</span><span className="mt-1 block text-xs text-gray-500">{selectedCard.nameOnCard} · Expires {selectedCard.expiryDate}</span></span>
                    </div> : <p className="mt-1 text-gray-600">Payment will be completed securely</p>;
                  })() : <p className="mt-1 text-gray-600">Payment will be completed securely</p>}</div><button type="button" onClick={() => goToCheckoutStep(2, paymentSectionRef)} className="inline-flex shrink-0 items-center gap-1.5 text-xs underline underline-offset-4"><PencilLine className="h-3 w-3" />Edit</button></div></div>
                </div>
              </section>
            )}
          </div>

          {/* Order Summary */}
          <div ref={orderSummaryRef} style={pinnedOrderSummaryStyle ?? undefined} className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
            <div style={{ overflowAnchor: "none" }} className="space-y-5 border border-gray-200 p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3 border-b border-gray-200 pb-4">
                <h2 className="text-lg font-semibold uppercase tracking-[1px]">Order Summary</h2>
                <span className="text-xs text-muted-foreground">{items.length} {items.length === 1 ? "item" : "items"}</span>
              </div>

              {/* Order Items */}
              <div className="max-h-72 space-y-4 overflow-y-auto px-3 pt-2">
                {items.map((item) => {
                  const isSaleItem = Boolean(item.product.salePrice && item.product.salePrice < item.product.price);
                  const currentPrice = isSaleItem ? item.product.salePrice! : item.product.price * (1 - membershipDiscount / 100);
                  const hasDiscount = isSaleItem || membershipDiscount > 0;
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
                {membershipDiscountAmount > 0 && <div className="flex justify-between text-emerald-700">
                  <span>{membershipTierName} member discount ({membershipDiscount}%)</span>
                  <span>−{formatCurrency(membershipDiscountAmount)}</span>
                </div>}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span>
                    {checkoutStep === 1 ? formatCurrency(0) : deliveryCost === 0 ? "Free" : formatCurrency(deliveryCost)}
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
                {checkoutStep === 1 ? "Continue to Payment" : checkoutStep === 2 ? "Continue to Review" : "Place Order"}
              </Button>

              {checkoutStep > 1 && <Button type="button" variant="outline" onClick={() => goToCheckoutStep(checkoutStep === 3 ? 2 : 1)} className="h-11 w-full rounded-none border-gray-300 text-xs font-semibold uppercase tracking-wide text-[#071F2A]">
                <ChevronLeft className="mr-2 h-4 w-4" />Back to {checkoutStep === 3 ? "Payment" : "Information"}
              </Button>}

              <p className="text-center text-[11px] leading-5 text-muted-foreground">
                {checkoutStep === 3 ? "By placing your order, you agree to our Terms of Service and" : "Your order details are saved as you continue. Read our Terms of Service and"}
                Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </form>

      {showSavedAddressPicker && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-[#071F2A]/50 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSavedAddressPicker(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="saved-address-picker-title" className="max-h-[85vh] w-full max-w-lg overflow-y-auto border border-gray-200 bg-white p-5 shadow-2xl sm:p-6">
            <div className="mb-4 border-b border-gray-200 pb-3"><h2 id="saved-address-picker-title" className="text-base font-semibold uppercase tracking-wide text-[#071F2A]">Choose a saved address</h2><p className="mt-1 text-xs text-gray-500">Select the saved address to use for delivery.</p></div>
            <div className="space-y-2">
              {savedDeliveryAddresses.map((address) => <button key={address.id} type="button" onClick={() => { setSelectedSavedAddressId(address.id); setShowDeliveryAddressForm(false); setShowSavedAddressPicker(false); }} className={`flex w-full items-start justify-between gap-3 border p-4 text-left transition-colors ${selectedSavedAddressId === address.id ? "border-[#071F2A] bg-gray-50" : "border-gray-200 hover:border-gray-400"}`}>
                <span className="min-w-0"><span className="flex items-center gap-2 text-sm font-semibold text-[#071F2A]"><MapPin className="h-4 w-4 shrink-0" />{address.label}{address.isDefault && <span className="border border-gray-300 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-gray-500">Default</span>}</span><span className="mt-2 block text-xs leading-5 text-gray-600">{address.firstName} {address.lastName}<br />{address.address}<br />{address.commune}, {address.district}, {address.province}<br />{address.phone}</span></span>
                {selectedSavedAddressId === address.id && <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={3} />}
              </button>)}
            </div>
            <Button type="button" variant="outline" onClick={() => setShowSavedAddressPicker(false)} className="mt-4 h-10 w-full rounded-none border-gray-300 text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Cancel</Button>
          </div>
        </div>
      )}

      {isProcessing && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#071F2A]/55 p-4 backdrop-blur-sm" role="presentation">
          <div role="dialog" aria-modal="true" aria-live="polite" aria-labelledby="checkout-status-title" className="w-full max-w-md border border-gray-200 bg-white p-7 text-center shadow-2xl sm:p-9">
            <div className="relative mx-auto mb-5 h-16 w-16"><span className="absolute inset-0 animate-ping rounded-full border border-[#071F2A]/30" /><span className="absolute inset-2 animate-spin rounded-full border-2 border-gray-200 border-t-[#071F2A]" /></div>
            <h2 id="checkout-status-title" className="text-xl font-bold uppercase tracking-wide text-[#071F2A]">{processingStage === "checking" ? "Bank is checking your payment" : "Transferring your payment"}</h2>
            <p className="mt-3 text-sm leading-6 text-gray-600">{processingStage === "checking" ? "Please wait while your bank securely verifies the transaction." : "Your bank approved the payment. We’re securely transferring the funds now."}</p>
            <div className="mt-7 h-1.5 overflow-hidden bg-gray-100"><div className={`h-full bg-[#071F2A] transition-all duration-1000 ${processingStage === "transferring" ? "w-full" : "w-1/2"}`} /></div>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">Please don’t close this page</p>
          </div>
        </div>
      )}
      <OrderSuccessModal open={showSuccess} onClose={() => router.replace("/")} />
    </div>
  );
}
