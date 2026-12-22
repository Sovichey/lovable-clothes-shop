"use client"

import { useEffect, useRef } from "react"

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationId: number
    let time = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const animate = () => {
      time += 0.005

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Create gradient background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)

      // Animate gradient colors based on time
      const hue1 = (time * 20) % 360
      const hue2 = (time * 30 + 120) % 360
      const hue3 = (time * 25 + 240) % 360

      gradient.addColorStop(0, `hsla(${hue1}, 70%, 60%, 0.1)`)
      gradient.addColorStop(0.5, `hsla(${hue2}, 70%, 60%, 0.05)`)
      gradient.addColorStop(1, `hsla(${hue3}, 70%, 60%, 0.1)`)

      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Add floating particles
      for (let i = 0; i < 50; i++) {
        const x = Math.sin(time + i * 0.5) * 200 + canvas.width / 2 + (i * 20 - 500)
        const y = Math.cos(time * 0.8 + i * 0.3) * 150 + canvas.height / 2 + (i * 15 - 375)
        const size = Math.sin(time + i) * 2 + 3
        const opacity = (Math.sin(time + i * 0.7) + 1) * 0.1

        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`
        ctx.fill()
      }

      animationId = requestAnimationFrame(animate)
    }

    resize()
    animate()

    window.addEventListener("resize", resize)

    return () => {
      window.removeEventListener("resize", resize)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return (
    <canvas ref={canvasRef} className="fixed inset-0 -z-10 pointer-events-none" style={{ mixBlendMode: "multiply" }} />
  )
}
