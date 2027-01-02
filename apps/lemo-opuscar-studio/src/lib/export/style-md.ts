import { getStyle } from "@/lib/styles/catalog";
import {
  CAMERA_LABELS,
  MOTIF_LABELS,
  TRANSITION_LABELS,
  type Film,
} from "@/lib/storyboard/types";

export function buildStyleMarkdown(film: Film): string {
  const style = getStyle(film.styleId);
  return [
    `# ${style.nameEn} — ${style.name}`,
    "",
    `> ${style.essence}`,
    "",
    "## 1. Essence",
    "",
    `- ${style.tagline}`,
    `- 本片：《${film.title}》`,
    `- 创意：${film.idea || "（未填写）"}`,
    "",
    "## 2. Materials & rendering",
    "",
    ...style.materials.map((item) => `- ${item}`),
    "",
    "## 3. Colour logic",
    "",
    ...style.palette.map((color) => `- \`${color}\``),
    "",
    "## 4. Type & subtitles",
    "",
    `- ${style.typeNotes}`,
    "",
    "## 5. Motion quality",
    "",
    `- ${style.motionNotes}`,
    "",
    "## 6. Camera grammar",
    "",
    `- ${style.cameraNotes}`,
    "",
    "## 7. Pitfalls",
    "",
    ...style.pitfalls.map((item) => `- ${item}`),
    "",
    "## 8. Shot list",
    "",
    ...film.shots.flatMap((shot, index) => [
      `### Shot ${index + 1} · ${shot.title}`,
      "",
      `- 画面：${shot.prompt}`,
      `- 字幕：${shot.subtitle || "（无）"}`,
      `- 运镜：${CAMERA_LABELS[shot.camera]}`,
      `- 时长：${shot.duration}s`,
      `- 视觉元素：${shot.motifs.map((motif) => MOTIF_LABELS[motif]).join("、")}`,
      `- 转场：${TRANSITION_LABELS[shot.transition]}`,
      "",
    ]),
  ].join("\n");
}

export function buildDirectorPrompt(film: Film): string {
  const style = getStyle(film.styleId);
  const shots = film.shots
    .map((shot, index) => {
      return [
        `镜头 ${index + 1}｜${shot.title}｜${shot.duration}s｜${CAMERA_LABELS[shot.camera]}｜转场 ${TRANSITION_LABELS[shot.transition]}`,
        `画面：${shot.prompt}`,
        `字幕：${shot.subtitle || "（无）"}`,
        `必须画出的视觉元素：${shot.motifs.map((motif) => MOTIF_LABELS[motif]).join("、")}`,
      ].join("\n");
    })
    .join("\n\n");

  return [
    `请用代码制作一支短片，风格严格遵循《${style.name} / ${style.nameEn}》的 STYLE.md。`,
    "不要使用视频模型。每一帧都由程序化图形、字体与运动完成。",
    "",
    `片名：${film.title}`,
    `创意：${film.idea || film.title}`,
    `风格要点：${style.essence}`,
    "",
    "分镜：",
    shots,
    "",
    "交付：可在浏览器播放的代码短片，镜头时长与转场按上表执行，视觉元素必须真正出现在画面中。",
  ].join("\n");
}

export function buildExportBundle(film: Film): string {
  return `${buildStyleMarkdown(film)}\n\n---\n\n# Director Prompt\n\n${buildDirectorPrompt(film)}\n`;
}
