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
          {/* Our Story */}
          <section id="story">
            <h1 className="mb-4 text-3xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-4xl">
              About Fashion Haven
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Discover who we are, what we stand for, and how we bring premium
              fashion to life.
            </p>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <span className="font-semibold">Founded in 2023:</span> Fashion
              Haven was created to redefine modern clothing with a focus on
              quality, comfort, and style.
            </div>
          </section>

          {/* Mission & Values */}
          <section id="mission">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Mission & Values</h2>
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Sustainability</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">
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
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Our Team</h2>
            <p>
              Meet the passionate people behind Fashion Haven. Our diverse team
              brings together expertise in design, technology, and customer
              care.
            </p>
          </section>

          {/* Careers */}
          <section id="careers">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Careers</h2>
            <p>
              Interested in joining us? See our{" "}
              <Link href="/careers" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                Careers page
              </Link>{" "}
              for current openings and opportunities.
            </p>
          </section>

          {/* Contact Us */}
          <section id="contact">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Contact Us</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4 text-left">
              <p className="mb-2 font-medium">
                Have questions or feedback? Our team is here to help.
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link href="mailto:support@luvc7.com" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    support@luvc7.com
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



