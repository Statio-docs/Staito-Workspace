import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { LocalStorageAdapter } from "./LocalStorageAdapter";
import type { PageTree } from "../types/page";
import { createMockPage, createMockPageTree } from "../test/utils";

describe("LocalStorageAdapter", () => {
  let adapter: LocalStorageAdapter;

  beforeEach(() => {
    adapter = new LocalStorageAdapter();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe("savePageTree and loadPageTree", () => {
    it("should save and load an empty page tree", () => {
      const tree: PageTree = {
        pages: new Map(),
        rootPages: [],
      };

      adapter.savePageTree(tree);
      const loaded = adapter.loadPageTree();

      expect(loaded).not.toBeNull();
      expect(loaded?.pages.size).toBe(0);
      expect(loaded?.rootPages).toEqual([]);
    });

    it("should save and load a page tree with pages", () => {
      const page1 = createMockPage({ id: "page-1", title: "Page 1" });
      const page2 = createMockPage({
        id: "page-2",
        title: "Page 2",
        parentId: "page-1",
      });
      const tree = createMockPageTree([page1, page2]);

      adapter.savePageTree(tree);
      const loaded = adapter.loadPageTree();

      expect(loaded).not.toBeNull();
      expect(loaded?.pages.size).toBe(2);
      expect(loaded?.pages.get("page-1")?.title).toBe("Page 1");
      expect(loaded?.pages.get("page-2")?.title).toBe("Page 2");
      expect(loaded?.pages.get("page-2")?.parentId).toBe("page-1");
      expect(loaded?.rootPages).toContain("page-1");
    });

    it("should return null when no data exists", () => {
      const loaded = adapter.loadPageTree();
      expect(loaded).toBeNull();
    });

    it("should preserve page properties", () => {
      const page = createMockPage({
        id: "test-id",
        title: "Test Page",
        content: "Test content",
        parentId: null,
        children: ["child-1", "child-2"],
        createdAt: 1000,
        updatedAt: 2000,
      });
      const tree = createMockPageTree([page]);

      adapter.savePageTree(tree);
      const loaded = adapter.loadPageTree();

      const loadedPage = loaded?.pages.get("test-id");
      expect(loadedPage).toEqual(page);
    });

    it("should handle multiple root pages", () => {
      const page1 = createMockPage({ id: "root-1", title: "Root 1" });
      const page2 = createMockPage({ id: "root-2", title: "Root 2" });
      const tree = createMockPageTree([page1, page2]);

      adapter.savePageTree(tree);
      const loaded = adapter.loadPageTree();

      expect(loaded?.rootPages).toHaveLength(2);
      expect(loaded?.rootPages).toContain("root-1");
      expect(loaded?.rootPages).toContain("root-2");
    });
  });

  describe("savePage", () => {
    it("should save a single page to empty storage", () => {
      const page = createMockPage({ id: "page-1", title: "Page 1" });

      adapter.savePage(page);
      const loaded = adapter.loadPageTree();

      expect(loaded?.pages.get("page-1")).toEqual(page);
      expect(loaded?.rootPages).toContain("page-1");
    });

    it("should update an existing page", () => {
      const page1 = createMockPage({ id: "page-1", title: "Original" });
      const tree = createMockPageTree([page1]);
      adapter.savePageTree(tree);

      const updatedPage = { ...page1, title: "Updated" };
      adapter.savePage(updatedPage);

      const loaded = adapter.loadPageTree();
      expect(loaded?.pages.get("page-1")?.title).toBe("Updated");
    });

    it("should add a new page to existing tree", () => {
      const page1 = createMockPage({ id: "page-1", title: "Page 1" });
      const tree = createMockPageTree([page1]);
      adapter.savePageTree(tree);

      const page2 = createMockPage({ id: "page-2", title: "Page 2" });
      adapter.savePage(page2);

      const loaded = adapter.loadPageTree();
      expect(loaded?.pages.size).toBe(2);
      expect(loaded?.pages.get("page-2")).toEqual(page2);
    });
  });

  describe("deletePage", () => {
    it("should delete a page from storage", () => {
      const page1 = createMockPage({ id: "page-1", title: "Page 1" });
      const page2 = createMockPage({ id: "page-2", title: "Page 2" });
      const tree = createMockPageTree([page1, page2]);
      adapter.savePageTree(tree);

      adapter.deletePage("page-1");

      const loaded = adapter.loadPageTree();
      expect(loaded?.pages.has("page-1")).toBe(false);
      expect(loaded?.pages.has("page-2")).toBe(true);
    });

    it("should remove page from rootPages when deleted", () => {
      const page = createMockPage({ id: "page-1", title: "Page 1" });
      const tree = createMockPageTree([page]);
      adapter.savePageTree(tree);

      adapter.deletePage("page-1");

      const loaded = adapter.loadPageTree();
      expect(loaded?.rootPages).not.toContain("page-1");
    });

    it("should handle deleting non-existent page gracefully", () => {
      const page = createMockPage({ id: "page-1", title: "Page 1" });
      const tree = createMockPageTree([page]);
      adapter.savePageTree(tree);

      expect(() => adapter.deletePage("non-existent")).not.toThrow();
    });

    it("should handle deleting from empty storage gracefully", () => {
      expect(() => adapter.deletePage("page-1")).not.toThrow();
    });
  });

  describe("clear", () => {
    it("should clear all data from storage", () => {
      const page = createMockPage({ id: "page-1", title: "Page 1" });
      const tree = createMockPageTree([page]);
      adapter.savePageTree(tree);

      adapter.clear();

      const loaded = adapter.loadPageTree();
      expect(loaded).toBeNull();
    });
  });

  describe("error handling", () => {
    it("should handle corrupted data gracefully", () => {
      localStorage.setItem("docs-admin-page-tree", "invalid json");

      const loaded = adapter.loadPageTree();
      expect(loaded).toBeNull();
    });
  });
});
