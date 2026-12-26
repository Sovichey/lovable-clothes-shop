"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "collection", label: "Data Collection" },
  { id: "use", label: "Use of Information" },
  { id: "cookies", label: "Cookies" },
  { id: "rights", label: "Your Rights" },
  { id: "contact", label: "Contact Us" },
];

export default function PrivacyPage() {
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
              Privacy Policy
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Your privacy is important to us. Learn how we protect your data
              and respect your rights.
            </p>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <span className="font-semibold">Transparency:</span> We are
              committed to clear, honest communication about your data.
            </div>
          </section>

          {/* Data Collection */}
          <section id="collection">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Data Collection</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                We collect information you provide when you create an account,
                place an order, or contact us.
              </li>
              <li>
                We may collect data about your device, browser, and usage
                patterns for analytics.
              </li>
            </ul>
          </section>

          {/* Use of Information */}
          <section id="use">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Use of Information</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>To process orders and provide customer service</li>
              <li>To improve our website and personalize your experience</li>
              <li>
                To send updates, offers, and important notifications (you can
                opt out anytime)
              </li>
            </ul>
          </section>

          {/* Cookies */}
          <section id="cookies">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Cookies</h2>
            <div className="border border-gray-200 bg-gray-50 p-4 mb-4">
              <span className="font-semibold text-[#071F2A]">Cookies:</span> We
              use cookies to enhance your browsing experience and analyze site
              traffic.
            </div>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                You can manage cookie preferences in your browser settings.
              </li>
              <li>
                Some features may not work properly if cookies are disabled.
              </li>
            </ul>
          </section>

          {/* Your Rights */}
          <section id="rights">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Your Rights</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Access, update, or delete your personal information at any time
              </li>
              <li>
                Request a copy of your data or ask questions about our privacy
                practices
              </li>
              <li>
                Contact us to exercise your rights or for more information
              </li>
            </ul>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Contact Us</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <p className="mb-2 font-medium">
                Have privacy questions or requests? Our team is here to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:privacy@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    privacy@luvc7.com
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



