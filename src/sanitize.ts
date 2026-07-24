/**
 * `sanitizeHtml` — turn hostile email HTML into a safe fragment.
 *
 * Uses the platform `DOMParser` (this module runs where a DOM exists — the
 * sandboxed body renderer). The *decisions* live in pure helpers
 * (`lib/url-policy`, `policy`) so they can be audited and unit-tested without a
 * DOM; this module only applies them by walking and rebuilding the tree.
 *
 * Guarantees: no `<script>`/`<style>`/`<iframe>`/handlers survive; unsafe URLs
 * are stripped; inline CSS is removed; and remote resources are blocked (and
 * counted) unless `allowRemote` is set — defeating open-tracking pixels.
 */
import { isSafeHref, classifyUrl } from './lib/url-policy.js';
import { ALLOWED_TAGS, DANGEROUS_TAGS, GLOBAL_ATTRS, TAG_ATTRS, URL_ATTRS } from './policy.js';

export type SanitizeOptions = {
  /** When true, remote resources are kept; otherwise blocked and counted. */
  readonly allowRemote?: boolean;
};

export type SanitizeResult = {
  readonly html: string;
  /** How many remote resources were blocked (tracking pixels, remote images). */
  readonly blockedRemote: number;
};

const attrAllowed = (tag: string, name: string): boolean =>
  GLOBAL_ATTRS.has(name) || (TAG_ATTRS[tag]?.has(name) ?? false);

const unwrap = (el: Element): void => {
  const parent = el.parentNode;
  if (parent === null) return;
  while (el.firstChild !== null) parent.insertBefore(el.firstChild, el);
  parent.removeChild(el);
};

export const sanitizeHtml = (raw: string, options: SanitizeOptions = {}): SanitizeResult => {
  const allowRemote = options.allowRemote === true;
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  let blockedRemote = 0;

  const cleanUrlAttr = (el: Element, name: string, value: string): void => {
    switch (name) {
      case 'href':
        if (!isSafeHref(value)) el.removeAttribute(name);
        else if (el.tagName.toLowerCase() === 'a') el.setAttribute('rel', 'noopener noreferrer nofollow');
        return;
      default: {
        // src / background: an auto-loaded resource.
        const kind = classifyUrl(value);
        if (kind === 'inline') return;
        if (kind === 'remote') {
          if (allowRemote) return;
          el.removeAttribute(name);
          el.setAttribute('data-emeli-blocked-src', value);
          blockedRemote += 1;
          return;
        }
        el.removeAttribute(name); // unsafe or non-loadable
      }
    }
  };

  const cleanAttrs = (el: Element): void => {
    const tag = el.tagName.toLowerCase();
    for (const name of el.getAttributeNames()) {
      const lower = name.toLowerCase();
      const value = el.getAttribute(name) ?? '';
      switch (true) {
        case lower.startsWith('on'):
        case lower === 'style':
          el.removeAttribute(name);
          break;
        case URL_ATTRS.has(lower):
          cleanUrlAttr(el, lower, value);
          break;
        case attrAllowed(tag, lower):
          break;
        default:
          el.removeAttribute(name);
      }
    }
  };

  for (const el of Array.from(doc.body.querySelectorAll('*'))) {
    if (!el.isConnected) continue; // parent was already dropped
    const tag = el.tagName.toLowerCase();
    switch (true) {
      case DANGEROUS_TAGS.has(tag):
        el.remove();
        break;
      case !ALLOWED_TAGS.has(tag):
        unwrap(el);
        break;
      default:
        cleanAttrs(el);
    }
  }

  return { html: doc.body.innerHTML, blockedRemote };
};
