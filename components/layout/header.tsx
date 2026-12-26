"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag, User, Menu, X, Heart, ChevronRight, ChevronDown, Package, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/layout/nav-link";
import { useCart } from "@/lib/context/cart-context";
import { useWishlist } from "@/lib/context/wishlist-context";
import { useCurrency, type Currency } from "@/lib/context/currency-context";
import { DesktopSearchPanel } from "@/components/layout/desktop-search-panel";
import {
  Sheet as MobileNavigationSheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useEffect, useRef, useState } from "react";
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

const mobileCategories = [
  { title: "All Products", href: "/products", image: "/category/allproducts-mobile.png" },
  { title: "Womenswear", href: "/products/women", image: "/category/womenswear-mobile.png" },
  { title: "Menswear", href: "/products/men", image: "/category/menswear-mobile.png" },
  { title: "Accessories", href: "/products/accessories", image: "/category/accessories-mobile.png" },
];

function ProfileMenu({ className = "" }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <div
      ref={menuRef}
      className={`relative ${className}`}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsOpen(false);
      }}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 p-0"
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        onFocus={() => setIsOpen(true)}
      >
        <User className="h-7 w-7" />
      </Button>
      {isOpen && (
        <div className="absolute right-0 top-full z-[70] w-64 pt-2">
        <div role="menu" aria-label="Account navigation" className="animate-in fade-in-0 slide-in-from-top-2 duration-200 border border-gray-200 bg-white py-2 text-left shadow-xl">
          <p className="px-4 pb-2 pt-1 text-sm font-semibold">My Account</p>
          <Link href="/dashboard?tab=overview" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 px-4 py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:bg-gray-50">
            <User className="h-4 w-4" /> Overview
          </Link>
          <div className="my-1 border-t border-gray-200" />
          <p className="px-4 pb-1 pt-2 text-sm font-semibold">My Shop</p>
          <Link href="/dashboard?tab=orders" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 px-4 py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:bg-gray-50">
            <Package className="h-4 w-4" /> Order history
          </Link>
          <Link href="/dashboard?tab=wishlist" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 px-4 py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:bg-gray-50">
            <Heart className="h-4 w-4" /> Wishlist
          </Link>
          <div className="my-1 border-t border-gray-200" />
          <p className="px-4 pb-1 pt-2 text-sm font-semibold">Settings</p>
          <Link href="/dashboard?tab=settings" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 px-4 py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:bg-gray-50">
            <Settings className="h-4 w-4" /> Settings
          </Link>
        </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [isAccountExpanded, setIsAccountExpanded] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState("kh");
  const { currency, setCurrency } = useCurrency();
  const currentRegion = regions.find((region) => region.id === selectedRegion)!;
  const closeMobileMenu = (afterClose?: () => void) => {
    setIsMenuOpen(false);
    afterClose?.();
  };

  return (
    <MobileNavigationSheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="px-4 max-[360px]:px-0 md:mx-[5%]">
        <div className="flex h-16 items-center justify-between relative">
          {/* Left: Nav Links (desktop only) */}
          <nav className="hidden min-[1200px]:flex items-center space-x-4 min-[1200px]:space-x-8">
            <NavLink
              href="/products"
              className="text-xs font-medium uppercase tracking-[1px]"
            >
              All Products
            </NavLink>
            <NavLink
              href="/products/men"
              className="text-xs font-medium uppercase tracking-[1px]"
            >
              Men
            </NavLink>
            <NavLink
              href="/products/women"
              className="text-xs font-medium uppercase tracking-[1px]"
            >
              Women
            </NavLink>
            <NavLink
              href="/products/accessories"
              className="text-xs font-medium uppercase tracking-[1px]"
            >
              Accessories
            </NavLink>
          </nav>
          {/* Center: Logo (desktop only) */}
          <div className="hidden min-[1200px]:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center">
            <Link
              href="/"
              className="font-bold text-2xl tracking-[2.16px] uppercase"
            >
              Fashion Haven
            </Link>
          </div>
          {/* Right: Search and Actions (desktop only) */}
          <div className="hidden min-[1200px]:flex items-center justify-end gap-4">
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
                    src={selectedRegion === "kh" ? "/flags/khmer-flag.png" : "/flags/uk-flag.png"}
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
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Currency</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={currency}
                  onValueChange={(value) => setCurrency(value as Currency)}
                >
                  <DropdownMenuRadioItem value="USD">USD ($)</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="KHR">{"KHR (\u17db)"}</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open product search"
              onClick={() => setIsDesktopSearchOpen(true)}
            >
              <Search className="h-5 w-5 text-black" />
            </Button>
            <div className="flex items-center gap-1">
              <Link href="/wishlist">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Wishlist"
                  className="relative"
                >
                  <Heart className="h-6 w-6 text-black" />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-black text-white text-[10px] flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </Button>
              </Link>
              <ProfileMenu className="hidden min-[1200px]:block" />
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="h-6 w-6" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
          {/* Mobile and tablet header */}
          <div className="grid min-[1200px]:hidden w-full grid-cols-[1fr_auto_1fr] items-center">
            <div className="flex items-center">
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 p-0"
                  aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                  aria-expanded={isMenuOpen}
                  aria-controls="mobile-navigation"
                >
                  {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
              </SheetTrigger>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 p-0"
                aria-label="Search products"
                onClick={() => {
                  closeMobileMenu(() => setIsDesktopSearchOpen(true));
                }}
              >
                <Search className="h-6 w-6" />
              </Button>
            </div>
            <Link href="/" className="whitespace-nowrap text-center text-lg font-bold uppercase tracking-[2.16px] max-[360px]:text-sm">
              <span className="max-[360px]:hidden">Fashion Haven</span>
              <span className="hidden max-[360px]:inline">F</span>
            </Link>
            <div className="flex items-center justify-end space-x-1 max-[320px]:space-x-0">
              <Link href="/wishlist">
                <Button variant="ghost" size="icon" aria-label="Wishlist" className="h-11 w-11 p-0">
                  <Heart className="h-6 w-6 text-black" />
                </Button>
              </Link>
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative h-11 w-11 p-0">
                  <ShoppingBag className="h-6 w-6" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
        </div>
        {isDesktopSearchOpen && (
          <DesktopSearchPanel onClose={() => setIsDesktopSearchOpen(false)} />
        )}
      </div>
    </header>
    <SheetContent
      side="left"
      className="flex h-[100dvh] w-screen max-w-none flex-col gap-0 overflow-hidden border-0 p-0 sm:max-w-none min-[1200px]:hidden [&>button]:right-4 [&>button]:top-5 [&>button]:flex [&>button]:h-6 [&>button]:w-6 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-none [&>button]:border [&>button]:border-black [&>button]:opacity-100 [&>button]:text-black"
    >
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <div id="mobile-navigation" className="flex h-full flex-col">
            <div className="flex h-16 shrink-0 items-center border-b border-gray-200 px-4 pr-14 md:px-[5%]">
              <Link href="/" onClick={() => closeMobileMenu()} className="text-base font-bold uppercase tracking-[2.16px] text-black">
                Fashion Haven
              </Link>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 pt-4 md:px-[5%]">
            <div className="flex flex-col">
              <nav aria-label="Shop categories" className="space-y-2">
                {mobileCategories.map((category) => (
                  <Link
                    key={category.title}
                    href={category.href}
                    onClick={() => closeMobileMenu()}
                    className="group relative block h-24 overflow-hidden bg-gray-200"
                  >
                    <Image src={category.image} alt="" fill sizes="100vw" className="object-cover object-top" />
                    <span className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />
                    <span className="absolute inset-y-0 left-4 flex items-center text-base font-semibold uppercase tracking-wide text-white">
                      {category.title}
                    </span>
                    <ChevronRight className="absolute right-3 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-black shadow-md backdrop-blur-sm transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
              </nav>
              <nav className="flex flex-col divide-y divide-gray-200 border-b border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsAccountExpanded((expanded) => !expanded)}
                  aria-expanded={isAccountExpanded}
                  aria-controls="mobile-account-links"
                  className="flex min-h-12 w-full items-center justify-between text-left text-sm font-medium uppercase tracking-[1px] hover:text-primary"
                >
                  My Account
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isAccountExpanded ? "rotate-180" : ""}`} />
                </button>
                {isAccountExpanded && (
                  <div id="mobile-account-links" className="flex flex-col border-t border-gray-100 bg-gray-50 px-3">
                    <Link href="/dashboard?tab=overview" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:text-primary">Overview</Link>
                    <Link href="/dashboard?tab=orders" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:text-primary">Order history</Link>
                    <Link href="/dashboard?tab=wishlist" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:text-primary">Wishlist</Link>
                    <Link href="/dashboard?tab=settings" onClick={() => closeMobileMenu()} className="py-3 text-sm uppercase tracking-[0.6px] text-gray-700 hover:text-primary">Settings</Link>
                  </div>
                )}
              </nav>
              <div className="pt-4">
                <h2 className="mb-2 text-sm font-medium uppercase tracking-[1px] text-black">Language and region</h2>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="h-auto justify-start gap-2 px-0 py-1 text-sm font-normal"
                      aria-label={`Country and language: ${currentRegion.name}, ${currentRegion.language}`}
                    >
                      <Image
                        src={selectedRegion === "kh" ? "/flags/khmer-flag.png" : "/flags/uk-flag.png"}
                        alt=""
                        width={18}
                        height={18}
                        className="h-[18px] w-[18px] rounded-full object-cover"
                      />
                      {currentRegion.name} ({currentRegion.language})
                      <ChevronRight className="h-3 w-3 rotate-90" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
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
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="h-auto justify-start px-0 py-1 text-sm font-normal text-black"
                      aria-label={`Currency: ${currency === "USD" ? "USD ($)" : "KHR (\u17db)"}`}
                    >
                      {currency === "USD" ? "USD ($)" : "KHR (\u17db)"}
                      <ChevronRight className="ml-1 h-3 w-3 rotate-90" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuLabel>Currency</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup
                      value={currency}
                      onValueChange={(value) => setCurrency(value as Currency)}
                    >
                      <DropdownMenuRadioItem value="USD">USD ($)</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="KHR">{"KHR (\u17db)"}</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
                </div>
              </div>
            </div>
          </div>
          </div>
    </SheetContent>
    </MobileNavigationSheet>
  );
}
