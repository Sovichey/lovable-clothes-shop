"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "responsibilities", label: "User Responsibilities" },
  { id: "purchases", label: "Purchases" },
  { id: "ip", label: "Intellectual Property" },
  { id: "liability", label: "Limitation of Liability" },
  { id: "changes", label: "Changes" },
  { id: "contact", label: "Contact Us" },
];

export default function TermsPage() {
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
              Terms of Service
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Understand the terms and conditions governing your use of our
              services and website.
            </p>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <span className="font-semibold">Agreement:</span> By using our
              website, you agree to these terms and conditions.
            </div>
          </section>

          {/* User Responsibilities */}
          <section id="responsibilities">
            <h2 className="text-2xl font-semibold mb-4">
              User Responsibilities
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Provide accurate and up-to-date information</li>
              <li>Maintain the confidentiality of your account credentials</li>
              <li>Comply with all applicable laws and regulations</li>
            </ul>
          </section>

          {/* Purchases */}
          <section id="purchases">
            <h2 className="text-2xl font-semibold mb-4">Purchases</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                All purchases are subject to product availability and our
                acceptance
              </li>
              <li>We reserve the right to refuse or cancel any order</li>
              <li>
                Prices and promotions are subject to change without notice
              </li>
            </ul>
          </section>

          {/* Intellectual Property */}
          <section id="ip">
            <h2 className="text-2xl font-semibold mb-4">
              Intellectual Property
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                All content, trademarks, and designs are the property of LuvC7
              </li>
              <li>
                You may not use, reproduce, or distribute our content without
                permission
              </li>
            </ul>
          </section>

          {/* Limitation of Liability */}
          <section id="liability">
            <h2 className="text-2xl font-semibold mb-4">
              Limitation of Liability
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                We are not liable for indirect, incidental, or consequential
                damages
              </li>
              <li>
                Our total liability is limited to the amount paid for your
                purchase
              </li>
            </ul>
          </section>

          {/* Changes */}
          <section id="changes">
            <h2 className="text-2xl font-semibold mb-4">Changes to Terms</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                We may update these terms at any time. Changes will be posted on
                this page.
              </li>
              <li>
                Continued use of our website constitutes acceptance of the
                updated terms
              </li>
            </ul>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <p className="mb-2 font-medium">
                Have questions about our terms? Our team is here to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:legal@luvc7.com" className="underline">
                    legal@luvc7.com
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
