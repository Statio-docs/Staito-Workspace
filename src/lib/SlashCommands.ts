import type { SlashCommand } from "../types/page";

/**
 * Available slash commands for the markdown editor
 */
export const SLASH_COMMANDS: SlashCommand[] = [
  // Headings
  {
    id: "h1",
    label: "Heading 1",
    description: "Large section heading",
    insertText: "# ",
    category: "heading",
  },
  {
    id: "h2",
    label: "Heading 2",
    description: "Medium section heading",
    insertText: "## ",
    category: "heading",
  },
  {
    id: "h3",
    label: "Heading 3",
    description: "Small section heading",
    insertText: "### ",
    category: "heading",
  },

  // Lists
  {
    id: "bullet-list",
    label: "Bullet List",
    description: "Create a bulleted list",
    insertText: "- ",
    category: "list",
  },
  {
    id: "numbered-list",
    label: "Numbered List",
    description: "Create a numbered list",
    insertText: "1. ",
    category: "list",
  },
  {
    id: "todo-list",
    label: "Todo List",
    description: "Create a task list with checkboxes",
    insertText: "- [ ] ",
    category: "list",
  },

  // Blocks
  {
    id: "code-block",
    label: "Code Block",
    description: "Insert a code block",
    insertText: "```\n\n```",
    category: "block",
  },
  {
    id: "quote",
    label: "Quote",
    description: "Insert a blockquote",
    insertText: "> ",
    category: "block",
  },
  {
    id: "divider",
    label: "Divider",
    description: "Insert a horizontal divider",
    insertText: "---\n",
    category: "block",
  },

  // Formatting
  {
    id: "bold",
    label: "Bold",
    description: "Make text bold",
    insertText: "****",
    category: "formatting",
  },
  {
    id: "italic",
    label: "Italic",
    description: "Make text italic",
    insertText: "**",
    category: "formatting",
  },
  {
    id: "inline-code",
    label: "Inline Code",
    description: "Format text as code",
    insertText: "``",
    category: "formatting",
  },
  {
    id: "link",
    label: "Link",
    description: "Insert a link",
    insertText: "[](url)",
    category: "formatting",
  },
];

/**
 * Filter commands based on search query
 */
export function filterCommands(query: string): SlashCommand[] {
  if (!query) {
    return SLASH_COMMANDS;
  }

  const lowerQuery = query.toLowerCase();
  return SLASH_COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(lowerQuery) ||
      cmd.description.toLowerCase().includes(lowerQuery),
  );
}

/**
 * Get commands by category
 */
export function getCommandsByCategory(
  category: SlashCommand["category"],
): SlashCommand[] {
  return SLASH_COMMANDS.filter((cmd) => cmd.category === category);
}

/**
 * Insert command text at cursor position
 */
export function insertCommandText(
  content: string,
  cursorPosition: number,
  command: SlashCommand,
): { newContent: string; newCursorPosition: number } {
  const before = content.substring(0, cursorPosition);
  const after = content.substring(cursorPosition);

  // Remove the "/" that triggered the command
  const beforeWithoutSlash = before.endsWith("/")
    ? before.slice(0, -1)
    : before;

  const newContent = beforeWithoutSlash + command.insertText + after;

  // Calculate new cursor position
  // For formatting commands with paired characters, place cursor in the middle
  let newCursorPosition = beforeWithoutSlash.length + command.insertText.length;

  if (command.category === "formatting") {
    // Place cursor in the middle of paired characters
    if (command.id === "bold" || command.id === "italic") {
      newCursorPosition =
        beforeWithoutSlash.length + command.insertText.length / 2;
    } else if (command.id === "inline-code") {
      newCursorPosition = beforeWithoutSlash.length + 1;
    } else if (command.id === "link") {
      newCursorPosition = beforeWithoutSlash.length + 1; // Inside brackets
    }
  } else if (command.id === "code-block") {
    // Place cursor inside code block
    newCursorPosition = beforeWithoutSlash.length + 4; // After ```\n
  }

  return { newContent, newCursorPosition };
}
