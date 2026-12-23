"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const announcements = [
  { text: "Free standard shipping on orders over $50", href: "/shipping" },
  { text: "Find your perfect fit with our size guide", href: "/size-guide" },
  { text: "Discover our featured styles. Shop now", href: "/products" },
  { text: "30-day returns and exchanges", href: "/returns" },
];

export function AnnouncementBar() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const transitionTimeout = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (isPaused) return;

    const interval = window.setInterval(() => {
      setIsVisible(false);
      transitionTimeout.current = window.setTimeout(() => {
        setActiveIndex((index) => (index + 1) % announcements.length);
        setIsVisible(true);
        transitionTimeout.current = undefined;
      }, 400);
    }, 3500);

    return () => {
      window.clearInterval(interval);
      if (transitionTimeout.current !== undefined) {
        window.clearTimeout(transitionTimeout.current);
        transitionTimeout.current = undefined;
      }
    };
  }, [isPaused]);

  const announcement = announcements[activeIndex];

  return (
    <div
      className="flex h-8 w-full items-center justify-center bg-[#1A1A1A] px-3 text-center text-xs text-white"
      onMouseEnter={() => {
        setIsPaused(true);
        setIsVisible(true);
      }}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <Link
        href={announcement.href}
        className={`max-w-full leading-4 underline underline-offset-4 transition-opacity ease-in-out ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        style={{ transitionDuration: "400ms" }}
      >
        {announcement.text}
      </Link>
    </div>
  );
}
