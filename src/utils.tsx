import React from 'react';
import { TocItem } from './types';

/**
 * Calculates estimated reading time for a text block.
 * Uses an average speed of 200 words per minute.
 */
export function calculateReadingTime(text: string): number {
  if (!text) return 0;
  const wordsCount = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordsCount / 200));
}

/**
 * Escapes characters for safe regular expression matching.
 */
export function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Formats a Date ISO string to a human-readable date.
 */
export function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Unknown date';
  }
}

/**
 * Converts any heading text to a URL-friendly slug ID.
 * Ensuring consistency across Toc and Heading components.
 */
export function generateHeadingId(text: string): string {
  if (!text) return 'heading';
  
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove non-word characters
    .trim()
    .replace(/\s+/g, '-'); // Replace spaces with dashes
}

/**
 * Extract hierarchical headings (# to ####) from raw Markdown text
 * to generate the outline / Table of Contents (TOC).
 */
export function extractHeadings(content: string): TocItem[] {
  if (!content) return [];
  const lines = content.split('\n');
  const headings: TocItem[] = [];
  const seenIds: { [key: string]: number } = {};

  lines.forEach((line) => {
    // Matches 1 to 4 '#' followed by space
    const match = line.match(/^(#{1,4})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      let text = match[2].trim();
      
      // Remove trailing hashes if any
      text = text.replace(/\s+#+$/, '');
      
      // Clean up inline formatting for TOC display
      const cleanText = text
        .replace(/(\*\*|__)(.*?)\1/g, '$2')
        .replace(/(\*|_)(.*?)\1/g, '$2')
        .replace(/`(.*?)`/g, '$1')
        .replace(/~~(.*?)~~/g, '$1');

      let id = generateHeadingId(cleanText);

      // Unique ID resolver in case of duplicates
      if (seenIds[id] !== undefined) {
        seenIds[id]++;
        id = `${id}-${seenIds[id]}`;
      } else {
        seenIds[id] = 0;
      }

      headings.push({
        id,
        text: cleanText,
        level,
      });
    }
  });

  return headings;
}

/**
 * Recursively traverses a rendered React node tree, replacing plain text occurrences
 * of search queries with HTML `<mark>` highlights, while bypassing code/pre blocks.
 */
export function highlightChildren(children: React.ReactNode, query: string): React.ReactNode {
  if (!query) return children;
  
  return React.Children.map(children, (child) => {
    if (typeof child === 'string') {
      const parts = child.split(new RegExp(`(${escapeRegExp(query)})`, 'gi'));
      return parts.map((part, i) => {
        const isMatch = part.toLowerCase() === query.toLowerCase();
        return isMatch ? (
          <mark
            key={i}
            data-search-match="true"
            className="bg-amber-200 dark:bg-amber-500/40 text-slate-950 dark:text-slate-50 font-medium px-0.5 rounded transition-all duration-200"
          >
            {part}
          </mark>
        ) : (
          part
        );
      });
    }
    
    if (React.isValidElement(child)) {
      const element = child as React.ReactElement<any>;
      
      // Bypass syntax highlighter and raw code blocks to avoid formatting corruption
      if (element.type === 'code' || element.type === 'pre') {
        return child;
      }
      
      if (element.props && element.props.children) {
        return React.cloneElement(element, {
          children: highlightChildren(element.props.children, query),
        });
      }
    }
    
    return child;
  });
}
