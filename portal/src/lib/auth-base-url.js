/**
 * Public auth URL (Next.js). Rewrites forward /api/auth to Nest on NEXT_INTERNAL_AUTH_API_ORIGIN.
 */
export function getAuthBaseURL() {
  const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  return `${String(api).replace(/\/$/, '')}/api/auth`;
}
