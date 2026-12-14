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

  window.__mermaidLoaderPromise = new Promise<MermaidApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-mermaid-vendor="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.mermaid) resolve(window.mermaid);
        else reject(new Error('Mermaid global unavailable after load'));
      });
      existing.addEventListener('error', () => reject(new Error('Failed to load Mermaid script')));
      return;
    }

    const script = document.createElement('script');
    script.src = '/api/vendor/mermaid/';
    script.async = true;
    script.dataset.mermaidVendor = 'true';
    script.onload = () => {
      if (window.mermaid) {
        resolve(window.mermaid);
      } else {
        window.__mermaidLoaderPromise = undefined;
        reject(new Error('Mermaid global unavailable after load'));
      }
    };
    script.onerror = () => {
      window.__mermaidLoaderPromise = undefined;
      reject(new Error('Failed to load Mermaid script'));
    };
    document.head.appendChild(script);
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
                background: '#262624',
                primaryColor: '#d97757',
                primaryTextColor: '#c3c0b6',
                primaryBorderColor: '#d97757',
                lineColor: '#52514a',
                secondaryColor: '#9c87f5',
                tertiaryColor: '#b05730',
              }
            : {
                darkMode: false,
                background: '#faf9f5',
                primaryColor: '#c96442',
                primaryTextColor: '#3d3929',
                primaryBorderColor: '#c96442',
                lineColor: '#b4b2a7',
                secondaryColor: '#9c87f5',
                tertiaryColor: '#b05730',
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
      <div className="my-6 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-card)] p-4 text-xs text-[var(--color-muted-foreground)]">
        <div className="font-mono text-[11px] text-[var(--color-brand-primary)] uppercase mb-2">Diagram Flowchart</div>
        <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-[var(--color-foreground)]">{chart}</pre>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="my-6 flex justify-center overflow-x-auto rounded-[18px] border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-xs"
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
