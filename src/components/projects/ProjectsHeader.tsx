'use client'

import React from 'react'
import { motion, type Variants } from 'motion/react'

interface ProjectsHeaderProps {
  compact?: boolean
  reducedMotion?: boolean
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

export const ProjectsHeader = React.memo(function ProjectsHeader({
  compact = false,
  reducedMotion = false,
}: ProjectsHeaderProps) {
  if (compact) {
    return (
      <div className="space-y-4 border-b border-white/[0.08] pb-10">
        <p
          className="text-[10px] xs:text-xs tracking-[0.16em] xs:tracking-[0.25em] uppercase text-[#82828e]"
          style={{ fontFamily: "'Space Mono', monospace" }}
        >
          INDEX // 05 — SELECTED CASE STUDIES
        </p>
        <h1
          className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase"
          style={{ fontFamily: "'Syne', 'Outfit', sans-serif" }}
        >
          CURATED <span className="text-[#8a8a96]">WORKS.</span>
        </h1>
      </div>
    )
  }

  return (
    <motion.header
      variants={fadeUp}
      initial={reducedMotion ? false : 'hidden'}
      animate="visible"
      className="space-y-3 sm:space-y-4 border-b border-white/[0.08] pb-6 sm:pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
        <p
          className="text-[10px] xs:text-xs tracking-[0.14em] xs:tracking-[0.25em] uppercase text-[#82828e] break-words"
          style={{ fontFamily: "'Space Mono', monospace" }}
        >
          INDEX // 05 — SELECTED CASE STUDIES
        </p>
        <p
          className="text-[10px] xs:text-xs tracking-[0.14em] xs:tracking-[0.2em] uppercase text-white/50"
          style={{ fontFamily: "'Space Mono', monospace" }}
        >
          FULL STACK ARCHITECTURE &amp; WEB SYSTEMS
        </p>
      </div>

      <h1
        className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase break-words"
        style={{ fontFamily: "'Syne', 'Outfit', sans-serif" }}
      >
        CURATED <span className="text-[#8a8a96]">WORKS.</span>
      </h1>

      <p
        className="text-xs xs:text-sm sm:text-base text-[#a0a0ae] max-w-2xl font-light leading-relaxed"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        A gallery of full-stack web platforms, distributed APIs, and modern frontends.
        Select any case study to inspect technical specifications, lessons learned, and architecture.
      </p>
    </motion.header>
  )
})
