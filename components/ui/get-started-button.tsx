import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function GetStartedButton({ className = "" }: { className?: string }) {
  return (
    <Button
      className={`group relative overflow-hidden ${className}`}
      size="lg"
      asChild
    >
      <Link href="/products" aria-label="Shop Now">
        <span className="font-bold text-xs tracking-wide mr-8 transition-opacity duration-500 group-hover:opacity-0">
          SHOP NOW
        </span>
        <i className="absolute right-1 top-1 bottom-1 rounded-sm z-10 grid w-1/4 place-items-center transition-all duration-500 bg-primary-foreground/15 group-hover:w-[calc(100%-0.5rem)] group-active:scale-95 text-black-500">
          <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
        </i>
      </Link>
    </Button>
  );
}
