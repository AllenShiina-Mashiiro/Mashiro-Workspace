export type Screen = "welcome" | "workbench";

export type Section = "overview" | "markdown" | "vault" | "projects" | "settings";

export type Density = "comfortable" | "compact";

export interface Workspace {
  id: string;
  name: string;
  folder: string;
  openedAt: string;
}

export interface AppSettings {
  density: Density;
  editorFontSize: number;
  editorLineHeight: number;
}

export const SECTION_LABELS: Record<Section, string> = {
  overview: "Overview",
  markdown: "Markdown",
  vault: "Vault",
  projects: "Projects",
  settings: "Settings",
};
