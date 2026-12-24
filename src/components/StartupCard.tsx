import { APP_NAME, APP_VERSION } from "../app-info";
import { useI18n } from "../lib/i18n";
import BrandMark from "./BrandMark";

export default function StartupCard({ leaving }: { leaving: boolean }) {
  const { t } = useI18n();

  return (
    <div
      className={"startup-screen" + (leaving ? " is-leaving" : "")}
      role="status"
      aria-label={t("startup.cardLabel")}
    >
      <div className="startup-card">
        <div className="startup-card-copy">
          <div className="startup-card-brand">
            <BrandMark className="brand-mark--startup" />
            <div>
              <strong>{APP_NAME}</strong>
              <span>{t("startup.tagline")}</span>
            </div>
          </div>

          <div className="startup-card-version">
            <span className="badge">{t("startup.versionLabel", { version: APP_VERSION })}</span>
          </div>

          <div className="startup-card-loading">
            <div className="startup-progress" aria-hidden="true">
              <span />
            </div>
            <p>{t("startup.loading")}</p>
          </div>
        </div>

        <div className="startup-card-art" aria-hidden="true">
          <svg viewBox="0 0 460 360" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="startup-sky" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#12303b" />
                <stop offset="0.52" stopColor="#17364f" />
                <stop offset="1" stopColor="#26385c" />
              </linearGradient>
              <radialGradient id="startup-glow" cx="0.72" cy="0.34" r="0.62">
                <stop offset="0" stopColor="#f1c6a1" stopOpacity="0.78" />
                <stop offset="0.36" stopColor="#ca8e87" stopOpacity="0.28" />
                <stop offset="1" stopColor="#192a44" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="startup-mountain-a" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#397270" />
                <stop offset="1" stopColor="#152c3b" />
              </linearGradient>
              <linearGradient id="startup-mountain-b" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#21464c" />
                <stop offset="1" stopColor="#0e202c" />
              </linearGradient>
              <linearGradient id="startup-water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1a4251" />
                <stop offset="1" stopColor="#0a1824" />
              </linearGradient>
            </defs>

            <rect width="460" height="360" fill="url(#startup-sky)" />
            <rect width="460" height="360" fill="url(#startup-glow)" />
            <circle cx="326" cy="112" r="56" fill="#f6d4ad" opacity="0.72" />
            <circle cx="326" cy="112" r="78" fill="#f0bd96" opacity="0.17" />
            <circle cx="326" cy="112" r="104" fill="#ebae8d" opacity="0.08" />

            <g fill="#8de1d4" opacity="0.55">
              <rect x="34" y="46" width="18" height="18" />
              <rect x="60" y="78" width="12" height="12" opacity="0.7" />
              <rect x="182" y="34" width="10" height="10" opacity="0.45" />
              <rect x="410" y="176" width="16" height="16" opacity="0.4" />
              <rect x="384" y="208" width="10" height="10" opacity="0.28" />
            </g>

            <path
              d="M0 258 L72 178 L126 224 L208 122 L282 214 L346 156 L420 226 L460 204 L460 360 L0 360 Z"
              fill="url(#startup-mountain-a)"
            />
            <path
              d="M0 302 L96 232 L166 274 L256 202 L330 268 L404 224 L460 254 L460 360 L0 360 Z"
              fill="url(#startup-mountain-b)"
            />
            <path d="M0 302 C120 292 230 316 460 286 L460 360 L0 360 Z" fill="url(#startup-water)" />
            <path
              d="M70 316 C146 306 202 310 278 316"
              fill="none"
              stroke="#93ddd1"
              strokeOpacity="0.28"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M236 334 C300 326 352 330 420 336"
              fill="none"
              stroke="#f0c39f"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeLinecap="round"
            />

            <g transform="translate(48 30)" opacity="0.25" fill="#d5f5ed">
              <rect x="0" y="0" width="7" height="7" />
              <rect x="10" y="0" width="7" height="7" />
              <rect x="20" y="0" width="7" height="7" />
              <rect x="0" y="10" width="7" height="7" />
              <rect x="20" y="10" width="7" height="7" />
              <rect x="0" y="20" width="7" height="7" />
              <rect x="10" y="20" width="7" height="7" />
              <rect x="20" y="20" width="7" height="7" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
