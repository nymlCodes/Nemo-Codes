'use client'

import React from 'react'

interface ProjectTechStackProps {
  technologies?: string[]
  maxVisible?: number
  variant?: 'default' | 'compact'
}

export const ProjectTechStack = React.memo(function ProjectTechStack({
  technologies,
  maxVisible = 4,
  variant = 'default',
}: ProjectTechStackProps) {
  const list = Array.isArray(technologies) ? technologies.filter(Boolean) : []
  if (list.length === 0) return null

  const visible = list.slice(0, maxVisible)
  const remainingCount = list.length - visible.length

  return (
    <div className="flex flex-wrap items-center gap-1.5 xs:gap-2 pt-1">
      {visible.map((tech, idx) => (
        <span
          key={`${tech}-${idx}`}
          className={
            variant === 'compact'
              ? 'px-2.5 py-1 rounded text-[10px] xs:text-xs font-mono text-white/80 bg-white/[0.04] border border-white/10'
              : 'px-2.5 py-1 rounded-md text-[10px] xs:text-xs font-mono text-[#dcdce4] bg-white/[0.04] border border-white/10'
          }
        >
          {tech}
        </span>
      ))}
      {remainingCount > 0 && (
        <span className="px-2 py-1 rounded-md text-[10px] xs:text-xs font-mono text-white/40">
          +{remainingCount} more
        </span>
      )}
    </div>
  )
})
