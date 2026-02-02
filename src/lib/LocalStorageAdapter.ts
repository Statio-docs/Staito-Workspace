import type { Page, PageTree, StorageAdapter } from "../types/page";

const STORAGE_KEY = "docs-admin-page-tree";

/**
 * LocalStorage implementation of StorageAdapter
 */
export class LocalStorageAdapter implements StorageAdapter {
  /**
   * Save the complete page tree to localStorage
   */
  savePageTree(tree: PageTree): void {
    try {
      const serialized = {
        pages: Array.from(tree.pages.entries()),
        rootPages: tree.rootPages,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch (error) {
      console.error("Failed to save page tree to localStorage:", error);
      throw new Error("Failed to save page tree");
    }
  }

  /**
   * Load the page tree from localStorage
   */
  loadPageTree(): PageTree | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return null;
      }

      const parsed = JSON.parse(stored);
      return {
        pages: new Map<string, Page>(parsed.pages),
        rootPages: parsed.rootPages,
      };
    } catch (error) {
      console.error("Failed to load page tree from localStorage:", error);
      return null;
    }
  }

  /**
   * Save a single page to localStorage
   * This updates the entire tree since localStorage doesn't support partial updates efficiently
   */
  savePage(page: Page): void {
    try {
      const tree = this.loadPageTree();
      if (!tree) {
        // If no tree exists, create a new one with just this page
        const newTree: PageTree = {
          pages: new Map([[page.id, page]]),
          rootPages: page.parentId === null ? [page.id] : [],
        };
        this.savePageTree(newTree);
        return;
      }

      tree.pages.set(page.id, page);
      this.savePageTree(tree);
    } catch (error) {
      console.error("Failed to save page to localStorage:", error);
      throw new Error("Failed to save page");
    }
  }

  /**
   * Delete a page from localStorage
   */
  deletePage(pageId: string): void {
    try {
      const tree = this.loadPageTree();
      if (!tree) {
        return;
      }

      tree.pages.delete(pageId);
      tree.rootPages = tree.rootPages.filter((id) => id !== pageId);
      this.savePageTree(tree);
    } catch (error) {
      console.error("Failed to delete page from localStorage:", error);
      throw new Error("Failed to delete page");
    }
  }

  /**
   * Clear all data from localStorage
   */
  clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear localStorage:", error);
    }
  }
}
