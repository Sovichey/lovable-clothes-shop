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
        <nav className="hidden lg:block w-64 flex-shrink-0 sticky top-24 self-start">
          <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">On this page</h2>
            <ul className="space-y-2">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className={`block px-2 py-1 rounded transition-colors
                      ${
                        activeId === section.id
                          ? "text-black font-bold"
                          : "text-muted-foreground"
                      }
                      hover:text-black hover:font-bold`}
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
            <h1 className="text-4xl font-bold mb-4 text-primary">
              Frequently Asked Questions
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Find answers to common questions about our products, orders,
              shipping, returns, and more.
            </p>
          </section>

          {/* Ordering */}
          <section id="ordering">
            <h2 className="text-2xl font-semibold mb-4">Ordering</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">How do I place an order?</h3>
                <p>
                  Browse our products, add items to your cart, and proceed to
                  checkout. Follow the prompts to complete your purchase.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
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
            <h2 className="text-2xl font-semibold mb-4">Shipping</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  How much does shipping cost?
                </h3>
                <p>
                  We offer free standard shipping on orders over $50. Shipping
                  rates are calculated at checkout for other orders.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  How can I track my order?
                </h3>
                <p>
                  You'll receive a tracking number by email once your order
                  ships. You can also track your order from your{" "}
                  <Link href="/dashboard" className="underline">
                    Account Dashboard
                  </Link>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* Returns */}
          <section id="returns">
            <h2 className="text-2xl font-semibold mb-4">Returns</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  What is your return policy?
                </h3>
                <p>
                  We accept returns within 30 days of delivery. Items must be
                  unworn, unwashed, and have original tags attached. See our{" "}
                  <Link href="/returns" className="underline">
                    Returns page
                  </Link>{" "}
                  for details.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">How do I start a return?</h3>
                <p>
                  Log in to your{" "}
                  <Link href="/dashboard" className="underline">
                    Account Dashboard
                  </Link>
                  , select your order, and follow the return instructions.
                </p>
              </div>
            </div>
          </section>

          {/* Account */}
          <section id="account">
            <h2 className="text-2xl font-semibold mb-4">Account</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  Do I need an account to order?
                </h3>
                <p>
                  You can check out as a guest, but creating an account lets you
                  track orders, save favorites, and access exclusive offers.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  How do I reset my password?
                </h3>
                <p>
                  Go to the{" "}
                  <Link href="/signin" className="underline">
                    Sign In
                  </Link>{" "}
                  page and click "Forgot password?" to reset your password.
                </p>
              </div>
            </div>
          </section>

          {/* Other Questions */}
          <section id="other">
            <h2 className="text-2xl font-semibold mb-4">Other Questions</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  How do I contact customer service?
                </h3>
                <p>
                  See the Contact Us section below or visit our{" "}
                  <Link href="/contact" className="underline">
                    Contact page
                  </Link>
                  .
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">Do you offer gift cards?</h3>
                <p>
                  Yes! Gift cards are available for purchase on our website.
                </p>
              </div>
            </div>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <p className="mb-2 font-medium">
                Still have questions? Our team is ready to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Live Chat:</span>{" "}
                  <Link href="#" className="underline">
                    Start a chat
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:support@luvc7.com" className="underline">
                    support@luvc7.com
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Phone:</span>{" "}
                  <Link href="tel:+15551234567" className="underline">
                    +1 (555) 123-4567
                  </Link>
                </li>
              </ul>
            </div>
            <Button asChild size="lg">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
