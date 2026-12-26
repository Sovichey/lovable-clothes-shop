"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Heart, LogOut } from "lucide-react";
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
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const { formatCurrency } = useCurrency();
  const searchParams = useSearchParams();
  const sectionCopy = {
    overview: {
      title: "My Account",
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
  } as const;
  const currentSection = sectionCopy[activeTab as keyof typeof sectionCopy];

  useEffect(() => {
    const requestedTab = searchParams.get("tab");
    if (["overview", "orders", "wishlist", "settings"].includes(requestedTab || "")) {
      setActiveTab(requestedTab!);
    }
  }, [searchParams]);

  useEffect(() => {
    const savedAvatar = window.localStorage.getItem("fashion-haven-profile-avatar");
    if (savedAvatar) setProfileAvatar(savedAvatar);
  }, []);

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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 uppercase tracking-[1px]">{currentSection.title}</h1>
        <p className="text-muted-foreground">{currentSection.description}</p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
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

            <Card>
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

            <Card>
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

          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Your latest purchases</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockOrders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.date).toLocaleDateString()} •{" "}
                        {order.items.length} items
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(order.status)}>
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
          <div className="space-y-6">
                {mockOrders.map((order) => (
                  <div key={order.id} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold">{order.orderNumber}</h3>
                        <p className="text-sm text-muted-foreground">
                          Placed on {new Date(order.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(order.status)}>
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
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      {order.status === "delivered" && (
                        <Button variant="outline" size="sm">
                          Reorder
                        </Button>
                      )}
                      {order.status === "shipped" && (
                        <Button variant="outline" size="sm">
                          Track Package
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
          </div>
        </TabsContent>

        <TabsContent value="wishlist" className="space-y-6">
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2 uppercase">Your wishlist is empty</h3>
                <p className="text-muted-foreground mb-4">
                  Save items you love to your wishlist and shop them later.
                </p>
                <Button>Start Shopping</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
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
                <Button>Edit Information</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Security</CardTitle>
                <CardDescription>
                  Manage your password and security settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full bg-transparent">
                  Change Password
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  Two-Factor Authentication
                </Button>
                  <Button variant="destructive" className="w-full">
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
