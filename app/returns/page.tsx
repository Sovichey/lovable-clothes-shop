"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "how-to-return", label: "How to Return" },
  { id: "refunds", label: "Refunds" },
  { id: "exchanges", label: "Exchanges" },
  { id: "faq", label: "Returns FAQ" },
  { id: "contact", label: "Contact Us" },
];

export default function ReturnsPage() {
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
              Returns & Exchanges
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              We want you to love your purchase! If you're not completely
              satisfied, our hassle-free return and exchange policy makes it
              easy to shop with confidence.
            </p>
            <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded mb-4">
              <span className="font-semibold text-green-700">
                30-Day Returns:
              </span>{" "}
              Return or exchange any item within 30 days of delivery.
            </div>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Items must be unworn, unwashed, and have original tags attached.
              </li>
              <li>Final sale items cannot be returned or exchanged.</li>
              <li>Gift cards are non-refundable.</li>
            </ul>
          </section>

          {/* How to Return */}
          <section id="how-to-return">
            <h2 className="text-2xl font-semibold mb-4">
              How to Return an Item
            </h2>
            <ol className="list-decimal pl-6 space-y-2 text-base">
              <li>
                Visit your{" "}
                <Link href="/dashboard" className="underline">
                  Account Dashboard
                </Link>{" "}
                and select the order you wish to return.
              </li>
              <li>
                Click "Request Return" and follow the instructions to generate
                your prepaid return label.
              </li>
              <li>
                Pack your item(s) securely, including all original packaging and
                tags.
              </li>
              <li>
                Attach the return label and drop off your package at the nearest
                carrier location.
              </li>
              <li>
                You'll receive an email confirmation once your return is
                received and processed.
              </li>
            </ol>
            <div className="mt-4 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
              <span className="font-semibold text-blue-700">Tip:</span> Use the
              original shipping box for easy returns and to help the
              environment.
            </div>
          </section>

          {/* Refunds */}
          <section id="refunds">
            <h2 className="text-2xl font-semibold mb-4">Refunds</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Refunds are issued to your original payment method within 5-7
                business days after we receive your return.
              </li>
              <li>
                Shipping fees are non-refundable unless the return is due to our
                error.
              </li>
              <li>
                You'll receive an email notification when your refund is
                processed.
              </li>
            </ul>
          </section>

          {/* Exchanges */}
          <section id="exchanges">
            <h2 className="text-2xl font-semibold mb-4">Exchanges</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Need a different size or color? Start an exchange from your{" "}
                <Link href="/dashboard" className="underline">
                  Account Dashboard
                </Link>
                .
              </li>
              <li>
                Exchanges are processed as soon as we receive your returned
                item.
              </li>
              <li>
                If the item you want is out of stock, we'll issue a refund
                instead.
              </li>
            </ul>
          </section>

          {/* Returns FAQ */}
          <section id="faq">
            <h2 className="text-2xl font-semibold mb-4">Returns FAQ</h2>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  How long does it take to process a return?
                </h3>
                <p>
                  Returns are typically processed within 3-5 business days after
                  we receive your package.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">Can I return a gift?</h3>
                <p>
                  Yes! Gift returns are eligible for store credit. Please
                  contact our support team for assistance.
                </p>
              </div>
              <div className="bg-muted/50 rounded p-4 text-left">
                <h3 className="font-semibold mb-1">
                  What if my item is damaged or incorrect?
                </h3>
                <p>
                  If you receive a damaged or incorrect item, please contact us
                  within 7 days and we'll make it right.
                </p>
              </div>
            </div>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">Need Help?</h2>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <p className="mb-2 font-medium">
                Our customer support team is here to help with any questions or
                concerns about your return.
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
