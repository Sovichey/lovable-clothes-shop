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
              Shipping Information
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Learn about our shipping options, delivery times, and how we get
              your order to you quickly and safely.
            </p>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">
                Free Shipping:
              </span>{" "}
              Enjoy free standard shipping on all orders over $50.
            </div>
          </section>

          {/* Shipping Options */}
          <section id="options">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Shipping Options</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Standard Shipping (5-7 business days)</li>
              <li>Express Shipping (2-3 business days)</li>
              <li>
                Overnight Shipping (1 business day, available in select areas)
              </li>
            </ul>
            <div className="mt-4 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">Note:</span>{" "}
              Shipping options and rates are calculated at checkout based on
              your location.
            </div>
          </section>

          {/* Delivery Times */}
          <section id="delivery">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Delivery Times</h2>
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Order Tracking</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Track your order status anytime from your{" "}
                <Link href="/dashboard" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Shipping FAQ</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  How do I qualify for free shipping?
                </h3>
                <p>
                  All orders over $50 (after discounts) qualify for free
                  standard shipping within the US.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  Can I change my shipping address after placing an order?
                </h3>
                <p>
                  Contact us as soon as possible. If your order hasn't shipped,
                  we'll do our best to update your address.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Need Help?</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <p className="mb-2 font-medium">
                Our customer support team is here to help with any shipping
                questions or concerns.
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
                  <Link
                    href="mailto:support@yourstore.com"
                    className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600"
                  >
                    support@yourstore.com
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Phone:</span>{" "}
                  <Link href="tel:1-800-123-4567" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    1-800-123-4567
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



