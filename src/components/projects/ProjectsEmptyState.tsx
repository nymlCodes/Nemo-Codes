'use client'

import React from 'react'
import { ProjectsHeader } from './ProjectsHeader'

export const ProjectsEmptyState = React.memo(function ProjectsEmptyState() {
  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 xs:px-6 sm:px-10 lg:px-16 py-16 sm:py-32 pb-28 md:pb-24 space-y-12">
      <ProjectsHeader compact />

      <div className="p-6 sm:p-12 rounded-2xl border border-white/10 bg-[#0a0a0e] text-center space-y-4 max-w-xl mx-auto">
        <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block animate-pulse" />
        <p className="font-mono text-xs text-white/50 tracking-widest uppercase">
          SERVER ERROR // DATA UNAVAILABLE
        </p>
        <h3 className="text-lg sm:text-xl font-bold text-white uppercase font-sans">
          Unable to connect to backend
        </h3>
        <p className="text-xs sm:text-sm text-[#82828e] font-light leading-relaxed">
          Could not fetch projects from the configured backend server. Please verify that the API server is online.
        </p>
      </div>
    </div>
  )
})
