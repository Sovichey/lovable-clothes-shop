"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "why", label: "Why Join Us" },
  { id: "positions", label: "Open Positions" },
  { id: "life", label: "Life at Fashion Haven" },
  { id: "apply", label: "How to Apply" },
  { id: "contact", label: "Contact Us" },
];

export default function CareersPage() {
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
              Careers at Fashion Haven
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Join our passionate team and grow with us. Explore exciting
              opportunities in design, marketing, operations, and more.
            </p>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <span className="font-semibold">We're hiring!</span> Check out our
              open positions below.
            </div>
          </section>

          {/* Why Join Us */}
          <section id="why">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Why Join Us</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Collaborative, creative, and inclusive work environment</li>
              <li>Opportunities for growth and professional development</li>
              <li>Competitive compensation and benefits</li>
              <li>Employee discounts and perks</li>
            </ul>
          </section>

          {/* Open Positions */}
          <section id="positions">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Open Positions</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">
                We're always looking for talent!
              </span>{" "}
              If you don't see a role that fits, send us your resume anyway.
            </div>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Product Designer</li>
              <li>Marketing Specialist</li>
              <li>Operations Coordinator</li>
              <li>Customer Experience Associate</li>
            </ul>
          </section>

          {/* Life at LuvC7 */}
          <section id="life">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
              Life at Fashion Haven
            </h2>
            <p>
              We believe in work-life balance, creativity, and making a positive
              impact. Our team enjoys flexible schedules, team events, and a
              supportive culture.
            </p>
          </section>

          {/* How to Apply */}
          <section id="apply">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">How to Apply</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Email your resume and cover letter to{" "}
                <Link href="mailto:careers@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                  careers@luvc7.com
                </Link>
              </li>
              <li>
                Include the position you're interested in and a brief
                introduction
              </li>
              <li>
                We'll review your application and get in touch if there's a
                match
              </li>
            </ul>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Contact Us</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <p className="mb-2 font-medium">
                Have questions about careers at Fashion Haven? Our team is here
                to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:careers@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    careers@luvc7.com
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



