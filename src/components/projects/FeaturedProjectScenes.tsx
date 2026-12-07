'use client'

import React from 'react'
import { motion, type Variants } from 'motion/react'
import { Project } from '../../types'
import { getProjectArchitecture } from '../../lib/projectUtils'
import { ProjectMetaHeader } from './ProjectMetaHeader'
import { ProjectMediaFrame } from './ProjectMediaFrame'
import { ProjectEditorialCopy } from './ProjectEditorialCopy'
import { ProjectActions } from './ProjectActions'

interface FeaturedProjectSceneProps {
  project: Project
  sceneIndex: 0 | 1 | 2 | 3
  reducedMotion?: boolean
}

const sceneVariants: Variants = {
  hidden: { opacity: 0, y: 24, transition: { duration: 0.35, ease: 'easeOut' } },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

const vpOnce = { once: true, amount: 'some' as const }

export const FeaturedProjectScene = React.memo(function FeaturedProjectScene({
  project,
  sceneIndex,
  reducedMotion = false,
}: FeaturedProjectSceneProps) {
  const showcaseNumber = sceneIndex + 1
  const architecture = getProjectArchitecture(project)

  const motionProps = reducedMotion
    ? {}
    : {
        variants: sceneVariants,
        initial: sceneIndex === 0 ? ('visible' as const) : ('hidden' as const),
        whileInView: 'visible' as const,
        viewport: vpOnce,
      }

  // Scene 02: Panoramic Full-Bleed Viewport Canvas
  if (sceneIndex === 1) {
    return (
      <motion.section {...motionProps} className="relative group scroll-mt-24 pt-4">
        <ProjectMetaHeader
          showcaseNumber={showcaseNumber}
          category={project.category}
          architecture={architecture}
        />

        <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#0a0a0e] shadow-2xl transition-all duration-300 hover:border-white/30">
          <ProjectMediaFrame
            project={project}
            sizes="(max-width: 1280px) 100vw, 1152px"
            aspectClassName="aspect-[16/10] sm:aspect-[16/9] md:aspect-[21/9]"
            roundedClassName="rounded-none"
            borderClassName="border-0 bg-[#0a0a0e]"
            gradientClassName="bg-gradient-to-t from-black/85 via-black/20 to-transparent"
          />

          <div className="p-4 xs:p-6 sm:p-8 bg-[#08080c]/95 backdrop-blur-xl border-t border-white/[0.08]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xs:gap-6 items-end">
              <div className="lg:col-span-7 min-w-0">
                <ProjectEditorialCopy
                  project={project}
                  overline="FEATURED WORK // 02"
                  showInlineStatus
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

  // Scene 04: Monolith Magazine Canvas
  if (sceneIndex === 3) {
    return (
      <motion.section {...motionProps} className="relative group scroll-mt-24 pt-4">
        <ProjectMetaHeader
          showcaseNumber={showcaseNumber}
          category={project.category}
          architecture={architecture}
        />

        <div className="relative border border-white/15 rounded-2xl sm:rounded-3xl p-4 xs:p-6 sm:p-10 bg-[#09090d] overflow-hidden shadow-2xl transition-all duration-300 hover:border-white/30">
          <div
            aria-hidden="true"
            className="absolute -top-8 -right-6 sm:-top-10 sm:-right-10 pointer-events-none select-none text-[7rem] sm:text-[14rem] lg:text-[16rem] font-black text-white/[0.03] leading-none uppercase"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            04
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xs:gap-8 items-center relative z-10">
            <div className="lg:col-span-7">
              <ProjectMediaFrame
                project={project}
                sizes="(max-width: 1023px) calc(100vw - 3rem), (max-width: 1280px) 55vw, 660px"
                borderClassName="border border-white/15 bg-[#0b0b0f] shadow-xl transition-all duration-300 hover:border-white/30"
                showStatusPill
              />
            </div>

            <div className="lg:col-span-5 min-w-0">
              <ProjectEditorialCopy project={project} overline="FEATURED WORK // 04" />
            </div>
          </div>
        </div>
      </motion.section>
    )
  }

  // Scene 01 (image left) & Scene 03 (image right on desktop)
  const isImageRight = sceneIndex === 2

  return (
    <motion.section
      {...motionProps}
      className={`relative group scroll-mt-24 ${sceneIndex > 0 ? 'pt-4' : ''}`}
    >
      <ProjectMetaHeader
        showcaseNumber={showcaseNumber}
        category={project.category}
        architecture={architecture}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xs:gap-8 lg:gap-12 items-center">
        <div className={`lg:col-span-7 order-1 ${isImageRight ? 'lg:order-2' : 'lg:order-1'}`}>
          <ProjectMediaFrame
            project={project}
            priority={sceneIndex === 0}
            sizes="(max-width: 1023px) calc(100vw - 2rem), (max-width: 1280px) 58vw, 700px"
            showCrosshairs
            showStatusPill
            showHoverBadge
          />
        </div>

        <div className={`lg:col-span-5 order-2 ${isImageRight ? 'lg:order-1' : 'lg:order-2'} min-w-0`}>
          <ProjectEditorialCopy
            project={project}
            overline={`FEATURED WORK // 0${showcaseNumber}`}
          />
        </div>
      </div>
    </motion.section>
  )
})
