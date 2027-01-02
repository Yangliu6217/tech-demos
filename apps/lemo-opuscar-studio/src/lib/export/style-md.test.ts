import { describe, expect, test } from "bun:test";
import { SAMPLE_FILMS } from "@/lib/storyboard/samples";
import { buildDirectorPrompt, buildExportBundle, buildStyleMarkdown } from "./style-md";

describe("STYLE.md and director prompt export", () => {
  const film = SAMPLE_FILMS[0]!;

  test("STYLE.md includes style identity, palette, and every shot", () => {
    const markdown = buildStyleMarkdown(film);
    expect(markdown).toContain("# 35mm Japanese Film — 35mm 日系胶片");
    expect(markdown).toContain("## 2. Materials & rendering");
    expect(markdown).toContain("`#7fb7c9`");
    expect(markdown).toContain("### Shot 1 · 站台灯还亮着");
    expect(markdown).toContain("视觉元素：星轨、人物剪影");
    expect(markdown).toContain("转场：叠化");
  });

  test("director prompt is shot-by-shot and names the style", () => {
    const prompt = buildDirectorPrompt(film);
    expect(prompt).toContain("35mm 日系胶片");
    expect(prompt).toContain("镜头 4｜轨道尽头");
    expect(prompt).toContain("必须画出的视觉元素：星轨、海浪");
    expect(prompt).toContain("不要使用视频模型");
  });

  test("bundle concatenates both documents", () => {
    const bundle = buildExportBundle(film);
    expect(bundle).toContain("# Director Prompt");
    expect(bundle.indexOf("# 35mm Japanese Film")).toBeLessThan(bundle.indexOf("# Director Prompt"));
  });
});
