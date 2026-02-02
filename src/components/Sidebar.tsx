import { useState } from "react";
import type { Page } from "../types/page";
import statioText from "../assets/statioText.svg";

interface SidebarProps {
  pages: Page[];
  rootPages: string[];
  selectedPageId?: string;
  onPageSelect: (pageId: string) => void;
  onNewPage: () => void;
  onDeletePage?: (pageId: string) => void;
}

interface PageItemProps {
  page: Page;
  allPages: Map<string, Page>;
  selectedPageId?: string;
  onPageSelect: (pageId: string) => void;
  onDeletePage?: (pageId: string) => void;
  level: number;
}

function PageItem({
  page,
  allPages,
  selectedPageId,
  onPageSelect,
  onDeletePage,
  level,
}: PageItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showActions, setShowActions] = useState(false);
  const hasChildren = page.children.length > 0;
  const isSelected = page.id === selectedPageId;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeletePage?.(page.id);
  };

  return (
    <div>
      <div
        className={`
          group flex items-center gap-2 px-4 py-1.5 mx-2 rounded-md cursor-pointer
          transition-colors relative
          ${
            isSelected
              ? "bg-orange-500/10 text-orange-400"
              : "text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-300"
          }
        `}
        style={{ paddingLeft: `${level * 16 + 16}px` }}
        onClick={() => onPageSelect(page.id)}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        <span
          className="icon font-light text-xl"
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
        >
          {hasChildren ? "folder_open" : "draft"}
        </span>
        <div
          className={`flex-1 min-w-0 text-sm truncate ${isSelected ? "font-medium" : "font-normal"} py-2`}
        >
          {page.title || "제목 없음"}
        </div>
        {showActions && onDeletePage && (
          <button
            className="w-6 h-6 flex items-center justify-center rounded opacity-0 group-hover:opacity-60 hover:opacity-100! hover:bg-red-500/10 transition-opacity"
            onClick={handleDelete}
            title="페이지 삭제"
          >
            <span className="icon text-red-400">delete</span>
          </button>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div>
          {page.children.map((childId) => {
            const childPage = allPages.get(childId);
            if (!childPage) return null;
            return (
              <PageItem
                key={childId}
                page={childPage}
                allPages={allPages}
                selectedPageId={selectedPageId}
                onPageSelect={onPageSelect}
                onDeletePage={onDeletePage}
                level={level + 1}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Sidebar({
  pages,
  rootPages,
  selectedPageId,
  onPageSelect,
  onNewPage,
  onDeletePage,
}: SidebarProps) {
  const pagesMap = new Map(pages.map((p) => [p.id, p]));

  return (
    <div className="max-w-96 w-fit bg-neutral-900/50 border-r border-neutral-800/50 flex flex-col shrink-0">
      <div className="px-6 py-7 border-b border-neutral-800/50 flex items-center gap-6">
        <div className="text-sm font-semibold text-neutral-200 flex items-center gap-0.5">
          <img src={statioText} className="w-7.5 h-7.5 mr-3" />

          <span className="icon font-light text-3xl">automation</span>

          <span className=" text-2xl">
            Statio<span className=" text-sm font-light">.Workspace</span>
          </span>
        </div>

        <button
          onClick={onNewPage}
          className="w-8 h-8 flex items-center justify-center rounded-md bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 transition-colors"
          title="새 페이지"
        >
          <span className="icon text-lg">add</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {rootPages.length === 0 ? (
          <div className="px-6 py-12 text-center text-neutral-600 text-sm">
            <span className="icon text-2xl mb-2 opacity-50">folder_off</span>
            <div className="text-xs">페이지가 없습니다</div>
            <div className="text-[11px] mt-1 text-neutral-700">
              + 버튼을 눌러 시작하세요
            </div>
          </div>
        ) : (
          rootPages.map((pageId) => {
            const page = pagesMap.get(pageId);
            if (!page) return null;
            return (
              <PageItem
                key={pageId}
                page={page}
                allPages={pagesMap}
                selectedPageId={selectedPageId}
                onPageSelect={onPageSelect}
                onDeletePage={onDeletePage}
                level={0}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
