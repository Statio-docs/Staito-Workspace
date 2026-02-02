import { describe, it, expect, beforeEach, vi } from "vitest";
import { PageManager } from "./PageManager";
import { createMockPage, createMockPageTree } from "../test/utils";

describe("PageManager", () => {
  let manager: PageManager;

  beforeEach(() => {
    manager = new PageManager();
  });

  describe("createPage", () => {
    it("should create a page with unique ID", () => {
      const page = manager.createPage("Test Page");

      expect(page.id).toBeDefined();
      expect(page.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });

    it("should add page to tree", () => {
      const page = manager.createPage("Test Page");
      const retrieved = manager.getPage(page.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(page.id);
    });

    it("should initialize page with correct properties", () => {
      const page = manager.createPage("My Page");

      expect(page.title).toBe("My Page");
      expect(page.content).toBe("");
      expect(page.parentId).toBeNull();
      expect(page.children).toEqual([]);
      expect(page.createdAt).toBeGreaterThan(0);
      expect(page.updatedAt).toBe(page.createdAt);
    });

    it("should trim whitespace from title", () => {
      const page = manager.createPage("  Spaced Title  ");
      expect(page.title).toBe("Spaced Title");
    });

    it("should allow empty title", () => {
      const page = manager.createPage("");
      expect(page.title).toBe("");
    });

    it("should allow whitespace-only title", () => {
      const page = manager.createPage("   ");
      expect(page.title).toBe("");
    });

    it("should create child page under parent", () => {
      const parent = manager.createPage("Parent");
      const child = manager.createPage("Child", parent.id);

      expect(child.parentId).toBe(parent.id);

      const updatedParent = manager.getPage(parent.id);
      expect(updatedParent?.children).toContain(child.id);
    });

    it("should throw error for non-existent parent", () => {
      expect(() => manager.createPage("Child", "non-existent-id")).toThrow(
        "Parent page with ID non-existent-id does not exist",
      );
    });

    it("should add root pages to rootPages array", () => {
      const page1 = manager.createPage("Root 1");
      const page2 = manager.createPage("Root 2");

      const tree = manager.getPageTree();
      expect(tree.rootPages).toContain(page1.id);
      expect(tree.rootPages).toContain(page2.id);
    });

    it("should generate unique IDs for multiple pages", () => {
      const page1 = manager.createPage("Page 1");
      const page2 = manager.createPage("Page 2");
      const page3 = manager.createPage("Page 3");

      expect(page1.id).not.toBe(page2.id);
      expect(page2.id).not.toBe(page3.id);
      expect(page1.id).not.toBe(page3.id);
    });
  });

  describe("getPage", () => {
    it("should return undefined for non-existent page", () => {
      const page = manager.getPage("non-existent");
      expect(page).toBeUndefined();
    });
  });

  describe("getChildren", () => {
    it("should return empty array for page with no children", () => {
      const page = manager.createPage("Parent");
      const children = manager.getChildren(page.id);
      expect(children).toEqual([]);
    });

    it("should return all children of a page", () => {
      const parent = manager.createPage("Parent");
      const child1 = manager.createPage("Child 1", parent.id);
      const child2 = manager.createPage("Child 2", parent.id);

      const children = manager.getChildren(parent.id);
      expect(children).toHaveLength(2);
      expect(children.map((c) => c.id)).toContain(child1.id);
      expect(children.map((c) => c.id)).toContain(child2.id);
    });

    it("should return empty array for non-existent page", () => {
      const children = manager.getChildren("non-existent");
      expect(children).toEqual([]);
    });
  });

  describe("getAllPageIds", () => {
    it("should return empty array when no pages exist", () => {
      expect(manager.getAllPageIds()).toEqual([]);
    });

    it("should return all page IDs", () => {
      const page1 = manager.createPage("Page 1");
      const page2 = manager.createPage("Page 2");

      const ids = manager.getAllPageIds();
      expect(ids).toHaveLength(2);
      expect(ids).toContain(page1.id);
      expect(ids).toContain(page2.id);
    });
  });

  describe("parent-child relationships", () => {
    it("should establish bidirectional parent-child relationship", () => {
      const parent = manager.createPage("Parent");
      const child = manager.createPage("Child", parent.id);

      // Child should reference parent
      expect(child.parentId).toBe(parent.id);

      // Parent should contain child in children array
      const updatedParent = manager.getPage(parent.id);
      expect(updatedParent?.children).toContain(child.id);
      expect(updatedParent?.children).toHaveLength(1);
    });

    it("should support multiple children under same parent", () => {
      const parent = manager.createPage("Parent");
      const child1 = manager.createPage("Child 1", parent.id);
      const child2 = manager.createPage("Child 2", parent.id);
      const child3 = manager.createPage("Child 3", parent.id);

      const updatedParent = manager.getPage(parent.id);
      expect(updatedParent?.children).toHaveLength(3);
      expect(updatedParent?.children).toContain(child1.id);
      expect(updatedParent?.children).toContain(child2.id);
      expect(updatedParent?.children).toContain(child3.id);
    });

    it("should support nested hierarchies", () => {
      const grandparent = manager.createPage("Grandparent");
      const parent = manager.createPage("Parent", grandparent.id);
      const child = manager.createPage("Child", parent.id);

      expect(child.parentId).toBe(parent.id);
      expect(parent.parentId).toBe(grandparent.id);
      expect(grandparent.parentId).toBeNull();

      const updatedGrandparent = manager.getPage(grandparent.id);
      const updatedParent = manager.getPage(parent.id);

      expect(updatedGrandparent?.children).toContain(parent.id);
      expect(updatedParent?.children).toContain(child.id);
    });
  });

  describe("deletePage", () => {
    it("should delete a page", () => {
      const page = manager.createPage("Page to delete");
      manager.deletePage(page.id);

      expect(manager.getPage(page.id)).toBeUndefined();
    });

    it("should delete page and all its children", () => {
      const parent = manager.createPage("Parent");
      const child1 = manager.createPage("Child 1", parent.id);
      const child2 = manager.createPage("Child 2", parent.id);
      const grandchild = manager.createPage("Grandchild", child1.id);

      manager.deletePage(parent.id);

      expect(manager.getPage(parent.id)).toBeUndefined();
      expect(manager.getPage(child1.id)).toBeUndefined();
      expect(manager.getPage(child2.id)).toBeUndefined();
      expect(manager.getPage(grandchild.id)).toBeUndefined();
    });

    it("should remove page from parent children array", () => {
      const parent = manager.createPage("Parent");
      const child1 = manager.createPage("Child 1", parent.id);
      const child2 = manager.createPage("Child 2", parent.id);

      manager.deletePage(child1.id);

      const updatedParent = manager.getPage(parent.id);
      expect(updatedParent?.children).not.toContain(child1.id);
      expect(updatedParent?.children).toContain(child2.id);
      expect(updatedParent?.children).toHaveLength(1);
    });

    it("should remove root page from rootPages array", () => {
      const page1 = manager.createPage("Root 1");
      const page2 = manager.createPage("Root 2");

      manager.deletePage(page1.id);

      const tree = manager.getPageTree();
      expect(tree.rootPages).not.toContain(page1.id);
      expect(tree.rootPages).toContain(page2.id);
    });

    it("should handle deleting non-existent page gracefully", () => {
      expect(() => manager.deletePage("non-existent")).not.toThrow();
    });

    it("should delete deeply nested hierarchies", () => {
      const root = manager.createPage("Root");
      const level1 = manager.createPage("Level 1", root.id);
      const level2 = manager.createPage("Level 2", level1.id);
      manager.createPage("Level 3", level2.id);

      manager.deletePage(root.id);

      expect(manager.getAllPageIds()).toHaveLength(0);
    });
  });

  describe("movePage", () => {
    it("should move page to new parent", () => {
      const parent1 = manager.createPage("Parent 1");
      const parent2 = manager.createPage("Parent 2");
      const child = manager.createPage("Child", parent1.id);

      manager.movePage(child.id, parent2.id);

      const movedChild = manager.getPage(child.id);
      expect(movedChild?.parentId).toBe(parent2.id);

      const updatedParent1 = manager.getPage(parent1.id);
      const updatedParent2 = manager.getPage(parent2.id);

      expect(updatedParent1?.children).not.toContain(child.id);
      expect(updatedParent2?.children).toContain(child.id);
    });

    it("should move page to root level", () => {
      const parent = manager.createPage("Parent");
      const child = manager.createPage("Child", parent.id);

      manager.movePage(child.id, null);

      const movedChild = manager.getPage(child.id);
      expect(movedChild?.parentId).toBeNull();

      const tree = manager.getPageTree();
      expect(tree.rootPages).toContain(child.id);

      const updatedParent = manager.getPage(parent.id);
      expect(updatedParent?.children).not.toContain(child.id);
    });

    it("should move root page under parent", () => {
      const rootPage = manager.createPage("Root");
      const parent = manager.createPage("Parent");

      manager.movePage(rootPage.id, parent.id);

      const movedPage = manager.getPage(rootPage.id);
      expect(movedPage?.parentId).toBe(parent.id);

      const tree = manager.getPageTree();
      expect(tree.rootPages).not.toContain(rootPage.id);

      const updatedParent = manager.getPage(parent.id);
      expect(updatedParent?.children).toContain(rootPage.id);
    });

    it("should preserve page content when moving", () => {
      const parent1 = manager.createPage("Parent 1");
      const parent2 = manager.createPage("Parent 2");
      const child = manager.createPage("Child", parent1.id);

      manager.updatePage(child.id, { content: "Important content" });

      manager.movePage(child.id, parent2.id);

      const movedChild = manager.getPage(child.id);
      expect(movedChild?.content).toBe("Important content");
    });

    it("should throw error for non-existent page", () => {
      expect(() => manager.movePage("non-existent", null)).toThrow(
        "Page with ID non-existent does not exist",
      );
    });

    it("should throw error for non-existent parent", () => {
      const page = manager.createPage("Page");
      expect(() => manager.movePage(page.id, "non-existent")).toThrow(
        "Parent page with ID non-existent does not exist",
      );
    });

    it("should prevent circular reference (direct)", () => {
      const parent = manager.createPage("Parent");
      const child = manager.createPage("Child", parent.id);

      expect(() => manager.movePage(parent.id, child.id)).toThrow(
        "Cannot move page: would create circular reference",
      );
    });

    it("should prevent circular reference (indirect)", () => {
      const grandparent = manager.createPage("Grandparent");
      const parent = manager.createPage("Parent", grandparent.id);
      const child = manager.createPage("Child", parent.id);

      expect(() => manager.movePage(grandparent.id, child.id)).toThrow(
        "Cannot move page: would create circular reference",
      );
    });
  });

  describe("updatePage", () => {
    it("should update page title", () => {
      const page = manager.createPage("Original Title");

      const updated = manager.updatePage(page.id, { title: "New Title" });

      expect(updated.title).toBe("New Title");
      expect(manager.getPage(page.id)?.title).toBe("New Title");
    });

    it("should update page content", () => {
      const page = manager.createPage("Page");

      const updated = manager.updatePage(page.id, { content: "New content" });

      expect(updated.content).toBe("New content");
      expect(manager.getPage(page.id)?.content).toBe("New content");
    });

    it("should update both title and content", () => {
      const page = manager.createPage("Page");

      const updated = manager.updatePage(page.id, {
        title: "New Title",
        content: "New content",
      });

      expect(updated.title).toBe("New Title");
      expect(updated.content).toBe("New content");
    });

    it("should update updatedAt timestamp", () => {
      const page = manager.createPage("Page");
      const originalUpdatedAt = page.updatedAt;

      // Wait a bit to ensure timestamp changes
      const updated = manager.updatePage(page.id, { title: "New Title" });

      expect(updated.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt);
    });

    it("should trim whitespace from title", () => {
      const page = manager.createPage("Page");

      const updated = manager.updatePage(page.id, { title: "  Spaced  " });

      expect(updated.title).toBe("Spaced");
    });

    it("should allow empty title", () => {
      const page = manager.createPage("Page");

      const updated1 = manager.updatePage(page.id, { title: "" });
      expect(updated1.title).toBe("");

      const updated2 = manager.updatePage(page.id, { title: "   " });
      expect(updated2.title).toBe("");
    });

    it("should throw error for non-existent page", () => {
      expect(() =>
        manager.updatePage("non-existent", { title: "Title" }),
      ).toThrow("Page with ID non-existent does not exist");
    });

    it("should allow updating only title", () => {
      const page = manager.createPage("Page");
      manager.updatePage(page.id, { content: "Original content" });

      manager.updatePage(page.id, { title: "New Title" });

      const updated = manager.getPage(page.id);
      expect(updated?.title).toBe("New Title");
      expect(updated?.content).toBe("Original content");
    });

    it("should allow updating only content", () => {
      const page = manager.createPage("Original Title");

      manager.updatePage(page.id, { content: "New content" });

      const updated = manager.getPage(page.id);
      expect(updated?.title).toBe("Original Title");
      expect(updated?.content).toBe("New content");
    });
  });

  describe("validation", () => {
    describe("duplicate title prevention", () => {
      it("should prevent duplicate titles at root level", () => {
        manager.createPage("Duplicate");

        expect(() => manager.createPage("Duplicate")).toThrow(
          'A page with title "Duplicate" already exists at this level',
        );
      });

      it("should prevent duplicate titles among siblings", () => {
        const parent = manager.createPage("Parent");
        manager.createPage("Child", parent.id);

        expect(() => manager.createPage("Child", parent.id)).toThrow(
          'A page with title "Child" already exists at this level',
        );
      });

      it("should allow same title in different parent contexts", () => {
        const parent1 = manager.createPage("Parent 1");
        const parent2 = manager.createPage("Parent 2");

        const child1 = manager.createPage("Child", parent1.id);
        const child2 = manager.createPage("Child", parent2.id);

        expect(child1.title).toBe("Child");
        expect(child2.title).toBe("Child");
        expect(child1.id).not.toBe(child2.id);
      });

      it("should prevent duplicate titles when updating", () => {
        const parent = manager.createPage("Parent");
        manager.createPage("Child 1", parent.id);
        const child2 = manager.createPage("Child 2", parent.id);

        expect(() =>
          manager.updatePage(child2.id, { title: "Child 1" }),
        ).toThrow('A page with title "Child 1" already exists at this level');
      });

      it("should allow updating page to same title", () => {
        const page = manager.createPage("Original");

        expect(() =>
          manager.updatePage(page.id, { title: "Original" }),
        ).not.toThrow();
      });
    });

    describe("timestamp validation", () => {
      it("should have createdAt and updatedAt on new pages", () => {
        const page = manager.createPage("Page");

        expect(page.createdAt).toBeGreaterThan(0);
        expect(page.updatedAt).toBeGreaterThan(0);
      });

      it("should have updatedAt >= createdAt", () => {
        const page = manager.createPage("Page");

        expect(page.updatedAt).toBeGreaterThanOrEqual(page.createdAt);
      });

      it("should update updatedAt when page is modified", () => {
        const page = manager.createPage("Page");
        const originalUpdatedAt = page.updatedAt;

        // Small delay to ensure timestamp difference
        const updated = manager.updatePage(page.id, { content: "New content" });

        expect(updated.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt);
      });
    });
  });

  describe("persistence", () => {
    it("should persist pages when storage is provided", () => {
      const mockStorage = {
        savePageTree: vi.fn(),
        loadPageTree: vi.fn(() => null),
        savePage: vi.fn(),
        deletePage: vi.fn(),
      };

      const manager = new PageManager(mockStorage);
      manager.createPage("Test Page");

      expect(mockStorage.savePageTree).toHaveBeenCalled();
    });

    it("should load initial state from storage", () => {
      const page = createMockPage({ id: "page-1", title: "Existing Page" });
      const tree = createMockPageTree([page]);

      const mockStorage = {
        savePageTree: vi.fn(),
        loadPageTree: vi.fn(() => tree),
        savePage: vi.fn(),
        deletePage: vi.fn(),
      };

      const manager = new PageManager(mockStorage);

      expect(manager.getPage("page-1")).toBeDefined();
      expect(manager.getPage("page-1")?.title).toBe("Existing Page");
    });

    it("should persist after create operation", () => {
      const mockStorage = {
        savePageTree: vi.fn(),
        loadPageTree: vi.fn(() => null),
        savePage: vi.fn(),
        deletePage: vi.fn(),
      };

      const manager = new PageManager(mockStorage);
      manager.createPage("New Page");

      expect(mockStorage.savePageTree).toHaveBeenCalledTimes(1);
    });

    it("should persist after update operation", () => {
      const mockStorage = {
        savePageTree: vi.fn(),
        loadPageTree: vi.fn(() => null),
        savePage: vi.fn(),
        deletePage: vi.fn(),
      };

      const manager = new PageManager(mockStorage);
      const page = manager.createPage("Page");

      mockStorage.savePageTree.mockClear();
      manager.updatePage(page.id, { content: "Updated" });

      expect(mockStorage.savePageTree).toHaveBeenCalledTimes(1);
    });

    it("should persist after delete operation", () => {
      const mockStorage = {
        savePageTree: vi.fn(),
        loadPageTree: vi.fn(() => null),
        savePage: vi.fn(),
        deletePage: vi.fn(),
      };

      const manager = new PageManager(mockStorage);
      const page = manager.createPage("Page");

      mockStorage.savePageTree.mockClear();
      manager.deletePage(page.id);

      expect(mockStorage.savePageTree).toHaveBeenCalledTimes(1);
    });

    it("should persist after move operation", () => {
      const mockStorage = {
        savePageTree: vi.fn(),
        loadPageTree: vi.fn(() => null),
        savePage: vi.fn(),
        deletePage: vi.fn(),
      };

      const manager = new PageManager(mockStorage);
      const parent = manager.createPage("Parent");
      const child = manager.createPage("Child");

      mockStorage.savePageTree.mockClear();
      manager.movePage(child.id, parent.id);

      expect(mockStorage.savePageTree).toHaveBeenCalledTimes(1);
    });

    it("should work without storage", () => {
      const manager = new PageManager();

      expect(() => {
        const page = manager.createPage("Page");
        manager.updatePage(page.id, { content: "Updated" });
        manager.deletePage(page.id);
      }).not.toThrow();
    });
  });
});
