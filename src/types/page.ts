/**
 * Core data models for the Docs Admin MVP
 */

/**
 * Represents a single documentation page
 */
export interface Page {
  /** Unique identifier (UUID v4) */
  id: string;

  /** Page title */
  title: string;

  /** Markdown content */
  content: string;

  /** Parent page ID, null for root pages */
  parentId: string | null;

  /** Array of child page IDs */
  children: string[];

  /** Creation timestamp (milliseconds since epoch) */
  createdAt: number;

  /** Last update timestamp (milliseconds since epoch) */
  updatedAt: number;
}

/**
 * Represents the complete page tree structure
 */
export interface PageTree {
  /** Map of page ID to Page object */
  pages: Map<string, Page>;

  /** Array of root-level page IDs */
  rootPages: string[];
}

/**
 * Interface for page management operations
 */
export interface PageManager {
  /**
   * Create a new page
   * @param title - Page title (required, non-empty)
   * @param parentId - Optional parent page ID
   * @returns The created page
   * @throws Error if title is invalid or parent doesn't exist
   */
  createPage(title: string, parentId?: string): Page;

  /**
   * Delete a page and all its descendants
   * @param pageId - ID of page to delete
   */
  deletePage(pageId: string): void;

  /**
   * Update a page's content or title
   * @param pageId - ID of page to update
   * @param updates - Partial page updates
   * @returns The updated page
   * @throws Error if page doesn't exist
   */
  updatePage(
    pageId: string,
    updates: Partial<Pick<Page, "title" | "content">>,
  ): Page;

  /**
   * Move a page to a different parent
   * @param pageId - ID of page to move
   * @param newParentId - New parent ID (null for root level)
   * @throws Error if move would create circular reference
   */
  movePage(pageId: string, newParentId: string | null): void;

  /**
   * Get a page by ID
   * @param pageId - Page ID
   * @returns The page or undefined if not found
   */
  getPage(pageId: string): Page | undefined;

  /**
   * Get all children of a page
   * @param pageId - Parent page ID
   * @returns Array of child pages
   */
  getChildren(pageId: string): Page[];

  /**
   * Get the complete page tree
   * @returns The page tree structure
   */
  getPageTree(): PageTree;

  /**
   * Get all page IDs
   * @returns Array of all page IDs
   */
  getAllPageIds(): string[];
}

/**
 * Slash command definition
 */
export interface SlashCommand {
  /** Unique command identifier */
  id: string;

  /** Display label */
  label: string;

  /** Command description */
  description: string;

  /** Markdown text to insert */
  insertText: string;

  /** Command category */
  category: "heading" | "list" | "block" | "formatting";
}

/**
 * Storage adapter interface
 */
export interface StorageAdapter {
  /**
   * Save the complete page tree
   * @param tree - Page tree to save
   */
  savePageTree(tree: PageTree): void;

  /**
   * Load the page tree from storage
   * @returns The loaded page tree or null if not found
   */
  loadPageTree(): PageTree | null;

  /**
   * Save a single page
   * @param page - Page to save
   */
  savePage(page: Page): void;

  /**
   * Delete a page from storage
   * @param pageId - ID of page to delete
   */
  deletePage(pageId: string): void;
}
