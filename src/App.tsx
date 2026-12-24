import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import SettingsDialog from "./components/SettingsDialog";
import StartupCard from "./components/StartupCard";
import WelcomeScreen from "./components/WelcomeScreen";
import Workbench from "./components/Workbench";
import { createId } from "./lib/id";
import { I18nProvider, translate } from "./lib/i18n";
import {
  MAX_RECENT_WORKSPACES,
  STORAGE_KEYS,
  loadRecentWorkspaces,
  loadSettings,
  useStoredState,
} from "./lib/storage";
import { isTauri, pickProjectFolder } from "./lib/tauri";
import type { AppSettings, Screen, Section, Workspace } from "./types";

type BootPhase = "visible" | "leaving" | "done";

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [active, setActive] = useState<Section>("overview");
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bootPhase, setBootPhase] = useState<BootPhase>("visible");
  const [recent, setRecent] = useStoredState<Workspace[]>(
    STORAGE_KEYS.recentWorkspaces,
    loadRecentWorkspaces,
  );
  const [settings, setSettings] = useStoredState<AppSettings>(
    STORAGE_KEYS.settings,
    loadSettings,
  );
  const folderInputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.density = settings.density;
    document.documentElement.lang = settings.language === "zh-CN" ? "zh-CN" : "en";
  }, [settings.density, settings.language]);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const startedAt = performance.now();

    async function prepareStartup() {
      try {
        await document.fonts.ready;
      } catch {
        // System fonts are already available; a failed font check is not fatal.
      }

      if (cancelled) return;
      const remaining = Math.max(0, 850 - (performance.now() - startedAt));
      const holdTimer = window.setTimeout(() => {
        if (cancelled) return;
        setBootPhase("leaving");
        const leaveTimer = window.setTimeout(() => {
          if (!cancelled) setBootPhase("done");
        }, 280);
        timers.push(leaveTimer);
      }, remaining);
      timers.push(holdTimer);
    }

    void prepareStartup();
    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function openWorkspace(workspaceToOpen: Workspace) {
    const opened = { ...workspaceToOpen, openedAt: new Date().toISOString() };

    setRecent((current) =>
      [opened, ...current.filter((item) => item.id !== opened.id)].slice(
        0,
        MAX_RECENT_WORKSPACES,
      ),
    );
    setWorkspace(opened);
    setActive("overview");
    setSettingsOpen(false);
    setScreen("workbench");
  }

  function openWorkspaceFromPath(path: string) {
    const segments = path.split(/[\\/]/).filter(Boolean);
    const name = segments[segments.length - 1] ?? path;
    const existing = recent.find(
      (item) => item.rootPath?.toLowerCase() === path.toLowerCase(),
    );
    const workspaceToOpen: Workspace = existing ?? {
      id: createId("workspace"),
      name,
      folder: name,
      rootPath: path,
      openedAt: new Date().toISOString(),
    };

    openWorkspace(workspaceToOpen);
  }

  async function handleOpenFolder() {
    if (!isTauri()) {
      folderInputRef.current?.click();
      return;
    }

    try {
      const selected = await pickProjectFolder(
        translate(settings.language, "welcome.chooseFolder"),
      );
      if (selected) openWorkspaceFromPath(selected);
    } catch {
      window.alert(translate(settings.language, "welcome.folderPickerFailed"));
    }
  }

  function handleFolderSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files?.length) return;

    const relativePath = files[0].webkitRelativePath || files[0].name;
    const folder = relativePath.split("/")[0] || "Selected folder";
    const existing = recent.find((item) => item.folder === folder && !item.rootPath);
    const nextWorkspace: Workspace = existing ?? {
      id: createId("workspace"),
      name: folder,
      folder,
      openedAt: new Date().toISOString(),
    };

    openWorkspace(nextWorkspace);
    event.target.value = "";
  }

  function handleRemoveRecent(id: string) {
    setRecent((current) => current.filter((item) => item.id !== id));
  }

  function openModule(section: Section) {
    setWorkspace(null);
    setActive(section);
    setSettingsOpen(false);
    setScreen("workbench");
  }

  function handleSettingsChange(patch: Partial<AppSettings>) {
    setSettings((current) => ({ ...current, ...patch }));
  }

  function returnToWelcome() {
    setSettingsOpen(false);
    setScreen("welcome");
    setWorkspace(null);
    setActive("overview");
  }

  const setFolderInput = useCallback((node: HTMLInputElement | null) => {
    folderInputRef.current = node;
    if (node) {
      node.setAttribute("webkitdirectory", "");
      node.setAttribute("directory", "");
    }
  }, []);

  return (
    <I18nProvider language={settings.language}>
      {bootPhase !== "done" ? (
        <StartupCard leaving={bootPhase === "leaving"} />
      ) : (
        <>
          {screen === "welcome" ? (
            <WelcomeScreen
              recent={recent}
              onOpenWorkspace={openWorkspace}
              onRemoveRecent={handleRemoveRecent}
              onOpenFolder={() => void handleOpenFolder()}
              onOpenMarkdown={() => openModule("markdown")}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          ) : (
            <Workbench
              workspace={workspace}
              active={active}
              onActiveChange={setActive}
              onReturnToWelcome={returnToWelcome}
              onOpenSettings={() => setSettingsOpen(true)}
              settings={settings}
            />
          )}

          {settingsOpen && (
            <SettingsDialog
              settings={settings}
              onApply={handleSettingsChange}
              onClose={() => setSettingsOpen(false)}
            />
          )}

          <input
            ref={setFolderInput}
            className="visually-hidden"
            type="file"
            multiple
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFolderSelect}
          />
        </>
      )}
    </I18nProvider>
  );
}
