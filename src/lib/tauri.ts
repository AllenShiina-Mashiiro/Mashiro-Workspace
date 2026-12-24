import { invoke, isTauri } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

export interface FileEntry {
  name: string;
  relativePath: string;
  isDir: boolean;
}

export interface FileDocument {
  content: string;
  size: number;
  binary: boolean;
  tooLarge: boolean;
}

export interface PowerShellResult {
  stdout: string;
  stderr: string;
  cwd: string;
  exitCode: number | null;
}

export interface TerminalInfo {
  cwd: string;
}

export { isTauri };

export async function pickProjectFolder(title: string): Promise<string | null> {
  const selected = await open({
    directory: true,
    multiple: false,
    title,
  });

  return typeof selected === "string" ? selected : null;
}

export function setProjectRoot(path: string): Promise<string> {
  return invoke<string>("set_project_root", { path });
}

export function listProjectDirectory(relativePath: string): Promise<FileEntry[]> {
  return invoke<FileEntry[]>("list_project_directory", { relativePath });
}

export function readProjectFile(relativePath: string): Promise<FileDocument> {
  return invoke<FileDocument>("read_project_file", { relativePath });
}

export function runPowerShell(command: string): Promise<PowerShellResult> {
  return invoke<PowerShellResult>("run_powershell", { command });
}

export function terminalInfo(): Promise<TerminalInfo> {
  return invoke<TerminalInfo>("terminal_info");
}

export function errorText(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;

  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}
