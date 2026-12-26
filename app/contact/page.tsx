"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "support", label: "Customer Support" },
  { id: "business", label: "Business Inquiries" },
  { id: "visit", label: "Visit Us" },
  { id: "faq", label: "Contact FAQ" },
  { id: "get-in-touch", label: "Get in Touch" },
];

export default function ContactPage() {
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
            <h1 className="mb-4 text-3xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-4xl">Contact Us</h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              We're here to help! Reach out to us for any questions, feedback,
              or support needs.
            </p>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">
                Customer Care:
              </span>{" "}
              Our team is available 7 days a week.
            </div>
          </section>

          {/* Customer Support */}
          <section id="support">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Customer Support</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Email:{" "}
                <Link href="mailto:support@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                  support@luvc7.com
                </Link>
              </li>
              <li>
                Phone:{" "}
                <Link href="tel:+15551234567" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                  +1 (555) 123-4567
                </Link>
              </li>
              <li>
                Live Chat:{" "}
                <Link href="#" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                  Start a chat
                </Link>
              </li>
            </ul>
          </section>

          {/* Business Inquiries */}
          <section id="business">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Business Inquiries</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Wholesale:{" "}
                <Link href="mailto:wholesale@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                  wholesale@luvc7.com
                </Link>
              </li>
              <li>
                Press:{" "}
                <Link href="mailto:press@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                  press@luvc7.com
                </Link>
              </li>
              <li>
                Collaborations:{" "}
                <Link href="mailto:collab@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                  collab@luvc7.com
                </Link>
              </li>
            </ul>
          </section>

          {/* Visit Us */}
          <section id="visit">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Visit Us</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Address: 123 Fashion Ave, Style City, ST 98765</li>
              <li>Store Hours: Mon-Sat 10am-8pm, Sun 12pm-6pm</li>
              <li>Parking available on site</li>
            </ul>
          </section>

          {/* Contact FAQ */}
          <section id="faq">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Contact FAQ</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  How quickly do you respond to emails?
                </h3>
                <p>We aim to respond to all emails within 24 hours.</p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  Can I visit your store in person?
                </h3>
                <p>
                  Yes! Our flagship store is open 7 days a week. See the Visit
                  Us section for details.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  Do you offer support in other languages?
                </h3>
                <p>
                  Currently, we offer support in English. More languages coming
                  soon!
                </p>
              </div>
            </div>
          </section>

          {/* Get in Touch */}
          <section id="get-in-touch">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Get in Touch</h2>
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
              <Link href="/">Back to Home</Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}



