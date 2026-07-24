/**
 * The sanitization allowlist. Everything not explicitly permitted is dropped.
 * Kept as pure data so the policy is auditable at a glance.
 */

/** Formatting/structural tags kept (contents preserved). */
export const ALLOWED_TAGS: ReadonlySet<string> = new Set([
  'a', 'p', 'br', 'hr', 'div', 'span',
  'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'sub', 'sup', 'small', 'mark',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'blockquote', 'pre', 'code', 'q', 'cite', 'abbr',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'colgroup', 'col',
  'img', 'figure', 'figcaption', 'address', 'time', 'wbr',
]);

/** Tags dropped together with their entire subtree — never unwrapped. */
export const DANGEROUS_TAGS: ReadonlySet<string> = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'base',
  'form', 'input', 'button', 'textarea', 'select', 'option', 'label',
  'noscript', 'template', 'svg', 'math', 'frame', 'frameset', 'applet', 'title',
]);

/** Attributes allowed on any element. */
export const GLOBAL_ATTRS: ReadonlySet<string> = new Set(['title', 'dir', 'lang', 'align']);

/** Attributes allowed on specific elements (in addition to the globals). */
export const TAG_ATTRS: Readonly<Record<string, ReadonlySet<string>>> = {
  a: new Set(['href', 'name', 'target', 'rel']),
  img: new Set(['src', 'alt', 'width', 'height']),
  td: new Set(['colspan', 'rowspan']),
  th: new Set(['colspan', 'rowspan', 'scope']),
  col: new Set(['span', 'width']),
  colgroup: new Set(['span']),
  time: new Set(['datetime']),
};

/** URL-bearing attributes that must pass URL classification. */
export const URL_ATTRS: ReadonlySet<string> = new Set(['href', 'src', 'background']);
