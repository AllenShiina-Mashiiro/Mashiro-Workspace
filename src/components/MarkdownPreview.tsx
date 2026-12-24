import type { ReactNode } from "react";
import { useI18n } from "../lib/i18n";

function renderInline(value: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;

  return value
    .split(pattern)
    .filter(Boolean)
    .map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return <code key={index}>{part.slice(1, -1)}</code>;
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={index}>{part.slice(1, -1)}</em>;
      }
      return <span key={index}>{part}</span>;
    });
}

export default function MarkdownPreview({ source }: { source: string }) {
  const { t } = useI18n();
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let codeLines: string[] = [];
  let inCode = false;

  lines.forEach((line, index) => {
    if (line.trim().startsWith("```")) {
      if (inCode) {
        blocks.push(
          <pre key={`code-${index}`}>
            <code>{codeLines.join("\n")}</code>
          </pre>,
        );
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }

    if (inCode) {
      codeLines.push(line);
      return;
    }

    if (!line.trim()) return;

    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      const Tag = `h${heading[1].length}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      blocks.push(<Tag key={index}>{renderInline(heading[2])}</Tag>);
      return;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      blocks.push(<li key={index}>{renderInline(line.replace(/^\s*[-*+]\s+/, ""))}</li>);
      return;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      blocks.push(<li key={index}>{renderInline(line.replace(/^\s*\d+\.\s+/, ""))}</li>);
      return;
    }

    if (/^>\s?/.test(line)) {
      blocks.push(<blockquote key={index}>{renderInline(line.replace(/^>\s?/, ""))}</blockquote>);
      return;
    }

    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={index} />);
      return;
    }

    blocks.push(<p key={index}>{renderInline(line)}</p>);
  });

  if (inCode) {
    blocks.push(
      <pre key="code-end">
        <code>{codeLines.join("\n")}</code>
      </pre>,
    );
  }

  return (
    <div className="markdown-rendered">
      {blocks.length ? blocks : <p className="preview-empty">{t("markdown.previewEmpty")}</p>}
    </div>
  );
}
