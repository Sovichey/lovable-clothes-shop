"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/about": "About",
  "/careers": "Careers",
  "/cart": "Cart",
  "/checkout": "Checkout",
  "/contact": "Contact",
  "/dashboard": "My Account",
  "/faq": "FAQ",
  "/privacy": "Privacy",
  "/products": "All Products",
  "/products/accessories": "Accessories",
  "/products/men": "Men",
  "/products/women": "Women",
  "/returns": "Returns",
  "/search": "Search",
  "/shipping": "Shipping",
  "/signin": "Sign In",
  "/size-guide": "Size Guide",
  "/terms": "Terms",
  "/wishlist": "Wishlist",
};

function titleFromPath(pathname: string) {
  if (pathname === "/") return "Fashion Haven";

  const knownTitle = pageTitles[pathname];
  if (knownTitle) return `Fashion Haven | ${knownTitle}`;

  const slug = pathname.split("/").filter(Boolean).at(-1) || "";
  const pageName = slug
    .replace(/^womens-/, "women's-")
    .replace(/^mens-/, "men's-")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return pageName ? `Fashion Haven | ${pageName}` : "Fashion Haven";
}

export function PageTitle() {
  const pathname = usePathname();

  useEffect(() => {
    document.title = titleFromPath(pathname);
    document.body.classList.toggle("non-home-route", pathname !== "/");
  }, [pathname]);

  return null;
}
