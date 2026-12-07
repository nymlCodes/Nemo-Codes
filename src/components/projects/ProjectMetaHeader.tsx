'use client'

import React from 'react'
import { formatShowcaseIndex } from '../../lib/projectUtils'

interface ProjectMetaHeaderProps {
  showcaseNumber: number
  category?: string
  architecture?: string | null
}

export const ProjectMetaHeader = React.memo(function ProjectMetaHeader({
  showcaseNumber,
  category,
  architecture,
}: ProjectMetaHeaderProps) {
  const showArchitecture =
    Boolean(architecture) &&
    architecture!.toLowerCase() !== (category || '').trim().toLowerCase()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6 text-xs font-mono text-[#82828e]">
      <span className="text-base xs:text-lg sm:text-xl font-bold text-white/50 tracking-wider">
        {formatShowcaseIndex(showcaseNumber)} // SHOWCASE
      </span>

      <div className="flex flex-wrap items-center gap-2">
        {showArchitecture && (
          <span className="uppercase tracking-widest px-2.5 xs:px-3 py-1 rounded-full bg-white/[0.02] border border-white/[0.08] text-white/60 text-[10px] xs:text-[11px]">
            {architecture}
          </span>
        )}
        {category && (
          <span className="uppercase tracking-widest px-2.5 xs:px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-white/80 text-[10px] xs:text-[11px]">
            {category}
          </span>
        )}
      </div>
    </div>
  )
})
