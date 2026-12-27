'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  createBrutalistTunnelScene,
  type TunnelController,
} from './BrutalistTunnelScene'

interface HeroTunnelBackgroundProps {
  /** Pauses intensive updates while splash screen is covering the viewport */
  active?: boolean
}

function isWebGLAvailable(): boolean {
  try {
    const testCanvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

/**
 * HeroTunnelBackground
 *
 * Persistent, non-interactive WebGL background layer mounted exclusively
 * inside the Hero section. Preserves the exact NEMO CODES monochrome palette,
 * respects prefers-reduced-motion, scales smoothly for mobile (~4GB RAM),
 * and falls back gracefully to a static tonal gradient when WebGL is unavailable.
 */
export default function HeroTunnelBackground({ active = true }: HeroTunnelBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const controllerRef = useRef<TunnelController | null>(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    if (!isWebGLAvailable()) {
      setFallback(true)
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.innerWidth < 768

    let controller: TunnelController | null = null
    try {
      controller = createBrutalistTunnelScene({
        canvas,
        reducedMotion,
        isMobile,
        onContextLost: () => setFallback(true),
      })
      controllerRef.current = controller
      controller.setActive(active)
    } catch {
      setFallback(true)
      return
    }

    let resizeTimer: ReturnType<typeof setTimeout>
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        controller?.resize(window.innerWidth, window.innerHeight)
      }, 150)
    }

    const handleScroll = () => {
      controller?.setScrollProgress(window.scrollY)
    }

    const handleWheel = (e: WheelEvent) => {
      // Passive listener: never blocks native scroll, gives smooth tunnel depth journey
      // even when the Hero occupies a single viewport height.
      controller?.addScrollImpulse(e.deltaY)
    }

    const handlePointerMove = (e: MouseEvent) => {
      if (window.innerWidth < 768) return
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = (e.clientY / window.innerHeight) * 2 - 1
      controller?.setPointer(nx, ny)
    }

    const handleVisibilityChange = () => {
      controller?.setActive(!document.hidden && active)
    }

    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('wheel', handleWheel, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    const hasFinePointer = window.matchMedia('(pointer: fine)').matches
    if (hasFinePointer && !reducedMotion) {
      window.addEventListener('mousemove', handlePointerMove, { passive: true })
    }

    return () => {
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('wheel', handleWheel)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (hasFinePointer && !reducedMotion) {
        window.removeEventListener('mousemove', handlePointerMove)
      }
      controller?.dispose()
      controllerRef.current = null
    }
    // Intentionally initialize once per Hero mount to keep a single persistent WebGL context
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    controllerRef.current?.setActive(!document.hidden && active)
  }, [active])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 w-full h-full pointer-events-none select-none overflow-hidden bg-[#050507]"
      style={{ maxWidth: '100vw', maxHeight: '100vh', contain: 'strict' }}
    >
      {fallback ? (
        /* Graceful static architectural fallback using the exact NEMO monochrome palette */
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(28, 28, 36, 0.55) 0%, rgba(10, 10, 14, 0.92) 60%, #050507 100%)',
          }}
        />
      ) : (
        <canvas
          ref={canvasRef}
          className="block w-full h-full pointer-events-none"
        />
      )}

      {/* Subtle tonal vignette preserving Hero typography contrast & calm obsidian depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 72% 68% at 50% 48%, rgba(5, 5, 7, 0.14) 0%, rgba(5, 5, 7, 0.5) 62%, rgba(5, 5, 7, 0.88) 100%)',
        }}
      />
    </div>
  )
}
