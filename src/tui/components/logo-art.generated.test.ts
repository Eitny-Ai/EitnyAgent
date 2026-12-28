import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { BRAND_MARKS, type MarkScale } from "./logo-art.js";

/**
 * `logo-art.ts` is generated from `assets/logo.svg`. Hand-editing it is
 * how the old three hand-drawn copies drifted apart in the first place,
 * so re-run the generator and fail if the checked-in file has moved.
 */
describe("logo-art.ts", () => {
  it("is in sync with assets/logo.svg", () => {
    expect(() =>
      execFileSync("node", ["scripts/generate-logo-art.mjs", "--check"], {
        cwd: new URL("../../../", import.meta.url).pathname,
        stdio: "pipe",
      }),
    ).not.toThrow();
  });

  const scales: readonly MarkScale[] = ["lg", "md", "sm", "xs"];

  it.each(scales)("draws %s the same size in both strokes", (scale) => {
    const block = BRAND_MARKS.block[scale];
    const ascii = BRAND_MARKS.ascii[scale];
    const measure = (rows: readonly string[]) => ({
      width: rows.reduce((acc, row) => Math.max(acc, row.length), 0),
      height: rows.length,
    });
    expect(measure(ascii)).toEqual(measure(block));
  });

  it("orders the scales strictly smallest-last", () => {
    const widths = scales.map((scale) =>
      BRAND_MARKS.ascii[scale].reduce((acc, r) => Math.max(acc, r.length), 0),
    );
    expect(widths[0]).toBeGreaterThan(widths[1]!);
    expect(widths[1]).toBeGreaterThan(widths[2]!);
    expect(widths[2]).toBeGreaterThan(widths[3]!);
  });

  it('draws SM as the three-row "e"', () => {
    // The rail uses this verbatim and `SIDEBAR_CHROME_ROWS` counts its
    // rows, so a change here is a change to the rail's budget.
    expect(BRAND_MARKS.block.sm).toHaveLength(3);
    expect(
      BRAND_MARKS.block.sm.reduce((acc, row) => Math.max(acc, row.length), 0),
    ).toBe(6);
    // The bar of the "e" closes the middle row; the bottom row stays open.
    expect(BRAND_MARKS.block.sm[1]).toMatch(/^██▀▀▀/u);
    expect(BRAND_MARKS.block.sm[2]).toMatch(/^▀█▄▄▀/u);
  });

  it("draws XS as the two-row half-cell sign", () => {
    // The onboarding header's minimal tier and the splash's shortest
    // band both budget for exactly this footprint: 4 columns, 2 rows.
    const xs = BRAND_MARKS.block.xs;
    expect(xs).toHaveLength(2);
    expect(xs.reduce((acc, row) => Math.max(acc, row.length), 0)).toBe(4);
    expect(xs[0]).toMatch(/^▄██/u);
    expect(xs[1]).toMatch(/^▀▄▄/u);
    // Face, half-cell face, shade — no wall tone at this size.
    for (const row of xs) {
      expect(row).toMatch(/^[ █░▄▀]*$/u);
    }
  });

  it("uses only ASCII in the ascii stroke", () => {
    for (const scale of scales) {
      for (const row of BRAND_MARKS.ascii[scale]) {
        expect(row).toMatch(/^[ #+.]*$/u);
      }
    }
  });
});
