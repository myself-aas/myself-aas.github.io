'use client';

import React, { useState } from 'react';
import { Mail, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Form } from '@base-ui/react/form';
import { Field } from '@base-ui/react/field';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useToastManager } from './ui/toast';

export default function SubscribeThoughts() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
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
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, topic: 'research-thoughts' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus('success');
        setEmail('');
        toastManager.add({
          title: 'Subscribed to new thoughts',
          description: 'You will be notified when new research notes are published.',
          type: 'success',
        });
      } else {
        const err = data.error || 'Unable to subscribe right now. Please try again.';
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

  return (
    <div className="my-14 rounded-[2px] border border-rule bg-band p-6 sm:p-8">
      <div className="max-w-xl mx-auto text-center">
        <div className="inline-flex items-center gap-1.5 rounded-[2px] bg-signal-wash px-2.5 py-1 text-[0.8125rem] font-sans font-medium text-signal mb-3 border border-signal/20">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Research Dispatch</span>
        </div>

        <h3 className="font-serif text-2xl font-[560] text-ink mb-2">
          Subscribe to New Thoughts
        </h3>

        <p className="text-[0.8125rem] sm:text-sm text-ink-soft leading-relaxed mb-6">
          Receive occasional field notes, computer vision notes, and agro-meteorological research write-ups directly in your inbox. No spam. Unsubscribe anytime.
        </p>

        <AnimatePresence mode="wait">
          {status === 'success' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              role="status"
              className="flex flex-col items-center justify-center p-4 bg-paper/55 border border-rule rounded-[2px]"
            >
              <CheckCircle2 className="h-8 w-8 text-teal mb-2" aria-hidden="true" />
              <h4 className="font-serif text-base font-semibold text-ink">Subscription confirmed</h4>
              <p className="text-[0.8125rem] text-ink-soft mt-1">
                Thank you for subscribing. You will be notified when new research notes are published.
              </p>
            </motion.div>
          ) : (
            <Form onSubmit={handleSubmit} className="space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Field.Root name="email" className="relative flex-1">
                  <Field.Label htmlFor="thoughts-subscribe-email" className="sr-only">
                    Email address for research notes subscription
                  </Field.Label>
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                  </div>
                  <Input
                    id="thoughts-subscribe-email"
                    type="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    placeholder="Enter your email address..."
                    className="pl-10 pr-3 py-2.5"
                  />
                </Field.Root>

                <Button
                  type="submit"
                  disabled={status === 'loading'}
                  size="lg"
                  className="shrink-0"
                >
                  {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
                </Button>
              </div>
              {status === 'error' && (
                <p role="status" className="flex items-center justify-center gap-1.5 text-[0.8125rem] text-signal">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </p>
              )}
            </Form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
