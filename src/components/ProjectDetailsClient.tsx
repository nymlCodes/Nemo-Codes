'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, MotionConfig, useReducedMotion, type Variants } from 'motion/react'
import {
  FaGithub,
  FaClock,
  FaUsers,
  FaCheckCircle,
  FaLightbulb,
  FaBug,
  FaTools,
  FaRocket,
  FaArrowLeft,
  FaServer,
  FaLayerGroup,
} from 'react-icons/fa'
import { FiArrowUpRight } from 'react-icons/fi'
import { Project } from '../types'
import {
  getProjectArchitecture,
  getProjectDescription,
  getProjectLinks,
  getProjectThumbnail,
} from '../lib/projectUtils'

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

interface ProjectDetailsClientProps {
  project: Project | null
}

export default function ProjectDetailsClient({ project }: ProjectDetailsClientProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [imageFailed, setImageFailed] = useState(false)

  if (!project) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 xs:px-6 pb-28 md:pb-16">
        <div className="max-w-md w-full p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0a0a0e] text-center space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-[#82828e]">
            404 // NOT FOUND
          </p>
          <h1
            className="text-2xl sm:text-3xl font-extrabold text-white uppercase"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            Project Not Found
          </h1>
          <p
            className="text-[#a0a0ae] text-sm"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            The requested project details could not be located.
          </p>
          <Link href="/projects" className="btn-editorial-primary text-xs !py-2.5 !px-5 inline-flex">
            <FaArrowLeft className="text-[10px]" aria-hidden="true" />
            <span>Back to Case Studies</span>
          </Link>
        </div>
      </div>
    )
  }

  const { liveUrl, clientRepoUrl, serverRepoUrl } = getProjectLinks(project)
  const architecture = getProjectArchitecture(project)
  const thumbnail = getProjectThumbnail(project)
  const description = getProjectDescription(project)

  const technologies = Array.isArray(project.technologies) ? project.technologies.filter(Boolean) : []
  const features = Array.isArray(project.features) ? project.features.filter(Boolean) : []
  const errors = Array.isArray(project.errors) ? project.errors : []
  const lessonsLearned = Array.isArray(project.lessonsLearned)
    ? project.lessonsLearned.filter(Boolean)
    : []
  const futurePlans = Array.isArray(project.futurePlans)
    ? project.futurePlans.filter(Boolean)
    : []

  const hasQuickMeta = Boolean(project.duration || project.team || architecture)
  const hasActionLinks = Boolean(liveUrl || clientRepoUrl || serverRepoUrl)

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full max-w-5xl mx-auto px-4 xs:px-6 sm:px-10 py-12 sm:py-24 pb-28 md:pb-24">
        <motion.div
          variants={container}
          initial={prefersReducedMotion ? false : 'hidden'}
          animate="show"
          className="space-y-12 sm:space-y-16"
        >
          {/* Navigation Breadcrumb */}
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6"
          >
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-[#82828e] hover:text-white transition-colors duration-200 min-h-[44px]"
            >
              <span className="w-7 h-7 rounded-full border border-white/10 flex items-center justify-center bg-white/[0.03] group-hover:border-white/40 group-hover:text-white transition-all duration-300">
                <FaArrowLeft className="text-[10px] transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden="true" />
              </span>
              <span>BACK TO CASE STUDIES</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {project.category && (
                <span className="px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase border border-white/10 bg-white/[0.03] text-white/80">
                  {project.category}
                </span>
              )}
              {project.status && (
                <span className="px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase border border-white/15 bg-white/[0.05] text-white flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse motion-reduce:animate-none" />
                  {project.status}
                </span>
              )}
            </div>
          </motion.div>

          {/* Hero Title & Description */}
          <motion.div variants={fadeUp} className="space-y-4 min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] sm:tracking-[0.25em] text-[#82828e]">
              <span>// ARCHITECTURE &amp; TECHNICAL SPECIFICATIONS</span>
            </div>

            <h1
              className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase break-words"
              style={{ fontFamily: "'Syne', 'Outfit', sans-serif" }}
            >
              {project.title}
            </h1>

            {description && (
              <p
                className="text-[#b5b5c2] text-sm sm:text-lg leading-relaxed max-w-3xl font-light break-words"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {description}
              </p>
            )}

            {/* Quick Meta Row */}
            {hasQuickMeta && (
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
                {architecture && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-xs font-mono text-white/80">
                    <FaLayerGroup className="text-white/50 shrink-0" aria-hidden="true" />
                    <span>ARCHITECTURE: {architecture}</span>
                  </div>
                )}
                {project.duration && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-xs font-mono text-white/80">
                    <FaClock className="text-white/50 shrink-0" aria-hidden="true" />
                    <span>TIMELINE: {project.duration}</span>
                  </div>
                )}
                {project.team && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-xs font-mono text-white/80">
                    <FaUsers className="text-white/50 shrink-0" aria-hidden="true" />
                    <span>STRUCTURE: {project.team}</span>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Cinematic Preview & Action Banner */}
          <motion.div variants={fadeUp} className="space-y-6">
            <div className="group relative w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden border border-white/15 bg-[#0a0a0e] shadow-2xl">
              {/* Corner architectural brackets */}
              <div className="pointer-events-none absolute top-3 xs:top-4 left-3 xs:left-4 w-3 h-3 border-t border-l border-white/40 z-20" />
              <div className="pointer-events-none absolute top-3 xs:top-4 right-3 xs:right-4 w-3 h-3 border-t border-r border-white/40 z-20" />
              <div className="pointer-events-none absolute bottom-3 xs:bottom-4 left-3 xs:left-4 w-3 h-3 border-b border-l border-white/40 z-20" />
              <div className="pointer-events-none absolute bottom-3 xs:bottom-4 right-3 xs:right-4 w-3 h-3 border-b border-r border-white/40 z-20" />

              {thumbnail && !imageFailed ? (
                <Image
                  src={thumbnail}
                  alt={project.title || 'Project preview'}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 944px"
                  onError={() => setImageFailed(true)}
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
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
                    className="mt-2 text-base sm:text-lg font-bold uppercase tracking-tight text-white/70"
                    style={{ fontFamily: "'Syne', 'Outfit', sans-serif" }}
                  >
                    {project.title}
                  </span>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 z-10" />
            </div>

            {/* Action Links Bar */}
            {hasActionLinks && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-editorial-primary text-xs min-h-[44px]"
                  >
                    <span>Launch Live System</span>
                    <FiArrowUpRight className="text-sm" aria-hidden="true" />
                  </a>
                )}

                {clientRepoUrl && (
                  <a
                    href={clientRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-editorial-ghost text-xs min-h-[44px]"
                  >
                    <FaGithub aria-hidden="true" />
                    <span>Client Source Code</span>
                  </a>
                )}

                {serverRepoUrl && (
                  <a
                    href={serverRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-editorial-ghost text-xs min-h-[44px]"
                  >
                    <FaServer aria-hidden="true" />
                    <span>Server Source Code</span>
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Technologies Grid */}
          {technologies.length > 0 && (
            <motion.section variants={fadeUp} className="space-y-4 pt-8 border-t border-white/[0.08]">
              <span
                className="text-xs font-mono uppercase tracking-[0.25em] text-[#82828e]"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                FRAMEWORKS &amp; STACK
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {technologies.map((tech, idx) => (
                  <span
                    key={`${tech}-${idx}`}
                    className="px-3.5 py-1.5 rounded-lg border border-white/[0.09] bg-white/[0.02] text-xs font-mono text-[#dcdce4]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.section>
          )}

          {/* Key Features */}
          {features.length > 0 && (
            <motion.section variants={fadeUp} className="space-y-4 pt-8 border-t border-white/[0.08]">
              <span
                className="text-xs font-mono uppercase tracking-[0.25em] text-[#82828e]"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                ENGINEERING HIGHLIGHTS
              </span>
              <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
                {features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-white/[0.08] bg-[#0c0c10] flex items-start gap-3 min-w-0"
                  >
                    <FaCheckCircle className="text-white/60 text-xs mt-1 shrink-0" aria-hidden="true" />
                    <p
                      className="text-xs sm:text-sm text-[#c8c5dc] leading-relaxed break-words"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {feature}
                    </p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {/* Challenges & Solutions */}
          {errors.length > 0 && (
            <motion.section variants={fadeUp} className="space-y-6 pt-8 border-t border-white/[0.08]">
              <span
                className="text-xs font-mono uppercase tracking-[0.25em] text-[#82828e]"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                TECHNICAL CHALLENGES &amp; RESOLUTIONS
              </span>
              <div className="space-y-4 pt-1">
                {errors.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 sm:p-6 rounded-2xl border border-white/[0.08] bg-[#0a0a0e] space-y-4"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/10 text-white border border-white/20">
                        CHALLENGE {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3
                        className="text-base font-bold text-white uppercase break-words"
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                      >
                        {item.title}
                      </h3>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 pt-1 font-mono text-xs">
                      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2 min-w-0">
                        <p className="text-[10px] uppercase text-[#82828e] flex items-center gap-1.5">
                          <FaBug className="text-white/40" aria-hidden="true" /> PROBLEM DIAGNOSIS
                        </p>
                        <p
                          className="text-xs text-[#c0c0cc] leading-relaxed font-sans break-words"
                          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                          {item.problem}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2 min-w-0">
                        <p className="text-[10px] uppercase text-white/80 flex items-center gap-1.5">
                          <FaTools className="text-white/60" aria-hidden="true" /> ARCHITECTURAL RESOLUTION
                        </p>
                        <p
                          className="text-xs text-[#c0c0cc] leading-relaxed font-sans break-words"
                          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                          {item.solution}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {/* Lessons Learned */}
          {lessonsLearned.length > 0 && (
            <motion.section variants={fadeUp} className="space-y-4 pt-8 border-t border-white/[0.08]">
              <span
                className="text-xs font-mono uppercase tracking-[0.25em] text-[#82828e]"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                KEY LEARNINGS &amp; RETROSPECTIVE
              </span>
              <div className="space-y-3 pt-1">
                {lessonsLearned.map((lesson, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-white/[0.08] bg-[#0c0c10] flex items-start gap-3 min-w-0"
                  >
                    <FaLightbulb className="text-white/50 text-xs mt-1 shrink-0" aria-hidden="true" />
                    <p
                      className="text-xs sm:text-sm text-[#c8c5dc] leading-relaxed break-words"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {lesson}
                    </p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {/* Future Plans */}
          {futurePlans.length > 0 && (
            <motion.section variants={fadeUp} className="space-y-4 pt-8 border-t border-white/[0.08]">
              <span
                className="text-xs font-mono uppercase tracking-[0.25em] text-[#82828e]"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                PLANNED ROADMAP &amp; ENHANCEMENTS
              </span>
              <div className="space-y-3 pt-1">
                {futurePlans.map((plan, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-white/[0.08] bg-[#0c0c10] flex items-start gap-3 min-w-0"
                  >
                    <FaRocket className="text-white/50 text-xs mt-1 shrink-0" aria-hidden="true" />
                    <p
                      className="text-xs sm:text-sm text-[#c8c5dc] leading-relaxed break-words"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {plan}
                    </p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {/* Bottom Navigation */}
          <motion.div
            variants={fadeUp}
            className="pt-8 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4"
          >
            <Link href="/projects" className="btn-editorial-ghost text-xs min-h-[44px]">
              <FaArrowLeft className="text-[10px]" aria-hidden="true" />
              <span>All Case Studies</span>
            </Link>

            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-white hover:underline min-h-[44px]"
              >
                <span>Visit Live Application</span>
                <FiArrowUpRight className="text-sm" aria-hidden="true" />
              </a>
            )}
          </motion.div>
        </motion.div>
      </div>
    </MotionConfig>
  )
}
