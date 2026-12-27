"use client";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const [bottomOffset, setBottomOffset] = useState(24); // px, default bottom-6

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 200);
      let nextBottomOffset = 24;
      const footer = document.querySelector("footer");
      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        if (footerRect.top < windowHeight) {
          // Keep the fixed button just above the footer's top edge.
          nextBottomOffset = Math.max(24, windowHeight - footerRect.top + 12);
        }
      }

      setBottomOffset(nextBottomOffset);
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
      style={{
        bottom: bottomOffset,
        right: 24,
        position: "fixed",
        zIndex: 40,
        width: 48,
        height: 48,
        padding: 0,
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        borderRadius: 48,
        borderTop: "1px solid #fff",
        borderLeft: "1px solid #fff",
        background:
          "linear-gradient(0deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.10) 100%), linear-gradient(0deg, #071F2A 0%, #071F2A 100%), rgba(7, 31, 42, 0.10)",
        backgroundBlendMode: "normal, plus-lighter, color-burn",
        boxShadow:
          "-4.5px -4.5px 1.5px -5.25px rgba(255, 255, 255, 0.50) inset, 4.5px 4.5px 1.5px -5.25px rgba(255, 255, 255, 0.50) inset, 3px 4.5px 1.5px -3px rgba(179, 179, 179, 0.20) inset, -3px -4.5px 1.5px -3px #b3b3b3 inset, 0 0 33px 0 rgba(242, 242, 242, 0.50) inset",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
      }}
      className="flex text-white transition-opacity hover:opacity-90"
    >
      <ArrowUp className="h-6 w-6 text-white" />
    </button>
  ) : null;
}
