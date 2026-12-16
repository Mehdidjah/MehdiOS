'use client'

import { useWallpaper } from '@/app/hooks/use-wallpaper'
import { type ReactNode, useEffect, useRef } from 'react'
import { createLiquidGlass, type LiquidGlass } from './liquid-glass'

/**
 * Draws a glass surface behind every descendant marked `data-liquid-glass`,
 * refracting the wallpaper. Without WebGL2 the marked elements fall back to the
 * frosted CSS in globals.css.
 */
export function LiquidGlassStudio({
  bleed,
  canvasOpacity = 1,
  children,
}: {
  /** Margin in pixels around the children for refraction and shadows. */
  bleed: number
  /** Opacity of the glass only. The children stay opaque. */
  canvasOpacity?: number
  children: ReactNode
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glassRef = useRef<LiquidGlass | null>(null)
  const { src } = useWallpaper()

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return

    const glass = createLiquidGlass(
      containerRef.current,
      canvasRef.current,
      bleed
    )
    glassRef.current = glass
    return () => glass?.dispose()
  }, [bleed])

  useEffect(() => {
    glassRef.current?.setWallpaper(src)
  }, [bleed, src])

  return (
    <div className="relative" ref={containerRef}>
      <canvas
        aria-hidden
        className="pointer-events-none absolute z-0"
        ref={canvasRef}
        style={{ opacity: canvasOpacity }}
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  )
}
