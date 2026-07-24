/**
 * Pure URL classification for email sanitization. Email HTML is hostile:
 * `javascript:`/`vbscript:` execute, non-image `data:` URLs smuggle payloads,
 * and any remote `http(s)` resource auto-loaded by the client leaks a read
 * receipt (tracking pixel). These functions decide, without a DOM, how a URL
 * may be used.
 */

export type UrlClass =
  | 'safe' // relative, anchor, mailto, tel — safe as a link
  | 'remote' // http(s) or protocol-relative — safe to link, gated as a resource
  | 'inline' // data:image/* — safe inline image, no network
  | 'unsafe'; // javascript:, vbscript:, file:, non-image data:, unknown scheme

const SCHEME = /^([a-z][a-z0-9+.-]*):/i;

/** The lowercased URL scheme, or undefined when the URL is scheme-relative. */
export const schemeOf = (raw: string): string | undefined => {
  const match = SCHEME.exec(raw.trim());
  return match === null ? undefined : (match[1] ?? '').toLowerCase();
};

export const classifyUrl = (raw: string): UrlClass => {
  const value = raw.trim();
  const scheme = schemeOf(value);
  switch (scheme) {
    case undefined:
      // No scheme: protocol-relative (//host) is remote; otherwise relative/anchor.
      return value.startsWith('//') ? 'remote' : 'safe';
    case 'http':
    case 'https':
      return 'remote';
    case 'mailto':
    case 'tel':
      return 'safe';
    case 'data':
      return /^data:image\//i.test(value) ? 'inline' : 'unsafe';
    default:
      return 'unsafe';
  }
};

/** May this URL be used as a link `href`? (Everything but `unsafe`.) */
export const isSafeHref = (raw: string): boolean => classifyUrl(raw) !== 'unsafe';

/** Is this URL an auto-loaded remote resource that should be gated? */
export const isRemoteResource = (raw: string): boolean => classifyUrl(raw) === 'remote';

/** May this URL be used as an auto-loaded resource `src` when remote is allowed? */
export const isLoadableResource = (raw: string): boolean => {
  const c = classifyUrl(raw);
  return c === 'remote' || c === 'inline';
};
