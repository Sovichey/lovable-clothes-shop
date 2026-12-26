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
              Terms of Service
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Understand the terms and conditions governing your use of our
              services and website.
            </p>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <span className="font-semibold">Agreement:</span> By using our
              website, you agree to these terms and conditions.
            </div>
          </section>

          {/* User Responsibilities */}
          <section id="responsibilities">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Purchases</h2>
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Changes to Terms</h2>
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Contact Us</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <p className="mb-2 font-medium">
                Have questions about our terms? Our team is here to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:legal@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    legal@luvc7.com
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



