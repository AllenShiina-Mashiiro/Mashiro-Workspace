import { useEffect, useState } from "react";
import { errorText, listProjectDirectory } from "../lib/tauri";
import type { FileEntry } from "../lib/tauri";
import { useI18n } from "../lib/i18n";
import { getFileIcon } from "../lib/code";
import Icon from "./Icon";

interface FileTreeProps {
  activeFilePath: string | null;
  onOpenFile: (entry: FileEntry) => void;
}

function EntryNode({
  entry,
  depth,
  activeFilePath,
  onOpenFile,
}: {
  entry: FileEntry;
  depth: number;
  activeFilePath: string | null;
  onOpenFile: (entry: FileEntry) => void;
}) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [children, setChildren] = useState<FileEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadChildren() {
    setLoading(true);
    setError("");
    try {
      setChildren(await listProjectDirectory(entry.relativePath));
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setLoading(false);
    }
  }

  function handleClick() {
    if (!entry.isDir) {
      onOpenFile(entry);
      return;
    }

    const nextExpanded = !expanded;
    setExpanded(nextExpanded);
    if (nextExpanded && children === null && !loading) {
      void loadChildren();
    }
  }

  const isActive = !entry.isDir && activeFilePath === entry.relativePath;
  const label = entry.isDir
    ? expanded
      ? t("fileTree.collapse")
      : t("fileTree.expand")
    : t("fileTree.openFile", { name: entry.name });

  return (
    <li className="file-tree-node">
      <button
        type="button"
        className={
          "file-tree-item" +
          (entry.isDir ? " is-dir" : " is-file") +
          (isActive ? " is-active" : "")
        }
        style={{ paddingLeft: `${0.55 + depth * 0.9}rem` }}
        onClick={handleClick}
        title={entry.relativePath}
        aria-label={label}
        aria-expanded={entry.isDir ? expanded : undefined}
      >
        <span className="file-tree-chevron">
          {entry.isDir && (
            <Icon name={expanded ? "chevronDown" : "chevronRight"} />
          )}
        </span>
        <Icon name={entry.isDir ? (expanded ? "folderOpen" : "folder") : getFileIcon(entry.name)} />
        <span className="file-tree-name">{entry.name}</span>
      </button>

      {entry.isDir && expanded && (
        <ul className="file-tree-children">
          {loading && (
            <li className="file-tree-note" style={{ paddingLeft: `${1.4 + depth * 0.9}rem` }}>
              {t("fileTree.loading")}
            </li>
          )}
          {!loading && error && (
            <li className="file-tree-note file-tree-error" style={{ paddingLeft: `${1.4 + depth * 0.9}rem` }}>
              <span>{t("fileTree.error")}</span>
              <button type="button" onClick={() => void loadChildren()}>
                {t("app.retry")}
              </button>
            </li>
          )}
          {!loading &&
            !error &&
            children?.map((child) => (
              <EntryNode
                key={child.relativePath}
                entry={child}
                depth={depth + 1}
                activeFilePath={activeFilePath}
                onOpenFile={onOpenFile}
              />
            ))}
          {!loading && !error && children?.length === 0 && (
            <li className="file-tree-note" style={{ paddingLeft: `${1.4 + depth * 0.9}rem` }}>
              {t("fileTree.empty")}
            </li>
          )}
        </ul>
      )}
    </li>
  );
}

export default function FileTree({ activeFilePath, onOpenFile }: FileTreeProps) {
  const { t } = useI18n();
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");

  async function loadRoot() {
    setState("loading");
    setError("");
    try {
      setEntries(await listProjectDirectory(""));
      setState("ready");
    } catch (caught) {
      setError(errorText(caught));
      setState("error");
    }
  }

  useEffect(() => {
    void loadRoot();
  }, []);

  if (state === "loading") {
    return (
      <div className="file-tree file-tree-message">
        <span className="spinner" aria-hidden="true" />
        {t("fileTree.loading")}
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="file-tree file-tree-message file-tree-message-error">
        <Icon name="alert" />
        <span>{t("fileTree.error")}</span>
        {error && <small>{error}</small>}
        <button type="button" className="button button--secondary" onClick={() => void loadRoot()}>
          {t("app.retry")}
        </button>
      </div>
    );
  }

  if (entries.length === 0) {
    return <div className="file-tree file-tree-message">{t("fileTree.empty")}</div>;
  }

  return (
    <div className="file-tree">
      <ul className="file-tree-list">
        {entries.map((entry) => (
          <EntryNode
            key={entry.relativePath}
            entry={entry}
            depth={0}
            activeFilePath={activeFilePath}
            onOpenFile={onOpenFile}
          />
        ))}
      </ul>
    </div>
  );
}
