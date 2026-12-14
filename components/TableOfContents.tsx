'use client';

import React, { useState, useEffect } from 'react';
import { ListTree, ChevronDown, ChevronUp, ArrowUp } from 'lucide-react';
import { Collapsible } from '@base-ui/react/collapsible';
import { Progress } from '@base-ui/react/progress';
import { Button } from './ui/button';
import type { TocItem } from '@/lib/toc';

interface TableOfContentsProps {
  items: TocItem[];
  defaultCollapsed?: boolean;
}

export default function TableOfContents({ items, defaultCollapsed = false }: TableOfContentsProps) {
  const [isOpen, setIsOpen] = useState(!defaultCollapsed);
  const [activeId, setActiveId] = useState<string>('');
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    if (!items || items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length > 0) {
          const topEntry = visibleEntries.reduce((prev, current) => {
            return prev.boundingClientRect.top < current.boundingClientRect.top ? prev : current;
          });
          setActiveId(topEntry.target.id);
        }
      },
      {
        rootMargin: '-80px 0px -50% 0px',
        threshold: [0, 0.5, 1],
      }
    );

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [items]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
        setReadingProgress(Math.round(progress));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!items || items.length < 2) {
    return null;
  }

  const handleScrollToHeading = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      setActiveId(id);
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.pushState(null, '', `#${id}`);
    }
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="my-6 sticky top-20 z-20 w-full transition-all duration-200">
      <Collapsible.Root
        open={isOpen}
        onOpenChange={setIsOpen}
        render={<nav aria-label="Table of contents" />}
        className="overflow-hidden rounded-[14px] border border-[var(--color-border)] bg-[var(--color-card)] shadow-xs transition-colors"
      >
        <Progress.Root value={readingProgress} aria-label="Article reading progress">
          <Progress.Track className="h-0.5 w-full bg-[var(--color-border)]/40 overflow-hidden">
            <Progress.Indicator
              className="h-full bg-[var(--color-brand-primary)] transition-all duration-150 ease-out"
              style={{ width: `${readingProgress}%` }}
            />
          </Progress.Track>
        </Progress.Root>

        <div className="flex items-center justify-between px-4 py-3 bg-[var(--color-card)]">
          <Collapsible.Trigger
            className="group flex flex-1 items-center gap-2 text-left font-sans text-[12px] font-semibold uppercase tracking-wider text-[var(--color-foreground)] transition-colors hover:text-[var(--color-brand-primary)] focus:outline-none cursor-pointer"
          >
            <ListTree className="h-4 w-4 text-[var(--color-brand-primary)] shrink-0" aria-hidden="true" />
            <span className="flex items-center gap-2">
              <span>Table of Contents</span>
              <span className="rounded-full bg-[var(--color-secondary)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--color-muted-foreground)] border border-[var(--color-border)]">
                {items.length} sections
              </span>
            </span>
          </Collapsible.Trigger>

          <div className="flex items-center gap-1.5 pl-2">
            {readingProgress > 15 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleScrollToTop}
                title="Back to top"
                className="p-1 rounded-full hover:bg-[var(--color-secondary)] hover:text-[var(--color-brand-primary)] active:scale-95"
                aria-label="Scroll back to top"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}

            <Collapsible.Trigger
              className="flex items-center justify-center rounded-full p-1.5 text-[var(--color-muted-foreground)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-brand-primary)] transition-colors cursor-pointer active:scale-95"
              aria-label={isOpen ? 'Collapse table of contents' : 'Expand table of contents'}
            >
              {isOpen ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </Collapsible.Trigger>
          </div>
        </div>

        <Collapsible.Panel className="overflow-hidden border-t border-[var(--color-border)] px-3 py-3 bg-[var(--color-card)] max-h-[55vh] overflow-y-auto transition-[height,opacity] duration-200 data-[starting-style]:h-0 data-[starting-style]:opacity-0 data-[ending-style]:h-0 data-[ending-style]:opacity-0">
          <ul className="space-y-1 text-[13px] font-sans">
            {items.map((item) => {
              const isActive = activeId === item.id;
              const levelIndent =
                item.level === 3 ? 'pl-4' : item.level >= 4 ? 'pl-7' : 'pl-0';

              return (
                <li key={item.id} className={levelIndent}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleScrollToHeading(item.id, e)}
                    className={`group flex items-start gap-2 rounded-lg px-2.5 py-1.5 transition-all ${
                      isActive
                        ? 'bg-[var(--color-brand-primary)]/10 font-medium text-[var(--color-brand-primary)]'
                        : 'text-[var(--color-muted-foreground)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-foreground)]'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                        isActive ? 'bg-[var(--color-brand-primary)]' : 'bg-[var(--color-border)] group-hover:bg-[var(--color-muted-foreground)]'
                      }`}
                    />
                    <span className="line-clamp-2 leading-relaxed">{item.text}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </Collapsible.Panel>
      </Collapsible.Root>
    </div>
  );
}
