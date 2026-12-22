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
    <div className="relative bg-gradient-to-b from-white to-gray-50 min-h-screen">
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
              Careers at Fashion Haven
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Join our passionate team and grow with us. Explore exciting
              opportunities in design, marketing, operations, and more.
            </p>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <span className="font-semibold">We're hiring!</span> Check out our
              open positions below.
            </div>
          </section>

          {/* Why Join Us */}
          <section id="why">
            <h2 className="text-2xl font-semibold mb-4">Why Join Us</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Collaborative, creative, and inclusive work environment</li>
              <li>Opportunities for growth and professional development</li>
              <li>Competitive compensation and benefits</li>
              <li>Employee discounts and perks</li>
            </ul>
          </section>

          {/* Open Positions */}
          <section id="positions">
            <h2 className="text-2xl font-semibold mb-4">Open Positions</h2>
            <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded mb-4">
              <span className="font-semibold text-green-700">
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
            <h2 className="text-2xl font-semibold mb-4">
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
            <h2 className="text-2xl font-semibold mb-4">How to Apply</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Email your resume and cover letter to{" "}
                <Link href="mailto:careers@luvc7.com" className="underline">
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
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <p className="mb-2 font-medium">
                Have questions about careers at Fashion Haven? Our team is here
                to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:careers@luvc7.com" className="underline">
                    careers@luvc7.com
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
