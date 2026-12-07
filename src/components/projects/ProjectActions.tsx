'use client'

import React from 'react'
import Link from 'next/link'
import { FiArrowUpRight } from 'react-icons/fi'
import { FaGithub, FaServer } from 'react-icons/fa'
import { Project } from '../../types'
import { getProjectLinks, getProjectRoute } from '../../lib/projectUtils'

interface ProjectActionsProps {
  project: Project
  align?: 'start' | 'end'
}

export const ProjectActions = React.memo(function ProjectActions({
  project,
  align = 'start',
}: ProjectActionsProps) {
  const detailRoute = getProjectRoute(project)
  const { liveUrl, clientRepoUrl, serverRepoUrl } = getProjectLinks(project)

  const clientLabel = serverRepoUrl ? 'Client Repo' : 'GitHub'

  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 xs:gap-3 ${
        align === 'end' ? 'lg:justify-end' : ''
      }`}
    >
      <Link
        href={detailRoute}
        className="btn-editorial-primary text-xs !py-2.5 !px-4 xs:!px-5 inline-flex items-center gap-2 min-h-[44px]"
      >
        <span>View Details</span>
        <FiArrowUpRight aria-hidden="true" />
      </Link>

      {liveUrl && (
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-editorial-ghost text-xs !py-2.5 !px-3.5 xs:!px-4 min-h-[44px]"
        >
          <span>Live Demo</span>
          <FiArrowUpRight aria-hidden="true" />
        </a>
      )}

      {clientRepoUrl && (
        <a
          href={clientRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-editorial-ghost text-xs !py-2.5 !px-3.5 xs:!px-4 min-h-[44px]"
        >
          <FaGithub aria-hidden="true" />
          <span>{clientLabel}</span>
        </a>
      )}

      {serverRepoUrl && (
        <a
          href={serverRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-editorial-ghost text-xs !py-2.5 !px-3.5 xs:!px-4 min-h-[44px]"
        >
          <FaServer aria-hidden="true" />
          <span>Server Repo</span>
        </a>
      )}
    </div>
  )
})
