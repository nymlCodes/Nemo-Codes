'use client'

import React from 'react'
import { motion, type Variants } from 'motion/react'
import { FiArrowUpRight } from 'react-icons/fi'
import { FaGithub } from 'react-icons/fa'

interface ProjectsFooterProps {
  reducedMotion?: boolean
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const vpOnce = { once: true, amount: 'some' as const }

export const ProjectsFooter = React.memo(function ProjectsFooter({
  reducedMotion = false,
}: ProjectsFooterProps) {
  const motionProps = reducedMotion
    ? {}
    : {
        variants: fadeUp,
        initial: 'hidden' as const,
        whileInView: 'visible' as const,
        viewport: vpOnce,
      }

  return (
    <motion.footer
      {...motionProps}
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-t border-white/[0.08] pt-10 sm:pt-12"
    >
      <div className="space-y-1 min-w-0">
        <h3
          className="text-lg xs:text-xl sm:text-2xl font-bold text-white uppercase tracking-tight"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          MORE EXPERIMENTS ON GITHUB
        </h3>
        <p
          className="text-xs xs:text-sm text-[#82828e] leading-relaxed"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Explore repositories, open-source code, and architectural experiments.
        </p>
      </div>

      <a
        href="https://github.com/nymlCodes"
        target="_blank"
        rel="noopener noreferrer"
        className="btn-editorial-ghost shrink-0 min-h-[44px]"
      >
        <FaGithub className="text-base" aria-hidden="true" />
        <span>github.com/nymlCodes</span>
        <FiArrowUpRight className="text-sm" aria-hidden="true" />
      </a>
    </motion.footer>
  )
})
