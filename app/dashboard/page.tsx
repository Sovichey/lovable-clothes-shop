"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Award, CheckCircle2, ChevronDown, ChevronRight, CreditCard, Download, Gift, Laptop, LoaderCircle, LockOpen, LogOut, MapPin, MoreVertical, Percent, PencilLine, Plus, Redo2, Settings, Smartphone, Trash2, Truck, UserRound, Package, BookUser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCart } from "@/lib/context/cart-context";
import { allProducts } from "@/lib/data/products";
import { useCurrency } from "@/lib/context/currency-context";
import { useToast } from "@/components/ui/toast";
import {
  initializeSavedDeliveryAddresses,
  initializeSavedPaymentMethods,
  SAVED_ADDRESSES_STORAGE_KEY,
  SAVED_PAYMENT_METHODS_STORAGE_KEY,
  ORDER_HISTORY_STORAGE_KEY,
  type SavedDeliveryAddress,
  type StoredPaymentMethod,
} from "@/lib/utils/saved-checkout";

type OrderHistoryItem = {
  productId?: number;
  variantId?: number;
  name: string;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
  imageUrl?: string;
};

type OrderHistoryEntry = {
  id: string;
  orderNumber: string;
  status: string;
  date: string;
  total: number;
  items: OrderHistoryItem[];
  customerName?: string;
  address?: string;
  province?: string;
  district?: string;
  commune?: string;
  phone?: string;
  subtotal?: number;
  deliveryCost?: number;
  tax?: number;
};

type MembershipState = {
  rollingSpend: number;
  birthday: string;
};

const membershipTiers = [
  { name: "Bronze", threshold: 0, discount: 0, multiplier: 1 },
  { name: "Silver", threshold: 1000, discount: 10, multiplier: 1.2 },
  { name: "Gold", threshold: 3000, discount: 15, multiplier: 1.5 },
  { name: "Platinum", threshold: 6000, discount: 20, multiplier: 2 },
  { name: "Diamond", threshold: 10000, discount: 30, multiplier: 2.5 },
] as const;
const membershipTierTextColors: Record<(typeof membershipTiers)[number]["name"], string> = {
  Bronze: "#9A6234",
  Silver: "#73808C",
  Gold: "#B8860B",
  Platinum: "#536878",
  Diamond: "#1686A0",
};

const membershipComparisonRows = [
  { tier: "Bronze", spend: "$0", discount: "", birthday: "$10 voucher", delivery: "", support: false },
  { tier: "Silver", spend: "$1,000", discount: "10% off", birthday: "$20 voucher", delivery: "", support: false },
  { tier: "Gold", spend: "$3,000", discount: "15% off", birthday: "$30 voucher", delivery: "Orders $35+", support: false },
  { tier: "Platinum", spend: "$6,000", discount: "20% off", birthday: "$40 voucher", delivery: "All orders", support: false },
  { tier: "Diamond", spend: "$10,000", discount: "30% off", birthday: "$50 voucher", delivery: "All orders + Express", support: "Personal" },
] as const;

const initialMembershipState: MembershipState = {
  rollingSpend: 3000,
  birthday: "",
};

// Mock user data
const mockUser = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+1 (555) 123-4567",
  joinDate: "2023-01-15",
};

// Mock orders data
const mockOrders = [
  {
    id: 1,
    orderNumber: "ORD-2024-001",
    status: "delivered",
    date: "2024-01-15",
    total: 155.67,
    items: [
      { name: "Classic Cotton T-Shirt", quantity: 2, price: 24.99, size: "M", color: "White" },
      { name: "Women's Jeans", quantity: 1, price: 89.99, size: "28", color: "Blue" },
    ],
  },
  {
    id: 2,
    orderNumber: "ORD-2024-002",
    status: "shipped",
    date: "2024-01-20",
    total: 80.09,
    items: [{ name: "Elegant Summer Dress", quantity: 1, price: 69.99, size: "S", color: "Yellow" }],
  },
  {
    id: 3,
    orderNumber: "ORD-2024-003",
    status: "processing",
    date: "2024-01-22",
    total: 182.66,
    items: [
      { name: "Classic Cotton T-Shirt", quantity: 3, price: 24.99, size: "M", color: "White" },
      { name: "Women's Jeans", quantity: 1, price: 89.99, size: "30", color: "Blue" },
    ],
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "delivered":
      return "bg-green-100 text-green-800 hover:bg-green-100";
    case "shipped":
      return "bg-blue-100 text-blue-800 hover:bg-blue-100";
    case "processing":
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [historyOrders, setHistoryOrders] = useState<OrderHistoryEntry[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderHistoryEntry | null>(null);
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const [profileAvatar, setProfileAvatar] = useState("/avatars/a1.png");
  const [profileDetails, setProfileDetails] = useState({ firstName: mockUser.firstName, lastName: mockUser.lastName, email: mockUser.email, phone: mockUser.phone });
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [securityPreferences, setSecurityPreferences] = useState({ twoFactor: false, signInAlerts: true, smsOrderUpdates: true, emailOrderUpdates: true, restockAlerts: false, priceDrops: false, promoNewsletters: false });
  const [membership, setMembership] = useState<MembershipState>(initialMembershipState);
  const [membershipHydrated, setMembershipHydrated] = useState(false);
  const [isBirthdayDialogOpen, setIsBirthdayDialogOpen] = useState(false);
  const [isTierComparisonOpen, setIsTierComparisonOpen] = useState(false);
  const [settingsSaveStatus, setSettingsSaveStatus] = useState<"saved" | "saving">("saved");
  const saveStatusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedRegion, setSelectedRegion] = useState("kh");
  const [otherSessions, setOtherSessions] = useState(["Chrome on Windows 11 · Phnom Penh · Last active 2 hours ago", "Safari on iPhone · Phnom Penh · Last active yesterday"]);
  const [avatarError, setAvatarError] = useState("");
  const [savedAddresses, setSavedAddresses] = useState<SavedDeliveryAddress[]>([]);
  const [savedPaymentMethods, setSavedPaymentMethods] = useState<StoredPaymentMethod[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [openSavedMenuId, setOpenSavedMenuId] = useState<string | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [savedDetailsError, setSavedDetailsError] = useState("");
  const [addressDraft, setAddressDraft] = useState({ label: "", firstName: "", lastName: "", address: "", province: "", district: "", commune: "", postalCode: "", phone: "" });
  const [paymentDraft, setPaymentDraft] = useState({ cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" });
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const { currency, setCurrency, formatCurrency } = useCurrency();
  const { addItem } = useCart();
  const { addToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const markSettingsSaving = () => {
    setSettingsSaveStatus("saving");
    if (saveStatusTimerRef.current) clearTimeout(saveStatusTimerRef.current);
    saveStatusTimerRef.current = setTimeout(() => setSettingsSaveStatus("saved"), 1200);
  };

  useEffect(() => () => {
    if (saveStatusTimerRef.current) clearTimeout(saveStatusTimerRef.current);
  }, []);
  const sectionCopy = {
    overview: {
      title: "Overview",
      description: "Manage your account, orders, and preferences",
    },
    orders: {
      title: "Order History",
      description: "View and track all your orders",
    },
    settings: {
      title: "Account Settings",
      description: "Profile and security",
    },
    membership: {
      title: "Membership & Rewards",
      description: "Unlock tier rewards and enjoy more from Fashion Haven",
    },
    "saved-details": {
      title: "Saved Details",
      description: "Manage delivery addresses and payment methods for faster checkout",
    },
  } as const;
  const currentSection = sectionCopy[activeTab as keyof typeof sectionCopy];
  const filteredHistoryOrders = orderStatusFilter === "all"
    ? historyOrders
    : historyOrders.filter((order) => order.status.toLowerCase() === orderStatusFilter);
  const membershipPurchaseHistory = [...historyOrders].sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime()).slice(0, 4);
  const currentMembershipTier = [...membershipTiers].reverse().find((tier) => membership.rollingSpend >= tier.threshold) || membershipTiers[0];
  const currentMembershipTierIndex = membershipTiers.findIndex((tier) => tier.name === currentMembershipTier.name);
  const nextMembershipTier = membershipTiers.find((tier) => tier.threshold > currentMembershipTier.threshold);
  const tierProgress = nextMembershipTier
    ? Math.min(100, Math.round(((membership.rollingSpend - currentMembershipTier.threshold) / (nextMembershipTier.threshold - currentMembershipTier.threshold)) * 100))
    : 100;
  const membershipPerks: Record<string, string[]> = {
    Bronze: ["$10 birthday voucher", "Member-only offers", "Upgrade to Silver after $1,000 qualifying spend"],
    Silver: ["10% off regular-priced items", "$20 birthday voucher", "Member-only offers"],
    Gold: ["15% off regular-priced items", "$30 birthday voucher", "Free standard delivery on orders $35+"],
    Platinum: ["20% off regular-priced items", "$40 birthday voucher", "Free standard delivery"],
    Diamond: ["30% off regular-priced items", "$50 birthday voucher", "Personal fashion concierge", "Free standard and express delivery"],
  };

  useEffect(() => {
    const requestedTab = searchParams.get("tab");
    if (["overview", "membership", "orders", "settings", "saved-details"].includes(requestedTab || "")) {
      setActiveTab(requestedTab!);
    }
  }, [searchParams]);

  useEffect(() => {
    const savedAvatar = window.localStorage.getItem("fashion-haven-profile-avatar");
    if (savedAvatar) setProfileAvatar(savedAvatar);
    try {
      const savedProfile = window.localStorage.getItem("fashion-haven-profile-details");
      if (savedProfile) setProfileDetails((current) => ({ ...current, ...JSON.parse(savedProfile) }));
      const savedSecurity = window.localStorage.getItem("fashion-haven-security-preferences");
      if (savedSecurity) setSecurityPreferences((current) => ({ ...current, ...JSON.parse(savedSecurity) }));
      const savedRegion = window.localStorage.getItem("store-region");
      if (savedRegion === "kh" || savedRegion === "uk") setSelectedRegion(savedRegion);
      const savedSessions = window.localStorage.getItem("fashion-haven-demo-sessions");
      if (savedSessions) {
        const parsedSessions: unknown = JSON.parse(savedSessions);
        if (Array.isArray(parsedSessions) && parsedSessions.every((session) => typeof session === "string")) setOtherSessions(parsedSessions);
      }
    } catch {
      // Keep the default profile and preferences if saved browser data is invalid.
    }
    setSavedAddresses(initializeSavedDeliveryAddresses());
    const methods = initializeSavedPaymentMethods();
    setSavedPaymentMethods(methods);

    type StoredOrder = {
      orderNumber?: string;
      status?: string;
      date?: string;
      createdAt?: string;
      total?: number;
      items?: Array<{ productId?: number; variantId?: number; name?: string; quantity?: number; price?: number; unitPrice?: number; size?: string; color?: string; imageUrl?: string }>;
      customerName?: string;
      address?: string;
      province?: string;
      district?: string;
      commune?: string;
      phone?: string;
      subtotal?: number;
      deliveryCost?: number;
      tax?: number;
    };
    let storedOrders: StoredOrder[] = [];
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY) || "[]");
      if (Array.isArray(parsed)) storedOrders = parsed as StoredOrder[];
    } catch {
      storedOrders = [];
    }
    try {
      const latestOrder = JSON.parse(window.localStorage.getItem("fashion-haven-last-order") || "null") as StoredOrder | null;
      if (latestOrder?.orderNumber && !storedOrders.some((order) => order.orderNumber === latestOrder.orderNumber)) storedOrders.push(latestOrder);
    } catch {
      // Ignore an invalid legacy receipt and keep the saved order list.
    }
    const savedHistory = storedOrders
      .filter((order): order is StoredOrder & { orderNumber: string } => Boolean(order.orderNumber && Array.isArray(order.items)))
      .map((order): OrderHistoryEntry => ({
        id: order.orderNumber,
        orderNumber: order.orderNumber,
        status: order.status || "processing",
        date: order.createdAt || order.date || new Date().toISOString(),
        total: Number(order.total) || 0,
        items: (order.items || []).filter((item) => item.name).map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          name: item.name || "Product",
          quantity: Number(item.quantity) || 1,
          price: Number(item.unitPrice ?? item.price) || 0,
          size: item.size,
          color: item.color,
          imageUrl: item.imageUrl,
        })),
        customerName: order.customerName,
        address: order.address,
        province: order.province,
        district: order.district,
        commune: order.commune,
        phone: order.phone,
        subtotal: order.subtotal,
        deliveryCost: order.deliveryCost,
        tax: order.tax,
      }));
    const sampleHistory = mockOrders.map((order): OrderHistoryEntry => {
      const items = order.items.map((item) => ({ name: item.name, quantity: item.quantity, price: item.price, size: item.size, color: item.color }));
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const deliveryCost = 4.5;
      const tax = Number((subtotal * 0.08).toFixed(2));
      return {
        id: `sample-${order.id}`,
        orderNumber: order.orderNumber,
        status: order.status,
        date: order.date,
        total: Number((subtotal + deliveryCost + tax).toFixed(2)),
        items,
        customerName: "John Doe",
        address: "#12, Street 294, near Independence Monument",
        province: "Phnom Penh",
        district: "Chamkar Mon",
        commune: "Tonle Basak",
        phone: "+855 12 345 678",
        subtotal,
        deliveryCost,
        tax,
      };
    });
    setHistoryOrders([...savedHistory.reverse(), ...sampleHistory]);
  }, []);

  useEffect(() => {
    try {
      const savedMembership = window.localStorage.getItem("fashion-haven-membership");
      if (savedMembership) {
        const parsed = JSON.parse(savedMembership) as { rollingSpend?: unknown; birthday?: unknown };
        if (typeof parsed.rollingSpend === "number" && Number.isFinite(parsed.rollingSpend)) {
          setMembership({
            rollingSpend: Math.max(initialMembershipState.rollingSpend, parsed.rollingSpend),
            birthday: typeof parsed.birthday === "string" ? parsed.birthday : "",
          });
        }
      }
    } catch {
      // Keep the initial membership state if saved data is invalid.
    }
    setMembershipHydrated(true);
  }, []);

  useEffect(() => {
    if (membershipHydrated) window.localStorage.setItem("fashion-haven-membership", JSON.stringify(membership));
  }, [membership, membershipHydrated]);

  useEffect(() => {
    if (!openSavedMenuId) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest("[data-saved-menu-root]")) setOpenSavedMenuId(null);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [openSavedMenuId]);

  const saveAddress = () => {
    if (!addressDraft.label.trim() || !addressDraft.firstName.trim() || !addressDraft.lastName.trim() || !addressDraft.address.trim() || !addressDraft.province.trim() || !addressDraft.district.trim() || !addressDraft.commune.trim() || !addressDraft.phone.trim()) {
      setSavedDetailsError("Complete the address fields marked with an asterisk.");
      return;
    }
    const next = editingAddressId
      ? savedAddresses.map((address) => address.id === editingAddressId ? { ...address, ...addressDraft } : address)
      : [...savedAddresses, { ...addressDraft, id: crypto.randomUUID(), isDefault: !savedAddresses.some((address) => address.isDefault) }];
    setSavedAddresses(next);
    window.localStorage.setItem(SAVED_ADDRESSES_STORAGE_KEY, JSON.stringify(next));
    setAddressDraft({ label: "", firstName: "", lastName: "", address: "", province: "", district: "", commune: "", postalCode: "", phone: "" });
    setEditingAddressId(null);
    setShowAddressForm(false);
    setSavedDetailsError("");
  };

  const savePaymentMethod = () => {
    const digits = paymentDraft.cardNumber.replace(/\D/g, "");
    if (digits.length < 12 || digits.length > 19 || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(paymentDraft.expiryDate) || !/^\d{3,4}$/.test(paymentDraft.cvv) || !paymentDraft.nameOnCard.trim()) {
      setSavedDetailsError("Enter a valid card number, expiry date (MM/YY), CVV, and name on card.");
      return;
    }
    const firstTwo = Number(digits.slice(0, 2));
    const firstFour = Number(digits.slice(0, 4));
    const brand = digits.startsWith("4") ? "Visa" : (firstTwo >= 51 && firstTwo <= 55) || (firstFour >= 2221 && firstFour <= 2720) ? "Mastercard" : digits.startsWith("62") ? "UnionPay" : "Card";
    const updatedMethod: StoredPaymentMethod = {
      id: crypto.randomUUID(),
      brand,
      lastFour: digits.slice(-4),
      expiryDate: paymentDraft.expiryDate,
      nameOnCard: paymentDraft.nameOnCard.trim(),
      isDefault: !savedPaymentMethods.some((method) => method.isDefault),
    };
    const next = [...savedPaymentMethods, updatedMethod];
    setSavedPaymentMethods(next);
    window.localStorage.setItem(SAVED_PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(next));
    setPaymentDraft({ cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" });
    setShowPaymentForm(false);
    setSavedDetailsError("");
  };

  const deleteSavedAddress = (id: string) => {
    const deletedDefault = savedAddresses.find((address) => address.id === id)?.isDefault;
    const remaining = savedAddresses.filter((address) => address.id !== id);
    const next = deletedDefault && remaining.length > 0 ? remaining.map((address, index) => ({ ...address, isDefault: index === 0 })) : remaining;
    setSavedAddresses(next);
    window.localStorage.setItem(SAVED_ADDRESSES_STORAGE_KEY, JSON.stringify(next));
  };

  const deleteSavedPaymentMethod = (id: string) => {
    const deletedDefault = savedPaymentMethods.find((method) => method.id === id)?.isDefault;
    const remaining = savedPaymentMethods.filter((method) => method.id !== id);
    const next = deletedDefault && remaining.length > 0 ? remaining.map((method, index) => ({ ...method, isDefault: index === 0 })) : remaining;
    setSavedPaymentMethods(next);
    window.localStorage.setItem(SAVED_PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(next));
  };

  const setDefaultAddress = (id: string) => {
    const next = savedAddresses.map((address) => ({ ...address, isDefault: address.id === id }));
    setSavedAddresses(next);
    window.localStorage.setItem(SAVED_ADDRESSES_STORAGE_KEY, JSON.stringify(next));
  };

  const editSavedAddress = (address: SavedDeliveryAddress) => {
    setAddressDraft({ label: address.label, firstName: address.firstName, lastName: address.lastName, address: address.address, province: address.province, district: address.district, commune: address.commune, postalCode: address.postalCode, phone: address.phone });
    setEditingAddressId(address.id);
    setShowAddressForm(true);
    setShowPaymentForm(false);
    setSavedDetailsError("");
  };

  const reorderItems = (order: OrderHistoryEntry) => {
    let restoredCount = 0;
    for (const item of order.items) {
      const product = (item.productId ? allProducts.find((candidate) => candidate.id === item.productId) : undefined)
        ?? allProducts.find((candidate) => candidate.name.trim().toLowerCase() === item.name.trim().toLowerCase());
      if (!product) continue;
      const variant = (item.variantId ? product.variants.find((candidate) => candidate.id === item.variantId) : undefined)
        ?? product.variants.find((candidate) => item.size && item.color && candidate.size.toLowerCase() === item.size.toLowerCase() && candidate.color.toLowerCase() === item.color.toLowerCase())
        ?? product.variants.find((candidate) => item.size && candidate.size.toLowerCase() === item.size.toLowerCase())
        ?? product.variants[0];
      if (!variant) continue;
      addItem(product, variant, item.quantity);
      restoredCount += 1;
    }
    if (restoredCount > 0) {
      addToast({ type: "success", title: "Items added to your bag", message: `${restoredCount} item${restoredCount === 1 ? " was" : "s were"} added from order ${order.orderNumber}.` });
      router.push("/cart");
      return;
    }
    addToast({ type: "error", title: "Items unavailable", message: "We could not match this order to products in the current collection." });
  };

  const downloadReceipt = (order: OrderHistoryEntry) => {
    const pageWidth = 595;
    const pageHeight = 842;
    const navy = "0.027 0.122 0.165";
    const gray = "0.38 0.42 0.47";
    const lightGray = "0.94 0.96 0.97";
    const pdfText = (value: string) => value
      .replace(/\u17db/g, "KHR ")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\x20-\x7e]/g, "?")
      .replace(/[\\()]/g, "\\$&");
    const commands: string[] = [];
    const text = (value: string, x: number, y: number, size = 10, bold = false, color = navy) => {
      commands.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${pdfText(value)}) Tj ET`);
    };
    const textRight = (value: string, rightX: number, y: number, size = 10, bold = false, color = navy) => {
      const estimatedWidth = pdfText(value).length * size * 0.54;
      text(value, rightX - estimatedWidth, y, size, bold, color);
    };
    const line = (x1: number, y1: number, x2: number, y2: number, color = "0.82 0.85 0.87", width = 0.8) => {
      commands.push(`${color} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
    };
    const rect = (x: number, y: number, width: number, height: number, color: string) => {
      commands.push(`${color} rg ${x} ${y} ${width} ${height} re f`);
    };
    const short = (value: string, limit: number) => value.length > limit ? `${value.slice(0, limit - 1)}...` : value;
    const wrap = (value: string, limit: number) => {
      const lines: string[] = [];
      let current = "";
      for (const word of value.split(/\s+/).filter(Boolean)) {
        const next = current ? `${current} ${word}` : word;
        if (next.length > limit && current) {
          lines.push(current);
          current = word;
        } else {
          current = next;
        }
      }
      if (current) lines.push(current);
      return lines;
    };
    const date = new Date(order.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const addressLines = wrap(order.address || "Online order", 34).slice(0, 2);
    const locationLine = [order.commune, order.district, order.province].filter(Boolean).join(", ");
    const itemSubtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const subtotal = order.subtotal ?? itemSubtotal;
    const deliveryCost = order.deliveryCost ?? Math.max(0, order.total - subtotal - (order.tax ?? 0));

    rect(0, 0, pageWidth, pageHeight, "1 1 1");
    rect(0, 828, pageWidth, 14, navy);
    text("FASHION HAVEN", 52, 783, 25, true);
    text("ORDER RECEIPT", 53, 760, 10, true, gray);
    text("RECEIPT", 410, 779, 22, true);
    line(52, 744, 543, 744, navy, 1.3);

    text("BILLED TO", 52, 709, 10, true, gray);
    text(short(order.customerName || "Fashion Haven customer", 34), 52, 690, 11, true);
    addressLines.forEach((addressLine, index) => text(addressLine, 52, 673 - index * 14, 9, false, gray));
    if (locationLine) text(short(locationLine, 38), 52, addressLines.length > 1 ? 645 : 659, 9, false, gray);
    text("RECEIPT NUMBER", 248, 709, 10, true, gray);
    text(short(order.orderNumber, 24), 248, 690, 11, true);
    text("ORDER STATUS", 423, 709, 10, true, gray);
    text(short(order.status.toUpperCase(), 18), 423, 690, 11, true);
    text("DATE", 423, 666, 10, true, gray);
    text(short(date, 22), 423, 648, 10, false, gray);

    rect(52, 601, 491, 32, lightGray);
    text("ITEM", 62, 612, 10, true);
    text("QTY", 357, 612, 10, true);
    text("UNIT PRICE", 410, 612, 10, true);
    text("TOTAL", 500, 612, 10, true);
    line(52, 601, 543, 601, "0.75 0.79 0.82", 0.9);

    let rowY = 572;
    for (const item of order.items) {
      text(short(item.name, 46), 62, rowY, 11, false, navy);
      const options = [item.size ? `Size ${item.size}` : "", item.color ? `Color ${item.color}` : ""].filter(Boolean).join("  |  ");
      if (options) text(short(options, 50), 62, rowY - 15, 9, false, gray);
      text(String(item.quantity), 365, rowY, 10, false, gray);
      textRight(short(formatCurrency(item.price), 14), 477, rowY, 10, false, gray);
      textRight(short(formatCurrency(item.price * item.quantity), 14), 531, rowY, 10, false, gray);
      rowY -= options ? 41 : 34;
      line(52, rowY + 13, 543, rowY + 13, "0.89 0.90 0.91", 0.5);
    }

    const totalTop = rowY - 18;
    const totalsX = 348;
    const panelBottom = totalTop - (order.tax !== undefined ? 130 : 110);
    rect(330, panelBottom, 213, totalTop - panelBottom + 12, lightGray);
    text("Subtotal", totalsX, totalTop - 20, 10, true, gray);
    textRight(short(formatCurrency(subtotal), 18), 531, totalTop - 20, 10, false, gray);
    text("Delivery", totalsX, totalTop - 42, 10, true, gray);
    textRight(deliveryCost === 0 ? "Free" : short(formatCurrency(deliveryCost), 18), 531, totalTop - 42, 10, false, gray);
    let totalY = totalTop - 64;
    if (order.tax !== undefined) {
      text("Tax", totalsX, totalY, 10, true, gray);
      textRight(short(formatCurrency(order.tax), 18), 531, totalY, 10, false, gray);
      totalY -= 22;
    }
    line(totalsX, totalY - 5, 531, totalY - 5, navy, 1.1);
    text("TOTAL PAID", totalsX, totalY - 26, 11, true);
    textRight(short(formatCurrency(order.total), 18), 531, totalY - 26, 11, true);

    line(52, 115, 543, 115, "0.82 0.85 0.87", 0.8);
    text("FASHION HAVEN", 52, 91, 10, true);
    text("Thank you for your order.", 52, 73, 10, false, gray);
    if (order.phone) textRight(short(order.phone, 28), 543, 91, 9, false, gray);

    const stream = commands.join("\n");
    const objects = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>",
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    ];
    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach((object, index) => {
      offsets.push(pdf.length);
      pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let index = 1; index < offsets.length; index += 1) {
      pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    const blob = new Blob([pdf], { type: "application/pdf" });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `${order.orderNumber.replace(/[^a-zA-Z0-9-_]/g, "-")}-receipt.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  };


  const setDefaultPaymentMethod = (id: string) => {
    const next = savedPaymentMethods.map((method) => ({ ...method, isDefault: method.id === id }));
    setSavedPaymentMethods(next);
    window.localStorage.setItem(SAVED_PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(next));
  };

  const handleProfileImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("Choose an image file.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setAvatarError("Choose an image smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      window.localStorage.setItem("fashion-haven-profile-avatar", reader.result);
      setProfileAvatar(reader.result);
      setAvatarError("");
      window.dispatchEvent(new Event("profile-avatar-change"));
      markSettingsSaving();
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const resetProfileImage = () => {
    window.localStorage.removeItem("fashion-haven-profile-avatar");
    setProfileAvatar("/avatars/a1.png");
    setAvatarError("");
    window.dispatchEvent(new Event("profile-avatar-change"));
    markSettingsSaving();
  };

  const saveProfileDetails = () => {
    window.localStorage.setItem("fashion-haven-profile-details", JSON.stringify(profileDetails));
    markSettingsSaving();
    setIsProfileEditing(false);
    addToast({ type: "success", title: "Profile saved", message: "Your profile details have been saved on this device." });
  };

  const cancelProfileEdit = () => {
    try {
      const savedProfile = window.localStorage.getItem("fashion-haven-profile-details");
      const saved = savedProfile ? JSON.parse(savedProfile) : {};
      setProfileDetails({
        firstName: saved.firstName || mockUser.firstName,
        lastName: saved.lastName || mockUser.lastName,
        email: saved.email || mockUser.email,
        phone: saved.phone || mockUser.phone,
      });
    } catch {
      setProfileDetails({ firstName: mockUser.firstName, lastName: mockUser.lastName, email: mockUser.email, phone: mockUser.phone });
    }
    setIsProfileEditing(false);
    setSettingsSaveStatus("saved");
    if (saveStatusTimerRef.current) clearTimeout(saveStatusTimerRef.current);
  };

  const updateSecurityPreference = (key: keyof typeof securityPreferences, checked: boolean) => {
    const nextPreferences = { ...securityPreferences, [key]: checked };
    setSecurityPreferences(nextPreferences);
    window.localStorage.setItem("fashion-haven-security-preferences", JSON.stringify(nextPreferences));
    markSettingsSaving();
  };

  const updateRegion = (region: string) => {
    setSelectedRegion(region);
    window.localStorage.setItem("store-region", region);
    window.dispatchEvent(new Event("store-region-change"));
    markSettingsSaving();
  };

  const updateCurrency = (nextCurrency: "USD" | "KHR") => {
    setCurrency(nextCurrency);
    markSettingsSaving();
  };

  const signOutOtherSessions = () => {
    setOtherSessions([]);
    window.localStorage.setItem("fashion-haven-demo-sessions", "[]");
    markSettingsSaving();
    addToast({ type: "success", title: "Other sessions signed out", message: "The demo session list was cleared on this device." });
  };

  const downloadAccountData = () => {
    const rows = [
      ["Section", "Field", "Value"],
      ["Profile", "First name", profileDetails.firstName],
      ["Profile", "Last name", profileDetails.lastName],
      ["Profile", "Email address", profileDetails.email],
      ["Profile", "Phone number", profileDetails.phone],
      ["Preferences", "Region", selectedRegion === "kh" ? "Cambodia / Khmer" : "United Kingdom / English"],
      ["Preferences", "Currency", currency],
      ...Object.entries(securityPreferences).map(([key, value]) => ["Preferences", key, value ? "On" : "Off"]),
      ...otherSessions.map((session, index) => ["Sessions", `Other device ${index + 1}`, session]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const file = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fashion-haven-account-data.csv";
    link.click();
    URL.revokeObjectURL(url);
  };


  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="grid grid-cols-1 gap-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start"
      >
        <aside aria-label="Account sections" className="sticky top-24 z-20 hidden h-fit border border-gray-200 bg-white lg:row-span-2 lg:flex lg:min-h-[464px] lg:flex-col lg:items-stretch">
          <p className="border-b border-gray-200 px-4 py-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">My account</p>
          <nav className="grid grid-cols-2 gap-1 p-2 sm:grid-cols-3 lg:grid-cols-1" aria-label="Account navigation">
            {([
              { id: "overview", label: "Overview", icon: UserRound },
              { id: "membership", label: "Membership", icon: Award },
              { id: "orders", label: "Order History", icon: Package },
              { id: "saved-details", label: "Saved Details", icon: BookUser },
              { id: "settings", label: "Account Settings", icon: Settings },
            ] as const).map((item) => {
              const Icon = item.icon;
              if (item.id === "membership") return <Link key={item.id} href="/dashboard?tab=membership" aria-current={activeTab === "membership" ? "page" : undefined} className={`flex min-h-11 items-center gap-2.5 border-l-2 px-2.5 py-2 text-left text-[10px] font-medium uppercase tracking-[0.45px] transition-colors sm:text-xs lg:px-3 ${activeTab === "membership" ? "border-[#071F2A] bg-gray-50 text-[#071F2A]" : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-[#071F2A]"}`}>
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.7} /><span>{item.label}</span>
              </Link>;
              const selected = activeTab === item.id;
              return <button key={item.id} type="button" onClick={() => setActiveTab(item.id)} aria-current={selected ? "page" : undefined} className={`flex min-h-11 items-center gap-2.5 border-l-2 px-2.5 py-2 text-left text-[10px] font-medium uppercase tracking-[0.45px] transition-colors sm:text-xs lg:px-3 ${selected ? "border-[#071F2A] bg-gray-50 text-[#071F2A]" : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-[#071F2A]"}`}>
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.7} /><span>{item.label}</span>
              </button>;
            })}
          </nav>
          <div className="mt-auto">
            <div className="border-t border-gray-200" />
            <button type="button" onClick={() => setIsSignOutDialogOpen(true)} className="flex min-h-11 w-full items-center gap-2.5 px-4 py-2 text-left text-[10px] font-medium uppercase tracking-[0.45px] text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#071F2A] sm:text-xs">
              <LogOut aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.7} />Sign Out
            </button>
          </div>
        </aside>
        <div className="row-start-1 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between lg:col-start-2 lg:row-start-1">
          <div>
            <h1 className="mb-2 text-2xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-3xl">{currentSection.title}</h1>
            <p className="text-muted-foreground">{currentSection.description}</p>
          </div>
          {activeTab === "settings" && <span role="status" aria-live="polite" className={`inline-flex h-9 w-fit shrink-0 items-center gap-2 border px-3 text-[10px] font-semibold uppercase tracking-wide ${settingsSaveStatus === "saving" ? "border-[#071F2A] bg-white text-[#071F2A]" : "border-[#071F2A] bg-[#071F2A] text-white"}`}>
            {settingsSaveStatus === "saving" ? <><LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />Saving...</> : <><CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />Changes saved</>}
          </span>}
          {activeTab === "orders" && <label className="relative block w-full text-xs font-medium uppercase tracking-wide text-gray-600 sm:w-auto">
            <span className="sr-only">Filter order history by status</span>
            <select value={orderStatusFilter} onChange={(event) => setOrderStatusFilter(event.target.value)} aria-label="Filter order history by status" className="h-10 w-full min-w-44 appearance-none border border-gray-300 bg-white py-0 pl-3 pr-9 text-xs font-semibold uppercase tracking-wide text-[#071F2A] outline-none hover:bg-gray-100 focus:border-[#071F2A] sm:w-48">
              <option value="all">All orders</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#071F2A]" />
          </label>}
        </div>
        <TabsContent value="overview" className="row-start-2 space-y-6 lg:col-start-2 lg:row-start-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="rounded-none border-gray-200 shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{mockOrders.length}</div>
                <p className="text-xs text-muted-foreground">
                  Since {new Date(mockUser.joinDate).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-none border-gray-200 shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Spent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(mockOrders
                    .reduce((sum, order) => sum + order.total, 0)
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Lifetime value</p>
              </CardContent>
            </Card>

            <Card className="rounded-none border-gray-200 shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  Member Since
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Date(mockUser.joinDate).getFullYear()}
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(mockUser.joinDate).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-none border-gray-200 shadow-none">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Your latest purchases</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockOrders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between border border-gray-200 p-4"
                  >
                    <div>
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.date).toLocaleDateString()} •{" "}
                        {order.items.length} items
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className={`rounded-none ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </Badge>
                      <p className="text-sm font-medium mt-1">
                        {formatCurrency(order.total)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="membership" className="row-start-2 space-y-8 lg:col-start-2 lg:row-start-2">
          <div className="space-y-8">
            <Card className="rounded-none border-gray-200 bg-gray-100 text-[#071F2A] shadow-none">
              <CardContent className="space-y-6 p-5 sm:p-7">
                <div className="grid grid-cols-[1fr_auto] items-start gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">Current tier</p>
                    <div className="mt-2 flex items-center gap-3">
                      <Award className="h-7 w-7" strokeWidth={1.5} />
                      <h2 style={{ color: membershipTierTextColors[currentMembershipTier.name] }} className="text-2xl font-semibold uppercase tracking-[1.2px] sm:text-3xl">{currentMembershipTier.name}</h2>
                    </div>
                    <p className="mt-3 text-xs text-gray-600">Member since Sep 2024</p>
                  </div>
                  <button type="button" onClick={() => setIsTierComparisonOpen(true)} className="inline-flex h-9 items-center justify-center gap-2 border border-[#071F2A] bg-white px-3 text-center text-[9px] font-semibold uppercase tracking-wide text-[#071F2A] transition-colors hover:bg-[#071F2A] hover:text-white sm:px-4 sm:text-[10px]">Compare All Tiers <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" /></button>
                </div>
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-gray-600">
                    <span>{nextMembershipTier ? `$${(nextMembershipTier.threshold - membership.rollingSpend).toLocaleString()} spend to ${nextMembershipTier.name}` : "Top tier unlocked"}</span>
                    <span>${membership.rollingSpend.toLocaleString()} / ${nextMembershipTier ? nextMembershipTier.threshold.toLocaleString() : currentMembershipTier.threshold.toLocaleString()} spend</span>
                  </div>
                  <div role="progressbar" aria-label="Progress to next membership tier" aria-valuenow={tierProgress} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full bg-gray-300">
                    <div className="h-full bg-[#071F2A] transition-[width] duration-500" style={{ width: `${tierProgress}%` }} />
                  </div>
                  {nextMembershipTier && <div className="mt-2 flex justify-between text-[9px] font-semibold uppercase tracking-wide"><span style={{ color: membershipTierTextColors[currentMembershipTier.name] }}>{currentMembershipTier.name}</span><span style={{ color: membershipTierTextColors[nextMembershipTier.name] }}>{nextMembershipTier.name}</span></div>}
                  <div className="relative mt-7 px-0.5">
                    <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-[5px] border-t border-gray-300" />
                    <div className="relative grid grid-cols-5">
                      {membershipTiers.map((tier, index) => {
                        const isCurrent = index === currentMembershipTierIndex;
                        const isUnlocked = index < currentMembershipTierIndex;
                        return <div key={tier.name} className="relative flex min-w-0 flex-col items-center">
                          {isCurrent && <span className="absolute -top-4 text-[8px] font-bold uppercase leading-none tracking-wide text-black">You</span>}
                          <span
                            aria-label={`${tier.name}${isCurrent ? ", current tier" : ""}`}
                            className="h-3 w-3 rounded-full border"
                            style={{
                              borderColor: membershipTierTextColors[tier.name],
                              backgroundColor: membershipTierTextColors[tier.name],
                            }}
                          />
                          <span style={{ color: membershipTierTextColors[tier.name] }} className="mt-2 text-center text-[8px] font-semibold uppercase leading-tight tracking-wide sm:text-[9px]">{tier.name}</span>
                        </div>;
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-8">
              <section className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Your {currentMembershipTier.name} Benefits</h2>
                  <p className="mt-1 text-xs text-gray-500">These perks are active with your membership</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {(membershipPerks[currentMembershipTier.name] || membershipPerks.Bronze).map((perk) => {
                    const BenefitIcon = perk.toLowerCase().includes("birthday") ? Gift : perk.toLowerCase().includes("delivery") ? Truck : perk.includes("% off") ? Percent : CheckCircle2;
                    return <div key={perk} className="relative flex min-h-44 flex-col items-center justify-start gap-4 overflow-hidden border border-gray-200 bg-white px-6 pb-7 pt-9 text-center">
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border bg-gray-50" style={{ borderColor: `${membershipTierTextColors[currentMembershipTier.name]}55` }}>
                        <BenefitIcon aria-hidden="true" className="h-6 w-6" style={{ color: membershipTierTextColors[currentMembershipTier.name] }} />
                      </span>
                      <span className="max-w-[18rem] text-sm font-medium leading-relaxed text-[#071F2A]">{perk}</span>
                    </div>;
                  })}
                </div>
              </section>

              <section className="border border-gray-200 bg-gray-50 p-4 sm:p-5">
                {nextMembershipTier ? <>
                  <p className="text-[10px] font-semibold uppercase tracking-[1.3px] text-gray-500">Your next upgrade</p>
                  <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 style={{ color: membershipTierTextColors[nextMembershipTier.name] }} className="text-lg font-semibold uppercase tracking-wide">{nextMembershipTier.name}</h2>
                      <p className="mt-1 text-xs text-gray-600">Spend ${(nextMembershipTier.threshold - membership.rollingSpend).toLocaleString()} more to unlock this tier.</p>
                    </div>
                    <button type="button" onClick={() => setIsTierComparisonOpen(true)} className="inline-flex h-10 w-fit shrink-0 items-center gap-2 border border-[#071F2A] bg-white px-4 text-[10px] font-semibold uppercase tracking-wide text-[#071F2A] hover:bg-[#071F2A] hover:text-white">Compare All Tiers <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="mt-4 divide-y divide-gray-200 border-t border-gray-200">
                    {membershipPerks[nextMembershipTier.name].map((perk) => <div key={perk} className="flex items-center gap-3 py-3">
                      <LockOpen aria-hidden="true" className="h-4 w-4 shrink-0 text-[#071F2A]" />
                      <span className="text-sm text-gray-700">{perk}</span>
                    </div>)}
                  </div>
                </> : <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm font-semibold text-[#071F2A]">You have unlocked the highest tier.</p><button type="button" onClick={() => setIsTierComparisonOpen(true)} className="inline-flex h-10 w-fit items-center gap-2 border border-[#071F2A] bg-white px-4 text-[10px] font-semibold uppercase tracking-wide text-[#071F2A] hover:bg-[#071F2A] hover:text-white">Compare All Tiers <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /></button></div>}
              </section>

              <section className="flex w-full flex-col overflow-hidden border border-gray-200 bg-white sm:min-h-36 sm:flex-row sm:items-center sm:gap-5">
                <Image src="/banners/birthday-reward.png" alt="" width={800} height={300} className="h-40 w-full shrink-0 object-cover sm:h-36 sm:w-40" />
                <div className="flex flex-1 flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:py-3 sm:pl-0 sm:pr-6">
                  <div><h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Birthday reward</h2><p className="mt-1 text-xs font-medium text-gray-700">Voucher: {membershipComparisonRows.find((row) => row.tier === currentMembershipTier.name)?.birthday.replace(" voucher", "")}</p><p className="mt-1 max-w-lg text-xs leading-relaxed text-gray-500">Add your birthday in Account settings to get your reward during your birthday month.</p></div>
                  <button type="button" onClick={() => setIsBirthdayDialogOpen(true)} className="inline-flex h-9 shrink-0 items-center gap-2 border border-[#071F2A] bg-white px-3 text-[9px] font-semibold uppercase tracking-wide text-[#071F2A] transition-colors hover:bg-[#071F2A] hover:text-white sm:px-4 sm:text-[10px]">View benefit <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /></button>
                </div>
              </section>
              <Dialog open={isBirthdayDialogOpen} onOpenChange={setIsBirthdayDialogOpen}>
                <DialogContent className="z-[140] max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-4xl overflow-y-auto rounded-none border-gray-200 bg-white p-0 sm:w-[calc(100vw-4rem)]">
                  <div className="relative h-52 w-full sm:h-72">
                    <Image src="/banners/birthday-reward.png" alt="" fill sizes="(max-width: 768px) 100vw, 896px" className="object-cover" />
                  </div>
                  <div className="space-y-6 px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-7">
                    <DialogHeader className="space-y-2 text-left">
                      <DialogTitle className="text-2xl font-normal text-[#071F2A]">Birthday Reward</DialogTitle>
                      <DialogDescription className="text-sm leading-relaxed text-[#071F2A]">Add your birthday in account settings to receive your {membershipComparisonRows.find((row) => row.tier === currentMembershipTier.name)?.birthday} voucher during your birthday month.</DialogDescription>
                    </DialogHeader>
                    <section>
                      <h3 className="mb-3 text-sm font-semibold text-[#071F2A]">Birthday rewards by tier</h3>
                      <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-200 pb-3 text-xs font-medium uppercase tracking-wide text-gray-500"><span>Tier</span><span>Spend</span><span className="text-right">Voucher</span></div>
                      <div className="divide-y divide-gray-100">
                        {membershipComparisonRows.map((row) => <div key={row.tier} className={`grid grid-cols-[1fr_1fr_1fr] items-center py-3 text-sm ${row.tier === currentMembershipTier.name ? "font-semibold text-[#071F2A]" : "text-gray-600"}`}><span style={{ color: membershipTierTextColors[row.tier] }}>{row.tier}</span><span>{row.spend}</span><span className="text-right">{row.birthday}</span></div>)}
                      </div>
                    </section>
                    <details className="border-b border-gray-200 pb-4">
                      <summary className="cursor-pointer list-none text-sm font-medium uppercase tracking-wide text-[#071F2A]">Terms and conditions</summary>
                      <p className="mt-3 text-xs leading-relaxed text-gray-600">Birthday vouchers are issued once per year for the member&apos;s birthday month. Voucher value is based on the current membership tier. Add or update your birthday from Account settings.</p>
                    </details>
                    <div className="flex justify-center">
                      <button type="button" onClick={() => { setIsBirthdayDialogOpen(false); router.push("/dashboard?tab=settings"); }} className="inline-flex h-12 items-center gap-3 bg-[#071F2A] px-8 text-sm font-semibold text-white hover:bg-[#183744]">Add Your Birthday <ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <section className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Purchase history</h2>
                    <Link href="/dashboard?tab=orders" className="inline-flex h-9 shrink-0 items-center justify-center gap-2 border border-[#071F2A] bg-white px-3 text-[9px] font-semibold uppercase tracking-wide text-[#071F2A] transition-colors hover:bg-[#071F2A] hover:text-white sm:px-4 sm:text-[10px]">View all <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /></Link>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Your recent orders</p>
                </div>
                <Card className="rounded-none border-gray-200 bg-white shadow-none">
                  <CardContent className="divide-y divide-gray-200 px-5 py-1">
                    {membershipPurchaseHistory.length ? membershipPurchaseHistory.map((order) => <div key={`${order.id}-membership`} className="flex items-center justify-between gap-4 py-4">
                      <div className="min-w-0"><p className="text-xs font-semibold text-[#071F2A]">{order.orderNumber}</p><p className="mt-1 text-xs text-gray-500">{new Date(order.date).toLocaleDateString()} · {order.status}</p></div>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-[#071F2A]">{formatCurrency(order.total)}</span>
                    </div>) : <p className="py-5 text-xs text-gray-500">Your purchases will appear here.</p>}
                  </CardContent>
                </Card>
              </section>
            </div>

            <Dialog open={isTierComparisonOpen} onOpenChange={setIsTierComparisonOpen}>
              <DialogContent className="fixed inset-0 left-0 top-0 z-[140] h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 gap-4 overflow-y-auto rounded-none border-gray-200 bg-white p-4 sm:left-1/2 sm:top-1/2 sm:h-[90dvh] sm:max-h-[90dvh] sm:w-[calc(100vw-3rem)] sm:max-w-7xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:grid-rows-[auto_minmax(0,1fr)] sm:overflow-hidden sm:p-8 lg:w-[calc(100vw-5rem)]">
                <DialogHeader className="pb-3 text-center sm:pb-5 sm:text-center">
                  <DialogTitle className="text-xl font-normal tracking-tight text-[#071F2A] sm:text-2xl">Compare Rewards</DialogTitle>
                  <DialogDescription className="text-xs text-gray-500">See the ongoing perks included at each level</DialogDescription>
                </DialogHeader>
                <div className="hidden min-h-0 h-full overflow-auto bg-white md:block">
                <table className="h-full w-full min-w-[1050px] table-fixed border-collapse text-left text-sm">
                  <thead>
                    <tr>
                      <th scope="col" className="w-52 border-b border-gray-200 px-5 py-5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Tier benefit</th>
                      {membershipComparisonRows.map((row) => {
                        const isCurrent = row.tier === currentMembershipTier.name;
                        return <th key={row.tier} scope="col" className={`border-b border-gray-200 px-5 py-5 text-center ${isCurrent ? "bg-gray-200" : "bg-white"}`}>
                          <span className="flex flex-col items-center gap-2">
                            <span className="h-4 text-xs font-normal leading-4 text-[#071F2A]">{isCurrent ? "My current tier" : "\u00a0"}</span>
                            <span style={{ color: membershipTierTextColors[row.tier] }} className="text-lg font-medium">{row.tier}</span>
                            <span className="text-sm font-normal text-[#071F2A]">{row.spend}</span>
                          </span>
                        </th>;
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {([
                      { label: "Birthday voucher", key: "birthday" },
                      { label: "Permanent discount", key: "discount" },
                      { label: "Free standard delivery", key: "delivery" },
                      { label: "Fashion concierge", key: "support" },
                    ] as const).map((benefit) => <tr key={benefit.key}>
                      <th scope="row" className="border-b border-gray-100 bg-white px-5 py-5 text-left text-sm font-normal text-[#071F2A]">{benefit.label}</th>
                      {membershipComparisonRows.map((row) => <td key={row.tier} className={`border-b border-gray-100 px-5 py-5 text-center text-sm ${row.tier === currentMembershipTier.name ? "bg-gray-200 font-medium text-[#071F2A]" : "text-gray-700"}`}>
                        {benefit.key === "support" ? (row.support ? <span className="flex flex-col items-center gap-1"><span className="text-base leading-none text-[#071F2A]">&#10003;</span><span className="text-[11px] font-normal leading-tight text-gray-600">{row.support}</span></span> : null) : benefit.key === "delivery" ? (row.delivery ? <span className="flex flex-col items-center gap-1"><span className="text-base leading-none text-[#071F2A]">&#10003;</span><span className="text-[11px] font-normal leading-tight text-gray-600">{row.delivery}</span></span> : null) : row[benefit.key]}
                      </td>)}
                    </tr>)}
                  </tbody>
                </table>
                </div>
                <div className="space-y-3 md:hidden">
                  {membershipComparisonRows.map((row) => {
                    const isCurrent = row.tier === currentMembershipTier.name;
                    const mobileBenefits = [
                      { label: "Birthday voucher", value: row.birthday === "—" ? "" : row.birthday },
                      { label: "Permanent discount", value: row.discount },
                      { label: "Free standard delivery", value: row.delivery },
                      { label: "Fashion concierge", value: row.support ? row.support : "" },
                    ].filter((benefit) => benefit.value);
                    return <section key={row.tier} className={`border p-4 ${isCurrent ? "border-gray-300 bg-gray-100" : "border-gray-200 bg-white"}`}>
                      <div className="flex flex-col items-start gap-1 pb-1">
                        <span className="h-4 text-[10px] font-normal leading-4 text-gray-600">{isCurrent ? "My current tier" : "\u00a0"}</span>
                        <h3 style={{ color: membershipTierTextColors[row.tier] }} className="text-base font-medium uppercase tracking-wide">{row.tier}</h3>
                        <p className="text-sm text-[#071F2A]">{row.spend}</p>
                      </div>
                      <dl className="mt-3 grid gap-3 text-xs">
                        {mobileBenefits.map((benefit) => <div key={benefit.label} className="flex justify-between gap-4 border-t border-gray-200 pt-2"><dt className="text-gray-500">{benefit.label}</dt><dd className="max-w-[58%] text-right font-medium text-gray-800">{benefit.label === "Free standard delivery" || benefit.label === "Fashion concierge" ? <span className="flex flex-col items-center gap-1 text-center"><span className="text-base leading-none text-[#071F2A]">&#10003;</span><span className="text-[11px] font-normal leading-tight text-gray-600">{benefit.value}</span></span> : benefit.value}</dd></div>)}
                      </dl>
                    </section>;
                  })}
                </div>
              </DialogContent>
            </Dialog>

          </div>
        </TabsContent>

        <TabsContent value="orders" className="row-start-2 space-y-6 lg:col-start-2 lg:row-start-2">
          <div className="space-y-4">
                {filteredHistoryOrders.length > 0 ? filteredHistoryOrders.map((order) => (
                  <div key={order.id} className="border border-gray-200 p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold">{order.orderNumber}</h3>
                        <p className="text-sm text-muted-foreground">
                          Placed on {new Date(order.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={`rounded-none ${getStatusColor(order.status)}`}>
                          {order.status.charAt(0).toUpperCase() +
                            order.status.slice(1)}
                        </Badge>
                        <p className="text-lg font-semibold mt-1">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between text-sm"
                        >
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span>
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                      <Button type="button" variant="outline" size="sm" onClick={() => setSelectedOrder(order)} className="w-full min-w-0 justify-center whitespace-nowrap rounded-none border-[#071F2A] bg-white text-[#071F2A] hover:bg-[#071F2A] hover:text-white sm:w-auto">
                        View Details
                      </Button>
                      <Button type="button" size="sm" onClick={() => reorderItems(order)} className="w-full min-w-0 justify-center whitespace-nowrap rounded-none border border-[#071F2A] bg-[#071F2A] text-white hover:bg-white hover:text-[#071F2A] sm:w-auto">
                        <Redo2 className="mr-1.5 h-3.5 w-3.5" />Reorder
                      </Button>
                      {order.status === "shipped" && (
                        <Button type="button" variant="outline" size="sm" className="col-span-2 w-full min-w-0 justify-center whitespace-nowrap rounded-none border-[#071F2A] bg-white text-[#071F2A] hover:bg-[#071F2A] hover:text-white sm:col-span-1 sm:w-auto">
                          Track Package
                        </Button>
                      )}
                    </div>
                  </div>
                )) : <p className="border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">No orders with this status.</p>}
          </div>
        </TabsContent>

        <TabsContent value="saved-details" className="row-start-2 space-y-10 lg:col-start-2 lg:row-start-2">
          {savedDetailsError && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{savedDetailsError}</p>}
          <div className="grid grid-cols-1 items-start gap-8">
          <section className="space-y-4">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0"><h2 className="text-sm font-semibold uppercase tracking-wide text-[#071F2A]">Delivery Addresses</h2><p className="mt-1 text-xs text-gray-500">Choose a saved address during checkout.</p></div>
              <Button type="button" onClick={() => { setAddressDraft({ label: "", firstName: "", lastName: "", address: "", province: "", district: "", commune: "", postalCode: "", phone: "" }); setEditingAddressId(null); setShowAddressForm(true); setShowPaymentForm(false); setSavedDetailsError(""); }} className="h-10 w-full shrink-0 justify-center whitespace-nowrap rounded-none border border-[#071F2A] bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white transition-colors hover:!bg-white hover:!text-[#071F2A] sm:w-[190px]"><Plus className="h-4 w-4" />Add Address</Button>
            </div>
            <div className="border border-gray-200 bg-white">
            <div className="flex flex-col gap-3 p-5 sm:p-6">
              {savedAddresses.length > 0 && <p style={{ order: editingAddressId ? 1 : 2 }} className="text-[10px] font-semibold uppercase tracking-[1.2px] text-gray-500">Saved addresses · {savedAddresses.length}</p>}
              {savedAddresses.length === 0 && !showAddressForm && <p className="order-2 border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">No saved delivery addresses yet.</p>}
              {savedAddresses.map((address, index) => editingAddressId === address.id ? null : <div key={address.id} style={{ order: editingAddressId ? index + 2 : index + 3 }} className="flex items-start justify-between gap-4 border border-gray-200 p-4 lg:p-3">
                <div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-300 text-[#071F2A]"><MapPin className="h-5 w-5" strokeWidth={1.7} /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-[#071F2A]">{address.label}</p>{address.isDefault && <span className="inline-flex h-[18px] shrink-0 items-center border border-gray-300 px-2 text-[9px] font-semibold uppercase leading-none tracking-wide text-gray-500">Default</span>}</div><p className="mt-2 text-sm text-gray-700 lg:mt-1 lg:text-xs">{address.firstName} {address.lastName}<span className="hidden lg:inline"> · {address.phone}</span></p><p className="mt-1 text-xs leading-5 text-gray-500 lg:leading-4">{address.address}<br />{address.commune}, {address.district}, {address.province}{address.postalCode ? ` ${address.postalCode}` : ""}<span className="lg:hidden"><br />{address.phone}</span></p></div></div>
                <div data-saved-menu-root className="relative shrink-0"><Button type="button" variant="ghost" aria-label={`Address options for ${address.label}`} aria-expanded={openSavedMenuId === `address-${address.id}`} onClick={() => setOpenSavedMenuId((current) => current === `address-${address.id}` ? null : `address-${address.id}`)} className="h-9 w-9 rounded-none p-0 text-[#071F2A] hover:bg-gray-100"><MoreVertical className="h-5 w-5" /></Button>{openSavedMenuId === `address-${address.id}` && <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-40 border border-gray-200 bg-white py-1 text-left shadow-lg"><button type="button" role="menuitem" disabled={address.isDefault} onClick={() => { setOpenSavedMenuId(null); setDefaultAddress(address.id); }} className="w-full px-3 py-2.5 text-left text-xs font-medium text-[#071F2A] hover:bg-gray-50 disabled:cursor-default disabled:text-gray-400">Set as Default</button><button type="button" role="menuitem" onClick={() => { setOpenSavedMenuId(null); editSavedAddress(address); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-[#071F2A] hover:bg-gray-50"><PencilLine className="h-3.5 w-3.5" />Edit</button><button type="button" role="menuitem" onClick={() => { setOpenSavedMenuId(null); deleteSavedAddress(address.id); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" />Delete</button></div>}</div>
              </div>)}
              {showAddressForm && <div style={{ order: editingAddressId ? Math.max(2, savedAddresses.findIndex((address) => address.id === editingAddressId) + 2) : 1 }} className="space-y-4 border border-gray-200 bg-gray-50 p-4 sm:p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">{editingAddressId ? "Edit delivery address" : "Add delivery address"}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input aria-label="Address label" placeholder="Address label * (Home, Work)" value={addressDraft.label} onChange={(event) => setAddressDraft({ ...addressDraft, label: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="Phone number" placeholder="Phone number * (+855...)" value={addressDraft.phone} onChange={(event) => setAddressDraft({ ...addressDraft, phone: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="First name" placeholder="First name *" value={addressDraft.firstName} onChange={(event) => setAddressDraft({ ...addressDraft, firstName: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="Last name" placeholder="Last name *" value={addressDraft.lastName} onChange={(event) => setAddressDraft({ ...addressDraft, lastName: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="Street address or landmark" placeholder="Street address / landmark *" value={addressDraft.address} onChange={(event) => setAddressDraft({ ...addressDraft, address: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A] sm:col-span-2" />
                  <input aria-label="Province or city" placeholder="Province / City *" value={addressDraft.province} onChange={(event) => setAddressDraft({ ...addressDraft, province: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="District or khan" placeholder="District / Khan *" value={addressDraft.district} onChange={(event) => setAddressDraft({ ...addressDraft, district: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="Commune or sangkat" placeholder="Commune / Sangkat *" value={addressDraft.commune} onChange={(event) => setAddressDraft({ ...addressDraft, commune: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="Postal code optional" placeholder="Postal code (optional)" value={addressDraft.postalCode} onChange={(event) => setAddressDraft({ ...addressDraft, postalCode: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                </div>
                <div className="flex gap-2"><Button type="button" onClick={saveAddress} className="h-10 rounded-none border border-[#071F2A] bg-[#071F2A] px-5 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:!bg-white hover:!text-[#071F2A]">{editingAddressId ? "Update Address" : "Save Address"}</Button><Button type="button" variant="outline" onClick={() => { setShowAddressForm(false); setEditingAddressId(null); setSavedDetailsError(""); }} className="h-10 rounded-none border-[#071F2A] bg-white px-5 text-xs font-semibold uppercase tracking-wide text-[#071F2A] transition-colors hover:bg-[#071F2A] hover:text-white">Cancel</Button></div>
              </div>}
            </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0 flex-1"><h2 className="text-sm font-semibold uppercase tracking-wide text-[#071F2A]">Payment Methods</h2><p className="mt-1 max-w-[230px] text-xs text-gray-500">Only the card brand and last four digits are saved.</p></div>
              <Button type="button" onClick={() => { setPaymentDraft({ cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" }); setShowPaymentForm(true); setShowAddressForm(false); setSavedDetailsError(""); }} className="h-10 w-full shrink-0 justify-center whitespace-nowrap rounded-none border border-[#071F2A] bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white transition-colors hover:!bg-white hover:!text-[#071F2A] sm:w-[190px]"><Plus className="h-4 w-4" />Add Payment Method</Button>
            </div>
            <div className="border border-gray-200 bg-white">
            <div className="flex flex-col gap-3 p-5 sm:p-6">
              {savedPaymentMethods.length > 0 && <p className="order-2 text-[10px] font-semibold uppercase tracking-[1.2px] text-gray-500">Saved methods · {savedPaymentMethods.length}</p>}
              {savedPaymentMethods.length === 0 && <p className="order-2 border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">No saved payment methods yet.</p>}
              {savedPaymentMethods.map((method) => <div key={method.id} className="order-2 flex items-center justify-between gap-4 border border-gray-200 p-4">
                <div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gray-300 bg-white p-1">{["Visa", "Mastercard", "UnionPay"].includes(method.brand) ? <img src={`/payment/${method.brand.toLowerCase()}.png`} alt={`${method.brand} logo`} className={`h-full w-full rounded-full object-contain ${method.brand === "Visa" ? "scale-[1.65]" : method.brand === "Mastercard" ? "scale-[1.3]" : ""}`} /> : <CreditCard className="h-4 w-4 text-[#071F2A]" />}</span><div className="min-w-0"><p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#071F2A]">{method.brand}{method.isDefault && <span className="inline-flex h-[18px] shrink-0 items-center border border-gray-300 px-2 text-[9px] font-semibold uppercase leading-none tracking-wide text-gray-500">Default</span>}</p><p className="mt-1 text-xs font-medium tracking-wide text-gray-700">{"****  ****  ****  "}{method.lastFour}</p><p className="mt-1 truncate text-xs text-gray-500">{method.nameOnCard} · Expires {method.expiryDate}</p></div></div>
                <div data-saved-menu-root className="relative shrink-0"><Button type="button" variant="ghost" aria-label={`Payment method options for ${method.brand} ending in ${method.lastFour}`} aria-expanded={openSavedMenuId === `payment-${method.id}`} onClick={() => setOpenSavedMenuId((current) => current === `payment-${method.id}` ? null : `payment-${method.id}`)} className="h-9 w-9 rounded-none p-0 text-[#071F2A] hover:bg-gray-100"><MoreVertical className="h-5 w-5" /></Button>{openSavedMenuId === `payment-${method.id}` && <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-40 border border-gray-200 bg-white py-1 text-left shadow-lg"><button type="button" role="menuitem" disabled={method.isDefault} onClick={() => { setOpenSavedMenuId(null); setDefaultPaymentMethod(method.id); }} className="w-full px-3 py-2.5 text-left text-xs font-medium text-[#071F2A] hover:bg-gray-50 disabled:cursor-default disabled:text-gray-400">Set as Default</button><button type="button" role="menuitem" onClick={() => { setOpenSavedMenuId(null); deleteSavedPaymentMethod(method.id); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" />Delete</button></div>}</div>
              </div>)}
              {showPaymentForm && <div className="order-1 space-y-4 border border-gray-200 bg-gray-50 p-4 sm:p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Add payment method</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input inputMode="numeric" aria-label="Card number" placeholder="Card number *" value={paymentDraft.cardNumber} onChange={(event) => setPaymentDraft({ ...paymentDraft, cardNumber: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A] sm:col-span-2" />
                  <input aria-label="Expiry date" placeholder="Expiry date (MM/YY) *" maxLength={5} value={paymentDraft.expiryDate} onChange={(event) => { const digits = event.target.value.replace(/\D/g, "").slice(0, 4); setPaymentDraft({ ...paymentDraft, expiryDate: digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits }); }} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input inputMode="numeric" aria-label="CVV" placeholder="CVV *" maxLength={4} value={paymentDraft.cvv} onChange={(event) => setPaymentDraft({ ...paymentDraft, cvv: event.target.value.replace(/\D/g, "").slice(0, 4) })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A]" />
                  <input aria-label="Name on card" placeholder="Name on card *" value={paymentDraft.nameOnCard} onChange={(event) => setPaymentDraft({ ...paymentDraft, nameOnCard: event.target.value })} className="h-11 rounded-none border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#071F2A] sm:col-span-2" />
                </div>
                <p className="text-[11px] leading-5 text-gray-500">The card number and CVV are used only while saving, then discarded. CVV is never saved.</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2"><Button type="button" onClick={savePaymentMethod} className="h-10 w-full rounded-none border border-[#071F2A] bg-[#071F2A] px-3 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:!bg-white hover:!text-[#071F2A]">Save Payment Method</Button><Button type="button" variant="outline" onClick={() => { setShowPaymentForm(false); setPaymentDraft({ cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" }); setSavedDetailsError(""); }} className="h-10 w-full rounded-none border-[#071F2A] bg-white px-3 text-xs font-semibold uppercase tracking-wide text-[#071F2A] transition-colors hover:bg-[#071F2A] hover:text-white">Cancel</Button></div>
              </div>}
            </div>
            </div>
          </section>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="row-start-2 space-y-6 lg:col-start-2 lg:row-start-2">
          <div className="space-y-8 sm:space-y-10">
            <section className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Profile information</h2>
              <Card className="rounded-none border-gray-200 bg-white shadow-sm">
                <CardContent className="p-5 sm:p-6">
                  <input
                    ref={profileImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfileImageChange}
                    className="sr-only"
                    aria-label="Choose a profile photo"
                  />
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      <Image src={profileAvatar} alt="Your profile photo" width={64} height={64} unoptimized className="h-14 w-14 shrink-0 rounded-full border border-gray-200 object-cover object-top sm:h-16 sm:w-16" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#071F2A]">{profileDetails.firstName} {profileDetails.lastName}</p>
                        <p className="mt-1 break-all text-xs text-gray-500">{profileDetails.email}</p>
                        {avatarError && <p className="mt-2 text-xs text-red-600">{avatarError}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 pl-[4.5rem] text-xs font-semibold uppercase tracking-wide sm:pl-0">
                      <button type="button" onClick={resetProfileImage} className="text-gray-400 transition-colors hover:text-gray-600">Delete</button>
                      <button type="button" onClick={() => profileImageInputRef.current?.click()} className="text-[#071F2A] underline underline-offset-4 hover:text-gray-600">Upload</button>
                    </div>
                  </div>
                  <div className="mt-6">
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Full name</p>
                      {!isProfileEditing && <button type="button" onClick={() => setIsProfileEditing(true)} className="text-xs font-semibold uppercase tracking-wide text-[#071F2A] underline underline-offset-4 hover:text-gray-600">Edit</button>}
                    </div>
                    {isProfileEditing ? <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {([
                          { key: "firstName", label: "First name", type: "text" },
                          { key: "lastName", label: "Last name", type: "text" },
                          { key: "email", label: "Email address", type: "email" },
                          { key: "phone", label: "Phone number", type: "tel" },
                        ] as const).map((field) => <label key={field.key} className="block min-w-0">
                          <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">{field.label}</span>
                          <input type={field.type} value={profileDetails[field.key]} onChange={(event) => { setProfileDetails((current) => ({ ...current, [field.key]: event.target.value })); setSettingsSaveStatus("saving"); if (saveStatusTimerRef.current) clearTimeout(saveStatusTimerRef.current); }} className="h-11 w-full rounded-none border border-gray-300 bg-white px-3 text-sm text-[#071F2A] outline-none transition-colors focus:border-[#071F2A]" />
                        </label>)}
                      </div>
                      <div className="mt-4 flex flex-wrap justify-end gap-2">
                        <Button type="button" onClick={saveProfileDetails} className="h-10 rounded-none bg-[#071F2A] px-4 text-[10px] font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545]">Save changes</Button>
                        <Button type="button" variant="outline" onClick={cancelProfileEdit} className="h-10 rounded-none border-gray-300 px-4 text-[10px] font-semibold uppercase tracking-wide text-[#071F2A]">Cancel</Button>
                      </div>
                    </> : <dl className="grid gap-4 sm:grid-cols-2">
                      {([
                        { label: "First name", value: profileDetails.firstName },
                        { label: "Last name", value: profileDetails.lastName },
                        { label: "Email address", value: profileDetails.email },
                        { label: "Phone number", value: profileDetails.phone },
                      ]).map((field) => <div key={field.label}>
                        <dt className="text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">{field.label}</dt>
                        <dd className="mt-1 break-words text-sm font-medium text-[#071F2A]">{field.value}</dd>
                      </div>)}
                    </dl>}
                  </div>
                </CardContent>
              </Card>
              <div className="border border-gray-200 bg-white p-5 sm:p-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Birthday</h3>
                <p className="mt-1 text-xs text-gray-500">Used to prepare your annual birthday voucher.</p>
                <label htmlFor="account-membership-birthday" className="mt-4 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">Date of birth</label>
                <input id="account-membership-birthday" type="date" value={membership.birthday} onChange={(event) => setMembership((current) => ({ ...current, birthday: event.target.value }))} className="mt-2 block h-11 w-full max-w-sm border border-gray-300 bg-white px-3 text-sm text-[#071F2A] outline-none focus:border-[#071F2A]" />
              </div>
            </section>

            <section className="space-y-4">
              <div><h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Security settings</h2><p className="mt-1 text-xs text-gray-500">Preferences saved on this device</p></div>
              <Card className="rounded-none border-gray-200 bg-white shadow-sm">
              <CardContent className="divide-y divide-gray-200 px-5 py-1">
                <div className="flex items-center justify-between gap-4 py-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Two-step verification</p><p className="mt-1 text-xs text-gray-500">Preference for an additional sign-in verification step</p></div>
                  <Switch aria-label="Toggle two-step verification preference" checked={securityPreferences.twoFactor} onCheckedChange={(checked) => updateSecurityPreference("twoFactor", checked)} className="data-[state=checked]:bg-[#071F2A]" />
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Sign-in alerts</p><p className="mt-1 text-xs text-gray-500">Preference for notifications about new sign-ins</p></div>
                  <Switch aria-label="Toggle sign-in alert preference" checked={securityPreferences.signInAlerts} onCheckedChange={(checked) => updateSecurityPreference("signInAlerts", checked)} className="data-[state=checked]:bg-[#071F2A]" />
                </div>
              </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div><h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Communication preferences</h2><p className="mt-1 text-xs text-gray-500">Choose your shopping updates</p></div>
              <Card className="rounded-none border-gray-200 bg-white shadow-sm">
              <CardContent className="divide-y divide-gray-200 px-5 py-1">
                {([
                  { key: "smsOrderUpdates", label: "Order updates by SMS", description: "Delivery and order status by text message" },
                  { key: "emailOrderUpdates", label: "Order updates by email", description: "Receipts, shipping, and delivery updates" },
                  { key: "restockAlerts", label: "Restock alerts", description: "Let me know when saved items are back" },
                  { key: "priceDrops", label: "Price drop alerts", description: "Updates when saved items go on sale" },
                  { key: "promoNewsletters", label: "Promotional newsletters", description: "New collections, offers, and seasonal edits" },
                ] as const).map((preference) => <div key={preference.key} className="flex items-center justify-between gap-4 py-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">{preference.label}</p><p className="mt-1 text-xs text-gray-500">{preference.description}</p></div>
                  <Switch aria-label={`Toggle ${preference.label.toLowerCase()}`} checked={securityPreferences[preference.key]} onCheckedChange={(checked) => updateSecurityPreference(preference.key, checked)} className="data-[state=checked]:bg-[#071F2A]" />
                </div>)}
              </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div><h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Language, currency &amp; region</h2><p className="mt-1 text-xs text-gray-500">Choose your region and currency</p></div>
              <Card className="rounded-none border-0 bg-transparent shadow-none">
              <CardContent className="grid gap-4 p-0 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">Language &amp; region</span>
                  <div className="relative h-11">
                    <span className="pointer-events-none absolute left-1.5 top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-gray-200 bg-white">
                      <Image src={selectedRegion === "kh" ? "/flags/khmer-flag.png" : "/flags/uk-flag.png"} alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-full object-cover" />
                    </span>
                    <select value={selectedRegion} onChange={(event) => updateRegion(event.target.value)} className="h-full w-full appearance-none rounded-none border border-gray-300 bg-white pl-12 pr-10 text-sm text-[#071F2A] outline-none focus:border-[#071F2A]">
                      <option value="kh">Khmer · Cambodia</option>
                      <option value="uk">English · United Kingdom</option>
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#071F2A]" />
                  </div>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">Currency</span>
                  <div className="relative h-11">
                    <span className="pointer-events-none absolute left-1.5 top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-gray-200 bg-white text-xs font-semibold text-[#071F2A]">{currency === "USD" ? "$" : "៛"}</span>
                    <select value={currency} onChange={(event) => updateCurrency(event.target.value as "USD" | "KHR")} className="h-full w-full appearance-none rounded-none border border-gray-300 bg-white pl-12 pr-10 text-sm text-[#071F2A] outline-none focus:border-[#071F2A]">
                      <option value="USD">USD ($)</option>
                      <option value="KHR">KHR (៛)</option>
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#071F2A]" />
                  </div>
                </label>
              </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div><h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Active sessions &amp; login activity</h2><p className="mt-1 text-xs text-gray-500">Sample device activity</p></div>
              <Card className="rounded-none border-gray-200 bg-white shadow-sm">
              <CardContent className="divide-y divide-gray-200 px-5 py-1">
                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-200 bg-white"><Laptop aria-hidden="true" className="h-5 w-5 text-[#071F2A]" strokeWidth={1.7} /></span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">ROG Zephyrus G16 · Current session</p>
                      <p className="mt-1 text-xs text-gray-500">Browser session</p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 border border-green-600 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-green-700"><span aria-hidden="true" className="block h-1.5 w-1.5 shrink-0 aspect-square rounded-full bg-green-600" />Active</span>
                </div>
                {otherSessions.map((session) => <div key={session} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-200 bg-white">{session.includes("iPhone") ? <Smartphone aria-hidden="true" className="h-5 w-5 text-[#071F2A]" strokeWidth={1.7} /> : <Laptop aria-hidden="true" className="h-5 w-5 text-[#071F2A]" strokeWidth={1.7} />}</span>
                    <p className="text-xs text-gray-700">{session}</p>
                  </div>
                  <span className="inline-flex w-fit shrink-0 items-center gap-1.5 border border-gray-300 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-gray-500"><span aria-hidden="true" className="block h-1.5 w-1.5 shrink-0 aspect-square rounded-full bg-gray-400" />Inactive</span>
                </div>)}
                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  {otherSessions.length === 0 && <p className="text-xs text-gray-500">No other active sessions.</p>}
                  <Button type="button" variant="outline" disabled={otherSessions.length === 0} onClick={signOutOtherSessions} className="h-10 w-fit rounded-none border-[#071F2A] px-4 text-[10px] font-semibold uppercase tracking-wide text-[#071F2A] hover:bg-[#071F2A] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto">Log out of all other devices</Button>
                </div>
              </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div><h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Connected accounts</h2><p className="mt-1 text-xs text-gray-500">Social sign-in accounts</p></div>
              <Card className="rounded-none border-gray-200 bg-white shadow-sm">
              <CardContent className="divide-y divide-gray-200 px-5 py-1">
                {[
                  { name: "Google", logo: "/brand/social/google-logo.png" },
                  { name: "Facebook", logo: "/brand/social/facebook-logo.png" },
                  { name: "Apple", logo: "/brand/social/apple-logo.png" },
                ].map((provider) => <div key={provider.name} className="flex items-center justify-between gap-4 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gray-200 bg-white p-1">
                      <Image src={provider.logo} alt="" width={32} height={32} className={`rounded-full object-contain ${provider.name === "Google" ? "h-[22px] w-[22px]" : provider.name === "Apple" ? "h-8 w-8" : "h-7 w-7"}`} />
                    </span>
                    <div><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">{provider.name}</p><p className="mt-1 text-xs text-gray-500">Not connected</p></div>
                  </div>
                  <Button type="button" variant="outline" disabled className="h-9 rounded-none border-gray-300 px-3 text-[10px] font-semibold uppercase tracking-wide text-gray-500">Connect unavailable</Button>
                </div>)}
                <p className="py-3 text-[11px] leading-5 text-gray-500">Social sign-in is not configured for this shop demo.</p>
              </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div><h2 className="text-sm font-semibold uppercase tracking-[1.2px] text-red-800">Danger zone</h2><p className="mt-1 text-xs text-red-700">Data and account closure</p></div>
              <Card className="rounded-none border border-red-200 bg-white shadow-sm">
              <CardContent className="divide-y divide-red-100 px-5 py-1">
                <div className="flex items-center justify-between gap-4 py-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Download my data</p><p className="mt-1 text-xs text-gray-500">Export your saved profile and preferences</p></div>
                  <Button type="button" variant="outline" onClick={downloadAccountData} className="h-10 w-28 shrink-0 justify-center rounded-none border-gray-300 px-3 text-[10px] font-semibold uppercase tracking-wide text-[#071F2A]">Download</Button>
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Deactivate account</p><p className="mt-1 text-xs text-gray-500">Unavailable in this demo</p></div>
                  <Button type="button" variant="outline" disabled className="h-10 w-28 shrink-0 justify-center rounded-none border-red-200 px-3 text-[10px] font-semibold uppercase tracking-wide text-red-400">Deactivate</Button>
                </div>
                <div className="flex items-center justify-between gap-4 py-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Delete account</p><p className="mt-1 text-xs text-gray-500">Unavailable in this demo</p></div>
                  <Button type="button" variant="outline" disabled className="h-10 w-28 shrink-0 justify-center rounded-none border-red-200 px-3 text-[10px] font-semibold uppercase tracking-wide text-red-400">Delete</Button>
                </div>
              </CardContent>
              </Card>
            </section>
          </div>
        </TabsContent>
      </Tabs>
      <Dialog open={isSignOutDialogOpen} onOpenChange={setIsSignOutDialogOpen}>
        <DialogContent className="z-[140] w-[calc(100vw-2rem)] max-w-md rounded-none border-gray-200 bg-white">
          <DialogHeader className="text-left">
            <DialogTitle className="text-sm font-semibold uppercase tracking-[1px] text-[#071F2A]">Sign out?</DialogTitle>
            <DialogDescription>Are you sure you want to sign out?</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsSignOutDialogOpen(false)} className="h-10 rounded-none border-gray-300 px-4 text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Cancel</Button>
            <Button type="button" onClick={() => { setIsSignOutDialogOpen(false); router.push("/signin"); }} className="h-10 rounded-none bg-[#071F2A] px-4 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545]">Sign Out</Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => { if (!open) setSelectedOrder(null); }}>
        {selectedOrder && <DialogContent className="fixed left-1/2 top-1/2 z-[120] flex max-h-[calc(100dvh-5rem)] w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col gap-0 overscroll-contain overflow-y-auto rounded-none border border-gray-300 bg-[#fffefb] p-0 shadow-2xl [&>button]:right-4 [&>button]:top-4 [&>button]:p-2 [&>button>svg]:h-6 [&>button>svg]:w-6 sm:w-[min(88vw,42rem)] md:top-10 md:bottom-10 md:h-[calc(100dvh-5rem)] md:max-h-none md:translate-y-0">
          <DialogHeader className="mx-4 mt-4 space-y-0 border-b border-dashed border-gray-300 px-1 pb-4 pt-1 text-center sm:mx-8 sm:pb-5">
            <p className="flex min-h-10 items-center self-start pr-12 text-xs font-semibold uppercase tracking-[0.16em] text-[#071F2A]">Fashion Haven</p>
            <div className="mt-6 flex w-full flex-col items-center border border-gray-200 bg-gray-100 px-3 py-3">
              <DialogTitle className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gray-500">Order Receipt</DialogTitle>
              <DialogDescription className="mt-2 max-w-full text-balance text-xs">Order {selectedOrder.orderNumber} <span aria-hidden="true">·</span> Placed {new Date(selectedOrder.date).toLocaleString()}</DialogDescription>
            </div>
          </DialogHeader>
          <div className="mx-5 my-4 border-b border-dashed border-gray-300 pb-3 sm:mx-8">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.12em] text-gray-500">Order status</span>
              <Badge className={`rounded-none uppercase tracking-wide ${getStatusColor(selectedOrder.status)}`}>{selectedOrder.status}</Badge>
            </div>
          </div>
          {(selectedOrder.address || selectedOrder.customerName) && <div className="mx-5 mb-4 flex items-start justify-between gap-4 border-b border-dashed border-gray-300 pb-4 text-sm sm:mx-8">
            <p className="shrink-0 text-left text-xs uppercase tracking-[0.12em] text-gray-500">Deliver to</p>
            <p className="text-right leading-6 text-gray-700">{selectedOrder.customerName}<br />{selectedOrder.address}<br />{[selectedOrder.commune, selectedOrder.district, selectedOrder.province].filter(Boolean).join(", ")}{selectedOrder.phone ? <><br />{selectedOrder.phone}</> : null}</p>
          </div>}
          <div className="mx-4 sm:mx-8">
            <div className="grid grid-cols-[minmax(0,1fr)_2rem_4rem_4rem] gap-1 border-b border-gray-300 px-2 py-2 text-[9px] font-semibold text-gray-600 sm:grid-cols-[minmax(0,1fr)_3rem_5rem_5rem] sm:gap-2 sm:px-3 sm:text-[10px]">
              <span>Item</span><span className="text-center">Qty</span><span className="text-right">Unit Price</span><span className="text-right">Total</span>
            </div>
            {selectedOrder.items.map((item, index) => {
              const product = item.productId
                ? allProducts.find((candidate) => candidate.id === item.productId)
                : allProducts.find((candidate) => candidate.name.trim().toLowerCase() === item.name.trim().toLowerCase());
              const imageUrl = item.imageUrl || product?.images.find((image) => image.isPrimary)?.imageUrl || product?.images[0]?.imageUrl || (item.name.toLowerCase().includes("jean") ? "/products/women/womens-jeans.png" : "/placeholders/placeholder.svg?height=100&width=80");
              return <div key={`${item.name}-${index}`} className="grid grid-cols-[minmax(0,1fr)_2rem_4rem_4rem] items-center gap-1 border-b border-gray-200 px-2 py-3 text-xs sm:grid-cols-[minmax(0,1fr)_3rem_5rem_5rem] sm:gap-2 sm:px-3">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="group relative h-12 w-10 shrink-0 overflow-hidden border border-gray-200 bg-[#faf9f6] sm:h-14 sm:w-12">
                    <Image src={imageUrl} alt={item.name} fill sizes="48px" className="object-cover transition-transform duration-300 ease-out group-hover:scale-110" />
                  </div>
                  <div className="min-w-0"><p className="break-words font-medium leading-snug text-[#071F2A]">{item.name}</p>{(item.size || item.color) && <p className="mt-1 text-[9px] leading-tight text-gray-500">{item.size ? `Size ${item.size}` : ""}{item.size && item.color ? " · " : ""}{item.color ? `Color ${item.color}` : ""}</p>}</div>
                </div>
                <span className="text-center tabular-nums text-gray-700">{item.quantity}</span>
                <span className="text-right tabular-nums text-gray-700">{formatCurrency(item.price)}</span>
                <span className="text-right font-medium tabular-nums text-[#071F2A]">{formatCurrency(item.price * item.quantity)}</span>
              </div>;
            })}
          </div>
          {selectedOrder.subtotal !== undefined && <div className="mx-5 mt-4 space-y-2 text-xs text-gray-600 sm:mx-8">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(selectedOrder.subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{selectedOrder.deliveryCost ? formatCurrency(selectedOrder.deliveryCost) : "Free"}</span></div>
            {selectedOrder.tax !== undefined && <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(selectedOrder.tax)}</span></div>}
          </div>}
          <div className="mx-5 mt-4 flex items-center justify-between border-t-2 border-double border-[#071F2A] pt-3 text-sm font-semibold uppercase tracking-wide text-[#071F2A] sm:mx-8"><span>Total paid</span><span>{formatCurrency(selectedOrder.total)}</span></div>
          <div className={`grid gap-2 px-5 pb-5 pt-5 sm:px-8 ${selectedOrder.status === "delivered" ? "grid-cols-2" : "grid-cols-1"}`}>
            {selectedOrder.status === "delivered" && <Button type="button" variant="outline" onClick={() => downloadReceipt(selectedOrder)} className="h-11 rounded-none border-[#071F2A] bg-white px-2 text-sm font-medium text-[#071F2A] hover:bg-[#071F2A] hover:text-white"><Download className="mr-1.5 h-3.5 w-3.5 shrink-0" />Download Receipt</Button>}
            <Button type="button" onClick={() => reorderItems(selectedOrder)} className="h-11 rounded-none border border-[#071F2A] bg-[#071F2A] px-2 text-sm font-medium text-white hover:bg-white hover:text-[#071F2A]"><Redo2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />Reorder</Button>
          </div>
        </DialogContent>}
      </Dialog>
    </div>
  );
}
