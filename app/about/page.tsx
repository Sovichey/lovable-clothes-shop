"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const sections = [
  { id: "story", label: "Our Story" },
  { id: "mission", label: "Mission & Values" },
  { id: "sustainability", label: "Sustainability" },
  { id: "team", label: "Our Team" },
  { id: "careers", label: "Careers" },
  { id: "contact", label: "Contact Us" },
];

export default function AboutPage() {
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
          {/* Our Story */}
          <section id="story">
            <h1 className="text-4xl font-bold mb-4 text-primary">
              About Fashion Haven
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Discover who we are, what we stand for, and how we bring premium
              fashion to life.
            </p>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <span className="font-semibold">Founded in 2023:</span> Fashion
              Haven was created to redefine modern clothing with a focus on
              quality, comfort, and style.
            </div>
          </section>

          {/* Mission & Values */}
          <section id="mission">
            <h2 className="text-2xl font-semibold mb-4">Mission & Values</h2>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>
                Deliver exceptional products that inspire confidence and joy.
              </li>
              <li>Champion ethical manufacturing and fair labor practices.</li>
              <li>Foster a culture of inclusivity, creativity, and respect.</li>
            </ul>
          </section>

          {/* Sustainability */}
          <section id="sustainability">
            <h2 className="text-2xl font-semibold mb-4">Sustainability</h2>
            <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded mb-4">
              <span className="font-semibold text-green-700">
                Eco-Friendly:
              </span>{" "}
              We use sustainable materials and processes to reduce our
              environmental impact.
            </div>
            <ul className="list-disc pl-6 space-y-2 text-base">
              <li>Organic and recycled fabrics</li>
              <li>Minimal packaging</li>
              <li>Carbon-neutral shipping</li>
            </ul>
          </section>

          {/* Our Team */}
          <section id="team">
            <h2 className="text-2xl font-semibold mb-4">Our Team</h2>
            <p>
              Meet the passionate people behind Fashion Haven. Our diverse team
              brings together expertise in design, technology, and customer
              care.
            </p>
          </section>

          {/* Careers */}
          <section id="careers">
            <h2 className="text-2xl font-semibold mb-4">Careers</h2>
            <p>
              Interested in joining us? See our{" "}
              <Link href="/careers" className="underline">
                Careers page
              </Link>{" "}
              for current openings and opportunities.
            </p>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <div className="bg-primary/5 border-l-4 border-primary p-4 rounded mb-4 text-left">
              <p className="mb-2 font-medium">
                Have questions or feedback? Our team is here to help.
              </p>
              <ul className="space-y-1">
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
              <Link href="/contact">Contact Us</Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
