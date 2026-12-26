"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "ordering", label: "Ordering" },
  { id: "shipping", label: "Shipping" },
  { id: "returns", label: "Returns" },
  { id: "account", label: "Account" },
  { id: "other", label: "Other Questions" },
  { id: "contact", label: "Contact Us" },
];

export default function FAQPage() {
  // Scrollspy logic
  const [activeId, setActiveId] = useState(sections[0].id);

  useEffect(() => {
    const handleScroll = () => {
      let found = sections[0].id;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) {
            found = section.id;
          }
        }
      }
      setActiveId(found);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative bg-white min-h-screen">
      <div className="container mx-auto px-4 py-12 max-w-5xl flex flex-col lg:flex-row gap-12">
        {/* Sidebar Navigation (desktop only) */}
        <nav className="sticky top-16 z-30 hidden w-full flex-shrink-0 self-start lg:top-24 lg:block lg:w-64">
          <div className="border border-gray-200 bg-white p-3 sm:p-4 lg:p-6">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[1px] text-[#071F2A] sm:mb-3 lg:mb-4">On this page</h2>
            <ul className="-mx-1 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:block lg:space-y-2 lg:overflow-visible">
              {sections.map((section) => (
                <li key={section.id} className="shrink-0 lg:shrink">
                  <a
                    href={`#${section.id}`}
                    aria-current={activeId === section.id ? "location" : undefined}
                    className={`block whitespace-nowrap border-b-2 border-transparent px-3 py-2 transition-colors lg:border-b-0 lg:border-l-2
                      ${
                        activeId === section.id
                          ? "border-[#071F2A] bg-gray-50 text-[#071F2A] font-bold lg:border-l-[#071F2A]"
                          : "border-transparent text-gray-500 lg:border-l-transparent"
                      }
                      hover:text-[#071F2A] hover:font-bold`}
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <div className="flex-1 w-full space-y-12">
          {/* Overview */}
          <section id="overview">
            <h1 className="mb-4 text-3xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-4xl">
              Frequently Asked Questions
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Find answers to common questions about our products, orders,
              shipping, returns, and more.
            </p>
          </section>

          {/* Ordering */}
          <section id="ordering">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Ordering</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">How do I place an order?</h3>
                <p>
                  Browse our products, add items to your cart, and proceed to
                  checkout. Follow the prompts to complete your purchase.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  Can I change or cancel my order?
                </h3>
                <p>
                  Contact us as soon as possible. If your order hasn't shipped,
                  we'll do our best to accommodate changes or cancellations.
                </p>
              </div>
            </div>
          </section>

          {/* Shipping */}
          <section id="shipping">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Shipping</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  How much does shipping cost?
                </h3>
                <p>
                  We offer free standard shipping on orders over $50. Shipping
                  rates are calculated at checkout for other orders.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  How can I track my order?
                </h3>
                <p>
                  You'll receive a tracking number by email once your order
                  ships. You can also track your order from your{" "}
                  <Link href="/dashboard" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    Account Dashboard
                  </Link>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* Returns */}
          <section id="returns">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Returns</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  What is your return policy?
                </h3>
                <p>
                  We accept returns within 30 days of delivery. Items must be
                  unworn, unwashed, and have original tags attached. See our{" "}
                  <Link href="/returns" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    Returns page
                  </Link>{" "}
                  for details.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">How do I start a return?</h3>
                <p>
                  Log in to your{" "}
                  <Link href="/dashboard" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    Account Dashboard
                  </Link>
                  , select your order, and follow the return instructions.
                </p>
              </div>
            </div>
          </section>

          {/* Account */}
          <section id="account">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Account</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  Do I need an account to order?
                </h3>
                <p>
                  You can check out as a guest, but creating an account lets you
                  track orders, save favorites, and access exclusive offers.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  How do I reset my password?
                </h3>
                <p>
                  Go to the{" "}
                  <Link href="/signin" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    Sign In
                  </Link>{" "}
                  page and click "Forgot password?" to reset your password.
                </p>
              </div>
            </div>
          </section>

          {/* Other Questions */}
          <section id="other">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Other Questions</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  How do I contact customer service?
                </h3>
                <p>
                  See the Contact Us section below or visit our{" "}
                  <Link href="/contact" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    Contact page
                  </Link>
                  .
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">Do you offer gift cards?</h3>
                <p>
                  Yes! Gift cards are available for purchase on our website.
                </p>
              </div>
            </div>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Contact Us</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <p className="mb-2 font-medium">
                Still have questions? Our team is ready to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Live Chat:</span>{" "}
                  <Link href="#" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    Start a chat
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:support@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    support@luvc7.com
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Phone:</span>{" "}
                  <Link href="tel:+15551234567" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    +1 (555) 123-4567
                  </Link>
                </li>
              </ul>
            </div>
            <Button asChild size="lg" className="rounded-none border border-[#071F2A] bg-[#071F2A] text-xs font-bold tracking-wide text-white transition hover:bg-transparent hover:text-[#071F2A]">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}



