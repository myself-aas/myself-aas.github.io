'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu } from '@base-ui/react/menu';
import { Select } from '@base-ui/react/select';
import { ORCID_ID, ORCID_PROFILE, type Publication } from '@/lib/sources/orcid';
import { BookOpen, ExternalLink, FileText, Share2, Linkedin, Link as LinkIcon, Filter, ArrowUpDown, Quote, Copy, Check, ChevronDown } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useToastManager } from './ui/toast';

const SORT_LABELS: Record<'year' | 'impactFactor', string> = {
  impactFactor: 'Sort by Impact Factor',
  year: 'Sort by Year (Newest)',
};

const manualPublications: Publication[] = [
  {
    title: 'HEART-Net: An ultra-lightweight multimodal neural network for on-device cattle live-weight estimation and precision phytogenic dosing',
    year: '2026',
    url: 'https://doi.org/10.1016/j.atech.2026.102587',
    source: 'Smart Agricultural Technology',
    authors: 'Ashif Ahmed Shuvo, Sakibul Hasan, Abir Anjum, Asaduzzaman Shahed, Mohammad Al-Mamun',
    impactFactor: 7.2,
    type: 'Journal article',
    doi: '10.1016/j.atech.2026.102587'
  },
  {
    title: 'EinsteinNet and State-of-the-Art ML Models for Android-Based Orange Classification: Integration, Evaluation, and Deployment',
    year: '2025',
    url: 'https://doi.org/10.1016/j.atech.2025.101072',
    source: 'Smart Agricultural Technology',
    authors: 'Ashif Ahmed Shuvo, Wahada Jinnat Oishy Bhuian, Afzal Rahman, Abdullah Iqbal',
    impactFactor: 7.2,
    type: 'Journal article',
    doi: '10.1016/j.atech.2025.101072'
  },
  {
    title: 'Comparative Analysis of Regression Models for Commodity Price Prediction',
    year: '2025',
    url: 'https://doi.org/10.2139/ssrn.5248271',
    source: 'SSRN',
    authors: 'Ashif Ahmed Shuvo',
    impactFactor: 0,
    type: 'Preprint',
    doi: '10.2139/ssrn.5248271'
  },
  {
    title: 'Integration of Machine Learning in an Android Application for Automated Orange Identification and Classification',
    year: '2025',
    url: 'https://doi.org/10.2139/ssrn.5183017',
    source: 'SSRN',
    authors: 'Ashif Ahmed Shuvo, Wahada Jinnat Oishy Bhuian, Afzal Rahman, Abdullah Iqbal',
    impactFactor: 0,
    type: 'Preprint',
    doi: '10.2139/ssrn.5183017'
  },
  {
    title: 'Orange Fruit Image Dataset for Classification',
    year: '2026',
    url: 'https://data.mendeley.com/datasets/zk4hzhtcdd/2',
    source: 'Mendeley Data',
    authors: 'Ashif Shuvo, Most.Subrina Afrin Monika, Wahada Jinnat Oishy Bhuian',
    impactFactor: 0,
    type: 'Dataset',
    doi: '10.17632/ZK4HZHTCDD.2'
  },
  {
    title: 'Retail Market Price Dataset for Wheat Flour and Macroeconomic Indicators in Bangladesh',
    year: '2026',
    url: 'https://data.mendeley.com/datasets/5m4d33mxrs/1',
    source: 'Mendeley Data',
    authors: 'Ashif Ahmed Shuvo, Subrina Afrin Monika, Mahadi Abser Turza, Md. Asif Iqbal, Ismat Ara Begum, Mohammad Jahangir Alam',
    impactFactor: 0,
    type: 'Dataset',
    doi: '10.17632/5M4D33MXRS.1'
  },
  {
    title: 'CatalystLab: AI-Powered Research Brainstorming and Parallel Literature Discovery Platform',
    year: '2026',
    url: 'https://github.com/myself-aas/CatalystLab',
    source: 'Github',
    authors: 'Ashif Ahmed Shuvo',
    impactFactor: 0,
    type: 'Software',
    doi: '10.5281/ZENODO.19362937'
  },
  {
    title: 'SmartHerbo: A Privacy-First, On-Device Hybrid Neural-Biometric System for Precision Bovine Weight Estimation and Metabolic Nutritional Scaling',
    year: '2026',
    url: 'https://github.com/myself-aas/Smart-Herbo',
    source: 'Github',
    authors: 'Ashif Ahmed Shuvo',
    impactFactor: 0,
    type: 'Software',
    doi: '10.5281/ZENODO.19362814'
  },
  {
    title: 'Forecasting Wheat Flour Prices in Bangladesh to 2030: A Bayesian-Optimized XGBoost Framework with Structural Break Detection, Ensemble Methods, and Comprehensive Robustness Validation',
    year: '2026',
    url: '#',
    source: 'Manuscript under preparation',
    authors: 'Ashif Ahmed Shuvo, Subrina Afrin Monika, Mahadi Abser Turza, Md. Asif Iqbal, Ismat Ara Begum, Mohammad Jahangir Alam',
    impactFactor: 0,
    type: 'Manuscript'
  },
];

export default function Publications({
  works,
  limit,
  readAt = null,
}: {
  /** Every work on the ORCID record, read at build time. */
  works: Publication[];
  limit?: number;
  /** When the record was read; null when it could not be. */
  readAt?: string | null;
}) {
  const orcidPubs = works;

  const [sortBy, setSortBy] = useState<'year' | 'impactFactor'>('impactFactor');
  const [filterType, setFilterType] = useState<string>('All');
  const [filterYear, setFilterYear] = useState<string>('All');
  const [copiedCitation, setCopiedCitation] = useState<string | null>(null);
  const [copiedShareIndex, setCopiedShareIndex] = useState<number | null>(null);
  const toastManager = useToastManager();

  // Helper to normalize title for fuzzy matching between ORCID and manual record
  const normalizeTitle = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');

  // Merge ORCID pubs with manual ones, avoiding duplicates by normalized title
  const combinedPubs = [...orcidPubs];
  manualPublications.forEach((manualPub) => {
    const manualNorm = normalizeTitle(manualPub.title);
    const existingIndex = combinedPubs.findIndex((p) => {
      const pNorm = normalizeTitle(p.title);
      return pNorm === manualNorm || (p.doi && manualPub.doi && p.doi.toLowerCase() === manualPub.doi.toLowerCase());
    });

    if (existingIndex === -1) {
      combinedPubs.push(manualPub);
    } else {
      // Keep ORCID live data and overlay rich manual metadata (e.g. Impact Factor or refined authors if missing)
      const existing = combinedPubs[existingIndex];
      combinedPubs[existingIndex] = {
        ...existing,
        ...manualPub,
        // Prefer live ORCID authors if available, fallback to manual authors
        authors: existing.authors || manualPub.authors,
        // Ensure impactFactor from manual record is preserved
        impactFactor: manualPub.impactFactor || existing.impactFactor || 0,
      };
    }
  });

  // Extract unique types and years for filtering
  const uniqueTypes = ['All', ...Array.from(new Set(combinedPubs.map(p => p.type).filter(Boolean))) as string[]];
  const uniqueYears = ['All', ...Array.from(new Set(combinedPubs.map(p => p.year).filter(Boolean))).sort((a, b) => parseInt(b) - parseInt(a)) as string[]];

  // Filter and Sort
  const filteredAndSortedPubs = combinedPubs
    .filter(pub => filterType === 'All' || pub.type === filterType)
    .filter(pub => filterYear === 'All' || pub.year === filterYear)
    .sort((a, b) => {
      if (sortBy === 'impactFactor') {
        return (b.impactFactor || 0) - (a.impactFactor || 0);
      }
      // Undated works sort last rather than producing NaN comparisons.
      const year = (publication: Publication) => Number.parseInt(publication.year, 10) || 0;
      return year(b) - year(a);
    });

  const displayedPubs = limit ? filteredAndSortedPubs.slice(0, limit) : filteredAndSortedPubs;

  const generateCitation = (pub: Publication, format: 'APA' | 'MLA' | 'BibTeX') => {
    const authors = pub.authors || 'Shuvo, Ashif Ahmed et al.';
    const year = pub.year || new Date().getFullYear().toString();
    const title = pub.title;
    const source = pub.source || 'Journal';
    const doi = pub.doi ? `https://doi.org/${pub.doi}` : pub.url;

    switch (format) {
      case 'APA':
        return `${authors} (${year}). ${title}. ${source}. ${doi}`;
      case 'MLA':
        return `${authors}. "${title}." ${source}, ${year}. ${doi}`;
      case 'BibTeX':
        return `@article{shuvo${year}${title.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '')},
  title={${title}},
  author={${authors}},
  journal={${source}},
  year={${year}},
  url={${doi}}
}`;
      default:
        return '';
    }
  };

  const copyCitation = async (pub: Publication, format: 'APA' | 'MLA' | 'BibTeX') => {
    const citation = generateCitation(pub, format);
    try {
      await navigator.clipboard.writeText(citation);
      setCopiedCitation(format);
      toastManager.add({
        title: `${format} citation copied`,
        type: 'success',
        timeout: 2500,
      });
      setTimeout(() => setCopiedCitation(null), 2000);
    } catch {
      toastManager.add({
        title: 'Unable to copy citation',
        type: 'error',
      });
    }
  };

  const handleCopyLink = async (index: number, pub: Publication) => {
    const url = pub.url !== '#' ? pub.url : window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShareIndex(index);
      toastManager.add({
        title: 'Publication link copied',
        type: 'success',
        timeout: 2500,
      });
      setTimeout(() => setCopiedShareIndex(null), 2000);
    } catch {
      setCopiedShareIndex(null);
      toastManager.add({
        title: 'Unable to copy link',
        type: 'error',
      });
    }
  };

  const content = (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {!limit && (
        <p className="datum mb-6 max-w-[62ch]">
          {readAt ? (
            <>
              Read from{' '}
              <a
                href={ORCID_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                className="text-signal hover:underline"
              >
                ORCID {ORCID_ID}
              </a>{' '}
              on {formatDate(readAt, 'gb')}
              : {combinedPubs.length} {combinedPubs.length === 1 ? 'work' : 'works'} on the record —{' '}
              everything ORCID publishes. Works set to limited visibility stay private and cannot
              appear here.
            </>
          ) : (
            <>
              The ORCID record could not be read when this page was built, so only the curated list
              is shown. Everything on the record is at{' '}
              <a
                href={ORCID_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                className="text-signal hover:underline"
              >
                orcid.org/{ORCID_ID}
              </a>
              .
            </>
          )}
        </p>
      )}

      {/* Controls: Filter & Sort - Hide if limited */}
      {!limit && (
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row sheet-panel p-4 rounded-[2px] border border-rule flex-wrap">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-ink-soft" aria-hidden="true" />
              <Select.Root
                value={filterType}
                onValueChange={(val) => {
                  if (val) setFilterType(val);
                }}
              >
                <Select.Trigger
                  aria-label="Filter publications by type"
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-3 py-1.5 text-[0.8125rem] font-medium text-ink transition-colors hover:border-signal focus:outline-none"
                >
                  <Select.Value />
                  <Select.Icon className="text-ink-soft">
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner sideOffset={6} align="start" className="z-30">
                    <Select.Popup className="min-w-44 rounded-[2px] border border-rule bg-paper p-1 text-ink outline-none">
                      <Select.List>
                        {uniqueTypes.map((type) => (
                          <Select.Item
                            key={type}
                            value={type}
                            className="flex cursor-pointer items-center justify-between gap-2 rounded-[2px] px-2.5 py-1.5 text-[0.8125rem] text-ink outline-none data-[highlighted]:bg-band data-[selected]:font-semibold data-[selected]:text-signal"
                          >
                            <Select.ItemText>{type}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.List>
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            </div>

            <div className="flex items-center gap-2 border-l border-rule pl-4">
              <span className="text-[0.8125rem] text-ink-soft">Year:</span>
              <Select.Root
                value={filterYear}
                onValueChange={(val) => {
                  if (val) setFilterYear(val);
                }}
              >
                <Select.Trigger
                  aria-label="Filter publications by year"
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-3 py-1.5 text-[0.8125rem] font-medium text-ink transition-colors hover:border-signal focus:outline-none"
                >
                  <Select.Value />
                  <Select.Icon className="text-ink-soft">
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner sideOffset={6} align="start" className="z-30">
                    <Select.Popup className="min-w-28 rounded-[2px] border border-rule bg-paper p-1 text-ink outline-none">
                      <Select.List>
                        {uniqueYears.map((year) => (
                          <Select.Item
                            key={year}
                            value={year}
                            className="flex cursor-pointer items-center justify-between gap-2 rounded-[2px] px-2.5 py-1.5 text-[0.8125rem] text-ink outline-none data-[highlighted]:bg-band data-[selected]:font-semibold data-[selected]:text-signal"
                          >
                            <Select.ItemText>{year}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.List>
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-ink-soft" aria-hidden="true" />
            <Select.Root
              value={sortBy}
              items={SORT_LABELS}
              onValueChange={(val) => {
                if (val === 'year' || val === 'impactFactor') setSortBy(val);
              }}
            >
              <Select.Trigger
                aria-label="Sort publications"
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-3 py-1.5 text-[0.8125rem] font-medium text-ink transition-colors hover:border-signal focus:outline-none"
              >
                <Select.Value />
                <Select.Icon className="text-ink-soft">
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner sideOffset={6} align="end" className="z-30">
                  <Select.Popup className="min-w-48 rounded-[2px] border border-rule bg-paper p-1 text-ink outline-none">
                    <Select.List>
                      <Select.Item
                        value="impactFactor"
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-[2px] px-2.5 py-1.5 text-[0.8125rem] text-ink outline-none data-[highlighted]:bg-band data-[selected]:font-semibold data-[selected]:text-signal"
                      >
                        <Select.ItemText>Sort by Impact Factor</Select.ItemText>
                        <Select.ItemIndicator>
                          <Check className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                        </Select.ItemIndicator>
                      </Select.Item>
                      <Select.Item
                        value="year"
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-[2px] px-2.5 py-1.5 text-[0.8125rem] text-ink outline-none data-[highlighted]:bg-band data-[selected]:font-semibold data-[selected]:text-signal"
                      >
                        <Select.ItemText>Sort by Year (Newest)</Select.ItemText>
                        <Select.ItemIndicator>
                          <Check className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                        </Select.ItemIndicator>
                      </Select.Item>
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
          <AnimatePresence>
            {displayedPubs.map((pub, index) => (
              <motion.div
                key={index}
                layout
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="group relative flex flex-col rounded-[2px] border border-rule bg-band p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-signal dark:border-rule"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-[0.8125rem] font-medium">
                      <span className="inline-flex items-center gap-1 rounded-[2px] bg-signal-wash px-2.5 py-1 text-signal">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        {pub.type || 'Publication'}
                      </span>
                      <span className="text-ink-soft dark:text-ink-soft">• {pub.year}</span>
                      {pub.impactFactor && pub.impactFactor > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 text-teal">
                          IF: {pub.impactFactor}
                        </span>
                      ) : null}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-ink leading-tight mb-2">
                      {pub.title}
                    </h3>
                    
                    {pub.authors && (
                      <p className="text-sm text-ink-soft mb-3">
                        {pub.authors}
                      </p>
                    )}
                    
                    <div className="text-sm font-medium text-ink">
                      {pub.source}
                    </div>
                    {pub.doi && (
                      <div className="text-[0.8125rem] text-ink-soft dark:text-ink-soft mt-1">
                        DOI: {pub.doi}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-4 sm:mt-0">
                    {/* Cite Menu */}
                    <Menu.Root>
                      <Menu.Trigger
                        type="button"
                        className="p-2 text-ink-soft hover:text-teal hover:bg-paper rounded-[2px] transition-colors"
                        aria-label={`Cite ${pub.title}`}
                        title="Cite this publication"
                      >
                        <Quote className="h-5 w-5" aria-hidden="true" />
                      </Menu.Trigger>
                      <Menu.Portal>
                        <Menu.Positioner sideOffset={8} align="end" className="z-30">
                          <Menu.Popup className="w-56 rounded-[2px] border border-rule bg-paper p-2 text-ink outline-none">
                            <Menu.Group>
                              <Menu.GroupLabel className="datum mb-1 border-b border-rule px-3 py-2">
                                Copy Citation
                              </Menu.GroupLabel>
                              {(['APA', 'MLA', 'BibTeX'] as const).map((format) => (
                                <Menu.Item
                                  key={format}
                                  closeOnClick={false}
                                  onClick={() => copyCitation(pub, format)}
                                  className="flex w-full cursor-pointer items-center justify-between rounded-[2px] px-3 py-2 text-sm text-ink outline-none data-[highlighted]:bg-band"
                                >
                                  <span>{format}</span>
                                  {copiedCitation === format ? (
                                    <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                                  ) : (
                                    <Copy className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                                  )}
                                </Menu.Item>
                              ))}
                            </Menu.Group>
                          </Menu.Popup>
                        </Menu.Positioner>
                      </Menu.Portal>
                    </Menu.Root>

                    {/* Share Menu */}
                    <Menu.Root>
                      <Menu.Trigger
                        type="button"
                        className="p-2 text-ink-soft hover:text-signal hover:bg-signal-wash rounded-[2px] transition-colors"
                        aria-label={copiedShareIndex === index ? 'Link Copied' : `Share ${pub.title}`}
                      >
                        {copiedShareIndex === index ? (
                          <Check className="h-5 w-5 text-teal" aria-hidden="true" />
                        ) : (
                          <Share2 className="h-5 w-5" aria-hidden="true" />
                        )}
                      </Menu.Trigger>
                      <Menu.Portal>
                        <Menu.Positioner sideOffset={8} align="end" className="z-30">
                          <Menu.Popup className="w-48 rounded-[2px] border border-rule bg-paper p-2 text-ink outline-none">
                            <Menu.LinkItem
                              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                                pub.url !== '#' ? pub.url : 'https://myself-aas.vercel.app/publications'
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              closeOnClick
                              className="flex w-full items-center gap-2 rounded-[2px] px-3 py-2 text-sm text-ink outline-none data-[highlighted]:bg-band"
                            >
                              <Linkedin className="h-4 w-4 text-signal-deep" aria-hidden="true" /> LinkedIn
                            </Menu.LinkItem>
                            <Menu.Item
                              closeOnClick
                              onClick={() => handleCopyLink(index, pub)}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-[2px] px-3 py-2 text-sm text-ink outline-none data-[highlighted]:bg-band"
                            >
                              <LinkIcon className="h-4 w-4 text-ink-soft" aria-hidden="true" />{' '}
                              {copiedShareIndex === index ? 'Link Copied' : 'Copy Link'}
                            </Menu.Item>
                          </Menu.Popup>
                        </Menu.Positioner>
                      </Menu.Portal>
                    </Menu.Root>

                    {pub.url !== '#' ? (
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-[2px] bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-signal hover:text-paper"
                      >
                        Read Paper
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-[2px] bg-band px-5 py-2.5 text-sm font-medium text-ink-soft dark:text-ink-soft">
                        <FileText className="h-4 w-4" />
                        In Prep
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
      </div>
    </motion.div>
  );

  return content;
}
