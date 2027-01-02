import { describe, expect, test } from "bun:test";
import { StoryboardParseError, parseStoryboardResponse } from "./parse-openai";

const valid = {
  title: "雨夜便利店",
  styleId: "neon-tubes",
  shots: [
    {
      title: "雨",
      prompt: "湿街",
      subtitle: "雨先到",
      camera: "pan",
      duration: 4,
      motifs: ["city", "waves"],
      transition: "dissolve",
    },
    {
      title: "灯",
      prompt: "招牌亮起",
      subtitle: "今晚还开着",
      camera: "推镜",
      duration: 3.5,
      motifs: ["城市"],
      transition: "闪白",
    },
    {
      title: "人",
      prompt: "剪影推门",
      subtitle: "一罐热的",
      camera: "static",
      duration: 20,
      motifs: ["silhouette"],
      transition: "cut",
    },
  ],
};

describe("openai storyboard parsing", () => {
  test("parses fenced JSON and normalizes Chinese enums", () => {
    const film = parseStoryboardResponse(
      "```json\n" + JSON.stringify(valid) + "\n```",
      "霓虹雨夜便利店",
    );
    expect(film.styleId).toBe("neon-tubes");
    expect(film.shots).toHaveLength(3);
    expect(film.shots[1]?.camera).toBe("push");
    expect(film.shots[1]?.transition).toBe("flash");
    expect(film.shots[1]?.motifs).toContain("city");
    expect(film.shots[2]?.duration).toBe(12);
  });

  test("rejects too few shots", () => {
    expect(() =>
      parseStoryboardResponse(JSON.stringify({ title: "x", shots: [valid.shots[0]] }), "x"),
    ).toThrow(StoryboardParseError);
  });

  test("rejects non-json content", () => {
    expect(() => parseStoryboardResponse("抱歉，我不能这样做", "夜")).toThrow(
      "模型没有返回可解析的 JSON 分镜。",
    );
  });
});
