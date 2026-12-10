import DOMPurify from 'isomorphic-dompurify';

export interface HtmlPolicy {
  allowedTags?: string[];
  allowedAttributes?: string[];
  enableLinks?: boolean;
  enableTables?: boolean;
}

const tags = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'span',
  'div',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
];

export function sanitizeHtml(content: string, policy: HtmlPolicy = {}): string {
  const allowedTags = [...(policy.allowedTags ?? tags)];
  if (policy.enableLinks !== false) allowedTags.push('a');
  if (policy.enableTables)
    allowedTags.push('table', 'thead', 'tbody', 'tr', 'td', 'th', 'caption');
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: policy.allowedAttributes ?? [
      'class',
      'style',
      'href',
      'title',
      'target',
      'rel',
      'colspan',
      'rowspan',
    ],
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: [
      'script',
      'iframe',
      'object',
      'embed',
      'form',
      'input',
      'textarea',
      'svg',
      'math',
    ],
  });
}

export function htmlText(content: string): string {
  return DOMPurify.sanitize(content, { RETURN_DOM: true })?.textContent ?? '';
}
