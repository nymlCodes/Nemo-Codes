'use client'

import React, { useEffect, useRef, useState } from 'react'
import type { SplashSceneController } from './hero/SplashTunnelScene'

interface SplashScreenProps {
  onFinished?: () => void
  onFadeStart?: () => void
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
 * SplashScreen — 3D Cinematic Brutalist Introduction
 *
 * Opening sequence sharing the exact monochrome obsidian palette, concrete
 * architecture, and Syne/Outfit typography of NEMO CODES. Displays the NEMO
 * wordmark exclusively during the intro, transitions smoothly into the Hero
 * tunnel, and fully disposes all WebGL resources upon completion.
 */
export default function SplashScreen({ onFinished, onFadeStart }: SplashScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const controllerRef = useRef<SplashSceneController | null>(null)
  const [phase, setPhase] = useState<'in' | 'out'>('in')
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Extended +~1.1s so the dynamic continuous 3D sequence breathes smoothly
    // all the way through the cross-fade into the already-moving Hero section.
    const fadeDelay = reducedMotion ? 1100 : 5200
    const doneDelay = reducedMotion ? 1850 : 6150

    const fadeTimer = setTimeout(() => {
      setPhase('out')
    }, fadeDelay)

    const doneTimer = setTimeout(() => {
      onFadeStart?.()
      onFinished?.()
    }, doneDelay)

    let cancelled = false
    let resizeTimer: ReturnType<typeof setTimeout>

    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        controllerRef.current?.resize(window.innerWidth, window.innerHeight)
      }, 150)
    }

    if (!isWebGLAvailable()) {
      setFallback(true)
    } else {
      import('./hero/SplashTunnelScene')
        .then(({ createSplashTunnelScene }) => {
          if (cancelled || !canvasRef.current) return
          try {
            const controller = createSplashTunnelScene({
              canvas: canvasRef.current,
              reducedMotion,
              isMobile: window.innerWidth < 768,
              onContextLost: () => setFallback(true),
            })
            controllerRef.current = controller
            window.addEventListener('resize', handleResize, { passive: true })
          } catch {
            setFallback(true)
          }
        })
        .catch(() => {
          if (!cancelled) setFallback(true)
        })
    }

    return () => {
      cancelled = true
      document.body.style.overflow = ''
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', handleResize)
      controllerRef.current?.dispose()
      controllerRef.current = null
    }
  }, [onFinished, onFadeStart])

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#050507',
        opacity: phase === 'out' ? 0 : 1,
        transform: phase === 'out' ? 'scale(1.03)' : 'scale(1)',
        transition:
          'opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1), transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'opacity, transform',
        pointerEvents: phase === 'out' ? 'none' : 'auto',
        overflow: 'hidden',
      }}
    >
      {fallback ? (
        /* Graceful non-WebGL fallback using exact NEMO CODES typography & palette */
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(28, 28, 36, 0.45) 0%, #050507 78%)',
          }}
        >
          <span
            style={{
              fontFamily: "'Syne', 'Outfit', sans-serif",
              fontSize: 'clamp(3rem, 11vw, 7.5rem)',
              fontWeight: 800,
              letterSpacing: '0.14em',
              color: '#ffffff',
              lineHeight: 1,
              textTransform: 'uppercase',
            }}
          >
            NEMO
          </span>
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: '0.65rem',
              letterSpacing: '0.32em',
              color: '#82828e',
              textTransform: 'uppercase',
              marginTop: '18px',
            }}
          >
            CODES // 2026
          </span>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Subtle atmospheric edge vignette unifying splash with Hero tunnel */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(5, 5, 7, 0) 0%, rgba(5, 5, 7, 0.42) 66%, rgba(5, 5, 7, 0.88) 100%)',
        }}
      />
    </div>
  )
}
