import { describe, expect, test } from "bun:test";
import { generateLocalStoryboard } from "./local-director";
import { extractMotifs, recommendStyle } from "./motifs";

describe("local director", () => {
  test("extracts Chinese and English motifs", () => {
    expect(extractMotifs("夏夜电车穿过海边城市")).toEqual(
      expect.arrayContaining(["tram", "waves", "city"]),
    );
    expect(extractMotifs("a traveler in the forest under star trails")).toEqual(
      expect.arrayContaining(["forest", "startrail", "silhouette"]),
    );
  });

  test("falls back to default motifs when nothing matches", () => {
    expect(extractMotifs("asdf qwer")).toEqual(["geometry", "silhouette"]);
  });

  test("recommends a style from keywords", () => {
    expect(recommendStyle("霓虹雨夜便利店")).toBe("neon-tubes");
    expect(recommendStyle("深海 LiDAR 探测神殿")).toBe("lidar-survey");
    expect(recommendStyle("极简设计宣言")).toBe("swiss-kinetic");
  });

  test("generates 3 to 5 editable shots", () => {
    const shortFilm = generateLocalStoryboard("夜雨");
    expect(shortFilm.shots.length).toBeGreaterThanOrEqual(3);
    expect(shortFilm.shots.length).toBeLessThanOrEqual(5);

    const longFilm = generateLocalStoryboard(
      "夏夜末班电车穿过海边小镇，蝉声停了，车窗里只剩一个人看着星轨。",
    );
    expect(longFilm.shots).toHaveLength(5);
    expect(longFilm.styleId).toBe("film-35mm");
    for (const shot of longFilm.shots) {
      expect(shot.title.length).toBeGreaterThan(0);
      expect(shot.duration).toBeGreaterThanOrEqual(2);
      expect(shot.motifs.length).toBeGreaterThan(0);
    }
  });
});
