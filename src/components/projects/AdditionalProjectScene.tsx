'use client'

import React from 'react'
import { motion, type Variants } from 'motion/react'
import { Project } from '../../types'
import { formatShowcaseIndex, getProjectArchitecture } from '../../lib/projectUtils'
import { ProjectMetaHeader } from './ProjectMetaHeader'
import { ProjectMediaFrame } from './ProjectMediaFrame'
import { ProjectEditorialCopy } from './ProjectEditorialCopy'
import { ProjectActions } from './ProjectActions'

interface AdditionalProjectSceneProps {
  project: Project
  /** 0-based index within the non-featured projects list (project #5 has additionalIndex 0) */
  additionalIndex: number
  reducedMotion?: boolean
}

const lightVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

const vpOnce = { once: true, amount: 'some' as const }

/**
 * Predictably cycles additional projects across 4 cohesive editorial layouts:
 * - 0: Left-Image / Right-Content (open editorial split)
 * - 1: Right-Image / Left-Content (mirrored editorial split)
 * - 2: Left-Image / Right-Content (framed editorial card)
 * - 3: Full-Width Editorial Showcase (panoramic banner + metadata strip)
 */
export const AdditionalProjectScene = React.memo(function AdditionalProjectScene({
  project,
  additionalIndex,
  reducedMotion = false,
}: AdditionalProjectSceneProps) {
  const showcaseNumber = additionalIndex + 5
  const formattedNumber = formatShowcaseIndex(showcaseNumber)
  const architecture = getProjectArchitecture(project)
  const layoutVariant = additionalIndex % 4

  const motionProps = reducedMotion
    ? {}
    : {
        variants: lightVariants,
        initial: 'hidden' as const,
        whileInView: 'visible' as const,
        viewport: vpOnce,
      }

  // Variant 3: Occasional Full-Width Editorial Layout
  if (layoutVariant === 3) {
    return (
      <motion.section
        {...motionProps}
        className="relative group scroll-mt-24 pt-6 border-t border-white/[0.08]"
      >
        <ProjectMetaHeader
          showcaseNumber={showcaseNumber}
          category={project.category}
          architecture={architecture}
        />

        <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#09090d] shadow-2xl transition-all duration-300 hover:border-white/30">
          <ProjectMediaFrame
            project={project}
            sizes="(max-width: 1280px) 100vw, 1152px"
            aspectClassName="aspect-[16/10] sm:aspect-[16/9] md:aspect-[21/9]"
            roundedClassName="rounded-none"
            borderClassName="border-0 bg-[#09090d]"
            gradientClassName="bg-gradient-to-t from-black/80 via-black/15 to-transparent"
            showStatusPill
            showHoverBadge
          />

          <div className="p-4 xs:p-6 sm:p-8 bg-[#08080c]/95 border-t border-white/[0.08]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xs:gap-6 items-end">
              <div className="lg:col-span-7 min-w-0">
                <ProjectEditorialCopy
                  project={project}
                  overline={`CASE STUDY // ${formattedNumber}`}
                  titleSize="additional"
                  techVariant="compact"
                  includeActions={false}
                />
              </div>

              <div className="lg:col-span-5 pt-2 lg:pt-0">
                <ProjectActions project={project} align="end" />
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    )
  }

  // Variant 2: Framed Editorial Split (Left-Image / Right-Content)
  if (layoutVariant === 2) {
    return (
      <motion.section
        {...motionProps}
        className="relative group scroll-mt-24 pt-6 border-t border-white/[0.08]"
      >
        <ProjectMetaHeader
          showcaseNumber={showcaseNumber}
          category={project.category}
          architecture={architecture}
        />

        <div className="relative rounded-2xl border border-white/15 bg-[#09090d] p-4 xs:p-6 sm:p-8 shadow-xl transition-all duration-300 hover:border-white/30">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xs:gap-8 items-center">
            <div className="lg:col-span-7">
              <ProjectMediaFrame
                project={project}
                sizes="(max-width: 1023px) calc(100vw - 3rem), (max-width: 1280px) 55vw, 660px"
                borderClassName="border border-white/15 bg-[#0d0d12] shadow-xl transition-all duration-300 hover:border-white/30"
                showStatusPill
                showHoverBadge
              />
            </div>

            <div className="lg:col-span-5 min-w-0">
              <ProjectEditorialCopy
                project={project}
                overline={`CASE STUDY // ${formattedNumber}`}
                titleSize="additional"
              />
            </div>
          </div>
        </div>
      </motion.section>
    )
  }

  // Variant 0 (Left-Image) & Variant 1 (Right-Image)
  const isImageRight = layoutVariant === 1

  return (
    <motion.section
      {...motionProps}
      className="relative group scroll-mt-24 pt-6 border-t border-white/[0.08]"
    >
      <ProjectMetaHeader
        showcaseNumber={showcaseNumber}
        category={project.category}
        architecture={architecture}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xs:gap-8 lg:gap-10 items-center">
        <div className={`lg:col-span-7 order-1 ${isImageRight ? 'lg:order-2' : 'lg:order-1'}`}>
          <ProjectMediaFrame
            project={project}
            sizes="(max-width: 1023px) calc(100vw - 2rem), (max-width: 1280px) 58vw, 700px"
            borderClassName="border border-white/15 bg-[#0d0d12] shadow-xl transition-all duration-300 hover:border-white/30"
            showCrosshairs={isImageRight}
            showStatusPill
            showHoverBadge
          />
        </div>

        <div className={`lg:col-span-5 order-2 ${isImageRight ? 'lg:order-1' : 'lg:order-2'} min-w-0`}>
          <ProjectEditorialCopy
            project={project}
            overline={`CASE STUDY // ${formattedNumber}`}
            titleSize="additional"
          />
        </div>
      </div>
    </motion.section>
  )
})
