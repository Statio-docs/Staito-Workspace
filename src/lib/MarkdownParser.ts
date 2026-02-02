import { marked } from "marked";

/**
 * Utility for parsing and rendering markdown
 */
export class MarkdownParser {
  /**
   * Parse markdown string to HTML
   */
  static parse(markdown: string): string {
    try {
      return marked.parse(markdown) as string;
    } catch (error) {
      console.error("Failed to parse markdown:", error);
      // Return plain text if parsing fails
      return markdown;
    }
  }

  /**
   * Check if a string contains markdown syntax
   */
  static hasMarkdown(text: string): boolean {
    // Simple check for common markdown patterns
    const markdownPatterns = [
      /^#{1,6}\s/m, // Headers
      /\*\*.*\*\*/, // Bold
      /\*.*\*/, // Italic
      /\[.*\]\(.*\)/, // Links
      /^[-*+]\s/m, // Lists
      /^>\s/m, // Blockquotes
      /```[\s\S]*```/, // Code blocks
      /`[^`]+`/, // Inline code
    ];

    return markdownPatterns.some((pattern) => pattern.test(text));
  }
}
