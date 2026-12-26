"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const pageLabels: Record<string, string> = {
  about: "About",
  careers: "Careers",
  cart: "Cart",
  checkout: "Checkout",
  contact: "Contact",
  faq: "FAQ",
  privacy: "Privacy Policy",
  returns: "Returns",
  search: "Search",
  shipping: "Shipping",
  signin: "Sign In",
  "size-guide": "Size Guide",
  terms: "Terms & Conditions",
  wishlist: "Wishlist",
};

const productCategoryLabels: Record<string, string> = {
  accessories: "Accessories",
  men: "Men's Collection",
  women: "Women's Collection",
};

const productTypeLabels: Record<string, string> = {
  bag: "Bags",
  shoes: "Shoes",
  tops: "Tops",
};

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function SiteBreadcrumb() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (!pathname || pathname === "/") return null;

  const segments = pathname.split("/").filter(Boolean);
  const categoryQuery = searchParams.get("category");
  const searchQuery = searchParams.get("search");
  const items: BreadcrumbItem[] = [{ label: "Home", href: "/" }];

  if (segments[0] === "products") {
    if (segments.length === 1) {
      items.push({ label: "All Products", href: "/products" });
      const categoryLabel = categoryQuery
        ? productCategoryLabels[categoryQuery] ||
          productTypeLabels[categoryQuery] ||
          ""
        : "";
      const currentLabel = categoryLabel || (searchQuery ? "Search Results" : "All Products");

      if (currentLabel !== "All Products") {
        items.push({ label: currentLabel });
      } else {
        items[items.length - 1] = { label: "All Products" };
      }
    } else if (segments.length === 2 && productCategoryLabels[segments[1]]) {
      const categoryLabel = productCategoryLabels[segments[1]];
      items.push({ label: categoryLabel, href: `/products/${segments[1]}` });

      if (categoryQuery === "dress") items.push({ label: "Dresses" });
      else if (categoryQuery === "bag") items.push({ label: "Bags" });
      else items[items.length - 1] = { label: categoryLabel };
    } else {
      return null;
    }
  } else if (segments[0] === "dashboard") {
    items.push({ label: "Dashboard", href: "/dashboard" });
    const tabLabels: Record<string, string> = {
      orders: "Orders",
      overview: "Overview",
      settings: "Settings",
      wishlist: "Wishlist",
    };
    const tab = searchParams.get("tab");
    if (tab && tab !== "overview" && tabLabels[tab]) {
      items.push({ label: tabLabels[tab] });
    } else {
      items[items.length - 1] = { label: "Dashboard" };
    }
  } else if (segments[0] === "checkout") {
    items.push({ label: "Cart", href: "/cart" });
    items.push({ label: "Checkout" });
  } else {
    const label = pageLabels[segments[0]];
    if (!label) return null;
    items.push({ label });
  }

  return (
    <nav aria-label="Breadcrumb" className="box-border w-full px-4 py-3 md:mx-[5%] md:w-[90%]">
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-2">
            {index > 0 && <span aria-hidden="true">›</span>}
            {item.href ? (
              <Link href={item.href} className="shrink-0 hover:text-[#071F2A]">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="min-w-0 truncate font-medium text-[#071F2A]">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
