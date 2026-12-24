import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import Icon from "./Icon";
import MarkdownPreview from "./MarkdownPreview";
import { createId } from "../lib/id";
import { formatRelativeTime } from "../lib/format";
import "./MarkdownWorkspace.css";

type MarkdownDocument = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "mashiro.workspace.markdown.v1";

function createDocument(): MarkdownDocument {
  const now = new Date().toISOString();
  return {
    id: createId("document"),
    title: "Untitled document",
    content: "# Untitled document\n\nStart writing here...",
    createdAt: now,
    updatedAt: now,
  };
}

function readDocuments(): MarkdownDocument[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];

    return value.filter(
      (item): item is MarkdownDocument =>
        !!item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.content === "string" &&
        typeof item.createdAt === "string" &&
        typeof item.updatedAt === "string",
    );
  } catch {
    return [];
  }
}

function getDocumentTitle(document: MarkdownDocument): string {
  return document.title.trim() || "Untitled document";
}

interface MarkdownWorkspaceProps {
  editorFontSize: number;
  editorLineHeight: number;
}

export default function MarkdownWorkspace({
  editorFontSize,
  editorLineHeight,
}: MarkdownWorkspaceProps) {
  const [documents, setDocuments] = useState<MarkdownDocument[]>(readDocuments);
  const [selectedId, setSelectedId] = useState<string | null>(
    () => readDocuments()[0]?.id ?? null,
  );
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [storageError, setStorageError] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const selected = documents.find((document) => document.id === selectedId) ?? null;
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      documents.filter((document) =>
        (document.title + " " + document.content).toLowerCase().includes(normalizedSearch),
      ),
    [documents, normalizedSearch],
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [documents]);

  function updateSelected(patch: Partial<Pick<MarkdownDocument, "title" | "content">>) {
    if (!selectedId) return;

    setDocuments((current) =>
      current.map((document) =>
        document.id === selectedId
          ? { ...document, ...patch, updatedAt: new Date().toISOString() }
          : document,
      ),
    );
  }

  function addDocument() {
    const document = createDocument();
    setDocuments((current) => [document, ...current]);
    setSelectedId(document.id);
    setMode("edit");
    setSearch("");
  }

  function deleteSelected() {
    if (!selected) return;
    if (!window.confirm(`Delete "${getDocumentTitle(selected)}"? This cannot be undone.`)) return;

    const remaining = documents.filter((document) => document.id !== selected.id);
    setDocuments(remaining);
    setSelectedId(remaining[0]?.id ?? null);
    setMode("edit");
  }

  function exportSelected() {
    if (!selected) return;

    const blob = new Blob([selected.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download =
      getDocumentTitle(selected).replace(/[\\/:*?"<>|]/g, "-") + ".md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const title = file.name.replace(/\.md$/i, "") || "Imported document";
      const now = new Date().toISOString();
      const document: MarkdownDocument = {
        id: createId("document"),
        title,
        content,
        createdAt: now,
        updatedAt: now,
      };

      setDocuments((current) => [document, ...current]);
      setSelectedId(document.id);
      setMode("edit");
      setSearch("");
    } catch {
      window.alert("Could not import that file. Check that it is readable and try again.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <section
      className="markdown-workspace"
      style={
        {
          "--editor-font-size": `${editorFontSize}px`,
          "--editor-line-height": String(editorLineHeight),
        } as CSSProperties
      }
    >
      <aside className="document-sidebar">
        <div className="document-sidebar-head">
          <div>
            <span className="module-kicker">YOUR DOCUMENTS</span>
            <h2>Markdown</h2>
          </div>
          <button
            type="button"
            className="new-document-button"
            onClick={addDocument}
            aria-label="New document"
            title="New document"
          >
            <Icon name="plus" />
          </button>
        </div>

        <label className="document-search">
          <Icon name="search" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Find a document"
            aria-label="Find a document"
            autoComplete="off"
          />
        </label>

        <div className="document-list">
          {filtered.map((document) => (
            <button
              type="button"
              key={document.id}
              className={
                "document-list-item" + (selectedId === document.id ? " is-selected" : "")
              }
              onClick={() => {
                setSelectedId(document.id);
                setMode("edit");
              }}
            >
              <span className="document-list-icon">
                <Icon name="markdown" />
              </span>
              <span className="document-list-copy">
                <strong>{getDocumentTitle(document)}</strong>
                <small>{formatRelativeTime(document.updatedAt)}</small>
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="document-list-empty">
              {documents.length
                ? "No matching documents."
                : "No documents yet. Create one to get started."}
            </div>
          )}
        </div>

        <div className="document-sidebar-footer">
          <span className="status-dot" />
          {documents.length} {documents.length === 1 ? "document" : "documents"} stored locally
        </div>
      </aside>

      <div className="document-editor-area">
        {selected ? (
          <>
            <div className="editor-toolbar">
              <div className="editor-breadcrumb">
                <span>Markdown</span>
                <span className="breadcrumb-separator" aria-hidden="true">
                  /
                </span>
                <strong>{getDocumentTitle(selected)}</strong>
              </div>

              <div className="editor-actions">
                <div className="segmented-control" role="group" aria-label="Editor mode">
                  <button
                    type="button"
                    className={"segmented-button" + (mode === "edit" ? " is-active" : "")}
                    onClick={() => setMode("edit")}
                    aria-pressed={mode === "edit"}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={"segmented-button" + (mode === "preview" ? " is-active" : "")}
                    onClick={() => setMode("preview")}
                    aria-pressed={mode === "preview"}
                  >
                    Preview
                  </button>
                </div>
                <span className="toolbar-divider" />
                <button
                  type="button"
                  className="editor-action-button"
                  onClick={() => importRef.current?.click()}
                >
                  <Icon name="folderOpen" />
                  Import
                </button>
                <button type="button" className="editor-action-button" onClick={exportSelected}>
                  <Icon name="arrowUpRight" />
                  Export
                </button>
                <button
                  type="button"
                  className="editor-delete-button"
                  onClick={deleteSelected}
                  title="Delete document"
                >
                  <Icon name="trash" />
                  Delete
                </button>
              </div>
            </div>

            <div className="document-title-field">
              <input
                aria-label="Document title"
                value={selected.title}
                onChange={(event) => updateSelected({ title: event.target.value })}
                placeholder="Untitled document"
              />
              <span>Saved on this device</span>
            </div>

            {mode === "edit" ? (
              <textarea
                className="markdown-textarea"
                aria-label="Markdown source"
                value={selected.content}
                onChange={(event) => updateSelected({ content: event.target.value })}
                spellCheck={false}
                placeholder="Start writing in Markdown..."
              />
            ) : (
              <div className="markdown-preview-scroll">
                <MarkdownPreview source={selected.content} />
              </div>
            )}

            <div className="editor-statusbar">
              <span>Markdown</span>
              <span>{selected.content.length.toLocaleString("en-US")} characters</span>
              <span>Local storage</span>
            </div>
          </>
        ) : (
          <div className="markdown-welcome">
            <span className="markdown-welcome-icon">
              <Icon name="markdown" />
            </span>
            <h2>Your ideas, in plain text.</h2>
            <p>Create a document or import an existing Markdown file to begin.</p>
            <div className="markdown-welcome-actions">
              <button type="button" className="button button--primary" onClick={addDocument}>
                <Icon name="plus" />
                New document
              </button>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => importRef.current?.click()}
              >
                <Icon name="folderOpen" />
                Import .md file
              </button>
            </div>
          </div>
        )}

        <input
          ref={importRef}
          type="file"
          accept=".md,.markdown,.txt,text/markdown,text/plain"
          hidden
          onChange={importDocument}
        />

        {storageError && (
          <div className="storage-warning">
            Browser storage is full. Recent changes may not persist; export your document to keep
            a copy.
          </div>
        )}
      </div>
    </section>
  );
}
