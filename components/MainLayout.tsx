'use client';

import { Tooltip } from '@base-ui/react/tooltip';
import Header from './Header';
import Footer from './Footer';
import RightSidebar from './RightSidebar';
import PageTransition from './PageTransition';
import { AppToastProvider } from './ui/toast';

/**
 * Three rails: the contents, the record itself, and the instruments reading the
 * world on the right. On narrow screens the instruments move under the record.
 */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppToastProvider>
      <Tooltip.Provider delay={250}>
        <div className="mx-auto flex min-h-screen w-full max-w-[1440px] justify-center">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:border focus:border-signal focus:bg-paper focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-semibold focus:text-ink"
          >
            Skip to content
          </a>

          <Header />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex w-full min-w-0 max-w-[760px] flex-col border-rule bg-paper pb-14 pt-11 outline-none md:border-x md:pb-0 md:pt-0"
          >
            <PageTransition>
              {children}
            </PageTransition>

            <div className="border-t border-rule px-5 py-8 lg:hidden">
              <RightSidebar />
            </div>

            <Footer />
          </main>

          <aside className="sticky top-0 hidden h-screen w-[336px] shrink-0 overflow-y-auto bg-parchment px-6 py-8 lg:block [scrollbar-width:none]">
            <RightSidebar />
          </aside>
        </div>
      </Tooltip.Provider>
    </AppToastProvider>
  );
}
