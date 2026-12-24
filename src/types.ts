export type Screen = "welcome" | "workbench";

export type Section = "overview" | "markdown" | "vault" | "projects";

export type Density = "comfortable" | "compact";

export type Language = "en" | "zh-CN";

export interface Workspace {
  id: string;
  name: string;
  folder: string;
  openedAt: string;
  rootPath?: string;
}

export interface AppSettings {
  density: Density;
  language: Language;
  editorFontSize: number;
  editorLineHeight: number;
}
