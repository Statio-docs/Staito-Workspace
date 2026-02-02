import { useState, useEffect } from "react";
import { PageManager } from "./lib/PageManager";
import { LocalStorageAdapter } from "./lib/LocalStorageAdapter";
import { Sidebar } from "./components/Sidebar";
import { Editor } from "./components/Editor";
import { Modal } from "./components/Modal";

const storage = new LocalStorageAdapter();
const pageManager = new PageManager(storage);

function App() {
  const [currentPageId, setCurrentPageId] = useState<string | undefined>();
  const [pages, setPages] = useState(() => {
    const tree = pageManager.getPageTree();
    return Array.from(tree.pages.values());
  });
  const [rootPages, setRootPages] = useState(
    () => pageManager.getPageTree().rootPages,
  );
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    pageId?: string;
    pageTitle?: string;
  }>({ isOpen: false });
  const [contentWarningModal, setContentWarningModal] = useState<{
    isOpen: boolean;
  }>({ isOpen: false });

  const refreshPages = () => {
    const tree = pageManager.getPageTree();
    setPages(Array.from(tree.pages.values()));
    setRootPages(tree.rootPages);
  };

  const currentPage = currentPageId
    ? pageManager.getPage(currentPageId)
    : undefined;

  const handlePageSelect = (pageId: string) => {
    setCurrentPageId(pageId);
  };

  const handleTitleChange = (title: string) => {
    if (!currentPageId) return;
    try {
      pageManager.updatePage(currentPageId, { title });
      refreshPages();
    } catch (error) {
      console.error("Failed to update title:", error);
    }
  };

  const handleContentChange = (content: string) => {
    if (!currentPageId) return;
    pageManager.updatePage(currentPageId, { content });
    refreshPages();
  };

  const handleNewPage = () => {
    try {
      // Check if current page has content
      if (currentPageId) {
        const currentPage = pageManager.getPage(currentPageId);
        if (currentPage && currentPage.content.trim()) {
          // Show warning modal
          setContentWarningModal({ isOpen: true });
          return;
        }
      }

      const page = pageManager.createPage("", currentPageId);
      refreshPages();
      setCurrentPageId(page.id);
    } catch (error) {
      console.error("Failed to create page:", error);
    }
  };

  const handleConfirmNewPage = () => {
    try {
      const page = pageManager.createPage("", currentPageId);
      refreshPages();
      setCurrentPageId(page.id);
    } catch (error) {
      console.error("Failed to create page:", error);
    }
  };

  const handleDeletePage = (pageId: string) => {
    const page = pageManager.getPage(pageId);
    if (page) {
      setDeleteModal({
        isOpen: true,
        pageId,
        pageTitle: page.title,
      });
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteModal.pageId) return;
    try {
      pageManager.deletePage(deleteModal.pageId);
      refreshPages();
      if (currentPageId === deleteModal.pageId) {
        setCurrentPageId(undefined);
      }
    } catch (error) {
      console.error("Failed to delete page:", error);
    }
  };

  const getBreadcrumbs = () => {
    if (!currentPage) return [];
    const breadcrumbs: { id: string; title: string }[] = [];
    let page = currentPage;

    while (page.parentId) {
      const parent = pageManager.getPage(page.parentId);
      if (!parent) break;
      breadcrumbs.unshift({ id: parent.id, title: parent.title });
      page = parent;
    }

    return breadcrumbs;
  };

  useEffect(() => {
    if (pages.length === 0) {
      const page = pageManager.createPage("시작하기");
      pageManager.updatePage(page.id, {
        content:
          "# 환영합니다! 👋\n\n문서 작성을 시작해보세요.\n\n## 사용 방법\n\n- `/` 를 입력하면 명령어 메뉴가 나타납니다\n- `/h1`, `/h2`, `/h3` - 제목 추가\n- `/bullet` - 목록 추가\n- `/code` - 코드 블록 추가\n- `/quote` - 인용구 추가\n\n## 페이지 관리\n\n- 왼쪽 사이드바의 ➕ 버튼으로 새 페이지를 만들 수 있습니다\n- 페이지 위에 마우스를 올리면 🗑️ 버튼으로 삭제할 수 있습니다\n- 페이지를 선택한 상태에서 새 페이지를 만들면 하위 페이지가 됩니다\n\n즐거운 문서 작성 되세요! ✨",
      });
      refreshPages();
      setCurrentPageId(page.id);
    }
  }, []);

  return (
    <div className="flex h-screen bg-neutral-950">
      <Sidebar
        pages={pages}
        rootPages={rootPages}
        selectedPageId={currentPageId}
        onPageSelect={handlePageSelect}
        onNewPage={handleNewPage}
        onDeletePage={handleDeletePage}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {currentPage ? (
          currentPage.children.length > 0 ? (
            <div className="flex-1 overflow-y-auto px-16 py-16">
              <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                  <span className="iconFill text-4xl">folder</span>
                  <h1 className="text-5xl font-bold text-neutral-50 tracking-tight">
                    {currentPage.title || "제목 없음"}
                  </h1>
                </div>
                <p className="text-neutral-400 mb-12 text-base leading-7">
                  이 페이지는 {currentPage.children.length}개의 하위 페이지를
                  포함하고 있습니다.
                  <br />
                  왼쪽 사이드바에서 하위 페이지를 선택하거나 새로 만들어보세요.
                </p>
                <div>
                  <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-4">
                    하위 페이지
                  </h2>
                  <div className="space-y-2">
                    {currentPage.children.map((childId) => {
                      const child = pageManager.getPage(childId);
                      if (!child) return null;
                      return (
                        <div
                          key={childId}
                          onClick={() => handlePageSelect(childId)}
                          className="group flex items-center gap-3 p-4 bg-neutral-900/50 border border-neutral-800/50 rounded-lg hover:border-neutral-700 hover:bg-neutral-900/70 transition-all cursor-pointer"
                        >
                          <span className="iconFill text-2xl opacity-70 group-hover:opacity-100 transition-opacity">
                            {child.children.length > 0
                              ? "folder"
                              : "description"}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-neutral-200 group-hover:text-orange-400 transition-colors">
                              {child.title || "제목 없음"}
                            </div>
                            {child.children.length > 0 && (
                              <div className="text-sm text-neutral-500 mt-0.5">
                                {child.children.length}개의 하위 페이지
                              </div>
                            )}
                          </div>
                          <div className="text-neutral-600 group-hover:text-neutral-400 transition-colors text-sm">
                            →
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Editor
              title={currentPage.title}
              content={currentPage.content}
              onTitleChange={handleTitleChange}
              onContentChange={handleContentChange}
              breadcrumbs={getBreadcrumbs()}
              onBreadcrumbClick={handlePageSelect}
            />
          )
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-neutral-600">
            <span className="icon text-6xl mb-4 opacity-20 font-light">
              history_edu
            </span>
            <div className="text-base font-medium">
              페이지를 선택하거나 새로 만들어보세요
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false })}
        onConfirm={handleConfirmDelete}
        title="페이지 삭제"
        message={`"${deleteModal.pageTitle || "제목 없음"}" 페이지와 하위 페이지를 모두 삭제하시겠습니까?\n\n이 작업은 되돌릴 수 없습니다.`}
        confirmText="삭제"
        cancelText="취소"
        type="danger"
      />

      <Modal
        isOpen={contentWarningModal.isOpen}
        onClose={() => setContentWarningModal({ isOpen: false })}
        onConfirm={handleConfirmNewPage}
        title="내용이 사라집니다"
        message={`현재 페이지에 내용이 있습니다.\n\n하위 페이지를 만들면 이 페이지는 폴더가 되어 내용을 편집할 수 없게 됩니다.\n\n계속하시겠습니까?`}
        confirmText="계속"
        cancelText="취소"
        type="warning"
      />
    </div>
  );
}

export default App;
