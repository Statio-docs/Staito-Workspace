import { describe, it, expect } from "vitest";
import type { Page } from "./page";
import { createMockPage } from "../test/utils";

describe("Page type", () => {
  it("should create a valid page object", () => {
    const page: Page = createMockPage({
      title: "Test Page",
      content: "Test content",
    });

    expect(page.id).toBeDefined();
    expect(page.title).toBe("Test Page");
    expect(page.content).toBe("Test content");
    expect(page.parentId).toBeNull();
    expect(page.children).toEqual([]);
    expect(page.createdAt).toBeGreaterThan(0);
    expect(page.updatedAt).toBeGreaterThanOrEqual(page.createdAt);
  });
});
