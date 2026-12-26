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
              Returns & Exchanges
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              We want you to love your purchase! If you're not completely
              satisfied, our hassle-free return and exchange policy makes it
              easy to shop with confidence.
            </p>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
              How to Return an Item
            </h2>
            <ol className="list-decimal pl-6 space-y-2 text-base">
              <li>
                Visit your{" "}
                <Link href="/dashboard" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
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
            <div className="mt-4 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">Tip:</span> Use the
              original shipping box for easy returns and to help the
              environment.
            </div>
          </section>

          {/* Refunds */}
          <section id="refunds">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Refunds</h2>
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Exchanges</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Need a different size or color? Start an exchange from your{" "}
                <Link href="/dashboard" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Returns FAQ</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
                  How long does it take to process a return?
                </h3>
                <p>
                  Returns are typically processed within 3-5 business days after
                  we receive your package.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">Can I return a gift?</h3>
                <p>
                  Yes! Gift returns are eligible for store credit. Please
                  contact our support team for assistance.
                </p>
              </div>
              <div className="border border-gray-200 bg-gray-50 p-4 text-left">
                <h3 className="font-semibold mb-1 uppercase">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Need Help?</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <p className="mb-2 font-medium">
                Our customer support team is here to help with any questions or
                concerns about your return.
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



