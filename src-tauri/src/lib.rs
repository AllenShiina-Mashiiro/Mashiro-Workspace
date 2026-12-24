use serde::Serialize;
use std::{
    fs,
    path::{Component, Path, PathBuf},
    process::{Command, Stdio},
    sync::Mutex,
};
use tauri::State;

const MAX_DISPLAY_FILE_BYTES: u64 = 2 * 1024 * 1024;
const CWD_MARKER: &str = "__MASHIRO_CWD__::";

struct AppState {
    project_root: Mutex<Option<PathBuf>>,
    shell_cwd: Mutex<PathBuf>,
}

impl AppState {
    fn new() -> Self {
        Self {
            project_root: Mutex::new(None),
            shell_cwd: Mutex::new(initial_shell_directory()),
        }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct FileEntry {
    name: String,
    relative_path: String,
    is_dir: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct FileDocument {
    content: String,
    size: u64,
    binary: bool,
    too_large: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PowerShellResult {
    stdout: String,
    stderr: String,
    cwd: String,
    exit_code: Option<i32>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct TerminalInfo {
    cwd: String,
}

fn initial_shell_directory() -> PathBuf {
    std::env::var_os("USERPROFILE")
        .map(PathBuf::from)
        .filter(|path| path.is_dir())
        .or_else(|| std::env::current_dir().ok())
        .unwrap_or_else(|| PathBuf::from("."))
}

fn normalize_relative(relative: &str) -> Result<PathBuf, String> {
    let relative_path = Path::new(relative);

    for component in relative_path.components() {
        match component {
            Component::Normal(_) | Component::CurDir => {}
            _ => return Err("Path escapes the project root.".to_string()),
        }
    }

    Ok(relative_path.to_path_buf())
}

fn safe_project_path(root: &Path, relative: &str) -> Result<PathBuf, String> {
    let relative_path = normalize_relative(relative)?;
    let candidate = root.join(relative_path);
    let canonical = fs::canonicalize(&candidate)
        .map_err(|error| format!("Cannot access path: {error}"))?;

    if !canonical.starts_with(root) {
        return Err("Path escapes the project root.".to_string());
    }

    Ok(canonical)
}

fn decode_utf16(bytes: &[u8], little_endian: bool) -> String {
    let units = bytes
        .chunks_exact(2)
        .map(|chunk| {
            if little_endian {
                u16::from_le_bytes([chunk[0], chunk[1]])
            } else {
                u16::from_be_bytes([chunk[0], chunk[1]])
            }
        })
        .collect::<Vec<_>>();

    char::decode_utf16(units)
        .map(|result| result.unwrap_or(char::REPLACEMENT_CHARACTER))
        .collect()
}

fn decode_text(bytes: &[u8]) -> Option<String> {
    if bytes.starts_with(&[0xFF, 0xFE]) {
        return Some(decode_utf16(&bytes[2..], true));
    }

    if bytes.starts_with(&[0xFE, 0xFF]) {
        return Some(decode_utf16(&bytes[2..], false));
    }

    if bytes.contains(&0) {
        return None;
    }

    let bytes = bytes.strip_prefix(&[0xEF, 0xBB, 0xBF]).unwrap_or(bytes);
    Some(String::from_utf8_lossy(bytes).into_owned())
}

fn project_root(state: &State<'_, AppState>) -> Result<PathBuf, String> {
    state
        .project_root
        .lock()
        .map_err(|_| "Project state is unavailable.".to_string())?
        .clone()
        .ok_or_else(|| "No project folder is open.".to_string())
}

#[tauri::command]
fn set_project_root(path: String, state: State<'_, AppState>) -> Result<String, String> {
    let canonical = fs::canonicalize(&path).map_err(|error| format!("Cannot open folder: {error}"))?;

    if !canonical.is_dir() {
        return Err("The selected path is not a folder.".to_string());
    }

    {
        let mut root = state
            .project_root
            .lock()
            .map_err(|_| "Project state is unavailable.".to_string())?;
        *root = Some(canonical.clone());
    }

    if let Ok(mut cwd) = state.shell_cwd.lock() {
        *cwd = canonical.clone();
    }

    Ok(canonical.to_string_lossy().into_owned())
}

#[tauri::command]
fn list_project_directory(
    relative_path: String,
    state: State<'_, AppState>,
) -> Result<Vec<FileEntry>, String> {
    let root = project_root(&state)?;
    let directory = if relative_path.is_empty() {
        root.clone()
    } else {
        safe_project_path(&root, &relative_path)?
    };

    if !directory.is_dir() {
        return Err("The requested path is not a folder.".to_string());
    }

    let mut entries = fs::read_dir(&directory)
        .map_err(|error| format!("Cannot read folder: {error}"))?
        .filter_map(Result::ok)
        .filter_map(|entry| {
            let name = entry.file_name().to_string_lossy().into_owned();
            let file_type = entry.file_type().ok()?;
            let is_dir = file_type.is_dir();

            if is_dir
                && matches!(
                    name.as_str(),
                    ".git" | ".idea" | ".vscode" | "node_modules" | "target" | "dist"
                )
            {
                return None;
            }

            if matches!(name.as_str(), ".DS_Store" | "Thumbs.db") {
                return None;
            }

            let relative = Path::new(&relative_path)
                .join(&name)
                .to_string_lossy()
                .replace('\\', "/");

            Some(FileEntry {
                name,
                relative_path: relative,
                is_dir,
            })
        })
        .collect::<Vec<_>>();

    entries.sort_by(|left, right| {
        right
            .is_dir
            .cmp(&left.is_dir)
            .then_with(|| left.name.to_lowercase().cmp(&right.name.to_lowercase()))
    });

    Ok(entries)
}

#[tauri::command]
fn read_project_file(
    relative_path: String,
    state: State<'_, AppState>,
) -> Result<FileDocument, String> {
    let root = project_root(&state)?;
    let file_path = safe_project_path(&root, &relative_path)?;
    let metadata =
        fs::metadata(&file_path).map_err(|error| format!("Cannot read file: {error}"))?;

    if metadata.is_dir() {
        return Err("The requested path is a folder.".to_string());
    }

    let size = metadata.len();
    if size > MAX_DISPLAY_FILE_BYTES {
        return Ok(FileDocument {
            content: String::new(),
            size,
            binary: false,
            too_large: true,
        });
    }

    let bytes = fs::read(&file_path).map_err(|error| format!("Cannot read file: {error}"))?;
    match decode_text(&bytes) {
        Some(content) => Ok(FileDocument {
            content,
            size,
            binary: false,
            too_large: false,
        }),
        None => Ok(FileDocument {
            content: String::new(),
            size,
            binary: true,
            too_large: false,
        }),
    }
}

fn execute_powershell(command: &str, cwd: &Path) -> Result<PowerShellResult, String> {
    let escaped_cwd = cwd.to_string_lossy().replace('\'', "''");
    let script = format!(
        "[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)\n\
         $OutputEncoding = [System.Text.UTF8Encoding]::new($false)\n\
         $ProgressPreference = 'SilentlyContinue'\n\
         Set-Location -LiteralPath '{escaped_cwd}'\n\
         $__mashiro_exit = 0\n\
         try {{\n{command}\n}} catch {{\n  Write-Error $_\n  $__mashiro_exit = 1\n}} finally {{\n  $__mashiro_cwd = (Get-Location).Path\n  Write-Output ''\n  Write-Output (\"{CWD_MARKER}\" + $__mashiro_cwd)\n}}\n\
         if ($LASTEXITCODE) {{ $__mashiro_exit = $LASTEXITCODE }}\n\
         exit $__mashiro_exit\n"
    );

    let mut process = Command::new("powershell.exe");
    process
        .args(["-NoLogo", "-NoProfile", "-NonInteractive", "-OutputFormat", "Text", "-Command"])
        .arg(script)
        .current_dir(cwd)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());

    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        process.creation_flags(CREATE_NO_WINDOW);
    }

    let output = process.output().map_err(|error| format!("Cannot start PowerShell: {error}"))?;
    let stdout = String::from_utf8_lossy(&output.stdout).into_owned();
    let stderr = String::from_utf8_lossy(&output.stderr).into_owned();

    let mut new_cwd = cwd.to_path_buf();
    let stdout_lines = stdout
        .lines()
        .filter_map(|line| {
            if let Some(path) = line.strip_prefix(CWD_MARKER) {
                let candidate = PathBuf::from(path.trim());
                if candidate.is_dir() {
                    new_cwd = candidate;
                }
                None
            } else {
                Some(line)
            }
        })
        .collect::<Vec<_>>();

    Ok(PowerShellResult {
        stdout: stdout_lines.join("\n").trim_end().to_string(),
        stderr: stderr.trim_end().to_string(),
        cwd: new_cwd.to_string_lossy().into_owned(),
        exit_code: output.status.code(),
    })
}

#[tauri::command]
async fn run_powershell(
    command: String,
    state: State<'_, AppState>,
) -> Result<PowerShellResult, String> {
    let cwd = state
        .shell_cwd
        .lock()
        .map_err(|_| "PowerShell working directory is unavailable.".to_string())?
        .clone();

    let result = tauri::async_runtime::spawn_blocking(move || execute_powershell(&command, &cwd))
        .await
        .map_err(|error| format!("PowerShell task failed: {error}"))??;

    if let Ok(mut cwd) = state.shell_cwd.lock() {
        let next = PathBuf::from(&result.cwd);
        if next.is_dir() {
            *cwd = next;
        }
    }

    Ok(result)
}

#[tauri::command]
fn terminal_info(state: State<'_, AppState>) -> Result<TerminalInfo, String> {
    let cwd = state
        .shell_cwd
        .lock()
        .map_err(|_| "PowerShell working directory is unavailable.".to_string())?
        .clone();

    Ok(TerminalInfo {
        cwd: cwd.to_string_lossy().into_owned(),
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::new())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            set_project_root,
            list_project_directory,
            read_project_file,
            run_powershell,
            terminal_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn relative_paths_cannot_escape_the_project_root() {
        assert!(normalize_relative("src/components/App.tsx").is_ok());
        assert!(normalize_relative("../secrets.txt").is_err());
        assert!(normalize_relative("..\\secrets.txt").is_err());
        assert!(normalize_relative("/etc/passwd").is_err());
        assert!(normalize_relative("C:\\Windows\\win.ini").is_err());
    }

    #[test]
    fn utf16_text_is_decoded() {
        let value = "hello 世界";
        let mut bytes = vec![0xFF, 0xFE];
        for unit in value.encode_utf16() {
            bytes.extend_from_slice(&unit.to_le_bytes());
        }
        assert_eq!(decode_text(&bytes).as_deref(), Some(value));
    }

    #[test]
    fn binary_data_is_rejected() {
        assert!(decode_text(&[0x00, 0x01, 0x02, 0x00]).is_none());
    }

    #[cfg(windows)]
    #[test]
    fn powershell_commands_run_and_report_the_working_directory() {
        let cwd = std::env::temp_dir();
        let result = execute_powershell("Write-Output 'mashiro-test-ok'", &cwd)
            .expect("PowerShell test command should start");

        assert!(result.stdout.contains("mashiro-test-ok"));
        assert_eq!(
            fs::canonicalize(&result.cwd).ok(),
            fs::canonicalize(&cwd).ok()
        );
    }

    #[cfg(windows)]
    #[test]
    fn powershell_keeps_a_changed_working_directory_and_error_state() {
        let cwd = std::env::temp_dir();
        let parent = cwd.parent().expect("temp directory should have a parent");
        let changed = execute_powershell("Set-Location ..", &cwd)
            .expect("PowerShell Set-Location should run");

        assert_eq!(
            fs::canonicalize(&changed.cwd).ok(),
            fs::canonicalize(parent).ok()
        );

        let failed = execute_powershell("throw 'mashiro-test-failure'", &cwd)
            .expect("PowerShell error test should run");

        assert!(failed.stderr.contains("mashiro-test-failure"));
        assert_ne!(failed.exit_code, Some(0));
    }
}
