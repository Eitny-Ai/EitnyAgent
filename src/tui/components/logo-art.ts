/**
 * Brand-mark artwork: the Eitny "e" at four scales, in two stroke systems.
 *
 * GENERATED FROM `assets/logo.svg` by `scripts/generate-logo-art.mjs`.
 * Do not hand-edit — redraw the SVG and regenerate.
 * `logo-art.generated.test.ts` fails if this file drifts from the source.
 *
 * **Why separate drawings instead of one scaled at runtime.** These
 * marks carry depth in up to three tones — face, extruded wall, cast
 * shadow. The rasteriser this replaced scaled one drawing by first
 * flattening it to a boolean ink mask, in which every non-space glyph
 * counts as ink; run these through it and `#`, `+` and `.` collapse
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
 * Glyph system. `block` uses Unicode block elements; `ascii` stays in
 * plain ASCII so it survives `TERM=dumb`, CI log scrapes and non-UTF-8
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
  "\u2588", // █ full block
  "\u2584", // ▄ lower half block
  "\u2580", // ▀ upper half block
]);

/** `█` face, `▓` wall, `░` shadow. */
const BLOCK: MarkArt = {
  // 51 x 24
  lg: [
    "               █████▓ ████████▓",
    "           █████████▓▓▓ ██████████▓",
    "        ████████████▓▓▓▓ ████████████▓",
    "      ██████████████▓▓▓▓░░█████████████▓",
    "    ████████████████▓▓▓▓░░ ██████████████▓",
    "   █████████████████▓▓▓▓░░ ███████████████▓▓",
    "  ██████████████████▓▓▓▓░░ ████████████████▓▓",
    " ███████████████████▓▓▓▓░░ █████████████████▓▓░",
    "████████████████████▓▓▓▓░░███████████████████▓▓░",
    "████████████████████▓▓▓▓░████████████████████▓▓▓░",
    "████████████████████▓▓▓▓█████████████████████▓▓▓▓░",
    "████████████████████▓▓███████████████████████▓▓▓▓░░",
    "████████████████████▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░",
    " ███████████████████▓▓▓▓░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░",
    "  ██████████████████▓▓▓▓░░  ░░░░░░░░░░░░░░░░░░░░░░░",
    "   █████████████████▓▓▓▓░░",
    "    █████████████████▓▓▓░░",
    "      ███████████████▓▓▓░░",
    "        ██████████████▓▓▓░",
    "          ▓█████████████▓░░",
    "            ▓▓▓███████████▓",
    "              ░▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
    "                 ░░▓▓▓▓▓▓▓▓▓▓▓",
    "                     ░░░░░░░░░░░",
  ],
  // 31 x 14
  md: [
    "         ████░██████░",
    "     ████████░░ ████████░",
    "   ██████████░░  █████████░",
    "  ███████████░░   █████████░",
    " ████████████░░  ███████████░",
    "█████████████░░  ████████████░",
    "█████████████░░██████████████░░",
    "█████████████░░  ░░░░░░░░░░░░░░",
    " ████████████░░",
    "  ███████████░░",
    "   ███████████░",
    "     █████████░░",
    "       ░░███████░",
    "           ░░░░░░░",
  ],
  // 6 x 3
  sm: [
    "▄█▀█▄░",
    "██▀▀▀░",
    "▀█▄▄▀░",
  ],
  // 4 x 2
  xs: [
    "▄██░",
    "▀▄▄░",
  ],
};

/** `#` face, `+` wall, `.` shadow. */
const ASCII: MarkArt = {
  // 51 x 24
  lg: [
    "               #####+ ########+",
    "           #########+++ ##########+",
    "        ############++++ ############+",
    "      ##############++++..#############+",
    "    ################++++.. ##############+",
    "   #################++++.. ###############++",
    "  ##################++++.. ################++",
    " ###################++++.. #################++.",
    "####################++++..###################++.",
    "####################++++.####################+++.",
    "####################++++#####################++++.",
    "####################++#######################++++..",
    "####################+++++++++++++++++++++++++++++..",
    " ###################++++..+++++++++++++++++++++++..",
    "  ##################++++..  .......................",
    "   #################++++..",
    "    #################+++..",
    "      ###############+++..",
    "        ##############+++.",
    "          +#############+..",
    "            +++###########+",
    "              .++++++++++++++",
    "                 ..+++++++++++",
    "                     ...........",
  ],
  // 31 x 14
  md: [
    "         ####+######+",
    "     ########++ ########+",
    "   ##########++  #########+",
    "  ###########++   #########+",
    " ############++  ###########+",
    "#############++  ############+",
    "#############++##############++",
    "#############++  ++++++++++++++",
    " ############++",
    "  ###########++",
    "   ###########+",
    "     #########++",
    "       ++#######+",
    "           +++++++",
  ],
  // 6 x 3
  sm: [
    " ####.",
    "####.",
    " ####.",
  ],
  // 4 x 2
  xs: [
    "###.",
    "##.",
  ],
};

export const BRAND_MARKS: Readonly<Record<MarkStroke, MarkArt>> = {
  block: BLOCK,
  ascii: ASCII,
};
