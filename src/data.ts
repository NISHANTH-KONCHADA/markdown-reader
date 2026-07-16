import { DocumentItem } from './types';

export const BUILT_IN_DOCUMENTS: DocumentItem[] = [
  {
    id: 'markdown-reference',
    title: 'Markdown Syntax Reference Guide',
    category: 'Reference',
    createdAt: '2026-07-10T12:00:00Z',
    isBuiltIn: true,
    content: `# Markdown Syntax Reference Guide

Welcome to the comprehensive Markdown syntax reference guide! This document is designed to showcase the rendering capabilities of this reader, including typography, block elements, code formatting, tables, and lists.

## Introduction to Markdown

Markdown is a lightweight markup language with plain-text-formatting syntax. It is designed so that it can be converted into HTML and many other formats using a tool which shares the same name. Markdown is often used for formatting readme files, for writing messages in online discussion forums, and to create rich text using a plain text editor.

> "Simplicity is the ultimate sophistication."
> — Leonardo da Vinci

---

## Typography & Basic Formatting

You can write standard text paragraphs, which have a generous line-height of 1.75 to make reading comfortable on all devices. You can apply various typographical emphasis:

*   **Bold text** or __strong emphasis__ using double asterisks or underscores.
*   *Italicized text* or _light emphasis_ using single asterisks or underscores.
*   ***Bold and italicized text*** to convey deep emphasis.
*   ~~Strikethrough text~~ using double tildes.
*   \`Inline code formatting\` using backticks.

Here is a paragraph that has a combination of **bold**, *italic*, and \`inline code\` to show how they blend seamlessly into the text line.

---

## Structural Headings

Headings create a clear hierarchical outline. The reader parses these headings automatically to build the interactive table of contents (TOC) on the side.

### H3 Heading Example

This is a level 3 heading. Use level 3 and level 4 headings for nested subsections under primary topics.

#### H4 Heading Example

Level 4 headings are useful for detailed lists, definitions, or secondary points that do not require their own major section in the TOC outline.

---

## Code Blocks & Syntax Highlighting

This reader features horizontal scrolling for code snippets, keeping the page layout intact on mobile. It also comes with a convenient **Copy Code** button.

### JavaScript Code Block

\`\`\`javascript
// Calculate Fibonacci sequence recursively with memoization
const memo = {};
function fibonacci(n) {
  if (n <= 1) return n;
  if (memo[n]) return memo[n];
  
  memo[n] = fibonacci(n - 1) + fibonacci(n - 2);
  return memo[n];
}

console.log("Fibonacci(40):", fibonacci(40));
\`\`\`

### Tailwind CSS Styling Snippet

\`\`\`css
/* Custom ambient styles */
.reader-container {
  font-family: var(--font-sans);
  max-width: 48rem; /* 768px - comfortable reading measure */
  line-height: 1.75;
  color: var(--color-gray-800);
}
\`\`\`

---

## Rich Lists & Items

Organize your content effectively with structured lists:

### Unordered Lists
*   **Aesthetics**: Minimalist, elegant spacing and premium typography.
*   **Accessibility**: Responsive touch targets and optimal contrast ratios.
*   **Performance**: Fast, local-first rendering powered by React and IndexedDB.
    *   Sub-items are indented and have different bullet styles.
    *   Works offline instantly.

### Ordered Lists
1.  **Select a file** from the sidebar or click "Import" to upload your own.
2.  **Toggle dark mode** using the sun/moon icon at the top right to match your environment.
3.  **Read and search** within the document using the integrated search box.

### Task / Checklists
- [x] Create a fully functional Markdown reader
- [x] Implement smooth auto-generated Table of Contents
- [x] Ensure beautiful light/dark themes
- [ ] Add PDF export capability

---

## Data Tables

Use markdown tables to present structured data, metrics, or comparisons cleanly:

| Feature | Supported | Offline Ready | Core Standard |
| :--- | :---: | :---: | :---: |
| TOC Outline | Yes | Yes | Dynamic |
| Local Upload | Yes | Yes | Native File |
| Full Search | Yes | Yes | Local State |
| Theme Switch | Yes | Yes | System Sync |
| Edit Mode | Yes | Yes | Local Cache |

---

## Interactive Elements & Notes

You can easily paste any external Markdown document. All of your changes are stored securely on this device. Start reading and enjoy the clutter-free experience!`
  },
  {
    id: 'accessibility-guide',
    title: 'Web Accessibility Best Practices',
    category: 'Guides',
    createdAt: '2026-07-10T14:30:00Z',
    isBuiltIn: true,
    content: `# Web Accessibility Best Practices

Designing inclusive web applications is a fundamental responsibility of modern creators. This guide covers vital accessibility principles, checklist items, and semantic markup rules to ensure your apps are usable by everyone.

## The Pillars of Accessibility (POUR)

The Web Content Accessibility Guidelines (WCAG) are organized around four core principles, often referred to by the acronym **POUR**:

1.  **Perceivable**: Users must be able to perceive the information being presented. It cannot be invisible to all of their senses.
2.  **Operable**: Users must be able to operate the interface. The interface cannot require interaction that a user cannot perform.
3.  **Understandable**: Users must be able to understand the information and the operation of the user interface.
4.  **Robust**: Users must be able to access the content as technologies advance, including assistive technologies like screen readers.

> "The power of the Web is in its universality. Access by everyone regardless of disability is an essential aspect."
> — Tim Berners-Lee, W3C Director and inventor of the World Wide Web

---

## Headings and Semantic Outline

Proper heading structures allow assistive technologies, such as screen readers, to navigate pages quickly.

### Always Nest Headings Chronologically

Do not skip heading levels. For instance, do not jump directly from an \`<h1>\` to an \`<h3>\`. 

*   \`<h1>\`: Represents the main title or document theme. (Only one per document!)
*   \`<h2>\`: Defines major sections of the document.
*   \`<h3>\`: Indicates sub-sections under \`<h2>\`.
*   \`<h4>\`: Denotes detailed points under \`<h3>\`.

### Avoid Styling with Headings

Never use a heading tag solely to make text look "larger" or "bolder". Use appropriate Tailwind CSS class weights like \`font-bold text-lg\` instead.

---

## Color Contrast & Visual Design

Contrast is critical for users with low vision, color blindness, or situational impairments (like viewing a phone in bright direct sunlight).

### Minimum Contrast Ratios

The WCAG AA guidelines require the following contrast ratios:

| Text Type | Minimum Ratio | Recommended (AAA) |
| :--- | :---: | :---: |
| Normal Text (under 18pt) | **4.5:1** | **7:1** |
| Large Text (over 18pt or bold) | **3:1** | **4.5:1** |
| UI Components & Icons | **3:1** | **4.5:1** |

This reader adheres to high-contrast guidelines, utilizing slate-900 against white background in light mode, and slate-100 against slate-900 in dark mode.

---

## Keyboard Navigation & Focus Indicators

Many users navigate the web exclusively using a keyboard, switch devices, or alternative inputs.

### The Focus Indicator is Sacred

Never remove the outline from active elements using CSS (\`outline: none\`) unless you replace it with an equally apparent or superior visual focus state.

\`\`\`css
/* Safe interactive states */
.button:focus-visible {
  outline: 2px solid var(--color-indigo-600);
  outline-offset: 2px;
}
\`\`\`

### Tap Target Sizes

Touch targets (buttons, links, form inputs) should be large enough to prevent accidental taps:
*   **Minimum Target Size**: **44 x 44 CSS pixels** as recommended by WCAG.
*   **Android/iOS standard**: **48 x 48 density independent pixels**.
*   **Padding**: Leave generous space between interactive targets to avoid misclicks.

---

## Native Semantic Elements vs ARIA

"No ARIA is better than Bad ARIA." When building user interfaces, prioritize native semantic HTML elements over custom elements patched with ARIA attributes.

*   Use \`<button>\` instead of \`<div onClick={...}>\`. Native buttons automatically support keyboard activation (Enter and Space keys) and communicate their role to screen readers without configuration.
*   Use \`<nav>\` for main navigational layouts.
*   Use \`<aside>\` for side notes or auxiliary sidebars.`
  },
  {
    id: 'zen-minimalism',
    title: 'The Art of Simplicity & Focus',
    category: 'Guides',
    createdAt: '2026-07-10T16:00:00Z',
    isBuiltIn: true,
    content: `# The Art of Simplicity & Focus

In an era of hyper-connected noise and infinite scrolling feeds, cognitive overload has become a modern epidemic. This essay explores why intentional simplicity, generous negative space, and single-task interfaces are essential for mental clarity and digital wellbeing.

## The Cognitive Cost of Complexity

Every element added to an interface—every button, icon, banner, indicator, or notifications badge—demands a slice of the user's attention. Our working memory is strictly limited, capable of holding only a few chunks of information at any one time.

When an app overwhelms us with flashing data or secondary navigation paths, our brains work harder simply to filter out the noise. This is known as **cognitive friction**.

> "An interface is clean not when there is nothing more to add, but when there is nothing left to take away."

---

## Designing for Calm

Calm technology refers to interfaces that respect human attention limits and present information only when needed, fading seamlessly into the background when not in use.

### 1. Generous Negative Space

Negative space (or white space) is not "empty" space—it is a powerful active component of design. It provides:
*   **Visual Breathing Room**: Lowers visual stress and allows the eyes to rest.
*   **Clear Hierarchy**: Larger margins isolate critical components, naturally emphasizing them.
*   **Better Tap Targets**: Increasing whitespace around buttons prevents accidental clicks.

### 2. Typographical Rhythm

A consistent vertical grid with spacious line spacing is the difference between a textbook and a luxury magazine. 
*   **Line-Height**: Standard paragraphs should use \`leading-relaxed\` or \`leading-loose\` (between 1.6x and 1.8x the font size).
*   **Line Length**: The optimal comfortable reading line length is between **45 and 75 characters per line** (including spaces). Lines that are too wide tire the eyes; lines that are too narrow disrupt natural comprehension flow.

---

## Crafting a Mindful Reader

This Reader Applet was built in accordance with Zen principles:
*   **Clutter-Free Canvas**: No flashing statistics, no tracking pixels, and no redundant metadata rails.
*   **Local Sovereignty**: Your files are stored entirely on your own device, respecting your privacy and running fully offline.
*   **Single-Focus View**: The layout expands to hide the sidebar when reading, allowing you to immerse yourself in the document.`
  }
];
