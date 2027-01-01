"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, CreditCard, Download, Heart, LogOut, MapPin, MoreVertical, PencilLine, Plus, Redo2, Trash2 } from "lucide-react";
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
  const [profileAvatar, setProfileAvatar] = useState("/avatars/a1.png");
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
  const { formatCurrency } = useCurrency();
  const { addItem } = useCart();
  const { addToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sectionCopy = {
    overview: {
      title: "Overview",
      description: "Manage your account, orders, and preferences",
    },
    orders: {
      title: "Order History",
      description: "View and track all your orders",
    },
    wishlist: {
      title: "My Wishlist",
      description: "Review the products you saved for later",
    },
    settings: {
      title: "Account Settings",
      description: "Profile and security",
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

  useEffect(() => {
    const requestedTab = searchParams.get("tab");
    if (["overview", "orders", "wishlist", "settings", "saved-details"].includes(requestedTab || "")) {
      setActiveTab(requestedTab!);
    }
  }, [searchParams]);

  useEffect(() => {
    const savedAvatar = window.localStorage.getItem("fashion-haven-profile-avatar");
    if (savedAvatar) setProfileAvatar(savedAvatar);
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
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const resetProfileImage = () => {
    window.localStorage.removeItem("fashion-haven-profile-avatar");
    setProfileAvatar("/avatars/a1.png");
    setAvatarError("");
    window.dispatchEvent(new Event("profile-avatar-change"));
  };


  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mb-2 text-2xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-3xl">{currentSection.title}</h1>
          <p className="text-muted-foreground">{currentSection.description}</p>
        </div>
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

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsContent value="overview" className="space-y-6">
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

        <TabsContent value="orders" className="space-y-6">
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

        <TabsContent value="wishlist" className="space-y-6">
          <Card className="rounded-none border-gray-200 shadow-none">
            <CardContent>
              <div className="text-center py-12">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2 uppercase">Your wishlist is empty</h3>
                <p className="text-muted-foreground mb-4">
                  Save items you love to your wishlist and shop them later.
                </p>
                <Button className="rounded-none bg-[#071F2A] text-white hover:bg-[#0d3545]">Start Shopping</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saved-details" className="space-y-6">
          {savedDetailsError && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{savedDetailsError}</p>}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
          <section className="border border-gray-200 bg-white">
            <div className="grid grid-cols-1 items-start gap-3 border-b border-gray-200 p-5 sm:grid-cols-[minmax(0,1fr)_190px] sm:px-6">
              <div className="min-w-0"><h2 className="text-sm font-semibold uppercase tracking-wide text-[#071F2A]">Delivery Addresses</h2><p className="mt-1 text-xs text-gray-500">Choose a saved address during checkout.</p></div>
              <Button type="button" onClick={() => { setAddressDraft({ label: "", firstName: "", lastName: "", address: "", province: "", district: "", commune: "", postalCode: "", phone: "" }); setEditingAddressId(null); setShowAddressForm(true); setShowPaymentForm(false); setSavedDetailsError(""); }} className="h-10 w-full shrink-0 justify-center whitespace-nowrap rounded-none border border-[#071F2A] bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white transition-colors hover:!bg-white hover:!text-[#071F2A] sm:w-[190px]"><Plus className="h-4 w-4" />Add Address</Button>
            </div>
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
          </section>

          <section className="border border-gray-200 bg-white">
            <div className="grid grid-cols-1 items-start gap-3 border-b border-gray-200 p-5 sm:grid-cols-[minmax(0,1fr)_190px] sm:px-6">
              <div className="min-w-0 flex-1"><h2 className="text-sm font-semibold uppercase tracking-wide text-[#071F2A]">Payment Methods</h2><p className="mt-1 max-w-[230px] text-xs text-gray-500">Only the card brand and last four digits are saved.</p></div>
              <Button type="button" onClick={() => { setPaymentDraft({ cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" }); setShowPaymentForm(true); setShowAddressForm(false); setSavedDetailsError(""); }} className="h-10 w-full shrink-0 justify-center whitespace-nowrap rounded-none border border-[#071F2A] bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white transition-colors hover:!bg-white hover:!text-[#071F2A] sm:w-[190px]"><Plus className="h-4 w-4" />Add Payment Method</Button>
            </div>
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
          </section>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_0.8fr]">
            <Card className="rounded-none border-gray-200 bg-white shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-gray-200 px-5 py-4">
                <CardTitle className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Personal information</CardTitle>
                <Button size="sm" className="h-9 rounded-none bg-[#071F2A] px-4 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545]">Edit details</Button>
              </CardHeader>
              <CardContent className="space-y-5 p-5">
                <div className="flex items-center gap-4 border border-gray-200 bg-gray-50 p-4">
                  <Image
                    src={profileAvatar}
                    alt="Your profile photo"
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 rounded-full border border-gray-200 object-cover object-top"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Profile photo</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <input
                        ref={profileImageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleProfileImageChange}
                        className="sr-only"
                        aria-label="Choose a profile photo"
                      />
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 rounded-none bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white hover:bg-[#071F2A]/90"
                        onClick={() => profileImageInputRef.current?.click()}
                      >
                        Change photo
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-none border-gray-300 px-3 text-[10px] font-semibold uppercase tracking-wide text-[#071F2A]"
                        onClick={resetProfileImage}
                      >
                        Reset
                      </Button>
                    </div>
                    {avatarError && <p className="mt-2 text-xs text-red-600">{avatarError}</p>}
                  </div>
                </div>
                <dl className="grid gap-x-6 sm:grid-cols-2">
                  <div className="border-b border-gray-200 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">First name</dt>
                    <dd className="mt-1 text-sm font-medium text-[#071F2A]">{mockUser.firstName}</dd>
                  </div>
                  <div className="border-b border-gray-200 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">Last name</dt>
                    <dd className="mt-1 text-sm font-medium text-[#071F2A]">{mockUser.lastName}</dd>
                  </div>
                  <div className="border-b border-gray-200 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">Email</dt>
                    <dd className="mt-1 break-all text-sm font-medium text-[#071F2A]">{mockUser.email}</dd>
                  </div>
                  <div className="border-b border-gray-200 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">Phone</dt>
                    <dd className="mt-1 text-sm font-medium text-[#071F2A]">{mockUser.phone}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card className="rounded-none border-gray-200 bg-white shadow-sm">
              <CardHeader className="border-b border-gray-200 px-5 py-4">
                <CardTitle className="text-sm font-semibold uppercase tracking-[1.2px] text-[#071F2A]">Security</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-5">
                <Button variant="outline" className="h-11 w-full justify-between rounded-none border-gray-300 bg-white px-4 text-xs font-semibold uppercase tracking-wide text-[#071F2A] hover:border-[#071F2A] hover:bg-gray-50">
                  Change Password
                  <ChevronDown aria-hidden="true" className="h-4 w-4 -rotate-90" />
                </Button>
                <Button variant="outline" className="h-11 w-full justify-between rounded-none border-gray-300 bg-white px-4 text-xs font-semibold uppercase tracking-wide text-[#071F2A] hover:border-[#071F2A] hover:bg-gray-50">
                  Two-Factor Authentication
                  <ChevronDown aria-hidden="true" className="h-4 w-4 -rotate-90" />
                </Button>
                <div className="my-2 border-t border-gray-200" />
                <Button variant="destructive" className="h-11 w-full justify-start rounded-none px-4 text-xs font-semibold uppercase tracking-wide">
                  <LogOut className="mr-2 h-4 w-4" />Sign out
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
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
