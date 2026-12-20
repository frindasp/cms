"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  ListOrdered,
  Link2,
  Undo,
  Redo,
  Heading2,
  Heading3,
  Minus,
} from "lucide-react";
import { cn } from "@workspace/ui/lib/utils";
import { useTranslation } from "@/components/language-provider";

/** How rich text looks, in the editor and where it is shown. */
export const richText =
  "text-sm leading-relaxed [&_p]:my-2 [&_h1]:text-2xl [&_h1]:font-bold [&_li_p]:my-0.5 [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:text-lg [&_h3]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_ul]:ml-5 [&_ul]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_hr]:my-4";

interface RichTextEditorProps {
  /** HTML. A change from outside replaces the text, and undo brings the old text back. */
  value: string;
  /** Gets "" when the editor is empty. */
  onChange: (val: string) => void;
  label: string;
  lang?: string;
  placeholder?: string;
  className?: string;
}

interface ToolbarBtnProps {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: ReactNode;
}

function ToolbarBtn({ onClick, active, disabled, title, children }: ToolbarBtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      // Keeps the text selection.
      onMouseDown={(e) => e.preventDefault()}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={cn(
        "rounded p-1.5 transition-colors hover:bg-accent disabled:opacity-40 [&_svg]:h-4 [&_svg]:w-4",
        active && "bg-primary text-primary-foreground hover:bg-primary"
      )}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({ value, onChange, label, lang, placeholder, className }: RichTextEditorProps) {
  const { t } = useTranslation();
  const current = useRef(value);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: value,
    editorProps: {
      attributes: { role: "textbox", "aria-multiline": "true", "aria-label": label, ...(lang ? { lang } : {}) },
    },
    onUpdate({ editor }) {
      current.current = editor.isEmpty ? "" : editor.getHTML();
      onChange(current.current);
    },
    immediatelyRender: false,
    // The toolbar shows what is active at the cursor.
    shouldRerenderOnTransaction: true,
  });

  useEffect(() => {
    if (!editor || value === current.current) return;
    current.current = value;
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  if (!editor) return null;

  const setLink = () => {
    const url = window.prompt(t.editor.enterUrl, editor.getAttributes("link").href ?? "https://");
    if (url === null) return;
    const chain = editor.chain().focus().extendMarkRange("link");
    if (url === "") chain.unsetLink().run();
    else chain.setLink({ href: url }).run();
  };
  const alignments = [
    ["center", t.editor.alignCenter, AlignCenter],
    ["right", t.editor.alignRight, AlignRight],
    ["justify", t.editor.alignJustify, AlignJustify],
  ] as const;
  const divider = <span className="mx-1 h-5 w-px bg-border" />;

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-md border border-border focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40", className)}>
      <div role="toolbar" aria-label={label} className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 px-2 py-1.5">
        <ToolbarBtn title={t.editor.bold} active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold />
        </ToolbarBtn>
        <ToolbarBtn title={t.editor.italic} active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic />
        </ToolbarBtn>
        <ToolbarBtn title={t.editor.link} active={editor.isActive("link")} onClick={setLink}>
          <Link2 />
        </ToolbarBtn>
        {divider}
        <ToolbarBtn title={t.editor.heading2} active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 />
        </ToolbarBtn>
        <ToolbarBtn title={t.editor.heading3} active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <Heading3 />
        </ToolbarBtn>
        {divider}
        <ToolbarBtn title={t.editor.bulletList} active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List />
        </ToolbarBtn>
        <ToolbarBtn title={t.editor.orderedList} active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered />
        </ToolbarBtn>
        <ToolbarBtn title={t.editor.rule} onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus />
        </ToolbarBtn>
        {divider}
        <ToolbarBtn title={t.editor.alignLeft} active={!alignments.some(([textAlign]) => editor.isActive({ textAlign }))} onClick={() => editor.chain().focus().unsetTextAlign().run()}>
          <AlignLeft />
        </ToolbarBtn>
        {alignments.map(([textAlign, title, Icon]) => (
          <ToolbarBtn key={textAlign} title={title} active={editor.isActive({ textAlign })} onClick={() => editor.chain().focus().setTextAlign(textAlign).run()}>
            <Icon />
          </ToolbarBtn>
        ))}
        {divider}
        <ToolbarBtn title={t.editor.undo} disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
          <Undo />
        </ToolbarBtn>
        <ToolbarBtn title={t.editor.redo} disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
          <Redo />
        </ToolbarBtn>
      </div>

      <EditorContent
        editor={editor}
        className={cn(
          richText,
          "flex flex-1 flex-col overflow-y-auto",
          "[&_.tiptap]:min-h-[180px] [&_.tiptap]:flex-1 [&_.tiptap]:px-4 [&_.tiptap]:py-2 [&_.tiptap]:outline-none",
          "[&_.tiptap_p.is-editor-empty:first-child::before]:text-muted-foreground",
          "[&_.tiptap_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
          "[&_.tiptap_p.is-editor-empty:first-child::before]:pointer-events-none",
          "[&_.tiptap_p.is-editor-empty:first-child::before]:float-left",
          "[&_.tiptap_p.is-editor-empty:first-child::before]:h-0"
        )}
      />
    </div>
  );
}
