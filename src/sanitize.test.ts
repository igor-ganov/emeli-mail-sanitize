import { expect } from '@open-wc/testing';
import { sanitizeHtml } from './sanitize.js';

describe('sanitizeHtml', () => {
  it('drops <script> entirely', () => {
    const { html } = sanitizeHtml('<p>hi</p><script>alert(1)</script>');
    expect(html).to.contain('hi');
    expect(html.toLowerCase()).to.not.contain('script');
  });

  it('drops <style> and inline style attributes', () => {
    const { html } = sanitizeHtml('<style>*{}</style><p style="background:url(x)">hi</p>');
    expect(html.toLowerCase()).to.not.contain('<style');
    expect(html.toLowerCase()).to.not.contain('style=');
  });

  it('removes event handlers', () => {
    const { html } = sanitizeHtml('<a href="https://x" onclick="steal()">go</a>');
    expect(html.toLowerCase()).to.not.contain('onclick');
  });

  it('strips javascript: hrefs but keeps safe ones', () => {
    const bad = sanitizeHtml('<a href="javascript:alert(1)">x</a>');
    expect(bad.html.toLowerCase()).to.not.contain('javascript:');
    const good = sanitizeHtml('<a href="https://example.com">x</a>');
    expect(good.html).to.contain('https://example.com');
    expect(good.html).to.contain('rel="noopener noreferrer nofollow"');
  });

  it('blocks remote images by default and counts them', () => {
    const { html, blockedRemote } = sanitizeHtml('<img src="https://track/pixel.gif">');
    expect(blockedRemote).to.equal(1);
    expect(html).to.not.match(/\ssrc="https:\/\/track/); // no live src attribute
    expect(html).to.contain('data-emeli-blocked-src="https://track/pixel.gif"');
  });

  it('keeps remote images when allowRemote is set', () => {
    const { html, blockedRemote } = sanitizeHtml('<img src="https://cdn/x.png">', { allowRemote: true });
    expect(blockedRemote).to.equal(0);
    expect(html).to.contain('src="https://cdn/x.png"');
  });

  it('keeps inline data:image without blocking', () => {
    const { html, blockedRemote } = sanitizeHtml('<img src="data:image/png;base64,AAAA">');
    expect(blockedRemote).to.equal(0);
    expect(html).to.contain('data:image/png');
  });

  it('unwraps unknown tags but keeps their text', () => {
    const { html } = sanitizeHtml('<marquee>hello <b>world</b></marquee>');
    expect(html.toLowerCase()).to.not.contain('marquee');
    expect(html).to.contain('hello');
    expect(html).to.contain('<b>world</b>');
  });

  it('keeps safe formatting and tables', () => {
    const { html } = sanitizeHtml('<table><tr><td colspan="2">c</td></tr></table>');
    expect(html).to.contain('<td colspan="2">c</td>');
  });
});
