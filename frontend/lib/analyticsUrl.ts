const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "gclid", "yclid"];

/** Limit shared URLs to public routes and campaign identifiers. */
export function analyticsUrl(input: string): string {
  const parsed = new URL(input, window.location.origin);
  const publicPath = /^\/(?:|about|production|products(?:\/[a-z0-9-]+)?|service|news(?:\/[a-z0-9-]+)?|contacts)\/?$/i;
  const result = new URL(publicPath.test(parsed.pathname) ? parsed.pathname : "/other", window.location.origin);
  for (const key of campaignKeys) {
    const values = parsed.searchParams.getAll(key);
    if (values.length === 1 && /^[\p{L}\p{N}_.~-]{1,120}$/u.test(values[0])) result.searchParams.set(key, values[0]);
  }
  return result.href;
}

export function externalReferrer(): string {
  try { return document.referrer ? new URL(document.referrer).origin : ""; } catch { return ""; }
}
