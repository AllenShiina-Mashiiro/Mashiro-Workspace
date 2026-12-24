import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import WelcomeScreen from "./components/WelcomeScreen";
import Workbench from "./components/Workbench";
import { createId } from "./lib/id";
import {
  MAX_RECENT_WORKSPACES,
  STORAGE_KEYS,
  loadRecentWorkspaces,
  loadSettings,
  useStoredState,
} from "./lib/storage";
import type { AppSettings, Screen, Section, Workspace } from "./types";

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [active, setActive] = useState<Section>("overview");
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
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
  }, [settings.density]);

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
    setScreen("workbench");
  }

  function handleFolderSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files?.length) return;

    const relativePath = files[0].webkitRelativePath || files[0].name;
    const folder = relativePath.split("/")[0] || "Selected folder";
    const existing = recent.find((item) => item.folder === folder);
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
    setScreen("workbench");
  }

  function handleSettingsChange(patch: Partial<AppSettings>) {
    setSettings((current) => ({ ...current, ...patch }));
  }

  function returnToWelcome() {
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
    <>
      {screen === "welcome" ? (
        <WelcomeScreen
          recent={recent}
          onOpenWorkspace={openWorkspace}
          onRemoveRecent={handleRemoveRecent}
          onOpenFolder={() => folderInputRef.current?.click()}
          onOpenMarkdown={() => openModule("markdown")}
          onOpenSettings={() => openModule("settings")}
        />
      ) : (
        <Workbench
          workspace={workspace}
          active={active}
          onActiveChange={setActive}
          onReturnToWelcome={returnToWelcome}
          settings={settings}
          onSettingsChange={handleSettingsChange}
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
  );
}
