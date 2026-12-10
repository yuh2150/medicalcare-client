'use client';
import { htmlText, sanitizeHtml, type HtmlPolicy } from '@/lib/sanitize';
import { useState } from 'react';
interface HTMLContentProps extends HtmlPolicy {
  content: string;
  className?: string;
  maxLength?: number;
  showReadMore?: boolean;
}
export function HTMLContent({
  content,
  className = '',
  maxLength,
  showReadMore = false,
  ...policy
}: HTMLContentProps) {
  const [expandedContent, setExpandedContent] = useState<string | null>(null);
  const sanitized = sanitizeHtml(content ?? '', policy);
  const text = htmlText(sanitized);
  const truncated = Boolean(
    maxLength && text.length > maxLength && showReadMore,
  );
  const isExpanded = expandedContent === content;
  if (!sanitized) return null;
  return (
    <div className="relative">
      {truncated && !isExpanded ? (
        <div
          className={
            'prose prose-gray prose-sm max-w-none break-words ' + className
          }
        >
          {text.slice(0, maxLength)}…
        </div>
      ) : (
        <div
          className={
            'prose prose-gray prose-sm max-w-none break-words ' + className
          }
          dangerouslySetInnerHTML={{ __html: sanitized }}
        />
      )}
      {truncated && (
        <button
          type="button"
          onClick={() => setExpandedContent(isExpanded ? null : content)}
          aria-expanded={isExpanded}
          className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          {isExpanded ? 'Thu gọn ↑' : 'Xem thêm ↓'}
        </button>
      )}
    </div>
  );
}
export const stripHTMLTags = htmlText;
export const getTextLength = (html: string): number => htmlText(html).length;
