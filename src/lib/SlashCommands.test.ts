import { describe, it, expect } from "vitest";
import {
  SLASH_COMMANDS,
  filterCommands,
  getCommandsByCategory,
  insertCommandText,
} from "./SlashCommands";

describe("SlashCommands", () => {
  describe("SLASH_COMMANDS", () => {
    it("should have commands from all categories", () => {
      const categories = new Set(SLASH_COMMANDS.map((cmd) => cmd.category));

      expect(categories.has("heading")).toBe(true);
      expect(categories.has("list")).toBe(true);
      expect(categories.has("block")).toBe(true);
      expect(categories.has("formatting")).toBe(true);
    });

    it("should have unique IDs", () => {
      const ids = SLASH_COMMANDS.map((cmd) => cmd.id);
      const uniqueIds = new Set(ids);

      expect(ids.length).toBe(uniqueIds.size);
    });

    it("should have all required properties", () => {
      SLASH_COMMANDS.forEach((cmd) => {
        expect(cmd.id).toBeDefined();
        expect(cmd.label).toBeDefined();
        expect(cmd.description).toBeDefined();
        expect(cmd.insertText).toBeDefined();
        expect(cmd.category).toBeDefined();
      });
    });
  });

  describe("filterCommands", () => {
    it("should return all commands when query is empty", () => {
      const result = filterCommands("");
      expect(result).toEqual(SLASH_COMMANDS);
    });

    it("should filter by label", () => {
      const result = filterCommands("heading");

      expect(result.length).toBeGreaterThan(0);
      expect(
        result.every((cmd) => cmd.label.toLowerCase().includes("heading")),
      ).toBe(true);
    });

    it("should filter by description", () => {
      const result = filterCommands("code");

      expect(result.length).toBeGreaterThan(0);
      expect(
        result.some((cmd) => cmd.description.toLowerCase().includes("code")),
      ).toBe(true);
    });

    it("should be case insensitive", () => {
      const lower = filterCommands("heading");
      const upper = filterCommands("HEADING");
      const mixed = filterCommands("HeAdInG");

      expect(lower).toEqual(upper);
      expect(lower).toEqual(mixed);
    });

    it("should return empty array for no matches", () => {
      const result = filterCommands("xyz123nonexistent");
      expect(result).toEqual([]);
    });

    it("should match partial strings", () => {
      const result = filterCommands("list");

      expect(result.length).toBeGreaterThan(0);
      expect(
        result.some((cmd) => cmd.label.toLowerCase().includes("list")),
      ).toBe(true);
    });
  });

  describe("getCommandsByCategory", () => {
    it("should return heading commands", () => {
      const result = getCommandsByCategory("heading");

      expect(result.length).toBeGreaterThan(0);
      expect(result.every((cmd) => cmd.category === "heading")).toBe(true);
    });

    it("should return list commands", () => {
      const result = getCommandsByCategory("list");

      expect(result.length).toBeGreaterThan(0);
      expect(result.every((cmd) => cmd.category === "list")).toBe(true);
    });

    it("should return block commands", () => {
      const result = getCommandsByCategory("block");

      expect(result.length).toBeGreaterThan(0);
      expect(result.every((cmd) => cmd.category === "block")).toBe(true);
    });

    it("should return formatting commands", () => {
      const result = getCommandsByCategory("formatting");

      expect(result.length).toBeGreaterThan(0);
      expect(result.every((cmd) => cmd.category === "formatting")).toBe(true);
    });
  });

  describe("insertCommandText", () => {
    it("should insert heading command", () => {
      const content = "Hello /";
      const cursorPosition = 7;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "h1")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toBe("Hello # ");
      expect(result.newCursorPosition).toBe(8);
    });

    it("should insert list command", () => {
      const content = "/";
      const cursorPosition = 1;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "bullet-list")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toBe("- ");
    });

    it("should insert bold formatting with cursor in middle", () => {
      const content = "Text /";
      const cursorPosition = 6;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "bold")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toBe("Text ****");
      expect(result.newCursorPosition).toBe(7); // Between the **
    });

    it("should insert inline code with cursor in middle", () => {
      const content = "/";
      const cursorPosition = 1;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "inline-code")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toBe("``");
      expect(result.newCursorPosition).toBe(1); // Between the backticks
    });

    it("should insert code block with cursor inside", () => {
      const content = "/";
      const cursorPosition = 1;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "code-block")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toContain("```");
      expect(result.newCursorPosition).toBe(4); // After ```\n
    });

    it("should preserve content after cursor", () => {
      const content = "Before / After";
      const cursorPosition = 8;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "h2")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toBe("Before ##  After"); // h2 inserts "## " with space
    });

    it("should handle cursor at start", () => {
      const content = "/text";
      const cursorPosition = 1;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "h1")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toBe("# text");
    });

    it("should handle cursor at end", () => {
      const content = "text/";
      const cursorPosition = 5;
      const command = SLASH_COMMANDS.find((cmd) => cmd.id === "bullet-list")!;

      const result = insertCommandText(content, cursorPosition, command);

      expect(result.newContent).toBe("text- ");
    });
  });
});
