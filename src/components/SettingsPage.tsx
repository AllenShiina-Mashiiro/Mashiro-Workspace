import type { CSSProperties } from "react";
import {
  EDITOR_FONT_SIZE,
  EDITOR_LINE_HEIGHT,
  clampEditorFontSize,
  clampEditorLineHeight,
} from "../lib/preferences";
import type { AppSettings, Density } from "../types";

interface SettingsPageProps {
  settings: AppSettings;
  onSettingsChange: (patch: Partial<AppSettings>) => void;
}

const DENSITY_OPTIONS: Array<{
  value: Density;
  label: string;
  description: string;
  bars: number;
}> = [
  {
    value: "comfortable",
    label: "Comfortable",
    description: "More breathing room",
    bars: 3,
  },
  {
    value: "compact",
    label: "Compact",
    description: "More content on screen",
    bars: 4,
  },
];

export default function SettingsPage({ settings, onSettingsChange }: SettingsPageProps) {
  return (
    <section className="page-container" aria-labelledby="settings-title">
      <header className="page-header">
        <div>
          <div className="eyebrow">PREFERENCES</div>
          <h1 id="settings-title">Settings</h1>
          <p className="page-description">
            Adjust how the workspace looks and how local data is stored.
          </p>
        </div>
      </header>

      <div className="settings-grid">
        <div className="settings-column">
          <section className="panel settings-panel">
            <div className="panel-heading">
              <div>
                <h2>Appearance</h2>
                <p>Interface density and responsive typography.</p>
              </div>
            </div>

            <div className="setting-field">
              <div className="setting-field-copy">
                <strong>Density</strong>
                <p>
                  Comfortable gives the interface more breathing room. Compact fits more
                  content on screen.
                </p>
              </div>
              <div className="density-options" role="radiogroup" aria-label="Interface density">
                {DENSITY_OPTIONS.map((option) => (
                  <label
                    className={
                      "density-option" +
                      (settings.density === option.value ? " is-selected" : "")
                    }
                    key={option.value}
                  >
                    <input
                      type="radio"
                      name="interface-density"
                      value={option.value}
                      checked={settings.density === option.value}
                      onChange={() => onSettingsChange({ density: option.value })}
                    />
                    <span
                      className={`density-preview density-preview--${option.value}`}
                      aria-hidden="true"
                    >
                      {Array.from({ length: option.bars }, (_, index) => (
                        <i key={index} />
                      ))}
                    </span>
                    <span className="density-option-copy">
                      <strong>{option.label}</strong>
                      <small>{option.description}</small>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="setting-info-row">
              <span>Interface type scale</span>
              <strong>Follows window size</strong>
            </div>
            <p className="settings-note">
              UI text, controls, and panel spacing scale continuously with the window. The
              Markdown editor uses the separate typography settings below.
            </p>
          </section>

          <section className="panel settings-panel">
            <div className="panel-heading">
              <div>
                <h2>Markdown editor</h2>
                <p>Reading size and line spacing for source and preview.</p>
              </div>
            </div>

            <label className="editor-setting">
              <span className="editor-setting-head">
                <span>Font size</span>
                <strong>{settings.editorFontSize} px</strong>
              </span>
              <input
                className="range-input"
                type="range"
                min={EDITOR_FONT_SIZE.min}
                max={EDITOR_FONT_SIZE.max}
                step={EDITOR_FONT_SIZE.step}
                value={settings.editorFontSize}
                onChange={(event) =>
                  onSettingsChange({
                    editorFontSize: clampEditorFontSize(Number(event.target.value)),
                  })
                }
              />
            </label>

            <label className="editor-setting">
              <span className="editor-setting-head">
                <span>Line height</span>
                <strong>{settings.editorLineHeight.toFixed(1)}</strong>
              </span>
              <input
                className="range-input"
                type="range"
                min={EDITOR_LINE_HEIGHT.min}
                max={EDITOR_LINE_HEIGHT.max}
                step={EDITOR_LINE_HEIGHT.step}
                value={settings.editorLineHeight}
                onChange={(event) =>
                  onSettingsChange({
                    editorLineHeight: clampEditorLineHeight(Number(event.target.value)),
                  })
                }
              />
            </label>

            <div
              className="editor-preview"
              aria-hidden="true"
              style={
                {
                  "--preview-font-size": `${settings.editorFontSize}px`,
                  "--preview-line-height": String(settings.editorLineHeight),
                } as CSSProperties
              }
            >
              <span className="editor-preview-label">PREVIEW</span>
              <p>
                # A readable writing area
                <br />
                Plain text keeps its own size and spacing.
              </p>
            </div>

            <p className="settings-note">
              These values apply to the Markdown editor and preview. They stay independent of
              the interface scale and window size.
            </p>
          </section>
        </div>

        <div className="settings-column">
          <section className="panel settings-panel">
            <div className="panel-heading">
              <div>
                <h2>Storage</h2>
                <p>Local prototype persistence.</p>
              </div>
            </div>
            <div className="setting-info-row">
              <span>Markdown documents</span>
              <strong>WebView localStorage</strong>
            </div>
            <div className="setting-info-row">
              <span>Recent projects</span>
              <strong>WebView localStorage</strong>
            </div>
            <div className="setting-info-row">
              <span>Settings</span>
              <strong>WebView localStorage</strong>
            </div>
            <p className="settings-note">
              Native filesystem access and SQLite storage are not connected yet. Documents
              remain in this device&apos;s WebView storage until the native workspace layer is
              implemented.
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
