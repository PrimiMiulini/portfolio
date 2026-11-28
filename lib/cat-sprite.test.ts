import { describe, expect, it } from "vitest";
import { catFrame, PALETTE, SPRITE_H, SPRITE_W, type Face, type Pose } from "./cat-sprite";

const poses: Pose[] = ["stand", "walk", "point", "angry", "sleep", "jump"];
const faces: Face[] = ["normal", "blink", "happy", "angry", "sleep"];

describe("catFrame", () => {
  it("menghasilkan grid berukuran tetap dengan warna yang dikenal", () => {
    for (const pose of poses) for (const face of faces) for (let step = 0; step < 4; step++) {
      for (const pajamas of [false, true]) {
      const g = catFrame({ pose, face, step, tail: step % 2, pajamas });
      expect(g).toHaveLength(SPRITE_H);
      for (const row of g) {
        expect(row).toHaveLength(SPRITE_W);
        for (const c of row) expect(c === "." || c in PALETTE).toBe(true);
      }
      }
    }
  });

  it("piyama mengganti warna badan", () => {
    const day = catFrame({ pose: "stand", face: "normal" }).join("");
    const night = catFrame({ pose: "stand", face: "normal", pajamas: true }).join("");
    expect(day).not.toContain("B");
    expect(night).toContain("B");
    expect(night).toContain("N");
  });

  it("frame jalan berganti-ganti", () => {
    const frames = new Set([0, 1, 2, 3].map((step) => catFrame({ pose: "walk", face: "normal", step }).join("\n")));
    expect(frames.size).toBeGreaterThanOrEqual(3);
  });
});
