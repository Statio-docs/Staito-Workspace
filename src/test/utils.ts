import type { Page, PageTree } from "../types/page";

/**
 * Test utilities for creating mock data
 */

/**
 * Create a mock page with default values
 */
export function createMockPage(overrides: Partial<Page> = {}): Page {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: "Test Page",
    content: "",
    parentId: null,
    children: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

/**
 * Create a mock page tree
 */
export function createMockPageTree(pages: Page[] = []): PageTree {
  const pageMap = new Map<string, Page>();
  const rootPages: string[] = [];

  for (const page of pages) {
    pageMap.set(page.id, page);
    if (page.parentId === null) {
      rootPages.push(page.id);
    }
  }

  return {
    pages: pageMap,
    rootPages,
  };
}
