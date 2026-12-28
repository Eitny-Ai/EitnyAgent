/**
 * Regenerates `src/tui/components/logo-art.ts` from `assets/logo.svg`.
 *
 *   node scripts/generate-logo-art.mjs [--check]
 *
 * `--check` re-derives the art and exits non-zero if the checked-in file
 * has drifted, which is what `logo-art.generated.test.ts` runs.
 *
 * The mark is rasterised from the actual path — flattened to polygons, then point-in-polygon with a supersampled area average — so
 * the drawing can never drift from the source asset the way a hand copy
 * does. Everything below is geometry; see the header of the generated
 * file for the design rules it encodes.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SVG = join(ROOT, "assets", "logo.svg");
const OUT = join(ROOT, "src", "tui", "components", "logo-art.ts");

/** Terminal cell height ÷ width. Real fonts run 2.05–2.4. */
const ASPECT = 2.2;
/** Supersample factor per axis when measuring cell coverage. */
const SS = 4;
// ---------------------------------------------------------------- path

/** One elliptical arc (`A`) as points, the end point included (SVG 1.1, F.6.5). */
function arc([x1, y1], rx, ry, large, sweepFlag, [x2, y2], steps) {
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const grow = Math.max(1, Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2));
  const a = rx * grow;
  const b = ry * grow;
  const den = (a * dy) ** 2 + (b * dx) ** 2;
  const k = Math.sqrt(Math.max(0, ((a * b) ** 2 - den) / den)) * (large === sweepFlag ? -1 : 1);
  const cx = (k * a * dy) / b;
  const cy = (-k * b * dx) / a;
  const from = Math.atan2((dy - cy) / b, (dx - cx) / a);
  let turn = Math.atan2((-dy - cy) / b, (-dx - cx) / a) - from;
  if (sweepFlag && turn < 0) turn += 2 * Math.PI;
  if (!sweepFlag && turn > 0) turn -= 2 * Math.PI;
  const out = [];
  for (let i = 1; i <= steps; i += 1) {
    const t = from + (turn * i) / steps;
    out.push([cx + (x1 + x2) / 2 + a * Math.cos(t), cy + (y1 + y2) / 2 + b * Math.sin(t)]);
  }
  return out;
}

/** The outline as closed polygons, one per `M`. Absolute M, L, H, V, A and Z only. */
function flatten(d, steps = 96) {
  const toks = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
  const shapes = [];
  let i = 0;
  let cur = [0, 0];
  let pts = [];
  const num = () => Number(toks[i++]);
  const go = (p) => {
    cur = p;
    pts.push(p);
  };
  while (i < toks.length) {
    const c = toks[i++];
    if (c === "M") {
      pts = [];
      shapes.push(pts);
      go([num(), num()]);
    } else if (c === "L") {
      go([num(), num()]);
    } else if (c === "H") {
      go([num(), cur[1]]);
    } else if (c === "V") {
      go([cur[0], num()]);
    } else if (c === "A") {
      const [rx, ry, , large, sweepFlag] = [num(), num(), num(), num(), num()];
      const end = [num(), num()];
      for (const p of arc(cur, rx, ry, large, sweepFlag, end, steps)) pts.push(p);
      cur = end;
    } else if (c !== "Z") {
      throw new Error(`unsupported path command ${c} in ${SVG}`);
    }
  }
  return shapes;
}

const svg = readFileSync(SVG, "utf8");
const pathData = /<path[^>]* d="([^"]+)"/.exec(svg)?.[1];
if (!pathData) throw new Error(`no <path d="…"> in ${SVG}`);
const SHAPES = flatten(pathData);
const ALL = SHAPES.flat();
const X0 = Math.min(...ALL.map((p) => p[0]));
const X1 = Math.max(...ALL.map((p) => p[0]));
const Y0 = Math.min(...ALL.map((p) => p[1]));
const Y1 = Math.max(...ALL.map((p) => p[1]));
const BW = X1 - X0;
const BH = Y1 - Y0;

/** Point-in-shape over the flattened outline. `ux`/`uy` in [0,1], y down. */
function inside(ux, uy) {
  const x = X0 + ux * BW;
  const y = Y0 + uy * BH;
  return SHAPES.some((pts) => {
    let hit = false;
    for (let k = 0, j = pts.length - 1; k < pts.length; j = k, k += 1) {
      const [xi, yi] = pts[k];
      const [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  });
}

function coverage(px, py, W, H) {
  let hits = 0;
  for (let i = 0; i < SS; i += 1) {
    for (let j = 0; j < SS; j += 1) {
      if (inside((px + (i + 0.5) / SS) / W, (py + (j + 0.5) / SS) / H)) hits += 1;
    }
  }
  return hits / (SS * SS);
}

// --------------------------------------------------------------- grids

/** One cell = one pixel. A cell is `aspect` times taller than it is wide. */
function fullGrid(cols, aspect = ASPECT) {
  const W = cols;
  // Odd, so the bar of the "e" has a row of its own at every size.
  const H = Math.round(cols / aspect) | 1;
  const g = [];
  for (let r = 0; r < H; r += 1) {
    const row = [];
    for (let c = 0; c < W; c += 1) row.push(coverage(c, r, W, H) >= 0.5);
    g.push(row);
  }
  // Depth of the extrusion: a quarter of the box, as wide as a stroke.
  return { g, W, H, av: Math.floor(cols / 4) };
}

// ---------------------------------------------------------------- 3-D
// Depth sweeps bottom-right at a true 45° ON SCREEN. A cell is `aspect`
// times taller than wide, so that is ~2.2 columns per row — stepping one
// column per row would lean at ~65° and read as a shear. Offsets are
// enumerated by column so every intermediate column is covered and the
// side walls come out solid rather than dashed.

function sweep(face, dcols, aspect) {
  const out = new Set();
  for (const dc of dcols) {
    const dr = Math.round(dc / aspect);
    for (const key of face) {
      const [r, c] = key.split(",").map(Number);
      out.add(`${r + dr},${c + dc}`);
    }
  }
  return out;
}

function paint(layers) {
  const all = new Set();
  for (const [set] of layers) for (const k of set) all.add(k);
  const rs = [...all].map((k) => Number(k.split(",")[0]));
  const cs = [...all].map((k) => Number(k.split(",")[1]));
  const r0 = Math.min(...rs);
  const r1 = Math.max(...rs);
  const c0 = Math.min(...cs);
  const c1 = Math.max(...cs);
  const rows = [];
  for (let r = r0; r <= r1; r += 1) {
    let line = "";
    for (let c = c0; c <= c1; c += 1) {
      let ch = " ";
      for (const [set, glyph] of layers) if (set.has(`${r},${c}`)) ch = glyph;
      line += ch;
    }
    rows.push(line.replace(/\s+$/, ""));
  }
  return rows;
}

function faceSet(g, W, H) {
  const s = new Set();
  for (let r = 0; r < H; r += 1) {
    for (let c = 0; c < W; c += 1) if (g[r][c]) s.add(`${r},${c}`);
  }
  return s;
}

const STROKES = {
  block: { face: "█", wall: "▓", shade: "░" },
  ascii: { face: "#", wall: "+", shade: "." },
};

/** LG: face + extruded walls + a contact shadow. */
function renderBoth(cols, ch, aspect = ASPECT) {
  const { g, W, H, av } = fullGrid(cols, aspect);
  const face = faceSet(g, W, H);
  const dcol = Math.max(2, Math.round(av / 3));
  const gap = Math.max(1, Math.round(dcol * 0.6));
  const body = sweep(face, range(1, dcol), aspect);
  const shade = sweep(face, [dcol + gap], aspect);
  for (const k of face) {
    body.delete(k);
    shade.delete(k);
  }
  for (const k of body) shade.delete(k);
  return paint([[shade, ch.shade], [body, ch.wall], [face, ch.face]]);
}

/** MD: face + extruded walls, no contact shadow. */
function renderExtrude(cols, ch, wallGlyph, aspect = ASPECT) {
  const { g, W, H, av } = fullGrid(cols, aspect);
  const face = faceSet(g, W, H);
  const dcol = Math.max(2, Math.round(av / 3));
  const body = sweep(face, range(1, dcol), aspect);
  for (const k of face) body.delete(k);
  return paint([[body, wallGlyph], [face, ch.face]]);
}

/**
 * SM and XS are written out, not sampled: three and two rows are too few
 * for the outline to survive. A block cell holds two pixels, so the "e"
 * is drawn on a 5x6 and a 3x4 grid with half blocks; ASCII has no half
 * blocks and keeps whole cells. A one-column shade closes the right edge.
 */
const SMALL = {
  block: { sm: ["▄█▀█▄", "██▀▀▀", "▀█▄▄▀"], xs: ["▄██", "▀▄▄"] },
  ascii: { sm: [" ####", "#### ", " ####"], xs: ["###", "## "] },
};

function renderSmall(scale, ch, stroke) {
  return SMALL[stroke][scale].map((row) => {
    const face = row.trimEnd();
    return face + ch.shade;
  });
}

function range(a, b) {
  const out = [];
  for (let i = a; i <= b; i += 1) out.push(i);
  return out;
}

// -------------------------------------------------------------- emit

// `sm` and `xs` take no nominal width: they are written out, not sampled.
const SCALES = { lg: 45, md: 29 };

function art(scale, stroke) {
  const ch = STROKES[stroke];
  if (scale === "lg") return renderBoth(SCALES.lg, ch);
  if (scale === "sm" || scale === "xs") return renderSmall(scale, ch, stroke);
  // MD/block draws its walls in the light `░` so it matches the rail
  // mark's tone; the ASCII ramp is already low-contrast and would lose
  // the depth entirely if it dropped to `.`.
  return renderExtrude(SCALES.md, ch, stroke === "block" ? ch.shade : ch.wall);
}

function lit(rows, indent) {
  const pad = " ".repeat(indent);
  return rows.map((r) => `${pad}${JSON.stringify(r)},`).join("\n");
}

function block(stroke) {
  return ["lg", "md", "sm", "xs"]
    .map((scale) => {
      const rows = art(scale, stroke);
      const w = Math.max(...rows.map((r) => r.length));
      return `  // ${w} x ${rows.length}\n  ${scale}: [\n${lit(rows, 4)}\n  ],`;
    })
    .join("\n");
}

const out = `/**
 * Brand-mark artwork: the Eitny "e" at four scales, in two stroke systems.
 *
 * GENERATED FROM \`assets/logo.svg\` by \`scripts/generate-logo-art.mjs\`.
 * Do not hand-edit — redraw the SVG and regenerate.
 * \`logo-art.generated.test.ts\` fails if this file drifts from the source.
 *
 * **Why separate drawings instead of one scaled at runtime.** These
 * marks carry depth in up to three tones — face, extruded wall, cast
 * shadow. The rasteriser this replaced scaled one drawing by first
 * flattening it to a boolean ink mask, in which every non-space glyph
 * counts as ink; run these through it and \`#\`, \`+\` and \`.\` collapse
 * into one solid blob with the depth gone. Tone has to be re-decided per
 * size, not resampled.
 *
 * Depth rule the artwork obeys, should the SVG ever be redrawn:
 *
 * - Depth sweeps bottom-right (observer there, light from the top-left)
 *   at a true 45° *on screen* — which at a ~2.2:1 cell aspect means
 *   ~2.2 columns per row, not one.
 */

/** Which drawing to use. A bigger scale is not a scaled-up smaller one. */
export type MarkScale = "lg" | "md" | "sm" | "xs";

/**
 * Glyph system. \`block\` uses Unicode block elements; \`ascii\` stays in
 * plain ASCII so it survives \`TERM=dumb\`, CI log scrapes and non-UTF-8
 * locales.
 */
export type MarkStroke = "block" | "ascii";

export type MarkArt = Readonly<Record<MarkScale, readonly string[]>>;

/**
 * Glyphs that draw a mark's front plane, SM's and XS's half cells included.
 * Everything else in the art is depth (extruded wall, cast shadow) or blank.
 * Exported from here so every renderer colours the same glyphs as face.
 */
export const FACE_GLYPHS: ReadonlySet<string> = new Set([
  "#",
  "\\u2588", // █ full block
  "\\u2584", // ▄ lower half block
  "\\u2580", // ▀ upper half block
]);

/** \`█\` face, \`▓\` wall, \`░\` shadow. */
const BLOCK: MarkArt = {
${block("block")}
};

/** \`#\` face, \`+\` wall, \`.\` shadow. */
const ASCII: MarkArt = {
${block("ascii")}
};

export const BRAND_MARKS: Readonly<Record<MarkStroke, MarkArt>> = {
  block: BLOCK,
  ascii: ASCII,
};
`;

if (process.argv.includes("--check")) {
  const current = readFileSync(OUT, "utf8");
  if (current !== out) {
    console.error(
      `${OUT} is stale.\nRun: node scripts/generate-logo-art.mjs`,
    );
    process.exit(1);
  }
  console.log("logo-art.ts is in sync with assets/logo.svg");
} else {
  writeFileSync(OUT, out);
  console.log(`wrote ${OUT}`);
}
