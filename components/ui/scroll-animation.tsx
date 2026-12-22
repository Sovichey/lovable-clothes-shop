"use client"

import type React from "react"

interface ScrollAnimationProps {
  children: React.ReactNode
  className?: string
  animation?: "fadeInUp" | "fadeInLeft" | "fadeInRight" | "fadeIn" | "scaleIn"
  delay?: number
}

export function ScrollAnimation({ children, className = "" }: ScrollAnimationProps) {
  // Remove all scroll animations - just return children directly
  return <div className={className}>{children}</div>
}
