import React from 'react'
import getProjects from '../../lib/projects'
import { sortProjectsByFeaturedOrder } from '../../lib/projectUtils'
import ProjectsClient from '../ProjectsClient'

export default async function Projects() {
  const projects = sortProjectsByFeaturedOrder(await getProjects())

  return <ProjectsClient projects={projects} />
}
