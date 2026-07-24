# @emeli/sanitize

Email-HTML sanitizer and URL policy for
[Emeli-mail](https://github.com/igor-ganov/emeli-mail). Email HTML is hostile by
default — tracking pixels, CSS exfiltration, `<script>`, phishing `<form>`s,
`javascript:` links. This turns it into a safe fragment for the sandboxed body
renderer.

## Install

```sh
bun add @emeli/sanitize
```

## Use

```ts
import { sanitizeHtml } from '@emeli/sanitize';

const { html, blockedRemote } = sanitizeHtml(rawEmailHtml);
// html: safe fragment (no scripts/handlers/styles, unsafe URLs stripped)
// blockedRemote: count of remote resources blocked (tracking pixels, images)

// After the user consents for this sender:
const shown = sanitizeHtml(rawEmailHtml, { allowRemote: true });
```

## Guarantees

- Drops `<script>`, `<style>`, `<iframe>`, `<object>`, `<form>`, `<meta>`,
  `<base>`, … together with their subtree.
- Removes every `on*` event handler and all inline `style`.
- Strips `javascript:` / `vbscript:` / `file:` / non-image `data:` URLs; keeps
  safe links and adds `rel="noopener noreferrer nofollow"` to `<a>`.
- **Blocks remote resources by default** (and counts them) so tracking pixels
  never phone home; keeps them only when `allowRemote` is set. `data:image/*`
  inline images are always kept.
- Unknown tags are unwrapped (text kept); unknown attributes are removed.

The URL classification (`classifyUrl`, `isSafeHref`, …) and the allowlist
(`ALLOWED_TAGS`, `TAG_ATTRS`, …) are exported and pure — auditable and
unit-tested without a DOM. `sanitizeHtml` applies them via the platform
`DOMParser`, so it runs where a DOM exists (the renderer).

## Develop

```sh
bun install
bunx playwright install chromium   # once, for DOM tests
bun run test        # pure URL policy (bun) + sanitizer (web-test-runner)
bun run build       # tsc → dist
```

MIT © igor-ganov
