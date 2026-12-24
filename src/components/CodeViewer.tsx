import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getFileIcon, getLanguageInfo } from "../lib/code";
import { useI18n } from "../lib/i18n";
import Icon from "./Icon";

interface CodeViewerProps {
  fileName: string;
  relativePath: string;
  content: string;
  loading: boolean;
  error: string | null;
  binary: boolean;
  tooLarge: boolean;
  size: number;
  editorFontSize: number;
  editorLineHeight: number;
}

function formatBytes(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function CodeViewer({
  fileName,
  relativePath,
  content,
  loading,
  error,
  binary,
  tooLarge,
  size,
  editorFontSize,
  editorLineHeight,
}: CodeViewerProps) {
  const { t } = useI18n();
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const languageInfo = getLanguageInfo(fileName);
  const languageId = languageInfo?.id ?? null;
  const lineCount = content ? content.split("\n").length : 0;
  const showLineNumbers = lineCount > 0 && lineCount <= 5000;
  const label =
    !languageInfo || languageInfo.id === "plaintext"
      ? t("code.plainText")
      : languageInfo.label;

  useEffect(() => {
    setCopied(false);
  }, [relativePath]);

  useEffect(() => {
    let cancelled = false;
    setHighlighted(null);

    if (loading || error || binary || tooLarge || !content) return;
    if (content.length > 400_000) return;

    async function highlight() {
      try {
        const module = await import("highlight.js");
        const hljs = module.default;
        let html: string;

        if (languageId && hljs.getLanguage(languageId)) {
          html = hljs.highlight(content, {
            language: languageId,
            ignoreIllegals: true,
          }).value;
        } else if (content.length <= 120_000) {
          html = hljs.highlightAuto(content).value;
        } else {
          return;
        }

        if (!cancelled) setHighlighted(html);
      } catch {
        // Falling back to plain text is safe and keeps the viewer usable.
      }
    }

    void highlight();
    return () => {
      cancelled = true;
    };
  }, [binary, content, error, languageId, loading, tooLarge]);

  async function copyContent() {
    if (!content) return;

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const area = document.createElement("textarea");
      area.value = content;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section
      className="code-viewer"
      aria-label={fileName}
      style={
        {
          "--editor-font-size": `${editorFontSize}px`,
          "--editor-line-height": String(editorLineHeight),
        } as CSSProperties
      }
    >
      <header className="code-viewer-header">
        <div className="code-viewer-file">
          <Icon name={getFileIcon(fileName)} />
          <strong>{fileName}</strong>
          {relativePath !== fileName && (
            <span className="code-viewer-path" title={relativePath}>
              {relativePath}
            </span>
          )}
        </div>
        <div className="code-viewer-meta">
          <span className="code-meta-pill">{label}</span>
          <span className="code-meta-pill">{t("code.readOnly")}</span>
          {size > 0 && <span className="code-meta-text">{formatBytes(size)}</span>}
          {lineCount > 0 && (
            <span className="code-meta-text">
              {t(lineCount === 1 ? "code.lineCountOne" : "code.linesMany", {
                count: lineCount,
              })}
            </span>
          )}
          <button
            type="button"
            className="code-copy-button"
            onClick={() => void copyContent()}
            disabled={!content || loading || Boolean(error)}
            title={t("code.copy")}
            aria-label={t("code.copy")}
          >
            <Icon name={copied ? "check" : "copy"} />
            {copied ? t("code.copied") : t("code.copy")}
          </button>
        </div>
      </header>

      <div className="code-viewer-body">
        {loading && (
          <div className="code-viewer-state">
            <span className="spinner" aria-hidden="true" />
            {t("code.loading")}
          </div>
        )}

        {!loading && error && (
          <div className="code-viewer-state code-viewer-state-error">
            <Icon name="alert" />
            <strong>{t("code.error")}</strong>
            <small>{error}</small>
          </div>
        )}

        {!loading && !error && tooLarge && (
          <div className="code-viewer-state">
            <Icon name="info" />
            <span>{t("code.tooLarge")}</span>
            {size > 0 && <small>{formatBytes(size)}</small>}
          </div>
        )}

        {!loading && !error && !tooLarge && binary && (
          <div className="code-viewer-state">
            <Icon name="info" />
            <span>{t("code.binary")}</span>
            {size > 0 && <small>{formatBytes(size)}</small>}
          </div>
        )}

        {!loading && !error && !tooLarge && !binary && content.length === 0 && (
          <div className="code-viewer-state">{t("code.empty")}</div>
        )}

        {!loading && !error && !tooLarge && !binary && content.length > 0 && (
          <div className="code-scroll">
            <div className={"code-layout" + (showLineNumbers ? "" : " no-gutter")}>
              {showLineNumbers && (
                <div className="code-gutter" aria-hidden="true">
                  {Array.from({ length: lineCount }, (_, index) => (
                    <span key={index}>{index + 1}</span>
                  ))}
                </div>
              )}
              <pre className="code-pre">
                <code className="hljs">
                  {highlighted !== null ? (
                    <span dangerouslySetInnerHTML={{ __html: highlighted }} />
                  ) : (
                    content
                  )}
                </code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
