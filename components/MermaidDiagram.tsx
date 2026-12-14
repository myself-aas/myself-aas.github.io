'use client';

import React, { useEffect, useRef, useState, useId } from 'react';
import { useTheme } from 'next-themes';

interface MermaidApi {
  initialize: (config: Record<string, unknown>) => void;
  render: (id: string, text: string) => Promise<{ svg: string }>;
}

declare global {
  interface Window {
    mermaid?: MermaidApi;
    __mermaidLoaderPromise?: Promise<MermaidApi>;
  }
}

function loadMermaid(): Promise<MermaidApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Mermaid runs in the browser only'));
  }
  if (window.mermaid) {
    return Promise.resolve(window.mermaid);
  }
  if (window.__mermaidLoaderPromise) {
    return window.__mermaidLoaderPromise;
  }

  // Lazy-load mermaid through the bundler: the site is a static GitHub Pages
  // export, so there is no API route to vendor the script at runtime.
  window.__mermaidLoaderPromise = import('mermaid')
    .then((mod) => {
      const mermaid = mod.default as unknown as MermaidApi;
      window.mermaid = mermaid;
      return mermaid;
    })
    .catch((err) => {
      window.__mermaidLoaderPromise = undefined;
      throw err;
    });

  return window.__mermaidLoaderPromise;
}

interface MermaidDiagramProps {
  chart: string;
}

export default function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const { resolvedTheme } = useTheme();
  const rawId = useId();
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    let isMounted = true;

    async function renderDiagram() {
      if (!chart) return;

      try {
        const mermaid = await loadMermaid();
        const isDark = resolvedTheme === 'dark';

        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'neutral',
          securityLevel: 'loose',
          fontFamily: 'inherit',
          htmlLabels: true,
          themeVariables: isDark
            ? {
                darkMode: true,
                background: '#1d1d1f',
                primaryColor: '#2997ff',
                primaryTextColor: '#ffffff',
                primaryBorderColor: '#2997ff',
                lineColor: '#48484a',
                secondaryColor: '#5ac8fa',
                tertiaryColor: '#ff9f0a',
              }
            : {
                darkMode: false,
                background: '#ffffff',
                primaryColor: '#0066cc',
                primaryTextColor: '#1d1d1f',
                primaryBorderColor: '#0066cc',
                lineColor: '#d2d2d7',
                secondaryColor: '#2997ff',
                tertiaryColor: '#ff9500',
              },
        });

        const cleanChart = chart.trim();
        const { svg: renderedSvg } = await mermaid.render(diagramId, cleanChart);

        if (isMounted) {
          setSvg(renderedSvg);
          setError(false);
        }
      } catch (err) {
        console.error('Mermaid render error:', err);
        if (isMounted) {
          setError(true);
        }
      }
    }

    renderDiagram();

    return () => {
      isMounted = false;
    };
  }, [chart, resolvedTheme, diagramId]);

  if (error) {
    return (
      <div className="my-6 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-card)] p-4 text-xs text-[var(--color-muted-foreground)]">
        <div className="font-mono text-xs text-[var(--color-brand-primary)] uppercase mb-2">Diagram Flowchart</div>
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--color-foreground)]">{chart}</pre>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="my-6 flex justify-center overflow-x-auto rounded-[18px] border border-[var(--color-border)] bg-[var(--color-card)] p-6"
    >
      {svg ? (
        <div
          className="mermaid-svg-container w-full max-w-full flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div role="status" className="flex h-32 w-full items-center justify-center text-xs text-[var(--color-muted-foreground)]">
          Rendering visual diagram…
        </div>
      )}
    </div>
  );
}
