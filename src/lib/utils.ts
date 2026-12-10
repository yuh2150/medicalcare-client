// Utility functions for the application

/**
 * Get ID from object that might have either 'id' or '_id' property
 * @param obj Object with id or _id property
 * @returns string ID
 */
export function getId(obj: { id?: string; _id?: string }): string {
  return obj.id || obj._id || '';
}

/**
 * Transform API response object to include both id and _id for compatibility
 * @param obj Object from API response
 * @returns Object with both id and _id
 */
export function normalizeId<T extends { id?: string; _id?: string }>(
  obj: T,
): T & { id: string } {
  const id = getId(obj);
  return {
    ...obj,
    id,
    _id: obj._id || id,
  };
}

/**
 * Transform array of API response objects to normalize IDs
 * @param items Array of objects from API response
 * @returns Array with normalized IDs
 */
export function normalizeIds<T extends { id?: string; _id?: string }>(
  items: T[],
): (T & { id: string })[] {
  return items.map(normalizeId);
}

/**
 * Check if string is a valid MongoDB ObjectId
 * @param id String to check
 * @returns boolean
 */
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Escapes HTML special characters to prevent XSS.
 */
export function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Parses markdown-like syntax and returns formatted HTML.
 * Supports: Headers (h1-h6), Lists (ul/ol), Blockquotes, Bold, Italic, Underline, Links, HR, and Line Breaks.
 */
export function formatMarkdownToHtml(text: string): string {
  if (!text) return '';

  // Normalize line endings
  const normalized = text.replace(/\r\n/g, '\n');

  // Escape HTML first to prevent XSS (before converting markdown)
  const escaped = escapeHtml(normalized);

  const lines = escaped.split('\n');
  let listType: 'ul' | 'ol' | 'blockquote' | null = null;
  let inParagraph = false;
  const processedLines: string[] = [];

  const closeListOrParagraph = () => {
    if (listType === 'ul') {
      processedLines.push('</ul>');
      listType = null;
    } else if (listType === 'ol') {
      processedLines.push('</ol>');
      listType = null;
    } else if (listType === 'blockquote') {
      processedLines.push('</blockquote>');
      listType = null;
    }
    if (inParagraph) {
      processedLines.push('</p>');
      inParagraph = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Horizontal Rule: ---, ***, ___
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      closeListOrParagraph();
      processedLines.push('<hr class="my-3 border-gray-200" />');
      continue;
    }

    // 2. Headers: # Header
    const headerMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headerMatch) {
      closeListOrParagraph();
      const level = headerMatch[1].length;
      let headerClass = 'font-bold text-gray-900 ';
      if (level === 1) headerClass += 'text-xl mt-4 mb-2';
      else if (level === 2) headerClass += 'text-lg mt-3.5 mb-1.5';
      else if (level === 3) headerClass += 'text-base mt-3 mb-1';
      else headerClass += 'text-sm mt-2 mb-1';

      processedLines.push(
        `<h${level} class="${headerClass}">${headerMatch[2]}</h${level}>`,
      );
      continue;
    }

    // 3. Unordered List Items: - item, * item, + item
    const ulMatch = line.match(/^(\s*)([-*+])\s+(.*)$/);
    if (ulMatch) {
      const isHR = /^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed);
      if (!isHR) {
        if (inParagraph) {
          processedLines.push('</p>');
          inParagraph = false;
        }
        if (listType !== 'ul') {
          if (listType) closeListOrParagraph();
          processedLines.push('<ul class="list-disc pl-5 my-2 space-y-1">');
          listType = 'ul';
        }
        processedLines.push(`<li>${ulMatch[3]}</li>`);
        continue;
      }
    }

    // 4. Ordered List Items: 1. item
    const olMatch = line.match(/^(\s*)(\d+)\.\s+(.*)$/);
    if (olMatch) {
      if (inParagraph) {
        processedLines.push('</p>');
        inParagraph = false;
      }
      if (listType !== 'ol') {
        if (listType) closeListOrParagraph();
        processedLines.push('<ol class="list-decimal pl-5 my-2 space-y-1">');
        listType = 'ol';
      }
      processedLines.push(`<li>${olMatch[3]}</li>`);
      continue;
    }

    // 5. Blockquotes: > quote (escaped > is &gt;)
    const quoteMatch = line.match(/^(\s*)&gt;\s*(.*)$/);
    if (quoteMatch) {
      if (inParagraph) {
        processedLines.push('</p>');
        inParagraph = false;
      }
      if (listType !== 'blockquote') {
        if (listType) closeListOrParagraph();
        processedLines.push(
          '<blockquote class="border-l-4 border-gray-200 pl-4 my-2 italic text-gray-500">',
        );
        listType = 'blockquote';
        processedLines.push(quoteMatch[2]);
      } else {
        processedLines.push('<br />' + quoteMatch[2]);
      }
      continue;
    }

    // 6. Empty Line
    if (trimmed === '') {
      closeListOrParagraph();
      processedLines.push('');
      continue;
    }

    // 7. Normal Paragraph Line
    if (listType) {
      closeListOrParagraph();
    }

    if (!inParagraph) {
      processedLines.push('<p class="mb-2 last:mb-0 leading-relaxed">');
      inParagraph = true;
      processedLines.push(line);
    } else {
      processedLines.push('<br />' + line);
    }
  }

  // Close any remaining active tags
  closeListOrParagraph();

  let html = processedLines.join('\n');

  // Inline styling replacements
  // Bold: **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Italic: *text*
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Underline: __text__
  html = html.replace(/__(.*?)__/g, '<u>$1</u>');

  // Links: [text](url)
  html = html.replace(
    /\[(.*?)\]\((.*?)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 underline hover:text-blue-800">$1</a>',
  );

  return html;
}
