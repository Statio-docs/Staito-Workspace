import type {
  Page,
  PageTree,
  PageManager as IPageManager,
  StorageAdapter,
} from "../types/page";

/**
 * Implementation of PageManager for managing documentation pages
 */
export class PageManager implements IPageManager {
  private pages: Map<string, Page>;
  private rootPages: string[];
  private storage?: StorageAdapter;

  constructor(storage?: StorageAdapter) {
    this.pages = new Map();
    this.rootPages = [];
    this.storage = storage;

    // Load initial state from storage if available
    if (this.storage) {
      const loaded = this.storage.loadPageTree();
      if (loaded) {
        this.pages = loaded.pages;
        this.rootPages = loaded.rootPages;
      }
    }
  }

  /**
   * Persist current state to storage
   */
  private persist(): void {
    if (this.storage) {
      this.storage.savePageTree(this.getPageTree());
    }
  }

  /**
   * Create a new page with unique ID and timestamps
   */
  createPage(title: string, parentId?: string): Page {
    const trimmedTitle = title.trim();

    // Validate parent exists if provided
    if (parentId !== undefined && parentId !== null) {
      const parent = this.pages.get(parentId);
      if (!parent) {
        throw new Error(`Parent page with ID ${parentId} does not exist`);
      }
    }

    // Check for duplicate sibling titles (only if title is not empty)
    if (trimmedTitle.length > 0) {
      const siblings = this.getSiblings(parentId ?? null);
      if (siblings.some((sibling) => sibling.title === trimmedTitle)) {
        throw new Error(
          `A page with title "${trimmedTitle}" already exists at this level`,
        );
      }
    }

    // Generate unique ID
    const id = crypto.randomUUID();
    const now = Date.now();

    // Create page
    const page: Page = {
      id,
      title: trimmedTitle,
      content: "",
      parentId: parentId ?? null,
      children: [],
      createdAt: now,
      updatedAt: now,
    };

    // Add to pages map
    this.pages.set(id, page);

    // Update parent's children or add to root
    if (page.parentId) {
      const parent = this.pages.get(page.parentId);
      if (parent) {
        parent.children.push(id);
      }
    } else {
      this.rootPages.push(id);
    }

    this.persist();
    return page;
  }

  /**
   * Get all siblings of a page (pages with the same parent)
   */
  private getSiblings(parentId: string | null): Page[] {
    if (parentId === null) {
      // Root level siblings
      return this.rootPages
        .map((id) => this.pages.get(id))
        .filter((page): page is Page => page !== undefined);
    } else {
      // Child siblings
      const parent = this.pages.get(parentId);
      if (!parent) {
        return [];
      }
      return parent.children
        .map((id) => this.pages.get(id))
        .filter((page): page is Page => page !== undefined);
    }
  }

  deletePage(pageId: string): void {
    const page = this.pages.get(pageId);
    if (!page) {
      return; // Page doesn't exist, nothing to delete
    }

    // Recursively delete all children first
    const childrenToDelete = [...page.children]; // Copy array to avoid modification during iteration
    for (const childId of childrenToDelete) {
      this.deletePage(childId);
    }

    // Remove from parent's children array
    if (page.parentId) {
      const parent = this.pages.get(page.parentId);
      if (parent) {
        parent.children = parent.children.filter((id) => id !== pageId);
      }
    } else {
      // Remove from root pages
      this.rootPages = this.rootPages.filter((id) => id !== pageId);
    }

    // Delete the page itself
    this.pages.delete(pageId);
    this.persist();
  }

  updatePage(
    pageId: string,
    updates: Partial<Pick<Page, "title" | "content">>,
  ): Page {
    const page = this.pages.get(pageId);
    if (!page) {
      throw new Error(`Page with ID ${pageId} does not exist`);
    }

    // Validate title if provided
    if (updates.title !== undefined) {
      const trimmedTitle = updates.title.trim();

      // Check for duplicate sibling titles (excluding current page, only if title is not empty)
      if (trimmedTitle.length > 0) {
        const siblings = this.getSiblings(page.parentId);
        if (
          siblings.some(
            (sibling) =>
              sibling.id !== pageId && sibling.title === trimmedTitle,
          )
        ) {
          throw new Error(
            `A page with title "${trimmedTitle}" already exists at this level`,
          );
        }
      }

      page.title = trimmedTitle;
    }

    // Update content if provided
    if (updates.content !== undefined) {
      page.content = updates.content;
    }

    // Update timestamp
    page.updatedAt = Date.now();

    this.persist();
    return page;
  }

  movePage(pageId: string, newParentId: string | null): void {
    const page = this.pages.get(pageId);
    if (!page) {
      throw new Error(`Page with ID ${pageId} does not exist`);
    }

    // Validate new parent exists if provided
    if (newParentId !== null) {
      const newParent = this.pages.get(newParentId);
      if (!newParent) {
        throw new Error(`Parent page with ID ${newParentId} does not exist`);
      }

      // Check for circular reference
      if (this.wouldCreateCircularReference(pageId, newParentId)) {
        throw new Error("Cannot move page: would create circular reference");
      }
    }

    // Remove from old parent's children array
    if (page.parentId) {
      const oldParent = this.pages.get(page.parentId);
      if (oldParent) {
        oldParent.children = oldParent.children.filter((id) => id !== pageId);
      }
    } else {
      // Remove from root pages
      this.rootPages = this.rootPages.filter((id) => id !== pageId);
    }

    // Add to new parent's children array or root
    if (newParentId) {
      const newParent = this.pages.get(newParentId);
      if (newParent) {
        newParent.children.push(pageId);
      }
    } else {
      this.rootPages.push(pageId);
    }

    // Update page's parentId
    page.parentId = newParentId;
    this.persist();
  }

  /**
   * Check if moving a page would create a circular reference
   */
  private wouldCreateCircularReference(
    pageId: string,
    newParentId: string,
  ): boolean {
    let currentId: string | null = newParentId;

    while (currentId !== null) {
      if (currentId === pageId) {
        return true; // Found circular reference
      }
      const currentPage = this.pages.get(currentId);
      currentId = currentPage?.parentId ?? null;
    }

    return false;
  }

  getPage(pageId: string): Page | undefined {
    return this.pages.get(pageId);
  }

  getChildren(pageId: string): Page[] {
    const page = this.pages.get(pageId);
    if (!page) {
      return [];
    }
    return page.children
      .map((childId) => this.pages.get(childId))
      .filter((child): child is Page => child !== undefined);
  }

  getPageTree(): PageTree {
    return {
      pages: new Map(this.pages),
      rootPages: [...this.rootPages],
    };
  }

  getAllPageIds(): string[] {
    return Array.from(this.pages.keys());
  }
}
