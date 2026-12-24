import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import "./MarkdownWorkspace.css";

type MarkdownDocument = { id: string; title: string; content: string; createdAt: string; updatedAt: string };
const STORAGE_KEY = "mashiro.workspace.markdown.v1";

function createDocument(): MarkdownDocument {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), title: "Untitled document", content: "# Untitled document\n\nStart writing here...", createdAt: now, updatedAt: now };
}

function readDocuments(): MarkdownDocument[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is MarkdownDocument =>
      item && typeof item.id === "string" && typeof item.title === "string" && typeof item.content === "string" &&
      typeof item.createdAt === "string" && typeof item.updatedAt === "string",
    );
  } catch { return []; }
}

function renderInline(value: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  return value.split(pattern).filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    return <span key={index}>{part}</span>;
  });
}

function MarkdownPreview({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let codeLines: string[] = [];
  let inCode = false;
  lines.forEach((line, index) => {
    if (line.trim().startsWith("```")) {
      if (inCode) { blocks.push(<pre key={"code-" + index}><code>{codeLines.join("\n")}</code></pre>); codeLines = []; inCode = false; }
      else inCode = true;
      return;
    }
    if (inCode) { codeLines.push(line); return; }
    if (!line.trim()) return;
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) { const Tag = ("h" + heading[1].length) as "h1" | "h2" | "h3" | "h4" | "h5" | "h6"; blocks.push(<Tag key={index}>{renderInline(heading[2])}</Tag>); return; }
    if (/^\s*[-*+]\s+/.test(line)) { blocks.push(<li key={index}>{renderInline(line.replace(/^\s*[-*+]\s+/, ""))}</li>); return; }
    if (/^\s*\d+\.\s+/.test(line)) { blocks.push(<li key={index}>{renderInline(line.replace(/^\s*\d+\.\s+/, ""))}</li>); return; }
    if (/^>\s?/.test(line)) { blocks.push(<blockquote key={index}>{renderInline(line.replace(/^>\s?/, ""))}</blockquote>); return; }
    if (/^---+$/.test(line.trim())) { blocks.push(<hr key={index} />); return; }
    blocks.push(<p key={index}>{renderInline(line)}</p>);
  });
  if (inCode) blocks.push(<pre key="code-end"><code>{codeLines.join("\n")}</code></pre>);
  return <div className="markdown-rendered">{blocks.length ? blocks : <p className="preview-empty">Nothing to preview yet.</p>}</div>;
}

export default function MarkdownWorkspace() {
  const [documents, setDocuments] = useState<MarkdownDocument[]>(readDocuments);
  const [selectedId, setSelectedId] = useState<string | null>(() => readDocuments()[0]?.id ?? null);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [storageError, setStorageError] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const selected = documents.find((document) => document.id === selectedId) ?? null;
  const filtered = useMemo(() => documents.filter((document) => (document.title + " " + document.content).toLowerCase().includes(search.toLowerCase())), [documents, search]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(documents)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [documents]);

  function updateSelected(patch: Partial<Pick<MarkdownDocument, "title" | "content">>) {
    if (!selectedId) return;
    setDocuments((current) => current.map((document) => document.id === selectedId ? { ...document, ...patch, updatedAt: new Date().toISOString() } : document));
  }

  function addDocument() {
    const document = createDocument();
    setDocuments((current) => [document, ...current]);
    setSelectedId(document.id); setMode("edit"); setSearch("");
  }

  function deleteSelected() {
    if (!selected) return;
    if (!window.confirm("Delete \"" + selected.title + "\"? This cannot be undone.")) return;
    const remaining = documents.filter((document) => document.id !== selected.id);
    setDocuments(remaining); setSelectedId(remaining[0]?.id ?? null);
  }

  function exportSelected() {
    if (!selected) return;
    const blob = new Blob([selected.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = (selected.title.trim() || "document").replace(/[\\/:*?"<>|]/g, "-") + ".md";
    anchor.click(); URL.revokeObjectURL(url);
  }

  async function importDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    const title = file.name.replace(/\.md$/i, "") || "Imported document";
    const now = new Date().toISOString();
    const document: MarkdownDocument = { id: crypto.randomUUID(), title, content, createdAt: now, updatedAt: now };
    setDocuments((current) => [document, ...current]); setSelectedId(document.id); setMode("edit");
    event.target.value = "";
  }

  return (
    <section className="markdown-workspace">
      <aside className="document-sidebar">
        <div className="document-sidebar-head"><div><span className="module-kicker">YOUR DOCUMENTS</span><h2>Markdown</h2></div><button className="new-document-button" onClick={addDocument} title="New document">＋</button></div>
        <label className="document-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a document" /></label>
        <div className="document-list">
          {filtered.map((document) => <button key={document.id} className={"document-list-item" + (selectedId === document.id ? " selected" : "")} onClick={() => { setSelectedId(document.id); setMode("edit"); }}><span className="document-list-icon">M</span><span className="document-list-copy"><strong>{document.title || "Untitled document"}</strong><small>{new Date(document.updatedAt).toLocaleDateString()}</small></span></button>)}
          {filtered.length === 0 && <div className="document-list-empty">{documents.length ? "No matching documents." : "No documents yet. Create one to get started."}</div>}
        </div>
        <div className="document-sidebar-footer"><span className="status-dot" /> {documents.length} {documents.length === 1 ? "document" : "documents"} stored locally</div>
      </aside>
      <div className="document-editor-area">
        {selected ? <>
          <div className="editor-toolbar">
            <div className="editor-breadcrumb"><span>Markdown</span><b>/</b><strong>{selected.title || "Untitled document"}</strong></div>
            <div className="editor-actions"><button className={"editor-mode-button" + (mode === "edit" ? " active" : "")} onClick={() => setMode("edit")}>Edit</button><button className={"editor-mode-button" + (mode === "preview" ? " active" : "")} onClick={() => setMode("preview")}>Preview</button><span className="toolbar-divider" /><button className="editor-action-button" onClick={() => importRef.current?.click()}>Import</button><button className="editor-action-button" onClick={exportSelected}>Export</button><button className="editor-delete-button" onClick={deleteSelected} title="Delete document">Delete</button><input ref={importRef} type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden onChange={importDocument} /></div>
          </div>
          <div className="document-title-field"><input aria-label="Document title" value={selected.title} onChange={(event) => updateSelected({ title: event.target.value })} placeholder="Untitled document" /><span>Saved on this device</span></div>
          {mode === "edit" ? <textarea className="markdown-textarea" aria-label="Markdown editor" value={selected.content} onChange={(event) => updateSelected({ content: event.target.value })} spellCheck={false} placeholder="Start writing in Markdown..." /> : <div className="markdown-preview-scroll"><MarkdownPreview source={selected.content} /></div>}
          <div className="editor-statusbar"><span>Markdown</span><span>{selected.content.length} characters</span><span>Local storage</span></div>
        </> : <div className="markdown-welcome"><div className="markdown-welcome-icon">M</div><h2>Your ideas, in plain text.</h2><p>Create a document or import an existing Markdown file to begin.</p><div className="markdown-welcome-actions"><button className="primary-action" onClick={addDocument}>＋ New document</button><button className="secondary-action" onClick={() => importRef.current?.click()}>Import .md file</button><input ref={importRef} type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden onChange={importDocument} /></div></div>}
        {storageError && <div className="storage-warning">Browser storage is full. Recent changes may not persist; export your document to keep a copy.</div>}
      </div>
    </section>
  );
}