import { useState, useRef, useEffect } from "react";
import type { KeyboardEvent } from "react";
import { MarkdownParser } from "../lib/MarkdownParser";
import { filterCommands, insertCommandText } from "../lib/SlashCommands";
import type { SlashCommand } from "../types/page";

interface EditorProps {
  title: string;
  content: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  breadcrumbs?: { id: string; title: string }[];
  onBreadcrumbClick?: (id: string) => void;
}

export function Editor({
  title,
  content,
  onTitleChange,
  onContentChange,
  breadcrumbs = [],
  onBreadcrumbClick,
}: EditorProps) {
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");
  const [selectedCommandIndex, setSelectedCommandIndex] = useState(0);
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectedItemRef = useRef<HTMLDivElement>(null);

  const filteredCommands = filterCommands(slashQuery);

  useEffect(() => {
    if (titleRef.current) {
      titleRef.current.style.height = "auto";
      titleRef.current.style.height = titleRef.current.scrollHeight + "px";
    }
  }, [title]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        textareaRef.current.scrollHeight + "px";
    }
  }, [content]);

  // Scroll selected item into view
  useEffect(() => {
    if (showSlashMenu && selectedItemRef.current && menuRef.current) {
      const menu = menuRef.current;
      const item = selectedItemRef.current;
      const menuRect = menu.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();

      if (itemRect.bottom > menuRect.bottom) {
        item.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else if (itemRect.top < menuRect.top) {
        item.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }
  }, [selectedCommandIndex, showSlashMenu]);

  const handleContentChange = (newContent: string) => {
    onContentChange(newContent);

    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBeforeCursor = newContent.substring(0, cursorPos);
    const lastSlashIndex = textBeforeCursor.lastIndexOf("/");

    if (lastSlashIndex !== -1) {
      const textAfterSlash = textBeforeCursor.substring(lastSlashIndex + 1);
      const hasSpaceAfterSlash = textAfterSlash.includes(" ");

      if (!hasSpaceAfterSlash) {
        setShowSlashMenu(true);
        setSlashQuery(textAfterSlash);
        setCursorPosition(cursorPos);
        setSelectedCommandIndex(0);
        return;
      }
    }

    setShowSlashMenu(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showSlashMenu) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedCommandIndex((prev) =>
        prev < filteredCommands.length - 1 ? prev + 1 : prev,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedCommandIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      if (filteredCommands[selectedCommandIndex]) {
        insertCommand(filteredCommands[selectedCommandIndex]);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setShowSlashMenu(false);
    }
  };

  const insertCommand = (command: SlashCommand) => {
    const { newContent, newCursorPosition } = insertCommandText(
      content,
      cursorPosition,
      command,
    );

    onContentChange(newContent);
    setShowSlashMenu(false);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(
          newCursorPosition,
          newCursorPosition,
        );
      }
    }, 0);
  };

  const renderedContent = MarkdownParser.parse(content);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="pt-16 max-w-5xl w-full mx-auto">
        {breadcrumbs.length > 0 && (
          <div className="flex items-center gap-2 mb-2 text-sm text-neutral-500 flex-wrap">
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.id} className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded hover:bg-neutral-800/50 hover:text-neutral-300 cursor-pointer transition-colors"
                  onClick={() => onBreadcrumbClick?.(crumb.id)}
                >
                  {crumb.title || "제목 없음"}
                </span>
                {index < breadcrumbs.length - 1 && (
                  <span className="text-neutral-700">/</span>
                )}
              </span>
            ))}
          </div>
        )}
        <textarea
          ref={titleRef}
          className="w-full text-5xl font-bold text-neutral-50 border-none outline-none bg-transparent resize-none overflow-hidden placeholder-neutral-800 tracking-tight leading-tight"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="제목 없음"
          rows={1}
        />
      </div>

      <div className="flex-1 overflow-y-auto pb-32">
        <div className="max-w-5xl w-full mx-auto pt-6">
          <div className="relative mb-4">
            <textarea
              ref={textareaRef}
              className="w-full text-[15px] text-neutral-300 border-none outline-none bg-transparent resize-none overflow-hidden placeholder-neutral-700 leading-relaxed"
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="내용을 입력하거나 '/' 를 눌러 명령어를 사용하세요..."
              rows={1}
            />

            {showSlashMenu && filteredCommands.length > 0 && (
              <div
                ref={menuRef}
                className="absolute top-full left-0 mt-2 bg-neutral-900 border border-neutral-800 rounded-lg shadow-2xl min-w-[300px] max-h-96 overflow-y-auto z-50 p-1.5"
              >
                {filteredCommands.map((command, index) => (
                  <div
                    key={command.id}
                    ref={
                      index === selectedCommandIndex ? selectedItemRef : null
                    }
                    className={`
                      flex items-center gap-3 p-2.5 rounded-md cursor-pointer transition-colors
                      ${
                        index === selectedCommandIndex
                          ? "bg-orange-500/10 text-orange-400"
                          : "hover:bg-neutral-800/50 text-neutral-400"
                      }
                    `}
                    onClick={() => insertCommand(command)}
                    onMouseEnter={() => setSelectedCommandIndex(index)}
                  >
                    <div
                      className={`
                      w-10 h-9 flex items-center justify-center rounded-md text-base font-bold
                      ${
                        index === selectedCommandIndex
                          ? "bg-orange-500/10 text-orange-400"
                          : "bg-neutral-800 text-neutral-500"
                      }
                    `}
                    >
                      {command.category === "heading" && "H"}
                      {command.category === "list" && "•"}
                      {command.category === "block" && "□"}
                      {command.category === "formatting" && "A"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium">
                        {command.label}
                      </div>
                      <div className="text-[11px] text-neutral-600 mt-0.5">
                        {command.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {content && (
            <div
              className="prose prose-invert prose-neutral max-w-none 
                prose-headings:font-bold prose-headings:text-neutral-50
                prose-h1:text-4xl prose-h1:tracking-tight prose-h1:mb-4
                prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-3
                prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-2
                prose-p:text-neutral-300 prose-p:leading-7
                prose-a:text-orange-400 prose-a:no-underline hover:prose-a:underline prose-a:font-normal
                prose-code:text-orange-400 prose-code:bg-neutral-800/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-normal prose-code:text-[13px] prose-code:before:content-none prose-code:after:content-none
                prose-pre:bg-neutral-900 prose-pre:border prose-pre:border-neutral-800 prose-pre:rounded-lg prose-pre:text-[13px]
                prose-blockquote:border-l-orange-500 prose-blockquote:text-neutral-400 prose-blockquote:font-normal
                prose-strong:text-neutral-200 prose-strong:font-semibold
                prose-ul:text-neutral-300 prose-ol:text-neutral-300
                prose-li:text-neutral-300 prose-li:my-1"
              dangerouslySetInnerHTML={{ __html: renderedContent }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
