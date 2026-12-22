"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "options", label: "Shipping Options" },
  { id: "delivery", label: "Delivery Times" },
  { id: "tracking", label: "Tracking" },
  { id: "international", label: "International Shipping" },
  { id: "faq", label: "Shipping FAQ" },
  { id: "contact", label: "Contact Us" },
];

export default function ShippingPage() {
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
              Shipping Information
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Learn about our shipping options, delivery times, and how we get
              your order to you quickly and safely.
            </p>
            <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded mb-4">
              <span className="font-semibold text-green-700">
                Free Shipping:
              </span>{" "}
              Enjoy free standard shipping on all orders over $50.
            </div>
          </section>

          {/* Shipping Options */}
          <section id="options">
            <h2 className="text-2xl font-semibold mb-4">Shipping Options</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Standard Shipping (5-7 business days)</li>
              <li>Express Shipping (2-3 business days)</li>
              <li>
                Overnight Shipping (1 business day, available in select areas)
              </li>
            </ul>
            <div className="mt-4 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
              <span className="font-semibold text-blue-700">Note:</span>{" "}
              Shipping options and rates are calculated at checkout based on
              your location.
            </div>
          </section>

          {/* Delivery Times */}
          <section id="delivery">
            <h2 className="text-2xl font-semibold mb-4">Delivery Times</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Orders are processed within 1-2 business days.</li>
              <li>
                Delivery times are estimates and may vary due to carrier delays
                or holidays.
              </li>
              <li>
                You will receive a tracking number as soon as your order ships.
              </li>
            </ul>
          </section>

          {/* Tracking */}
          <section id="tracking">
            <h2 className="text-2xl font-semibold mb-4">Order Tracking</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Track your order status anytime from your{" "}
                <Link href="/dashboard" className="underline">
                  Account Dashboard
                </Link>
                .
              </li>
              <li>
                You'll also receive email updates with tracking information.
              </li>
              <li>
                If you have questions about your shipment, contact our support
                team.
              </li>
            </ul>
          </section>

          {/* International Shipping */}
          <section id="international">
            <h2 className="text-2xl font-semibold mb-4">
              International Shipping
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>We ship to most countries worldwide.</li>
              <li>
                International shipping rates and delivery times vary by
                destination.
              </li>
              <li>
                Customs duties and taxes are the responsibility of the
                recipient.
              </li>
            </ul>
          </section>

          {/* Shipping FAQ */}
          <section id="faq">
            <h2 className="text-2xl font-semibold mb-4">Shipping FAQ</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  How do I qualify for free shipping?
                </h3>
                <p>
                  All orders over $50 (after discounts) qualify for free
                  standard shipping within the US.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  Can I change my shipping address after placing an order?
                </h3>
                <p>
                  Contact us as soon as possible. If your order hasn't shipped,
                  we'll do our best to update your address.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  Do you ship internationally?
                </h3>
                <p>
                  Yes! We ship to most countries. International rates and
                  delivery times apply.
                </p>
              </div>
            </div>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">Need Help?</h2>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <p className="mb-2 font-medium">
                Our customer support team is here to help with any shipping
                questions or concerns.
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
                  <Link
                    href="mailto:support@yourstore.com"
                    className="underline"
                  >
                    support@yourstore.com
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Phone:</span>{" "}
                  <Link href="tel:1-800-123-4567" className="underline">
                    1-800-123-4567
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
