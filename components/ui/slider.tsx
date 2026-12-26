"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => {
  const [isDragging, setIsDragging] = React.useState(false);

  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex w-full touch-none select-none items-center touch-action-none",
        className
      )}
      {...props}
      onPointerDown={() => setIsDragging(true)}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
    >
      <SliderPrimitive.Track className="relative mt-3 mb-2 h-2 w-full grow overflow-hidden rounded-full bg-gray-300">
        <SliderPrimitive.Range
          className={cn(
            "absolute h-full bg-primary",
            isDragging ? "transition-none" : "transition-all duration-300 ease-out"
          )}
        />
      </SliderPrimitive.Track>

    {/* Support two thumbs for range slider */}
    <SliderPrimitive.Thumb
      className={cn(
        "block mt-[2px] cursor-pointer",
        "h-5 w-5 rounded-full border-2 border-primary bg-background z-10",
        "shadow-lg hover:shadow-xl hover:bg-gray-100",
        "transition-all duration-300 ease-&lsqb;cubic_bezier(0.4,0,0.2,1)&rsqb; focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "pointer-events-auto cursor-grab",
        "disabled:pointer-events-none disabled:opacity-50"
      )}
    />
    <SliderPrimitive.Thumb
      className={cn(
        "block mt-[2px] cursor-pointer",
        "h-5 w-5 rounded-full border-2 border-primary bg-background z-10",
        "shadow-lg hover:shadow-xl hover:bg-gray-100",
        "transition-all duration-300 ease-&lsqb;cubic_bezier(0.4,0,0.2,1)&rsqb; focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "pointer-events-auto cursor-grab",
        "disabled:pointer-events-none disabled:opacity-50"
      )}
    />
    </SliderPrimitive.Root>
  );
});

Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
