"use client";

import type React from "react";

import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag, User, Menu, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/layout/nav-link";
import { useCart } from "@/lib/context/cart-context";
import { useWishlist } from "@/lib/context/wishlist-context";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const regions = [
  { id: "kh", name: "Cambodia", language: "Khmer", flag: "🇰🇭" },
  { id: "uk", name: "United Kingdom", language: "English", flag: "🇬🇧" },
];

export function Header() {
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("kh");
  const router = useRouter();
  const currentRegion = regions.find((region) => region.id === selectedRegion)!;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="px-4 md:mx-[5%]">
        <div className="flex h-16 items-center justify-between relative">
          {/* Left: Nav Links (desktop only) */}
          <nav className="hidden lg:flex items-center space-x-4 xl:space-x-8 flex-1">
            <NavLink
              href="/products"
              className="font-bold tracking-[0.1em] text-xs"
            >
              All Products
            </NavLink>
            <NavLink
              href="/products/men"
              className="font-bold tracking-[0.1em] text-xs"
            >
              Men
            </NavLink>
            <NavLink
              href="/products/women"
              className="font-bold tracking-[0.1em] text-xs"
            >
              Women
            </NavLink>
            <NavLink
              href="/products/accessories"
              className="font-bold tracking-[0.1em] text-xs"
            >
              Accessories
            </NavLink>
          </nav>
          {/* Center: Logo (desktop only) */}
          <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center">
            <Link
              href="/"
              className="font-bold text-2xl tracking-[0.1em] uppercase"
              style={{ letterSpacing: "0.1em" }}
            >
              Fashion Haven
            </Link>
          </div>
          {/* Right: Search and Actions (desktop only) */}
          <div className="hidden lg:flex items-center justify-end gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Country and language: ${currentRegion.name}, ${currentRegion.language}`}
                  title={`${currentRegion.name} · ${currentRegion.language}`}
                  className="h-9 w-9 shrink-0 rounded-full p-0"
                >
                  <Image
                    src={selectedRegion === "kh" ? "/khmer-flag.png" : "/uk-flag.png"}
                    alt={`${currentRegion.name} flag`}
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Country / Language</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={selectedRegion}
                  onValueChange={setSelectedRegion}
                >
                  {regions.map((region) => (
                    <DropdownMenuRadioItem key={region.id} value={region.id}>
                      <span aria-hidden="true">{region.flag}</span>
                      <span>{region.name}</span>
                      <span className="ml-auto text-muted-foreground">
                        {region.language}
                      </span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="w-40 relative">
              <form
                onSubmit={handleSearch}
                className="w-full border-b border-black focus-within:border-black relative"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search"
                  className="w-full bg-transparent border-none outline-none px-0 py-2 pr-8 text-base placeholder:text-sm shadow-none focus:ring-0"
                  maxLength={32}
                />
                <button
                  type="submit"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-0 bg-transparent border-none outline-none flex items-center"
                  tabIndex={-1}
                >
                  <Search className="h-5 w-5 text-black" />
                </button>
              </form>
            </div>
            <div className="flex items-center gap-1">
              <Link href="/wishlist">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Wishlist"
                  className="relative"
                >
                  <Heart className="h-5 w-5 text-black" />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-black text-white text-[10px] flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href="/signin">
                <Button variant="ghost" size="icon" className="hidden lg:flex">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
          {/* Mobile/Tablet: Logo, Actions, Hamburger Menu (below lg) */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <Link href="/" className="font-bold text-xl uppercase">
              Fashion Haven
            </Link>
            <div className="flex items-center space-x-2">
              <Link href="/wishlist">
                <Button variant="ghost" size="icon" aria-label="Wishlist">
                  <Heart className="h-5 w-5 text-black" />
                </Button>
              </Link>
              <Link href="/signin">
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
        {/* Mobile Navigation remains unchanged */}
        {isMenuOpen && (
          <div className="md:hidden border-t py-4">
            <div className="flex flex-col space-y-4">
              <div className="relative">
                <form onSubmit={handleSearch}>
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="pl-10"
                  />
                </form>
              </div>
              <nav className="flex flex-col space-y-2">
                <Link
                  href="/products"
                  className="text-sm font-bold tracking-wide hover:text-primary transition-colors py-2"
                >
                  All Products
                </Link>
                <Link
                  href="/products/men"
                  className="text-sm font-bold tracking-wide hover:text-primary transition-colors py-2"
                >
                  Men
                </Link>
                <Link
                  href="/products/women"
                  className="text-sm font-bold tracking-wide hover:text-primary transition-colors py-2"
                >
                  Women
                </Link>
                <Link
                  href="/products/accessories"
                  className="text-sm font-bold tracking-wide hover:text-primary transition-colors py-2"
                >
                  Accessories
                </Link>
                <Link
                  href="/dashboard"
                  className="text-sm font-bold tracking-wide hover:text-primary transition-colors py-2"
                >
                  My Account
                </Link>
                <Link
                  href="/signin"
                  className="text-sm font-bold tracking-wide hover:text-primary transition-colors py-2"
                >
                  Sign In
                </Link>
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
