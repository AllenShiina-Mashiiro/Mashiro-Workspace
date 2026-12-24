import type { IconName } from "../components/Icon";

interface LanguageInfo {
  id: string;
  label: string;
}

const LANGUAGES_BY_EXTENSION: Record<string, LanguageInfo> = {
  ts: { id: "typescript", label: "TypeScript" },
  tsx: { id: "typescript", label: "TypeScript" },
  mts: { id: "typescript", label: "TypeScript" },
  cts: { id: "typescript", label: "TypeScript" },
  js: { id: "javascript", label: "JavaScript" },
  jsx: { id: "javascript", label: "JavaScript" },
  mjs: { id: "javascript", label: "JavaScript" },
  cjs: { id: "javascript", label: "JavaScript" },
  json: { id: "json", label: "JSON" },
  jsonc: { id: "json", label: "JSON" },
  html: { id: "xml", label: "HTML" },
  htm: { id: "xml", label: "HTML" },
  css: { id: "css", label: "CSS" },
  scss: { id: "scss", label: "SCSS" },
  less: { id: "less", label: "Less" },
  md: { id: "markdown", label: "Markdown" },
  markdown: { id: "markdown", label: "Markdown" },
  mdx: { id: "markdown", label: "MDX" },
  py: { id: "python", label: "Python" },
  pyw: { id: "python", label: "Python" },
  rs: { id: "rust", label: "Rust" },
  go: { id: "go", label: "Go" },
  java: { id: "java", label: "Java" },
  kt: { id: "kotlin", label: "Kotlin" },
  kts: { id: "kotlin", label: "Kotlin" },
  c: { id: "c", label: "C" },
  h: { id: "c", label: "C" },
  cpp: { id: "cpp", label: "C++" },
  cc: { id: "cpp", label: "C++" },
  cxx: { id: "cpp", label: "C++" },
  hpp: { id: "cpp", label: "C++" },
  hh: { id: "cpp", label: "C++" },
  hxx: { id: "cpp", label: "C++" },
  cs: { id: "csharp", label: "C#" },
  php: { id: "php", label: "PHP" },
  rb: { id: "ruby", label: "Ruby" },
  swift: { id: "swift", label: "Swift" },
  sh: { id: "bash", label: "Shell" },
  bash: { id: "bash", label: "Shell" },
  zsh: { id: "bash", label: "Shell" },
  ps1: { id: "powershell", label: "PowerShell" },
  psm1: { id: "powershell", label: "PowerShell" },
  psd1: { id: "powershell", label: "PowerShell" },
  bat: { id: "dos", label: "Batch" },
  cmd: { id: "dos", label: "Batch" },
  sql: { id: "sql", label: "SQL" },
  yaml: { id: "yaml", label: "YAML" },
  yml: { id: "yaml", label: "YAML" },
  toml: { id: "ini", label: "TOML" },
  ini: { id: "ini", label: "INI" },
  cfg: { id: "ini", label: "Config" },
  conf: { id: "ini", label: "Config" },
  properties: { id: "properties", label: "Properties" },
  xml: { id: "xml", label: "XML" },
  svg: { id: "xml", label: "SVG" },
  xaml: { id: "xml", label: "XAML" },
  csproj: { id: "xml", label: "MSBuild" },
  props: { id: "xml", label: "MSBuild" },
  targets: { id: "xml", label: "MSBuild" },
  vue: { id: "xml", label: "Vue" },
  svelte: { id: "xml", label: "Svelte" },
  lua: { id: "lua", label: "Lua" },
  r: { id: "r", label: "R" },
  dart: { id: "dart", label: "Dart" },
  mm: { id: "objectivec", label: "Objective-C" },
  proto: { id: "protobuf", label: "Protocol Buffers" },
  txt: { id: "plaintext", label: "Plain text" },
  log: { id: "plaintext", label: "Log" },
  env: { id: "ini", label: "Env" },
};

const LANGUAGES_BY_FILENAME: Record<string, LanguageInfo> = {
  dockerfile: { id: "dockerfile", label: "Dockerfile" },
  makefile: { id: "makefile", label: "Makefile" },
  "cmakelists.txt": { id: "cmake", label: "CMake" },
  ".gitignore": { id: "ini", label: "Git ignore" },
  ".editorconfig": { id: "ini", label: "EditorConfig" },
  ".env": { id: "ini", label: "Env" },
};

export function getLanguageInfo(fileName: string): LanguageInfo | null {
  const lowerName = fileName.toLowerCase();
  if (LANGUAGES_BY_FILENAME[lowerName]) return LANGUAGES_BY_FILENAME[lowerName];

  const extension = lowerName.includes(".") ? lowerName.split(".").pop() ?? "" : "";
  return LANGUAGES_BY_EXTENSION[extension] ?? null;
}

export function isMarkdownFile(fileName: string): boolean {
  const language = getLanguageInfo(fileName);
  return language?.id === "markdown";
}

export function getFileIcon(fileName: string): IconName {
  return isMarkdownFile(fileName) ? "markdown" : "file";
}
