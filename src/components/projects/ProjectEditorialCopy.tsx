'use client'

import React from 'react'
import Link from 'next/link'
import { Project } from '../../types'
import {
  getProjectDescription,
  getProjectRoute,
  getShortDescription,
} from '../../lib/projectUtils'
import { ProjectTechStack } from './ProjectTechStack'
import { ProjectActions } from './ProjectActions'

interface ProjectEditorialCopyProps {
  project: Project
  overline?: string
  showInlineStatus?: boolean
  titleSize?: 'featured' | 'additional'
  techVariant?: 'default' | 'compact'
  includeActions?: boolean
}

export const ProjectEditorialCopy = React.memo(function ProjectEditorialCopy({
  project,
  overline,
  showInlineStatus = false,
  titleSize = 'featured',
  techVariant = 'default',
  includeActions = true,
}: ProjectEditorialCopyProps) {
  const route = getProjectRoute(project)
  const excerpt = getShortDescription(getProjectDescription(project))

  const titleClasses =
    titleSize === 'featured'
      ? 'text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase hover:text-white/90 transition-colors break-words'
      : 'text-xl xs:text-2xl sm:text-3xl font-black text-white tracking-tight uppercase hover:text-white/90 transition-colors break-words'

  return (
    <div className="space-y-3.5 xs:space-y-4 min-w-0">
      <div className="space-y-1.5 xs:space-y-2">
        {(overline || (showInlineStatus && project.status)) && (
          <div className="flex flex-wrap items-center gap-2 xs:gap-3">
            {overline && (
              <span
                className="text-[10px] xs:text-xs font-mono uppercase tracking-[0.16em] xs:tracking-[0.2em] text-[#82828e]"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                {overline}
              </span>
            )}
            {showInlineStatus && project.status && (
              <span className="px-2 py-0.5 rounded text-[9px] xs:text-[10px] font-mono uppercase bg-white/10 text-white">
                {project.status}
              </span>
            )}
          </div>
        )}

        <h2 className={titleClasses} style={{ fontFamily: "'Syne', 'Outfit', sans-serif" }}>
          <Link href={route}>{project.title}</Link>
        </h2>
      </div>

      {excerpt && (
        <p
          className="text-xs xs:text-sm sm:text-base text-[#b0b0bc] leading-relaxed font-light break-words"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {excerpt}
        </p>
      )}

      <ProjectTechStack technologies={project.technologies} variant={techVariant} />

      {includeActions && (
        <div className="pt-2 xs:pt-3">
          <ProjectActions project={project} />
        </div>
      )}
    </div>
  )
})
