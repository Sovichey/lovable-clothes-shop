"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { CreditCard, Heart, LogOut, MapPin, MoreVertical, PencilLine, Plus, Trash2 } from "lucide-react";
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
import { useCurrency } from "@/lib/context/currency-context";
import {
  initializeSavedDeliveryAddresses,
  initializeSavedPaymentMethods,
  SAVED_ADDRESSES_STORAGE_KEY,
  SAVED_PAYMENT_METHODS_STORAGE_KEY,
  type SavedDeliveryAddress,
  type StoredPaymentMethod,
} from "@/lib/utils/saved-checkout";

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
    total: 89.97,
    items: [
      { name: "Classic Cotton T-Shirt", quantity: 2, price: 24.99 },
      { name: "Premium Denim Jeans", quantity: 1, price: 89.99 },
    ],
  },
  {
    id: 2,
    orderNumber: "ORD-2024-002",
    status: "shipped",
    date: "2024-01-20",
    total: 69.99,
    items: [{ name: "Elegant Summer Dress", quantity: 1, price: 69.99 }],
  },
  {
    id: 3,
    orderNumber: "ORD-2024-003",
    status: "processing",
    date: "2024-01-22",
    total: 149.98,
    items: [
      { name: "Classic Cotton T-Shirt", quantity: 3, price: 24.99 },
      { name: "Premium Denim Jeans", quantity: 1, price: 89.99 },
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
      description: "Manage your profile and account preferences",
    },
    "saved-details": {
      title: "Saved Details",
      description: "Manage delivery addresses and payment methods for faster checkout",
    },
  } as const;
  const currentSection = sectionCopy[activeTab as keyof typeof sectionCopy];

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
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-3xl">{currentSection.title}</h1>
        <p className="text-muted-foreground">{currentSection.description}</p>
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
                {mockOrders.map((order) => (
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

                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm" className="rounded-none border-[#071F2A]">
                        View Details
                      </Button>
                      {order.status === "delivered" && (
                        <Button variant="outline" size="sm" className="rounded-none border-[#071F2A]">
                          Reorder
                        </Button>
                      )}
                      {order.status === "shipped" && (
                        <Button variant="outline" size="sm" className="rounded-none border-[#071F2A]">
                          Track Package
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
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
              <Button type="button" onClick={() => { setAddressDraft({ label: "", firstName: "", lastName: "", address: "", province: "", district: "", commune: "", postalCode: "", phone: "" }); setEditingAddressId(null); setShowAddressForm(true); setShowPaymentForm(false); setSavedDetailsError(""); }} className="h-10 w-full shrink-0 justify-center whitespace-nowrap rounded-none bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545] sm:w-[190px]"><Plus className="h-4 w-4" />Add Address</Button>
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
                <div className="flex gap-2"><Button type="button" onClick={saveAddress} className="h-10 rounded-none bg-[#071F2A] px-5 text-xs font-semibold uppercase tracking-wide text-white">{editingAddressId ? "Update Address" : "Save Address"}</Button><Button type="button" variant="outline" onClick={() => { setShowAddressForm(false); setEditingAddressId(null); setSavedDetailsError(""); }} className="h-10 rounded-none border-gray-300 px-5 text-xs font-semibold uppercase tracking-wide">Cancel</Button></div>
              </div>}
            </div>
          </section>

          <section className="border border-gray-200 bg-white">
            <div className="grid grid-cols-1 items-start gap-3 border-b border-gray-200 p-5 sm:grid-cols-[minmax(0,1fr)_190px] sm:px-6">
              <div className="min-w-0 flex-1"><h2 className="text-sm font-semibold uppercase tracking-wide text-[#071F2A]">Payment Methods</h2><p className="mt-1 max-w-[230px] text-xs text-gray-500">Only the card brand and last four digits are saved.</p></div>
              <Button type="button" onClick={() => { setPaymentDraft({ cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" }); setShowPaymentForm(true); setShowAddressForm(false); setSavedDetailsError(""); }} className="h-10 w-full shrink-0 justify-center whitespace-nowrap rounded-none bg-[#071F2A] px-3 text-[10px] font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545] sm:w-[190px]"><Plus className="h-4 w-4" />Add Payment Method</Button>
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
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2"><Button type="button" onClick={savePaymentMethod} className="h-10 w-full rounded-none bg-[#071F2A] px-3 text-xs font-semibold uppercase tracking-wide text-white">Save Payment Method</Button><Button type="button" variant="outline" onClick={() => { setShowPaymentForm(false); setPaymentDraft({ cardNumber: "", expiryDate: "", cvv: "", nameOnCard: "" }); setSavedDetailsError(""); }} className="h-10 w-full rounded-none border-gray-300 px-3 text-xs font-semibold uppercase tracking-wide">Cancel</Button></div>
              </div>}
            </div>
          </section>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-none border-gray-200 shadow-none">
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your account details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 border-b border-gray-200 pb-4">
                  <Image
                    src={profileAvatar}
                    alt="Your profile photo"
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 rounded-full border border-gray-200 object-cover object-top"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">Profile photo</p>
                    <p className="mt-1 text-xs text-muted-foreground">Choose an image up to 1 MB.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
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
                        className="rounded-none bg-[#071F2A] text-white hover:bg-[#071F2A]/90"
                        onClick={() => profileImageInputRef.current?.click()}
                      >
                        Change photo
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="rounded-none border-[#071F2A] text-[#071F2A]"
                        onClick={resetProfileImage}
                      >
                        Reset
                      </Button>
                    </div>
                    {avatarError && <p className="mt-2 text-xs text-red-600">{avatarError}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">First Name</label>
                    <p className="text-sm text-muted-foreground">
                      {mockUser.firstName}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Last Name</label>
                    <p className="text-sm text-muted-foreground">
                      {mockUser.lastName}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <p className="text-sm text-muted-foreground">
                    {mockUser.email}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Phone</label>
                  <p className="text-sm text-muted-foreground">
                    {mockUser.phone}
                  </p>
                </div>
                <Button className="rounded-none bg-[#071F2A] text-white hover:bg-[#0d3545]">Edit Information</Button>
              </CardContent>
            </Card>

            <Card className="rounded-none border-gray-200 shadow-none">
              <CardHeader>
                <CardTitle>Account Security</CardTitle>
                <CardDescription>
                  Manage your password and security settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full rounded-none border-[#071F2A] bg-transparent">
                  Change Password
                </Button>
                <Button variant="outline" className="w-full rounded-none border-[#071F2A] bg-transparent">
                  Two-Factor Authentication
                </Button>
                  <Button variant="destructive" className="w-full rounded-none">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
