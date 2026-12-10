import { describe, expect, it } from 'vitest';
import { htmlText, sanitizeHtml } from '../src/lib/sanitize';

describe('H01 HTML sanitizer', () => {
  it.each([
    '<ps onclick=window.auditProof=1>audit</ps>',
    '<p onclick=alert(1)>text</p>',
    '<img src=x onerror=alert(1)>',
    '<a href="javascript:alert(1)">click</a>',
    '<svg onload=alert(1)><script>alert(1)</script></svg>',
  ])('removes active content from %s', (payload) => {
    const element = document.createElement('div');
    element.innerHTML = sanitizeHtml(payload);
    for (const node of element.querySelectorAll('*')) {
      expect(
        node.getAttributeNames().some((name) => name.startsWith('on')),
      ).toBe(false);
      expect(node.getAttribute('href') ?? '').not.toMatch(/javascript:/i);
    }
    expect(element.querySelector('script, svg, img, ps')).toBeNull();
  });

  it('preserves supported formatting and readable text', () => {
    expect(sanitizeHtml('<p><strong>A &amp; B</strong></p>')).toBe(
      '<p><strong>A &amp; B</strong></p>',
    );
    expect(htmlText('<p>A &amp; B</p>')).toBe('A & B');
  });
});
