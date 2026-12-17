"use client";
import { useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { mergeAttributes, Node } from "@tiptap/core";
import MediaPicker from "./MediaPicker";

// A simple video block. It only stores the address of a file from our own library.
const Video = Node.create({
  name: "video", group: "block", atom: true, draggable: true,
  addAttributes() { return { src: { default: null } }; },
  parseHTML() { return [{ tag: "video[src]" }]; },
  renderHTML({ HTMLAttributes }) { return ["video", mergeAttributes(HTMLAttributes, { controls: "controls", preload: "metadata" })]; },
  addCommands() {
    return { setVideo: (src: string) => ({ state, commands }: { state: { selection: { to: number } }; commands: { insertContentAt: (p: number, c: unknown) => boolean } }) =>
      commands.insertContentAt(state.selection.to, [{ type: "video", attrs: { src } }, { type: "paragraph" }]) } as never;
  },
});

export type EditorJSON = Record<string, unknown>;

function Btn({ on, active, label, children, disabled }: { on: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={on} disabled={disabled} aria-label={label} title={label} aria-pressed={active}
      className={`min-h-10 min-w-10 rounded px-2 text-sm font-semibold disabled:opacity-40 ${active ? "bg-forest text-white" : "bg-white text-ink hover:bg-sand"} border border-ink/20`}>
      {children}
    </button>
  );
}

function Toolbar({ editor, pick }: { editor: Editor; pick: (k: "image" | "video") => void }) {
  const link = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link address (leave empty to remove the link)", prev ?? "https://");
    if (url === null) return;
    if (url.trim() === "" || url.trim() === "https://") { editor.chain().focus().extendMarkRange("link").unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };
  const c = () => editor.chain().focus();
  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-0 z-10 flex flex-wrap gap-1 rounded-t-2xl border-b border-forest/10 bg-sand p-2">
      <Btn label="Bold" on={() => c().toggleBold().run()} active={editor.isActive("bold")}><b>B</b></Btn>
      <Btn label="Italic" on={() => c().toggleItalic().run()} active={editor.isActive("italic")}><i>I</i></Btn>
      <Btn label="Underline" on={() => c().toggleUnderline().run()} active={editor.isActive("underline")}><u>U</u></Btn>
      <Btn label="Heading" on={() => c().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}>H2</Btn>
      <Btn label="Sub-heading" on={() => c().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}>H3</Btn>
      <Btn label="Bulleted list" on={() => c().toggleBulletList().run()} active={editor.isActive("bulletList")}>• List</Btn>
      <Btn label="Numbered list" on={() => c().toggleOrderedList().run()} active={editor.isActive("orderedList")}>1. List</Btn>
      <Btn label="Quote" on={() => c().toggleBlockquote().run()} active={editor.isActive("blockquote")}>“ ”</Btn>
      <Btn label="Link" on={link} active={editor.isActive("link")}>Link</Btn>
      <Btn label="Insert image" on={() => pick("image")}>Image</Btn>
      <Btn label="Insert video" on={() => pick("video")}>Video</Btn>
      <Btn label="Undo" on={() => c().undo().run()} disabled={!editor.can().undo()}>Undo</Btn>
      <Btn label="Redo" on={() => c().redo().run()} disabled={!editor.can().redo()}>Redo</Btn>
    </div>
  );
}

export default function RichEditor({ initialJSON, initialHTML, onChange, disabled }: {
  initialJSON: EditorJSON | null; initialHTML: string;
  onChange: (json: EditorJSON, html: string) => void; disabled?: boolean;
}) {
  const [picker, setPicker] = useState<null | "image" | "video">(null);
  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }),
      Image, Video, Placeholder.configure({ placeholder: "Write your article here…" }),
    ],
    content: initialJSON ?? initialHTML ?? "",
    editorProps: { attributes: { class: "article min-h-72 px-4 py-3 focus:outline-none", "aria-label": "Article body" } },
    onUpdate: ({ editor: e }) => onChange(e.getJSON() as EditorJSON, e.getHTML()),
  });

  return (
    <div className="rounded-2xl border border-forest/20 bg-white">
      {editor && !disabled && <Toolbar editor={editor} pick={setPicker} />}
      <EditorContent editor={editor} />
      {picker && editor && (
        <MediaPicker kind={picker} title={picker === "image" ? "Insert an image" : "Insert a video"} onClose={() => setPicker(null)}
          onPick={([m]) => {
            if (picker === "image") editor.chain().focus().insertContentAt(editor.state.selection.to, [{ type: "image", attrs: { src: m.url, alt: m.alt || m.title } }, { type: "paragraph" }]).run();
            else (editor.commands as unknown as { setVideo: (s: string) => boolean }).setVideo(m.url);
            setPicker(null);
          }} />
      )}
    </div>
  );
}
