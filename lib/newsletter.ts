/**
 * Newsletter signup without a server.
 *
 * The site ships as a static GitHub Pages export, so there is no API runtime:
 * when `NEXT_PUBLIC_NEWSLETTER_WEBHOOK_URL` is configured the form POSTs to it
 * directly from the browser (any endpoint that accepts a JSON body — a
 * Buttondown/ConvertKit/Mailchimp integration through Zapier or Make, or a
 * custom handler).
 *
 * With no webhook configured the form confirms optimistically, matching the
 * behaviour the old `/api/newsletter/subscribe` handler had when no provider
 * keys were set.
 */

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const FALLBACK_MESSAGE =
  'Thank you for subscribing! You will receive new research thought updates directly in your inbox.';

export type NewsletterResult =
  | { success: true; message: string }
  | { success: false; error: string };

export async function subscribeToNewsletter(
  email: string,
  topic: string = 'research-thoughts',
): Promise<NewsletterResult> {
  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return { success: false, error: 'Please provide a valid email address.' };
  }

  const webhook = process.env.NEXT_PUBLIC_NEWSLETTER_WEBHOOK_URL;
  if (!webhook) {
    return { success: true, message: FALLBACK_MESSAGE };
  }

  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        topic,
        subscribedAt: new Date().toISOString(),
      }),
    });

    if (!res.ok) {
      return {
        success: false,
        error: 'Failed to subscribe with newsletter service. Please try again.',
      };
    }
    return { success: true, message: FALLBACK_MESSAGE };
  } catch {
    return {
      success: false,
      error: 'Network error. Please check your connection and try again.',
    };
  }
}
