import { extractMotifs, recommendStyle } from "./motifs";
import {
  CAMERA_MOVES,
  MOTIFS,
  STYLE_IDS,
  TRANSITIONS,
  clampDuration,
  createShotId,
  isCameraMove,
  isMotif,
  isStyleId,
  isTransition,
  type CameraMove,
  type Film,
  type Motif,
  type Shot,
  type StyleId,
  type Transition,
} from "./types";

export class StoryboardParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoryboardParseError";
  }
}

function extractJsonBlock(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new StoryboardParseError("模型没有返回可解析的 JSON 分镜。");
  }
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as unknown;
  } catch {
    throw new StoryboardParseError("模型返回的 JSON 无法解析。");
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new StoryboardParseError("分镜结果必须是 JSON 对象。");
  }
  return value as Record<string, unknown>;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function normalizeCamera(value: unknown, index: number): CameraMove {
  if (isCameraMove(value)) return value;
  const map: Record<string, CameraMove> = {
    推镜: "push",
    拉镜: "pull",
    摇镜: "pan",
    俯拍: "overhead",
    静止: "static",
  };
  if (typeof value === "string" && map[value]) return map[value]!;
  return CAMERA_MOVES[index % CAMERA_MOVES.length] ?? "static";
}

function normalizeTransition(value: unknown, index: number, total: number): Transition {
  if (index === total - 1) return "cut";
  if (isTransition(value)) return value;
  const map: Record<string, Transition> = {
    硬切: "cut",
    叠化: "dissolve",
    闪白: "flash",
    遮罩: "wipe",
  };
  if (typeof value === "string" && map[value]) return map[value]!;
  return TRANSITIONS[index % TRANSITIONS.length] ?? "dissolve";
}

function normalizeMotifs(value: unknown, idea: string): Motif[] {
  const raw = Array.isArray(value) ? value : [];
  const mapped = raw
    .map((item) => {
      if (isMotif(item)) return item;
      if (typeof item !== "string") return null;
      const table: Record<string, Motif> = {
        城市: "city",
        海浪: "waves",
        森林: "forest",
        电车: "tram",
        星轨: "startrail",
        几何: "geometry",
        人物剪影: "silhouette",
        剪影: "silhouette",
      };
      return table[item] ?? (isMotif(item) ? item : null);
    })
    .filter((item): item is Motif => item !== null);
  const unique = [...new Set(mapped)];
  if (unique.length > 0) return unique.slice(0, 4);
  return extractMotifs(idea).slice(0, 3);
}

export function parseStoryboardResponse(
  content: string,
  idea: string,
  preferredStyle?: StyleId,
): Film {
  const parsed = asRecord(extractJsonBlock(content));
  const rawShots = parsed.shots;
  if (!Array.isArray(rawShots) || rawShots.length < 3) {
    throw new StoryboardParseError("分镜数量不足，至少需要 3 个镜头。");
  }

  const shotsInput = rawShots.slice(0, 5);
  const styleCandidate = parsed.styleId ?? parsed.style;
  const styleId = isStyleId(styleCandidate)
    ? styleCandidate
    : recommendStyle(idea, preferredStyle);

  const shots: Shot[] = shotsInput.map((item, index) => {
    const shot = asRecord(item);
    return {
      id: createShotId(),
      title: asString(shot.title, `镜头 ${index + 1}`),
      prompt: asString(shot.prompt ?? shot.scene, idea),
      subtitle: asString(shot.subtitle ?? shot.narration, ""),
      camera: normalizeCamera(shot.camera, index),
      duration: clampDuration(Number(shot.duration ?? 4)),
      motifs: normalizeMotifs(shot.motifs, `${idea} ${asString(shot.prompt, "")}`),
      transition: normalizeTransition(shot.transition, index, shotsInput.length),
    };
  });

  if (shots.length < 3) {
    throw new StoryboardParseError("规范化后的分镜不足 3 镜。");
  }

  return {
    id: `ai-${Date.now().toString(36)}`,
    title: asString(parsed.title, idea.slice(0, 16) || "未命名短片"),
    idea,
    styleId: STYLE_IDS.includes(styleId) ? styleId : "film-35mm",
    shots,
  };
}

export function buildDirectorSystemPrompt(): string {
  return [
    "你是 Lemo-Opuscar 风格的短片分镜导演。",
    "只输出一个 JSON 对象，不要 Markdown，不要解释。",
    "JSON schema:",
    "{",
    '  "title": string,',
    `  "styleId": ${STYLE_IDS.map((id) => `"${id}"`).join(" | ")},`,
    '  "shots": [',
    "    {",
    '      "title": string,',
    '      "prompt": string,',
    '      "subtitle": string,',
    `      "camera": ${CAMERA_MOVES.map((id) => `"${id}"`).join(" | ")},`,
    '      "duration": number,',
    `      "motifs": Array<${MOTIFS.map((id) => `"${id}"`).join(" | ")}>,`,
    `      "transition": ${TRANSITIONS.map((id) => `"${id}"`).join(" | ")}`,
    "    }",
    "  ]",
    "}",
    "要求：shots 长度为 3 到 5；duration 在 2 到 8 秒；字幕用简体中文；motifs 必须来自给定枚举。",
  ].join("\n");
}
