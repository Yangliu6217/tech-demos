import { extractMotifs, recommendStyle } from "./motifs";
import { MOTIF_LABELS } from "./types";
import {
  CAMERA_MOVES,
  TRANSITIONS,
  createShotId,
  type CameraMove,
  type Film,
  type Motif,
  type Shot,
  type StyleId,
  type Transition,
} from "./types";

const BEAT_TITLES = ["起", "承", "转", "合", "余韵"];

function pickCamera(index: number, total: number): CameraMove {
  if (index === 0) return "static";
  if (index === total - 1) return "pull";
  return CAMERA_MOVES[(index + 1) % CAMERA_MOVES.length] ?? "push";
}

function pickTransition(index: number, total: number, styleId: StyleId): Transition {
  if (index === total - 1) return "cut";
  if (styleId === "lidar-survey" || styleId === "blueprint" || styleId === "swiss-kinetic") {
    return index % 2 === 0 ? "wipe" : "cut";
  }
  if (styleId === "neon-tubes") return index === 1 ? "flash" : "dissolve";
  return TRANSITIONS[(index % 3) + 1] ?? "dissolve";
}

function motifsForBeat(all: Motif[], index: number, total: number): Motif[] {
  if (all.length === 0) return ["geometry"];
  if (index === 0) return all.slice(0, Math.min(2, all.length));
  if (index === total - 1) return all.slice(-Math.min(2, all.length));
  const rotated = [...all.slice(index % all.length), ...all.slice(0, index % all.length)];
  return rotated.slice(0, Math.min(3, rotated.length));
}

function subtitleFor(idea: string, index: number, total: number): string {
  const trimmed = idea.trim() || "一个尚未命名的夜晚";
  if (index === 0) return `${trimmed.slice(0, 18)}，故事从这里开始。`;
  if (index === total - 1) return "画面停住，余光还在。";
  if (index === 1) return "细节靠近，世界变得具体。";
  if (index === 2) return "有什么被看见了，也有什么被留下。";
  return "节奏放慢，让风格自己说话。";
}

export function generateLocalStoryboard(idea: string, preferredStyle?: StyleId): Film {
  const cleanIdea = idea.trim() || "雨夜里一班迟到的电车";
  const styleId = recommendStyle(cleanIdea, preferredStyle);
  const motifs = extractMotifs(cleanIdea);
  const shotCount = cleanIdea.length > 28 ? 5 : cleanIdea.length > 12 ? 4 : 3;
  const shots: Shot[] = Array.from({ length: shotCount }, (_, index) => ({
    id: createShotId(),
    title: `${BEAT_TITLES[index] ?? "镜"} · ${cleanIdea.slice(0, 10)}`,
    prompt: `${cleanIdea}。第 ${index + 1} 镜，视觉元素：${motifsForBeat(motifs, index, shotCount)
      .map((motif) => MOTIF_LABELS[motif])
      .join("、")}。`,
    subtitle: subtitleFor(cleanIdea, index, shotCount),
    camera: pickCamera(index, shotCount),
    duration: index === 0 || index === shotCount - 1 ? 4 : 4.5,
    motifs: motifsForBeat(motifs, index, shotCount),
    transition: pickTransition(index, shotCount, styleId),
  }));

  return {
    id: `local-${Date.now().toString(36)}`,
    title: cleanIdea.slice(0, 16),
    idea: cleanIdea,
    styleId,
    shots,
  };
}
