'use client'

import React, { useMemo } from 'react'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { Project } from '../types'
import { getProjectKey, sortProjectsByFeaturedOrder } from '../lib/projectUtils'
import { ProjectsHeader } from './projects/ProjectsHeader'
import { ProjectsEmptyState } from './projects/ProjectsEmptyState'
import { FeaturedProjectScene } from './projects/FeaturedProjectScenes'
import { AdditionalProjectScene } from './projects/AdditionalProjectScene'
import { ProjectsFooter } from './projects/ProjectsFooter'

interface ProjectsClientProps {
  projects: Project[]
}

export default function ProjectsClient({ projects }: ProjectsClientProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())

  const { featured, remaining } = useMemo(() => {
    if (!Array.isArray(projects) || projects.length === 0) {
      return { featured: [] as Project[], remaining: [] as Project[] }
    }
    const ordered = sortProjectsByFeaturedOrder(projects)
    return {
      featured: ordered.slice(0, 4),
      remaining: ordered.slice(4),
    }
  }, [projects])

  if (featured.length === 0) {
    return <ProjectsEmptyState />
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full max-w-7xl mx-auto px-4 xs:px-6 sm:px-10 lg:px-16 py-12 xs:py-16 sm:py-24 pb-28 md:pb-24 space-y-16 xs:space-y-24 sm:space-y-32">
        <ProjectsHeader reducedMotion={prefersReducedMotion} />

        {featured.map((project, index) => (
          <FeaturedProjectScene
            key={getProjectKey(project, index)}
            project={project}
            sceneIndex={index as 0 | 1 | 2 | 3}
            reducedMotion={prefersReducedMotion}
          />
        ))}

        {remaining.map((project, additionalIndex) => (
          <AdditionalProjectScene
            key={getProjectKey(project, additionalIndex + 4)}
            project={project}
            additionalIndex={additionalIndex}
            reducedMotion={prefersReducedMotion}
          />
        ))}

        <ProjectsFooter reducedMotion={prefersReducedMotion} />
      </div>
    </MotionConfig>
  )
}
