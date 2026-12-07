'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FiArrowUpRight } from 'react-icons/fi'
import { Project } from '../../types'
import { getProjectRoute, getProjectThumbnail } from '../../lib/projectUtils'

interface ProjectMediaFrameProps {
  project: Project
  sizes: string
  aspectClassName?: string
  priority?: boolean
  showCrosshairs?: boolean
  showStatusPill?: boolean
  showHoverBadge?: boolean
  gradientClassName?: string
  roundedClassName?: string
  borderClassName?: string
}

export const ProjectMediaFrame = React.memo(function ProjectMediaFrame({
  project,
  sizes,
  aspectClassName = 'aspect-[16/10]',
  priority = false,
  showCrosshairs = false,
  showStatusPill = false,
  showHoverBadge = false,
  gradientClassName = 'bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40',
  roundedClassName = 'rounded-2xl',
  borderClassName = 'border border-white/15 bg-[#0d0d12] shadow-2xl transition-all duration-300 hover:border-white/30',
}: ProjectMediaFrameProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const thumbnail = getProjectThumbnail(project)
  const route = getProjectRoute(project)

  return (
    <Link
      href={route}
      aria-label={`View details for ${project.title}`}
      className={`block relative group/img w-full ${aspectClassName} ${roundedClassName} overflow-hidden ${borderClassName}`}
    >
      {showCrosshairs && (
        <>
          <div className="pointer-events-none absolute top-3 xs:top-4 left-3 xs:left-4 w-3 h-3 border-t border-l border-white/40 z-20" />
          <div className="pointer-events-none absolute top-3 xs:top-4 right-3 xs:right-4 w-3 h-3 border-t border-r border-white/40 z-20" />
          <div className="pointer-events-none absolute bottom-3 xs:bottom-4 left-3 xs:left-4 w-3 h-3 border-b border-l border-white/40 z-20" />
          <div className="pointer-events-none absolute bottom-3 xs:bottom-4 right-3 xs:right-4 w-3 h-3 border-b border-r border-white/40 z-20" />
        </>
      )}

      {thumbnail && !imageFailed ? (
        <Image
          src={thumbnail}
          alt={project.title || 'Project preview'}
          fill
          priority={priority}
          sizes={sizes}
          onError={() => setImageFailed(true)}
          className="object-cover object-top transition-transform duration-700 ease-out group-hover/img:scale-105 motion-reduce:transition-none motion-reduce:group-hover/img:scale-100"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0b10] px-6 text-center">
          <span
            className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40"
            style={{ fontFamily: "'Space Mono', monospace" }}
          >
            PREVIEW UNAVAILABLE
          </span>
          <span
            className="mt-2 text-sm sm:text-base font-bold uppercase tracking-tight text-white/70 line-clamp-1"
            style={{ fontFamily: "'Syne', 'Outfit', sans-serif" }}
          >
            {project.title}
          </span>
        </div>
      )}

      <div className={`absolute inset-0 ${gradientClassName} z-10 pointer-events-none`} />

      {showStatusPill && project.status && (
        <div className="absolute bottom-3 xs:bottom-4 left-3 xs:left-4 z-20">
          <span className="inline-flex items-center gap-1.5 xs:gap-2 px-2.5 xs:px-3 py-1 rounded-full text-[10px] xs:text-[11px] font-mono tracking-wider uppercase bg-black/70 backdrop-blur-md border border-white/20 text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse motion-reduce:animate-none" />
            {project.status}
          </span>
        </div>
      )}

      {showHoverBadge && (
        <div className="hidden sm:block absolute top-3 xs:top-4 right-3 xs:right-4 z-20 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 motion-reduce:transition-none">
          <span className="inline-flex items-center gap-1.5 px-2.5 xs:px-3 py-1 rounded-full text-[11px] xs:text-xs font-mono bg-black/70 backdrop-blur-md border border-white/20 text-white">
            <span>View Details</span>
            <FiArrowUpRight aria-hidden="true" />
          </span>
        </div>
      )}
    </Link>
  )
})
