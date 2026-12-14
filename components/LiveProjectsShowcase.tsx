'use client';

import React from 'react';
import Image from 'next/image';
import { ExternalLink, Radio, ArrowUpRight, Github } from 'lucide-react';

export interface LiveProjectItem {
  id: string;
  name: string;
  tagline: string;
  domain: string;
  url: string;
  githubUrl: string;
  coverImage: string;
  description: string;
  badgeText: string;
  metric1Label: string;
  metric1Val: string;
  metric2Label: string;
  metric2Val: string;
  techStack: string;
}

export const LIVE_PROJECTS: LiveProjectItem[] = [
  {
    id: 'hazardnet',
    name: 'HazardNet',
    tagline: 'Multi-Hazard Early Warning System',
    domain: 'hazardnet.live',
    url: 'https://hazardnet.live',
    githubUrl: 'https://github.com/myself-aas/HazardNet',
    coverImage: '/images/projects/hazardnet_cover.jpg',
    description:
      "Dated continuous 15-day daily hazard outlooks for Bangladesh's 64 districts: agricultural disaster risk reduction, open validation scorecard, and real-time climate alerts.",
    badgeText: 'Featured Prime Pick',
    metric1Label: 'Coverage',
    metric1Val: '64 Districts',
    metric2Label: 'Forecast',
    metric2Val: '15-Day Outlook',
    techStack: 'Vite · React · PWA',
  },
  {
    id: 'catalystlab',
    name: 'CatalystLab',
    tagline: 'Six-Dimension Website & AI Health Audit',
    domain: 'catalystlab.tech',
    url: 'https://catalystlab.tech',
    githubUrl: 'https://github.com/myself-aas/CatalystLab',
    coverImage: '/images/projects/catalystlab_cover.jpg',
    description:
      'Automated site health audit across rendering efficiency, latency, security headers, carbon emissions, and AI readiness metrics with granular measurements.',
    badgeText: 'AI Readiness Audit',
    metric1Label: 'Analysis',
    metric1Val: '6 Dimensions',
    metric2Label: 'Audit Speed',
    metric2Val: '< 28ms Latency',
    techStack: 'TypeScript · Gemini AI',
  },
  {
    id: 'researchwithme',
    name: 'ResearchWithMe',
    tagline: 'Open-Access Scholarly Reviews & Teardowns',
    domain: 'researchwith.me',
    url: 'https://researchwith.me',
    githubUrl: 'https://github.com/myself-aas/researchwithme',
    coverImage: '/images/projects/researchwithme_cover.jpg',
    description:
      'Open-access scholarly essays, reproducible paper reviews, citation network graphs, and rigorous repository teardowns from verified domain experts.',
    badgeText: 'Open Science Hub',
    metric1Label: 'Access',
    metric1Val: '100% Open',
    metric2Label: 'Standards',
    metric2Val: 'Reproducible',
    techStack: 'Next.js · Tailwind CSS',
  },
  {
    id: 'smartherbo',
    name: 'SmartHerbo',
    tagline: 'Neural Biometric Bovine Weight Scanner',
    domain: 'smartherbo.vercel.app',
    url: 'https://smartherbo.vercel.app',
    githubUrl: 'https://github.com/myself-aas/Smart-Herbo',
    coverImage: '/images/projects/smartherbo_cover.jpg',
    description:
      'Privacy-first, on-device hybrid neural-biometric system (HEART-Net) for single-view cattle live-weight estimation and metabolic phytogenic dosage scaling.',
    badgeText: 'Precision Ag Tool',
    metric1Label: 'Field MAE',
    metric1Val: '5.1 kg (99.6%)',
    metric2Label: 'On-Device',
    metric2Val: '38ms INT8',
    techStack: 'Kotlin · PyTorch · TFLite',
  },
];

export default function LiveProjectsShowcase() {
  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <div>
          <h3 className="font-serif text-xl sm:text-2xl font-[560] text-ink flex items-center gap-2.5">
            <Radio className="h-5 w-5 text-teal" aria-hidden="true" />
            <span>Live Deployed Applications</span>
          </h3>
          <p className="text-[0.8125rem] sm:text-sm text-ink-soft mt-1">
            Production web apps, climate alert platforms, and research tools
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-[2px] bg-band px-3 py-1 text-[0.8125rem] font-sans font-medium text-teal border border-rule">
            4 Live Production Systems
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LIVE_PROJECTS.map((project) => (
          <article
            key={project.id}
            className="group flex flex-col justify-between overflow-hidden rounded-[2px] border border-rule bg-band transition-all duration-200 hover:-translate-y-0.5 hover:border-signal"
          >
            <div data-visual className="relative aspect-[16/10] w-full overflow-hidden border-b border-rule bg-paper">
              <Image
                src={project.coverImage}
                alt={`${project.name} live application preview cover`}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center rounded-[2px] border border-rule bg-paper px-2.5 py-0.5 text-[0.8125rem] font-sans font-medium text-ink-soft">
                    {project.badgeText}
                  </span>
                  <span className="font-mono text-[0.8125rem] font-medium text-teal">
                    {project.domain}
                  </span>
                </div>

                <div className="mb-3">
                  <h4 className="font-serif text-xl sm:text-2xl font-[560] text-ink group-hover:text-signal transition-colors">
                    {project.name}
                  </h4>
                  <p className="text-[0.8125rem] font-sans font-medium text-ink-soft mt-0.5">
                    {project.tagline}
                  </p>
                </div>

                <p className="text-sm text-ink-soft leading-relaxed line-clamp-3">
                  {project.description}
                </p>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-3 border-t border-rule pt-4 pb-3">
                  <div className="border-r border-rule pr-3">
                    <span className="block text-[0.8125rem] font-sans text-ink-soft">
                      {project.metric1Label}
                    </span>
                    <span className="font-serif text-base font-semibold text-ink tabular-nums">
                      {project.metric1Val}
                    </span>
                  </div>
                  <div className="pl-1">
                    <span className="block text-[0.8125rem] font-sans text-ink-soft">
                      {project.metric2Label}
                    </span>
                    <span className="font-serif text-base font-semibold text-ink tabular-nums">
                      {project.metric2Val}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-rule pt-3 mt-1 text-[0.8125rem] font-sans">
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${project.name} at ${project.domain}`}
                    className="inline-flex items-center gap-1.5 font-medium text-signal underline decoration-signal/40 underline-offset-4 hover:decoration-signal transition-colors"
                  >
                    <span>Launch App</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <div className="flex items-center gap-4">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ink-soft hover:text-ink transition-colors"
                    >
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Source Code</span>
                    </a>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.domain} in a new tab`}
                      className="inline-flex items-center gap-1 font-mono text-ink-soft hover:text-signal transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
