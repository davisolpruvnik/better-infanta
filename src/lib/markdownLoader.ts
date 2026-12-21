/**
 * Utility to load markdown content dynamically based on slug
 */

/**
 * Replaces {PLACEHOLDER} tokens using JSON data first, then VITE_ env vars.
 */
function interpolate(
  content: string,
  data: Record<string, unknown> = {}
): string {
  return content.replace(/\{([A-Z0-9_]+)\}/g, (match, key) => {
    if (key in data) return String(data[key]);
    const value = import.meta.env[`VITE_${key}`];
    return value !== undefined ? String(value) : match;
  });
}

export interface MarkdownContent {
  content: string;
  title?: string;
  description?: string;
  data?: Record<string, unknown>;
}

/** First `# Heading` line — linear scan, no backtracking regex. */
function firstHeading(markdown: string): string | undefined {
  for (const line of markdown.split('\n')) {
    if (line.charAt(0) !== '#') continue;
    if (line.charAt(1) !== ' ' && line.charAt(1) !== '\t') continue;
    const text = line.slice(1).trim();
    if (text) return text;
  }
  return undefined;
}

/** First paragraph after the `# Heading` line. */
function firstParagraphAfterHeading(markdown: string): string | undefined {
  const lines = markdown.split('\n');
  const isHeading = (line: string) =>
    line.charAt(0) === '#' && (line.charAt(1) === ' ' || line.charAt(1) === '\t');
  let i = lines.findIndex(isHeading);
  if (i === -1) return undefined;

  for (i += 1; i < lines.length && lines[i].trim() === ''; i += 1) {
    // skip blank lines between the heading and the first paragraph
  }

  const paragraph: string[] = [];
  for (; i < lines.length && lines[i].trim() !== ''; i += 1) {
    paragraph.push(lines[i]);
  }

  const text = paragraph.join(' ').replace(/^>\s*/, '').trim();
  return text || undefined;
}

/**
 * Loads markdown content from the appropriate content directory.
 * Also attempts to load a companion JSON file (same slug) for template
 * variable substitution and structured data.
 * @param documentSlug - The document slug (filename without .md extension)
 * @param categorySlug - The category slug (parent directory)
 * @param categoryType - Whether this is a 'service' or 'government' document
 */
export async function loadMarkdownContent(
  documentSlug: string,
  categorySlug: string,
  categoryType: 'service' | 'government'
): Promise<MarkdownContent> {
  try {
    const dir = categoryType === 'government' ? 'government' : 'services';

    // Try to load companion JSON for template data
    let data: Record<string, unknown> = {};
    try {
      const jsonModule = await import(
        `../../content/${dir}/${categorySlug}/${documentSlug}.json`
      );
      data = jsonModule.default;
    } catch {
      // No companion JSON — that's fine
    }

    const module = await import(
      `../../content/${dir}/${categorySlug}/${documentSlug}.md?raw`
    );
    const content = interpolate(module.default, data);

    const title = firstHeading(content);
    const description = firstParagraphAfterHeading(content);

    return { content, title, description, data };
  } catch (error) {
    console.error(
      `Failed to load markdown content for document: ${documentSlug}`,
      error
    );
    throw new Error(`Document not found: ${documentSlug}`);
  }
}
