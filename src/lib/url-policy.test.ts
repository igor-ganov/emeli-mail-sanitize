import { describe, expect, it } from 'bun:test';
import { schemeOf, classifyUrl, isSafeHref, isRemoteResource, isLoadableResource } from './url-policy.js';

describe('schemeOf', () => {
  it('extracts and lowercases the scheme', () => {
    expect(schemeOf('HTTPS://x')).toBe('https');
    expect(schemeOf('JavaScript:alert(1)')).toBe('javascript');
  });
  it('is undefined for scheme-relative or relative URLs', () => {
    expect(schemeOf('//host/x')).toBeUndefined();
    expect(schemeOf('/path')).toBeUndefined();
    expect(schemeOf('#anchor')).toBeUndefined();
  });
});

describe('classifyUrl', () => {
  it('flags dangerous schemes as unsafe', () => {
    expect(classifyUrl('javascript:alert(1)')).toBe('unsafe');
    expect(classifyUrl('  vbscript:msgbox ')).toBe('unsafe');
    expect(classifyUrl('file:///etc/passwd')).toBe('unsafe');
    expect(classifyUrl('data:text/html,<script>')).toBe('unsafe');
  });
  it('treats data:image as inline', () => {
    expect(classifyUrl('data:image/png;base64,AAAA')).toBe('inline');
  });
  it('treats http(s) and protocol-relative as remote', () => {
    expect(classifyUrl('http://x/y')).toBe('remote');
    expect(classifyUrl('https://x/y')).toBe('remote');
    expect(classifyUrl('//cdn/x.png')).toBe('remote');
  });
  it('treats relative, anchor, mailto, tel as safe', () => {
    expect(classifyUrl('/path')).toBe('safe');
    expect(classifyUrl('#a')).toBe('safe');
    expect(classifyUrl('mailto:x@y.z')).toBe('safe');
    expect(classifyUrl('tel:+1')).toBe('safe');
  });
});

describe('href / resource predicates', () => {
  it('isSafeHref allows everything but unsafe', () => {
    expect(isSafeHref('https://x')).toBe(true);
    expect(isSafeHref('mailto:a@b.c')).toBe(true);
    expect(isSafeHref('javascript:x')).toBe(false);
  });
  it('isRemoteResource is true only for remote', () => {
    expect(isRemoteResource('https://x/p.png')).toBe(true);
    expect(isRemoteResource('data:image/png;base64,AA')).toBe(false);
  });
  it('isLoadableResource allows remote and inline', () => {
    expect(isLoadableResource('https://x/p.png')).toBe(true);
    expect(isLoadableResource('data:image/png;base64,AA')).toBe(true);
    expect(isLoadableResource('javascript:x')).toBe(false);
    expect(isLoadableResource('/relative')).toBe(false);
  });
});
