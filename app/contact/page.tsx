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
            <h1 className="text-4xl font-bold mb-4 text-primary">Contact Us</h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              We're here to help! Reach out to us for any questions, feedback,
              or support needs.
            </p>
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded mb-4">
              <span className="font-semibold text-blue-700">
                Customer Care:
              </span>{" "}
              Our team is available 7 days a week.
            </div>
          </section>

          {/* Customer Support */}
          <section id="support">
            <h2 className="text-2xl font-semibold mb-4">Customer Support</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Email:{" "}
                <Link href="mailto:support@luvc7.com" className="underline">
                  support@luvc7.com
                </Link>
              </li>
              <li>
                Phone:{" "}
                <Link href="tel:+15551234567" className="underline">
                  +1 (555) 123-4567
                </Link>
              </li>
              <li>
                Live Chat:{" "}
                <Link href="#" className="underline">
                  Start a chat
                </Link>
              </li>
            </ul>
          </section>

          {/* Business Inquiries */}
          <section id="business">
            <h2 className="text-2xl font-semibold mb-4">Business Inquiries</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Wholesale:{" "}
                <Link href="mailto:wholesale@luvc7.com" className="underline">
                  wholesale@luvc7.com
                </Link>
              </li>
              <li>
                Press:{" "}
                <Link href="mailto:press@luvc7.com" className="underline">
                  press@luvc7.com
                </Link>
              </li>
              <li>
                Collaborations:{" "}
                <Link href="mailto:collab@luvc7.com" className="underline">
                  collab@luvc7.com
                </Link>
              </li>
            </ul>
          </section>

          {/* Visit Us */}
          <section id="visit">
            <h2 className="text-2xl font-semibold mb-4">Visit Us</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Address: 123 Fashion Ave, Style City, ST 98765</li>
              <li>Store Hours: Mon-Sat 10am-8pm, Sun 12pm-6pm</li>
              <li>Parking available on site</li>
            </ul>
          </section>

          {/* Contact FAQ */}
          <section id="faq">
            <h2 className="text-2xl font-semibold mb-4">Contact FAQ</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  How quickly do you respond to emails?
                </h3>
                <p>We aim to respond to all emails within 24 hours.</p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  Can I visit your store in person?
                </h3>
                <p>
                  Yes! Our flagship store is open 7 days a week. See the Visit
                  Us section for details.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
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
            <h2 className="text-2xl font-semibold mb-4">Get in Touch</h2>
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
              <Link href="/">Back to Home</Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
