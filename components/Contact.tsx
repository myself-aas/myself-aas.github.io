'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Send, CheckCircle2, FileText } from 'lucide-react';
import { useState } from 'react';
import { Form } from '@base-ui/react/form';
import { Field } from '@base-ui/react/field';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useToastManager } from './ui/toast';
import { sendMessage } from '@/lib/sources/formspree';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type FormData = z.infer<typeof formSchema>;

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const toastManager = useToastManager();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await sendMessage(data);
      setIsSuccess(true);
      reset();
      toastManager.add({
        title: 'Message sent',
        description: "Thank you for reaching out. I'll get back to you soon.",
        type: 'success',
      });
      setTimeout(() => setIsSuccess(false), 5000);
    } catch {
      const msg = 'Unable to send your message right now. Please try again or reach out directly via email.';
      setSubmitError(msg);
      toastManager.add({
        title: 'Could not send message',
        description: msg,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div transition={{ duration: 0.5 }}>
      <div className="rounded-sm border border-rule bg-band p-8">
        {isSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
            role="status"
          >
            <CheckCircle2 className="mb-4 h-16 w-16 text-teal" aria-hidden="true" />
            <h2 className="mb-2 text-2xl font-semibold text-ink">Message Sent</h2>
            <p className="text-ink-soft">Thank you for reaching out. I&apos;ll get back to you soon.</p>
          </motion.div>
        ) : (
          <Form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
            aria-label="Contact Ashif Ahmed Shuvo"
          >
            <input
              type="text"
              name="_gotcha"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <Field.Root name="name">
              <Field.Label htmlFor="name" className="mb-2 block text-sm font-semibold text-ink">
                Name
              </Field.Label>
              <Input
                {...register('name')}
                type="text"
                id="name"
                autoComplete="name"
                enterKeyHint="next"
                className="p-3"
                placeholder="Dr. Rahman"
              />
              <Field.Error match={Boolean(errors.name)} className="mt-1 text-sm text-destructive">
                {errors.name?.message}
              </Field.Error>
            </Field.Root>

            <Field.Root name="email">
              <Field.Label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">
                Email
              </Field.Label>
              <Input
                {...register('email')}
                type="email"
                id="email"
                autoComplete="email"
                inputMode="email"
                enterKeyHint="next"
                className="p-3"
                placeholder="researcher@university.edu"
              />
              <Field.Error match={Boolean(errors.email)} className="mt-1 text-sm text-destructive">
                {errors.email?.message}
              </Field.Error>
            </Field.Root>

            <Field.Root name="message">
              <Field.Label htmlFor="message" className="mb-2 block text-sm font-semibold text-ink">
                Message
              </Field.Label>
              <textarea
                {...register('message')}
                id="message"
                rows={5}
                autoComplete="off"
                enterKeyHint="send"
                className="block w-full rounded-md border border-rule bg-paper p-4 text-[1.0625rem] tracking-[-0.022em] text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-signal transition-colors"
                placeholder="Write your inquiry or research note..."
              />
              <Field.Error match={Boolean(errors.message)} className="mt-1 text-sm text-destructive">
                {errors.message?.message}
              </Field.Error>
            </Field.Root>

            {submitError && (
              <p role="status" className="rounded-sm border border-destructive/30 px-3.5 py-2.5 text-sm text-destructive">
                {submitError}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              size="lg"
              className="w-full py-3"
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
              {!isSubmitting && <Send className="h-4 w-4" aria-hidden="true" />}
            </Button>

            <div className="pt-4 border-t border-rule mt-4">
              <Link
                href="/Ashif_Ahmed_Shuvo_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                prefetch={false}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-signal px-[22px] py-[11px] text-center font-sans text-[1.0625rem] tracking-[-0.022em] text-signal transition-colors hover:bg-signal hover:text-white active:scale-[0.95]"
              >
                View Full Resume <FileText className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Form>
        )}
      </div>
    </motion.div>
  );
}
