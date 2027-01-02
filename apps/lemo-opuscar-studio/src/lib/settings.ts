export interface ApiSettings {
  preset: "siliconflow" | "deepseek" | "openai" | "custom";
  baseUrl: string;
  apiKey: string;
  model: string;
}

export const API_PRESETS: Record<
  ApiSettings["preset"],
  { label: string; baseUrl: string; model: string }
> = {
  siliconflow: {
    label: "SiliconFlow",
    baseUrl: "https://api.siliconflow.cn/v1",
    model: "deepseek-ai/DeepSeek-V3",
  },
  deepseek: {
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  },
  openai: {
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
  custom: {
    label: "自定义",
    baseUrl: "",
    model: "",
  },
};

export const SETTINGS_STORAGE_KEY = "lemo-opuscar-studio.byok";

export const EMPTY_SETTINGS: ApiSettings = {
  preset: "siliconflow",
  baseUrl: API_PRESETS.siliconflow.baseUrl,
  apiKey: "",
  model: API_PRESETS.siliconflow.model,
};

let cachedRaw: string | null = null;
let cachedSettings: ApiSettings = EMPTY_SETTINGS;

function parseSettings(raw: string | null): ApiSettings {
  if (!raw) return EMPTY_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<ApiSettings>;
    return {
      preset:
        parsed.preset === "deepseek" ||
        parsed.preset === "openai" ||
        parsed.preset === "custom" ||
        parsed.preset === "siliconflow"
          ? parsed.preset
          : "custom",
      baseUrl: typeof parsed.baseUrl === "string" ? parsed.baseUrl : "",
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      model: typeof parsed.model === "string" ? parsed.model : "",
    };
  } catch {
    return EMPTY_SETTINGS;
  }
}

export function loadSettings(): ApiSettings {
  if (typeof window === "undefined") return EMPTY_SETTINGS;
  const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
  if (raw === cachedRaw) return cachedSettings;
  cachedRaw = raw;
  cachedSettings = parseSettings(raw);
  return cachedSettings;
}

export function saveSettings(settings: ApiSettings): void {
  const raw = JSON.stringify(settings);
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedSettings = settings;
  window.dispatchEvent(new Event("lemo-opuscar-settings"));
}

export function hasApiKey(settings: ApiSettings): boolean {
  return settings.apiKey.trim().length > 0 && settings.baseUrl.trim().length > 0;
}
