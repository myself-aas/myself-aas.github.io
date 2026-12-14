'use client';

import React, { useState } from 'react';
import { Mail, CheckCircle2, AlertCircle, Loader2, Send, Sparkles } from 'lucide-react';
import { Form } from '@base-ui/react/form';
import { Field } from '@base-ui/react/field';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useToastManager } from './ui/toast';

interface NewsletterSubscriptionProps {
  variant?: 'banner' | 'compact' | 'inline';
  title?: string;
  description?: string;
  className?: string;
}

export default function NewsletterSubscription({
  variant = 'banner',
  title = 'Subscribe to Research Thoughts',
  description = 'Get notified when new field notes, technical essays, and precision agrometeorology research articles are published.',
  className = '',
}: NewsletterSubscriptionProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const toastManager = useToastManager();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, topic: 'research-thoughts' }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const msg = data.message || 'Subscribed successfully. Thank you for following the research.';
        setStatus('success');
        setSuccessMessage(msg);
        setEmail('');
        toastManager.add({
          title: 'Subscription confirmed',
          description: msg,
          type: 'success',
        });
      } else {
        const err = data.error || 'Failed to subscribe. Please try again.';
        setStatus('error');
        setErrorMessage(err);
        toastManager.add({
          title: 'Subscription failed',
          description: err,
          type: 'error',
        });
      }
    } catch {
      const err = 'Network error. Please check your connection and try again.';
      setStatus('error');
      setErrorMessage(err);
      toastManager.add({
        title: 'Network error',
        description: err,
        type: 'error',
      });
    }
  };

  if (variant === 'compact') {
    return (
      <div className={`rounded-[2px] border border-rule bg-band p-4 ${className}`}>
        <div className="flex items-center gap-2 text-sm font-semibold text-ink mb-1">
          <Mail className="h-4 w-4 text-signal shrink-0" aria-hidden="true" />
          <span>Newsletter Updates</span>
        </div>
        <p className="text-[0.8125rem] text-ink-soft mb-3 leading-relaxed">
          Subscribe for email alerts on new research thoughts.
        </p>

        {status === 'success' ? (
          <div role="status" className="rounded-[2px] bg-signal-wash p-3 text-[0.8125rem] text-signal border border-signal/20 space-y-2">
            <div className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
              <span>Subscribed</span>
            </div>
            <p className="text-[0.8125rem] text-ink-soft leading-tight">{successMessage}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStatus('idle')}
              className="h-auto px-0 py-0 text-[0.8125rem] font-semibold text-signal underline hover:bg-transparent hover:text-signal-deep"
            >
              Subscribe another email
            </Button>
          </div>
        ) : (
          <Form onSubmit={handleSubmit} className="space-y-2">
            <Field.Root name="email">
              <Field.Label htmlFor="newsletter-compact-email" className="sr-only">
                Email address for newsletter subscription
              </Field.Label>
              <Input
                id="newsletter-compact-email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="researcher@university.edu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') setStatus('idle');
                }}
                className="py-1.5"
              />
            </Field.Root>

            {status === 'error' && (
              <div role="status" className="flex items-center gap-1 text-[0.8125rem] text-signal">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={status === 'loading'}
              size="sm"
              className="w-full font-semibold"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Subscribing...</span>
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
            </Button>
          </Form>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-[2px] border border-rule bg-band p-6 sm:p-8 ${className}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl space-y-2">
          <div className="inline-flex items-center gap-2 rounded-[2px] bg-signal-wash px-2.5 py-1 text-[0.8125rem] font-medium text-signal">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stay Updated</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-[560] text-ink leading-tight">
            {title}
          </h3>
          <p className="text-sm leading-relaxed text-ink-soft">
            {description}
          </p>
        </div>

        <div className="w-full md:w-80 shrink-0">
          {status === 'success' ? (
            <div role="status" className="rounded-[2px] bg-signal-wash p-4 text-[0.8125rem] text-signal border border-signal/20 space-y-2">
              <div className="flex items-center gap-2 font-medium text-sm text-ink">
                <CheckCircle2 className="h-5 w-5 text-teal shrink-0" aria-hidden="true" />
                <span>Subscription Confirmed</span>
              </div>
              <p className="text-[0.8125rem] text-ink-soft leading-relaxed">{successMessage}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStatus('idle')}
                className="mt-1 h-auto px-0 py-0 text-[0.8125rem] font-semibold text-signal underline hover:bg-transparent hover:text-signal-deep"
              >
                Subscribe another email address
              </Button>
            </div>
          ) : (
            <Form onSubmit={handleSubmit} className="space-y-2.5">
              <Field.Root name="email" className="relative">
                <Field.Label htmlFor="newsletter-banner-email" className="sr-only">
                  Email address for research thoughts newsletter
                </Field.Label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-soft">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </div>
                <Input
                  id="newsletter-banner-email"
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  className="pl-9 pr-3 py-2.5"
                />
              </Field.Root>

              {status === 'error' && (
                <div role="status" className="flex items-start gap-1.5 text-[0.8125rem] text-signal pl-0.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={status === 'loading'}
                size="lg"
                className="w-full font-semibold"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Subscribing...</span>
                  </>
                ) : (
                  <>
                    <span>Subscribe to Updates</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>

              <p className="text-[0.8125rem] text-ink-soft text-center leading-tight">
                No spam. Unsubscribe anytime with one click.
              </p>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}
