import { describe, it, expect } from "vitest";
import { MarkdownParser } from "./MarkdownParser";

describe("MarkdownParser", () => {
  describe("parse", () => {
    it("should parse headings", () => {
      const markdown = "# Heading 1\n## Heading 2";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("<h1");
      expect(html).toContain("Heading 1");
      expect(html).toContain("<h2");
      expect(html).toContain("Heading 2");
    });

    it("should parse bold text", () => {
      const markdown = "**bold text**";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("<strong>");
      expect(html).toContain("bold text");
    });

    it("should parse italic text", () => {
      const markdown = "*italic text*";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("<em>");
      expect(html).toContain("italic text");
    });

    it("should parse links", () => {
      const markdown = "[Link Text](https://example.com)";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("<a");
      expect(html).toContain('href="https://example.com"');
      expect(html).toContain("Link Text");
    });

    it("should parse lists", () => {
      const markdown = "- Item 1\n- Item 2\n- Item 3";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("<ul>");
      expect(html).toContain("<li>");
      expect(html).toContain("Item 1");
    });

    it("should parse code blocks", () => {
      const markdown = "```javascript\nconst x = 1;\n```";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("<pre>");
      expect(html).toContain("const x = 1");
    });

    it("should parse inline code", () => {
      const markdown = "This is `inline code` text";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("<code>");
      expect(html).toContain("inline code");
    });

    it("should handle plain text", () => {
      const markdown = "Just plain text";
      const html = MarkdownParser.parse(markdown);

      expect(html).toContain("Just plain text");
    });

    it("should handle empty string", () => {
      const markdown = "";
      const html = MarkdownParser.parse(markdown);

      expect(html).toBe("");
    });

    it("should handle malformed markdown gracefully", () => {
      const markdown = "**unclosed bold";
      const html = MarkdownParser.parse(markdown);

      // Should still return something (either parsed or original)
      expect(html).toBeDefined();
      expect(html.length).toBeGreaterThan(0);
    });
  });

  describe("hasMarkdown", () => {
    it("should detect headings", () => {
      expect(MarkdownParser.hasMarkdown("# Heading")).toBe(true);
      expect(MarkdownParser.hasMarkdown("## Heading")).toBe(true);
    });

    it("should detect bold text", () => {
      expect(MarkdownParser.hasMarkdown("**bold**")).toBe(true);
    });

    it("should detect italic text", () => {
      expect(MarkdownParser.hasMarkdown("*italic*")).toBe(true);
    });

    it("should detect links", () => {
      expect(MarkdownParser.hasMarkdown("[link](url)")).toBe(true);
    });

    it("should detect lists", () => {
      expect(MarkdownParser.hasMarkdown("- item")).toBe(true);
      expect(MarkdownParser.hasMarkdown("* item")).toBe(true);
      expect(MarkdownParser.hasMarkdown("+ item")).toBe(true);
    });

    it("should detect code blocks", () => {
      expect(MarkdownParser.hasMarkdown("```code```")).toBe(true);
    });

    it("should detect inline code", () => {
      expect(MarkdownParser.hasMarkdown("`code`")).toBe(true);
    });

    it("should return false for plain text", () => {
      expect(MarkdownParser.hasMarkdown("plain text")).toBe(false);
    });
  });
});
