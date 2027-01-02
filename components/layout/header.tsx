"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Search, ShoppingBag, User, Menu, X, Heart, ChevronRight, ChevronDown, Percent, Package, Settings, CreditCard, LogOut, Award } from "lucide-react";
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const regions = [
  { id: "kh", name: "Cambodia", language: "Khmer", flag: "/flags/khmer-flag.png" },
  { id: "uk", name: "United Kingdom", language: "English", flag: "/flags/uk-flag.png" },
];

const mobileCategories = [
  { title: "All Products", href: "/products", image: "/category/allproducts-mobile.png" },
  { title: "Womenswear", href: "/products/women", image: "/category/womenswear-mobile.png" },
  { title: "Menswear", href: "/products/men", image: "/category/menswear-mobile.png" },
  { title: "Accessories", href: "/products/accessories", image: "/category/accessories-mobile.png" },
];

function CollectionMenu({
  title,
  href,
  categories,
  categoryGroups = [],
  searchCategories = false,
  extraLinks = [],
  spotlightName,
  spotlightImage,
  spotlightHref,
}: {
  title: string;
  href: string;
  categories: string[];
  categoryGroups?: { title: string; categories: string[] }[];
  searchCategories?: boolean;
  extraLinks?: { title: string; href: string }[];
  spotlightName: string;
  spotlightImage: string;
  spotlightHref: string;
}) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsOpen(false);
        }
      }}
    >
      <Link
        href={href}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className={`relative inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[1px] transition-colors hover:text-[#071F2A] ${pathname === href ? "text-[#071F2A]" : ""}`}
      >
        {title}
        <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        <span className={`absolute -bottom-1 left-0 h-0.5 bg-[#071F2A] transition-all duration-300 ${pathname === href || isOpen ? "w-full" : "w-0"}`} />
      </Link>
      {isOpen && (
        <div className="absolute left-0 top-full z-50 w-[620px] pt-3">
          <div className="grid grid-cols-[minmax(0,1fr)_210px] gap-6 border border-gray-200 bg-white p-5 text-[#071F2A] shadow-xl">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[1px]">
                {title} categories
              </p>
              {categoryGroups.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                  {categoryGroups.map((group) => (
                    <div key={group.title}>
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[1px] text-gray-500">
                        {group.title}
                      </p>
                      <div className="space-y-2">
                        {group.categories.map((category) => {
                          const query = encodeURIComponent(category.toLowerCase());
                          const categoryHref = searchCategories
                            ? `${href}?search=${query}`
                            : `${href}?category=${query}`;
                          return (
                            <Link
                              key={category}
                              href={categoryHref}
                              onClick={() => setIsOpen(false)}
                              className="block text-sm text-gray-700 transition-colors hover:text-[#071F2A] hover:underline hover:underline-offset-4"
                            >
                              {category}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-5 gap-y-2">
                  {categories.map((category) => {
                  const query = encodeURIComponent(category.toLowerCase());
                  const categoryHref = searchCategories
                    ? `${href}?search=${query}`
                    : `${href}?category=${query}`;
                  return (
                    <Link
                      key={category}
                      href={categoryHref}
                      onClick={() => setIsOpen(false)}
                      className="text-sm text-gray-700 transition-colors hover:text-[#071F2A] hover:underline hover:underline-offset-4"
                    >
                      {category}
                    </Link>
                  );
                  })}
                </div>
              )}
              {extraLinks.length > 0 && (
                <div className="mt-4 border-t border-gray-200 pt-3">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[1px] text-gray-500">
                    Featured &amp; more
                  </p>
                  <div className="grid grid-cols-2 gap-x-5 gap-y-2">
                    {extraLinks.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className="text-sm text-gray-700 transition-colors hover:text-[#071F2A] hover:underline hover:underline-offset-4"
                      >
                        {item.title}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <Link
                href={href}
                onClick={() => setIsOpen(false)}
                className="mt-4 inline-block border-t border-gray-200 pt-3 text-xs font-bold uppercase tracking-[1px] text-[#071F2A] underline underline-offset-4"
              >
                Shop all {title}
              </Link>
            </div>
            <div className="border-l border-gray-200 pl-5">
              <Link
                href={spotlightHref}
                onClick={() => setIsOpen(false)}
                className="group block"
              >
                <div className="relative h-48 overflow-hidden bg-white">
                  <Image
                    src={spotlightImage}
                    alt={spotlightName}
                    fill
                    sizes="210px"
                    className={`object-contain transition-transform duration-300 group-hover:scale-105 ${spotlightName === "Leather Wallet" ? "p-6" : ""}`}
                    unoptimized
                  />
                </div>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[1.5px] text-gray-500">
                  Spotlight on
                </p>
                <p className="mt-1 text-sm font-semibold uppercase tracking-wide">
                  {spotlightName}
                </p>
              </Link>
              <Button
                asChild
                className="mt-3 h-9 w-full rounded-none bg-[#071F2A] text-[10px] font-bold uppercase tracking-[1px] text-white hover:bg-[#071F2A]/90"
              >
                <Link href={spotlightHref} onClick={() => setIsOpen(false)}>
                  Shop now
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("/avatars/a1.png");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateAvatar = () => {
      setAvatarUrl(window.localStorage.getItem("fashion-haven-profile-avatar") || "/avatars/a1.png");
    };
    updateAvatar();
    window.addEventListener("profile-avatar-change", updateAvatar);
    window.addEventListener("storage", updateAvatar);
    return () => {
      window.removeEventListener("profile-avatar-change", updateAvatar);
      window.removeEventListener("storage", updateAvatar);
    };
  }, []);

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
        className="h-10 w-auto gap-2 rounded-none px-2"
        aria-label="Go to account overview"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => router.push("/dashboard?tab=overview")}
        onFocus={() => setIsOpen(true)}
      >
        <Image
          src={avatarUrl}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 rounded-full border border-gray-200 object-cover object-top"
          unoptimized
        />
        <ChevronDown className={`h-4 w-4 text-[#071F2A] transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </Button>
      {isOpen && (
        <div className="absolute right-0 top-full z-[70] w-64 pt-2">
        <div role="menu" aria-label="Account navigation" className="animate-in fade-in-0 slide-in-from-top-2 duration-200 border border-gray-200 bg-white py-2 text-left shadow-xl">
          <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">My Account</p>
          <Link href="/dashboard?tab=overview" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 border-l-2 border-transparent px-4 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 transition-colors hover:border-[#071F2A] hover:bg-gray-50 hover:text-[#071F2A] focus-visible:border-[#071F2A] focus-visible:outline-none">
            <User className="h-4 w-4" /> Overview
          </Link>
          <Link href="/dashboard?tab=membership" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 border-l-2 border-transparent px-4 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 transition-colors hover:border-[#071F2A] hover:bg-gray-50 hover:text-[#071F2A] focus-visible:border-[#071F2A] focus-visible:outline-none">
            <Award className="h-4 w-4" /> Membership
          </Link>
          <div className="my-1 border-t border-gray-200" />
          <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">My Shop</p>
          <Link href="/dashboard?tab=orders" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 border-l-2 border-transparent px-4 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 transition-colors hover:border-[#071F2A] hover:bg-gray-50 hover:text-[#071F2A] focus-visible:border-[#071F2A] focus-visible:outline-none">
            <Package className="h-4 w-4" /> Order history
          </Link>
          <div className="my-1 border-t border-gray-200" />
          <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">Settings</p>
          <Link href="/dashboard?tab=saved-details" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 border-l-2 border-transparent px-4 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 transition-colors hover:border-[#071F2A] hover:bg-gray-50 hover:text-[#071F2A] focus-visible:border-[#071F2A] focus-visible:outline-none">
            <CreditCard className="h-4 w-4" /> Saved Details
          </Link>
          <Link href="/dashboard?tab=settings" onClick={closeMenu} role="menuitem" className="flex items-center gap-3 border-l-2 border-transparent px-4 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 transition-colors hover:border-[#071F2A] hover:bg-gray-50 hover:text-[#071F2A] focus-visible:border-[#071F2A] focus-visible:outline-none">
            <Settings className="h-4 w-4" /> Account Settings
          </Link>
        </div>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const router = useRouter();
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [isDesktopRegionOpen, setIsDesktopRegionOpen] = useState(false);
  const desktopRegionRef = useRef<HTMLDivElement>(null);
  const [isAccountExpanded, setIsAccountExpanded] = useState(true);
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState("kh");
  const { currency, setCurrency } = useCurrency();
  const currentRegion = regions.find((region) => region.id === selectedRegion)!;

  useEffect(() => {
    const syncRegion = () => {
      const savedRegion = window.localStorage.getItem("store-region");
      if (savedRegion === "kh" || savedRegion === "uk") setSelectedRegion(savedRegion);
    };
    syncRegion();
    window.addEventListener("store-region-change", syncRegion);
    window.addEventListener("storage", syncRegion);
    return () => {
      window.removeEventListener("store-region-change", syncRegion);
      window.removeEventListener("storage", syncRegion);
    };
  }, []);

  const changeSelectedRegion = (region: string) => {
    if (region !== "kh" && region !== "uk") return;
    setSelectedRegion(region);
    window.localStorage.setItem("store-region", region);
    window.dispatchEvent(new Event("store-region-change"));
  };

  useEffect(() => {
    const updateHeaderPosition = () => setIsScrolled(window.scrollY > 32);
    updateHeaderPosition();
    window.addEventListener("scroll", updateHeaderPosition, { passive: true });
    return () => window.removeEventListener("scroll", updateHeaderPosition);
  }, []);

  useEffect(() => {
    if (!isDesktopRegionOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!desktopRegionRef.current?.contains(event.target as Node)) {
        setIsDesktopRegionOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDesktopRegionOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isDesktopRegionOpen]);

  const closeMobileMenu = (afterClose?: () => void) => {
    setIsMenuOpen(false);
    afterClose?.();
  };

  return (
    <MobileNavigationSheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
    {isScrolled && <div aria-hidden="true" className="h-16 w-full" />}
    <header className={`${isScrolled ? "fixed inset-x-0 top-0" : "relative w-full"} ${isMenuOpen ? "z-40" : "z-[100]"} border-b bg-background`}>
      <div className="px-4 max-[360px]:px-0 md:mx-[5%]">
        <div className="flex h-16 items-center justify-between relative">
          {/* Left: Nav Links (desktop only) */}
          <nav className="hidden min-[1200px]:flex items-center space-x-4 min-[1200px]:space-x-8">
            <CollectionMenu
              title="All Products"
              href="/products"
              categories={["Men", "Women", "Accessories", "Dresses", "Tops", "Shoes", "Bags"]}
              spotlightName="Women's Trench Coat"
              spotlightImage="/products/women/Women's-Trench-Coat.jpg"
              spotlightHref="/products/womens-trench-coat"
              extraLinks={[
                { title: "Featured Products", href: "/products?sort=featured" },
                { title: "Latest Drops", href: "/products?sort=newest" },
                { title: "Best Sellers", href: "/products?sort=best-sellers" },
                { title: "Special Discounts", href: "/discounts" },
              ]}
            />
            <CollectionMenu
              title="Men"
              href="/products/men"
              categories={[]}
              categoryGroups={[
                { title: "Tops", categories: ["T-Shirt", "Hoodie", "Polo Shirt", "Dress Shirt", "Wool Sweater"] },
                { title: "Bottoms & Outerwear", categories: ["Pants", "Sweatpants", "Denim Jacket"] },
                { title: "Shoes", categories: ["Sneakers", "Leather Boots"] },
              ]}
              searchCategories
              spotlightName="Men's Denim Jacket"
              spotlightImage="/products/men/mens-denim-jacket.png"
              spotlightHref="/products/mens-denim-jacket"
            />
            <CollectionMenu
              title="Women"
              href="/products/women"
              categories={[]}
              categoryGroups={[
                { title: "Dresses & Tops", categories: ["Dress", "Blouse", "Wrap Top"] },
                { title: "Clothing", categories: ["Skirt", "Blazer", "Jeans", "Trench Coat"] },
                { title: "Shoes & Accessories", categories: ["Boots", "Cashmere Scarf"] },
              ]}
              spotlightName="Women's Blazer"
              spotlightImage="/products/women/Women's-Blazer.jpg"
              spotlightHref="/products/womens-blazer"
            />
            <CollectionMenu
              title="Accessories"
              href="/products/accessories"
              categories={[]}
              categoryGroups={[
                { title: "Bags", categories: ["Bag", "Backpack", "Wallet"] },
                { title: "Accessories", categories: ["Cap", "Belt", "Sunglasses", "Scarf", "Watch", "Tie", "Phone Case"] },
              ]}
              spotlightName="Leather Wallet"
              spotlightImage="/products/accessories/leather-wallet.png"
              spotlightHref="/products/leather-wallet"
            />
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
            <div ref={desktopRegionRef} className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Country and language: ${currentRegion.name}, ${currentRegion.language}`}
                  title={`${currentRegion.name} · ${currentRegion.language}`}
                  className="h-9 w-9 shrink-0 rounded-full p-0"
                  aria-haspopup="menu"
                  aria-expanded={isDesktopRegionOpen}
                  onClick={() => setIsDesktopRegionOpen((open) => !open)}
                >
                  <Image
                    src={currentRegion.flag}
                    alt={`${currentRegion.name} flag`}
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                </Button>
              {isDesktopRegionOpen && (
                <div role="menu" aria-label="Country, language, and currency" className="absolute right-0 top-full z-[110] mt-2 w-72 border border-gray-200 bg-white p-2 text-[#071F2A] shadow-xl">
                  <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Country / Language</p>
                  {regions.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selectedRegion === region.id}
                      onClick={() => {
                        changeSelectedRegion(region.id);
                        setIsDesktopRegionOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-2 py-2 text-left text-sm hover:bg-gray-100"
                    >
                      <Image aria-hidden="true" src={region.flag} alt="" width={24} height={24} className="h-5 w-5 shrink-0 rounded-full object-cover" />
                      <span className="whitespace-nowrap">{region.name}</span>
                      <span className="ml-auto text-xs text-gray-500">{region.language}</span>
                    </button>
                  ))}
                  <div className="my-2 border-t border-gray-200" />
                  <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Currency</p>
                  {(["USD", "KHR"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="menuitemradio"
                      aria-checked={currency === option}
                      onClick={() => {
                        setCurrency(option);
                        setIsDesktopRegionOpen(false);
                      }}
                      className="flex w-full items-center justify-between px-2 py-2 text-left text-sm hover:bg-gray-100"
                    >
                      {option === "USD" ? "USD ($)" : "KHR (៛)"}
                      {currency === option && <span aria-hidden="true">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open product search"
              onClick={() => setIsDesktopSearchOpen(true)}
            >
              <Search className="h-5 w-5 text-[#071F2A]" />
            </Button>
            <div className="flex items-center gap-3">
              <Link href="/wishlist">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Wishlist"
                  className="relative"
                >
                  <Heart className="h-6 w-6 text-[#071F2A]" />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#071F2A] text-white text-[10px] flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </Button>
              </Link>
              <Button
                asChild
                variant="outline"
                className="group relative h-10 rounded-none border border-[#071F2A] bg-white px-3 text-xs font-semibold uppercase tracking-[0.6px] text-[#071F2A] transition-colors hover:!bg-[#071F2A] hover:!text-white"
              >
                <Link href="/cart" aria-label={`My Cart, ${itemCount} items`}>
                  <span>My Cart</span>
                  <ShoppingBag className="h-5 w-5 fill-none stroke-[#071F2A] transition-colors group-hover:stroke-white" strokeWidth={1.7} />
                  {itemCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#071F2A] px-1 text-[10px] text-white">
                      {itemCount}
                    </span>
                  )}
                </Link>
              </Button>
              <span aria-hidden="true" className="mx-1 h-6 w-px bg-gray-300" />
              <ProfileMenu className="hidden min-[1200px]:block min-[1200px]:translate-y-1" />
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
            <Link href="/" className="whitespace-nowrap text-center text-lg font-bold uppercase tracking-[2.16px] max-[360px]:text-[15px]">
              Fashion Haven
            </Link>
            <div className="flex items-center justify-end space-x-1 max-[320px]:space-x-0">
              <Link href="/wishlist">
                <Button variant="ghost" size="icon" aria-label="Wishlist" className="h-11 w-11 p-0">
                  <Heart className="h-6 w-6 text-[#071F2A]" />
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
      className="flex h-[100dvh] w-screen max-w-none flex-col gap-0 overflow-hidden border-0 p-0 sm:max-w-none min-[1200px]:hidden [&>button]:right-4 [&>button]:top-3 [&>button]:flex [&>button]:h-10 [&>button]:w-10 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-none [&>button]:border-0 [&>button]:p-2 [&>button]:opacity-100 [&>button]:text-[#071F2A] [&>button>svg]:h-6 [&>button>svg]:w-6"
    >
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <div id="mobile-navigation" className="flex h-full flex-col">
            <div className="flex h-16 shrink-0 items-center border-b border-gray-200 px-4 pr-14 md:px-[5%]">
              <Link href="/" onClick={() => closeMobileMenu()} className="text-base font-bold uppercase tracking-[2.16px] text-[#071F2A]">
                Fashion Haven
              </Link>
            </div>
            <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain px-2 pb-4 pt-4 [webkit-overflow-scrolling:touch] md:px-[5%]">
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
                    <span className="absolute inset-0 bg-gradient-to-r from-[#071F2A]/55 via-[#071F2A]/20 to-transparent" />
                    <span className="absolute inset-y-0 left-4 flex items-center text-base font-semibold uppercase tracking-wide text-white">
                      {category.title}
                    </span>
                    <ChevronRight className="absolute right-3 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-[#071F2A] shadow-md backdrop-blur-sm transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
              </nav>
              <Button
                asChild
                className="mt-3 h-12 w-full justify-between rounded-none bg-[#841b2a] px-4 text-sm font-semibold uppercase tracking-[1px] text-white transition-opacity hover:opacity-90"
                style={{
                  backgroundImage:
                    "radial-gradient(ellipse at 25% 18%, rgba(205, 91, 77, 0.58), transparent 44%), radial-gradient(ellipse at 82% 86%, rgba(59, 9, 24, 0.2), transparent 56%), linear-gradient(135deg, #9c2936 0%, #8a2030 54%, #7b1d2c 100%)",
                }}
              >
                <Link href="/discounts" onClick={() => closeMobileMenu()}>
                  Special Discounts
                  <Percent className="h-5 w-5" />
                </Link>
              </Button>
              <nav className="mt-4 flex flex-col border border-gray-200 px-3">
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
                    <Link href="/dashboard?tab=overview" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 hover:text-[#071F2A]">Overview</Link>
                    <Link href="/dashboard?tab=membership" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 hover:text-[#071F2A]">Membership</Link>
                    <Link href="/dashboard?tab=orders" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 hover:text-[#071F2A]">Order history</Link>
                    <Link href="/dashboard?tab=saved-details" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 hover:text-[#071F2A]">Saved Details</Link>
                    <Link href="/dashboard?tab=settings" onClick={() => closeMobileMenu()} className="border-b border-gray-200 py-3 text-xs font-medium uppercase tracking-[0.8px] text-gray-700 hover:text-[#071F2A]">Account Settings</Link>
                    <button type="button" onClick={() => closeMobileMenu(() => setIsSignOutDialogOpen(true))} className="flex items-center gap-2 py-3 text-left text-xs font-medium uppercase tracking-[0.8px] text-gray-500 hover:text-[#071F2A]">
                      <LogOut aria-hidden="true" className="h-4 w-4" />Sign Out
                    </button>
                  </div>
                )}
              </nav>
              <div className="mt-4 border border-gray-200 px-3">
                <h2 className="py-3 text-sm font-medium uppercase tracking-[1px] text-[#071F2A]">Language &amp; Region</h2>
                <div className="border-t border-gray-100">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="h-14 w-full justify-between rounded-none border-0 border-b border-gray-100 bg-white px-0 text-[#071F2A] hover:bg-gray-50"
                      aria-label={`Country and language: ${currentRegion.name}, ${currentRegion.language}`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Image
                          src={currentRegion.flag}
                          alt=""
                          width={24}
                          height={24}
                          className="h-6 w-6 shrink-0 rounded-full object-cover"
                        />
                        <span className="min-w-0 text-left">
                          <span className="block text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">Country / Language</span>
                          <span className="block truncate text-sm font-medium">{currentRegion.name} · {currentRegion.language}</span>
                        </span>
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="z-[130] w-[calc(100vw-2rem)] max-w-sm">
                    <DropdownMenuLabel>Country / Language</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup
                      value={selectedRegion}
                      onValueChange={changeSelectedRegion}
                    >
                      {regions.map((region) => (
                        <DropdownMenuRadioItem key={region.id} value={region.id}>
                          <Image aria-hidden="true" src={region.flag} alt="" width={24} height={24} className="h-5 w-5 shrink-0 rounded-full object-cover" />
                          <span className="whitespace-nowrap">{region.name}</span>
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
                      className="h-14 w-full justify-between rounded-none border-0 bg-white px-0 text-[#071F2A] hover:bg-gray-50"
                      aria-label={`Currency: ${currency === "USD" ? "USD ($)" : "KHR (\u17db)"}`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-gray-300 text-[10px] font-bold">{currency === "USD" ? "$" : "\u17db"}</span>
                        <span className="min-w-0 text-left">
                          <span className="block text-[10px] font-semibold uppercase tracking-[1px] text-gray-500">Currency</span>
                          <span className="block text-sm font-medium">{currency === "USD" ? "USD ($)" : "KHR (\u17db)"}</span>
                        </span>
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="z-[130] w-[calc(100vw-2rem)] max-w-sm">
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
    </MobileNavigationSheet>
  );
}
