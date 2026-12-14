'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ExternalLink,
  TrendingUp,
  MessageSquare,
  FileText,
  Search
} from 'lucide-react';
import PostText from './PostText';
import NewsletterSubscription from './NewsletterSubscription';
import { Input } from './ui/input';
import { useRemote } from '@/lib/remote';
import { HANDLE, loadAuthorFeed } from '@/lib/sources/bluesky';
import { formatDate } from '@/lib/utils';

// --- Resume Widget ---
const ResumeWidget = () => {
  return (
    <div className="border-t border-rule py-4">
      <Link
        href="/Ashif_Ahmed_Shuvo_Resume.pdf"
        target="_blank"
        rel="noopener noreferrer"
        prefetch={false}
        className="flex items-center justify-center gap-2 w-full rounded-full border border-signal px-[22px] py-[11px] text-[1.0625rem] tracking-[-0.022em] text-signal hover:bg-signal/5 transition-colors active:scale-[0.95]"
      >
        View Resume <FileText className="w-4 h-4" />
      </Link>
    </div>
  );
};

// --- Bluesky Widget ---
const BlueskyWidget = () => {
  const remote = useRemote(loadAuthorFeed);

  if (remote.status === 'pending') {
    return (
      <p className="border-t border-rule py-4 text-sm text-ink-soft" role="status">
        Loading recent posts…
      </p>
    );
  }
  if (remote.status !== 'ready' || remote.data.length === 0) return null;

  const posts = remote.data.slice(0, 3);

  return (
    <div className="border-t border-rule py-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="datum flex items-center gap-2 text-ink">
          <TrendingUp className="w-4 h-4" aria-hidden="true" /> Recent posts
        </h2>
        <a
          href={`https://bsky.app/profile/${HANDLE}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Bluesky profile"
        >
          <ExternalLink className="w-3.5 h-3.5 text-ink-soft hover:text-signal" aria-hidden="true" />
        </a>
      </div>
      <div className="space-y-3">
        {posts.map((post) => (
          <div key={post.cid} className="border-b border-rule last:border-0 pb-2 last:pb-0">
            <p className="text-sm text-ink line-clamp-2 mb-1">
              <PostText text={post.text} />
            </p>
            <div className="flex items-center justify-between text-sm text-ink-soft">
              <span>{formatDate(post.createdAt, 'short')}</span>
              <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" aria-hidden="true" /> {post.replyCount}</span>
            </div>
          </div>
        ))}
      </div>
      <a 
        href={`https://bsky.app/profile/${HANDLE}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 block text-center rounded-full border border-signal px-[22px] py-[11px] text-[1.0625rem] tracking-[-0.022em] text-signal hover:bg-signal/5 transition-colors active:scale-[0.95]"
      >
        Follow on Bluesky
      </a>
    </div>
  );
};

export default function RightSidebar() {
  return (
    <div className="w-full space-y-4">
      {/* Search Placeholder */}
      <div className="sticky top-0 z-10 py-2 bg-transparent">
        <label htmlFor="portfolio-search-input" className="sr-only">
          Search the portfolio
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-ink-soft" aria-hidden="true" />
          </div>
          <Input
            id="portfolio-search-input"
            type="search"
            className="pl-10 pr-3 py-2 bg-band focus:bg-paper"
            placeholder="Search Portfolio"
          />
        </div>
      </div>

      <ResumeWidget />
      <NewsletterSubscription variant="compact" />
      <BlueskyWidget />
    </div>
  );
}
