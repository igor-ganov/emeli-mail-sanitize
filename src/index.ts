/** @emeli/sanitize — email-HTML sanitizer and URL policy for Emeli-mail. */
export { sanitizeHtml } from './sanitize.js';
export type { SanitizeOptions, SanitizeResult } from './sanitize.js';
export {
  schemeOf,
  classifyUrl,
  isSafeHref,
  isRemoteResource,
  isLoadableResource,
} from './lib/url-policy.js';
export type { UrlClass } from './lib/url-policy.js';
export {
  ALLOWED_TAGS,
  DANGEROUS_TAGS,
  GLOBAL_ATTRS,
  TAG_ATTRS,
  URL_ATTRS,
} from './policy.js';
