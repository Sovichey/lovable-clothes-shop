"use client";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const [bottomOffset, setBottomOffset] = useState(24); // px, default bottom-6

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 200);
      // Calculate distance from bottom
      const footer = document.querySelector("footer");
      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        if (footerRect.top < windowHeight) {
          // Footer is visible, adjust button up
          setBottomOffset(windowHeight - footerRect.top + 24);
        } else {
          setBottomOffset(24);
        }
      }
    };
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return visible ? (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      style={{ bottom: bottomOffset, right: 24, position: "fixed", zIndex: 50 }}
      className="bg-transparent border border-black text-black rounded-full p-3 shadow-lg hover:bg-black/10 transition-colors"
    >
      <ArrowUp className="h-6 w-6 text-black" />
    </button>
  ) : null;
}
