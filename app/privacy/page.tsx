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
              Privacy Policy
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Your privacy is important to us. Learn how we protect your data
              and respect your rights.
            </p>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <span className="font-semibold">Transparency:</span> We are
              committed to clear, honest communication about your data.
            </div>
          </section>

          {/* Data Collection */}
          <section id="collection">
            <h2 className="text-2xl font-semibold mb-4">Data Collection</h2>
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
            <h2 className="text-2xl font-semibold mb-4">Use of Information</h2>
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
            <h2 className="text-2xl font-semibold mb-4">Cookies</h2>
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded mb-4">
              <span className="font-semibold text-blue-700">Cookies:</span> We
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
            <h2 className="text-2xl font-semibold mb-4">Your Rights</h2>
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
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <p className="mb-2 font-medium">
                Have privacy questions or requests? Our team is here to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:privacy@luvc7.com" className="underline">
                    privacy@luvc7.com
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
