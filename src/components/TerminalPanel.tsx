import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { errorText, isTauri, runPowerShell, terminalInfo } from "../lib/tauri";
import { useI18n } from "../lib/i18n";
import Icon from "./Icon";

interface TerminalEntry {
  id: number;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  cwdBefore: string;
}

export default function TerminalPanel({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [desktop] = useState(() => isTauri());
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("");
  const [running, setRunning] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const nextIdRef = useRef(1);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    if (desktop) {
      terminalInfo()
        .then((info) => {
          if (!cancelled) setCwd(info.cwd);
        })
        .catch(() => {
          // The first command will still run with the backend's default directory.
        });
    }

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      cancelled = true;
      window.clearTimeout(focusTimer);
    };
  }, [desktop]);

  useEffect(() => {
    const node = outputRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [entries, running]);

  async function execute() {
    const command = input.trim();
    if (!command || running) return;

    const id = nextIdRef.current;
    nextIdRef.current += 1;
    const cwdBefore = cwd;

    setHistory((current) => [...current, command]);
    setHistoryIndex(-1);
    setInput("");

    if (!desktop) {
      setEntries((current) => [
        ...current,
        {
          id,
          command,
          stdout: "",
          stderr: t("terminal.onlyDesktop"),
          exitCode: null,
          cwdBefore,
        },
      ]);
      return;
    }

    setRunning(true);
    try {
      const result = await runPowerShell(command);
      setCwd(result.cwd);
      setEntries((current) => [
        ...current,
        {
          id,
          command,
          stdout: result.stdout,
          stderr: result.stderr,
          exitCode: result.exitCode,
          cwdBefore,
        },
      ]);
    } catch (caught) {
      setEntries((current) => [
        ...current,
        {
          id,
          command,
          stdout: "",
          stderr: `${t("terminal.startError")}\n${errorText(caught)}`,
          exitCode: null,
          cwdBefore,
        },
      ]);
    } finally {
      setRunning(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  function handleHistory(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      if (history.length === 0) return;
      event.preventDefault();
      const nextIndex = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
    } else if (event.key === "ArrowDown") {
      if (historyIndex < 0) return;
      event.preventDefault();
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    }
  }

  return (
    <section className="terminal-panel" aria-label={t("terminal.title")}>
      <header className="terminal-header">
        <div className="terminal-title-group">
          <Icon name="terminal" />
          <strong>{t("terminal.title")}</strong>
          <span className="terminal-hint">{desktop ? t("terminal.hint") : t("terminal.onlyDesktop")}</span>
        </div>
        <div className="terminal-header-actions">
          <button
            type="button"
            className="terminal-header-button"
            onClick={() => {
              setEntries([]);
              inputRef.current?.focus();
            }}
            title={t("terminal.clear")}
            aria-label={t("terminal.clear")}
          >
            <Icon name="trash" />
            {t("app.clear")}
          </button>
          <button
            type="button"
            className="terminal-header-button terminal-close"
            onClick={onClose}
            title={t("terminal.close")}
            aria-label={t("terminal.close")}
          >
            <Icon name="close" />
          </button>
        </div>
      </header>

      <div className="terminal-output" ref={outputRef} role="log" aria-live="polite">
        <div className="terminal-welcome">
          <span className="terminal-prompt-label">PS</span>
          <span>{t("terminal.hint")}</span>
          {cwd && (
            <span className="terminal-cwd" title={cwd}>
              {cwd}
            </span>
          )}
        </div>

        {entries.map((entry) => (
          <div className="terminal-entry" key={entry.id}>
            <div className="terminal-command-line">
              <span className="terminal-prompt-label">PS</span>
              <span className="terminal-prompt-cwd" title={entry.cwdBefore}>
                {entry.cwdBefore || "~"}
              </span>
              <span className="terminal-prompt-gt">&gt;</span>
              <span className="terminal-command-text">{entry.command}</span>
            </div>
            {entry.stdout && <pre className="terminal-stdout">{entry.stdout}</pre>}
            {entry.stderr && <pre className="terminal-stderr">{entry.stderr}</pre>}
            {entry.exitCode !== null && entry.exitCode !== 0 && (
              <div className="terminal-exit">
                {t("terminal.exitCode", { code: entry.exitCode })}
              </div>
            )}
          </div>
        ))}

        {running && (
          <div className="terminal-running">
            <span className="spinner" aria-hidden="true" />
            {t("terminal.running")}
          </div>
        )}
      </div>

      <form
        className="terminal-form"
        onSubmit={(event) => {
          event.preventDefault();
          void execute();
        }}
      >
        <span className="terminal-prompt-label">PS</span>
        <span className="terminal-prompt-path" title={cwd}>
          {cwd || "~"}
        </span>
        <span className="terminal-prompt-gt">&gt;</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleHistory}
          placeholder={t("terminal.placeholder")}
          aria-label={t("terminal.placeholder")}
          autoComplete="off"
          spellCheck={false}
          disabled={!desktop}
        />
        <button
          type="submit"
          className="terminal-send"
          disabled={!desktop || running || !input.trim()}
          title={t("terminal.run")}
          aria-label={t("terminal.run")}
        >
          <Icon name="arrowUpRight" />
        </button>
      </form>
    </section>
  );
}
