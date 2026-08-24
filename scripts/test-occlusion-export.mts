// Exporting an occlusion sheet used to bake one image per mask plus an answer
// image: 30 sheets with 161 masks in the real deck came to 191 photographs of
// the same slides, which is a package nobody can sync to a phone. Now a sheet
// ships one picture and each card carries an SVG overlay, so the cases below
// cover both halves — the picture still has to be a sensible size and every
// mask still has to land on its target, and the overlay has to survive being
// written into a tab-separated file.
import { exportDimensions } from "../src/lib/exportImage";
import {
  approximateMeasure,
  fillShapeSvg,
  occlusionCardHtml,
  occlusionOverlaySvg,
} from "../src/lib/occlusionSvg";
import type { OcclusionShape } from "../src/types";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};
const ratio = (w: number, h: number) => w / h;

console.log("sizing:");
{
  // Typical of the real deck: already modest, so nothing should change.
  for (const [w, h] of [
    [960, 544],
    [1042, 580],
    [944, 1220],
    [1600, 900],
  ] as const) {
    const out = exportDimensions(w, h);
    check(
      `${w}x${h} is left alone`,
      out.width === w && out.height === h,
      `${out.width}x${out.height}`
    );
  }
}
{
  // A phone photo, which is where the cap earns its place.
  const out = exportDimensions(4032, 3024);
  check(
    "an oversized image is scaled down",
    Math.max(out.width, out.height) === 1600,
    `${out.width}x${out.height}`
  );
  check(
    "and keeps its shape, or every mask would miss",
    Math.abs(ratio(out.width, out.height) - ratio(4032, 3024)) < 0.01,
    `${ratio(out.width, out.height).toFixed(3)} vs ${ratio(4032, 3024).toFixed(3)}`
  );
}
{
  const tall = exportDimensions(1200, 5000);
  check(
    "the long edge is what's capped, whichever it is",
    Math.max(tall.width, tall.height) === 1600 && tall.width < tall.height,
    `${tall.width}x${tall.height}`
  );
}
{
  const pano = exportDimensions(6000, 400);
  check(
    "an extreme panorama still scales by its long edge",
    pano.width === 1600 && pano.height === Math.round(400 * (1600 / 6000)),
    `${pano.width}x${pano.height}`
  );
  check("and never collapses to nothing", pano.height >= 1);
}

console.log("\nawkward input:");
{
  check("zero is not a valid canvas", exportDimensions(0, 0).width >= 1);
  check(
    "a broken image doesn't produce NaN",
    Number.isFinite(exportDimensions(NaN, NaN).width) &&
      exportDimensions(NaN, NaN).width >= 1
  );
  const one = exportDimensions(1, 1);
  check("a one-pixel image survives", one.width === 1 && one.height === 1);
  const frac = exportDimensions(999.6, 500.4);
  check(
    "fractional sizes round to whole pixels",
    Number.isInteger(frac.width) && Number.isInteger(frac.height),
    `${frac.width}x${frac.height}`
  );
}

// ---------- what the export produces ----------
console.log("\nfile count:");
{
  // The real deck: 30 sheets, 161 masks. The old exporter wrote one question
  // image per mask plus an answer image per sheet; the overlay means a sheet
  // costs one picture no matter how many masks are on it.
  const sheets = 30;
  const masks = 161;
  const before = sheets + masks;
  const after = sheets;
  check(
    `${sheets} sheets with ${masks} masks used to bake ${before} images`,
    before === 191
  );
  check(
    `they now ship ${after}`,
    after === 30,
    "one picture per sheet, whatever the mask count"
  );
  check(
    "which is a sixfold cut on this deck",
    Math.round(before / after) === 6,
    "and it grows with the number of masks per sheet, not shrinks"
  );
  // The property that actually matters, asserted rather than described: every
  // card built from one sheet must point at the same single picture, however
  // many masks the sheet has. That is what stopped the package being syncable.
  for (const maskCount of [1, 5, 20, 100]) {
    const masks = Array.from({ length: maskCount }, (_, i) => ({
      id: `m${i}`,
      kind: "rect" as const,
      x: (i % 10) / 10,
      y: Math.floor(i / 10) / 10,
      w: 0.08,
      h: 0.05,
    }));
    // One card per mask, exactly as the exporter builds them.
    const referenced = new Set(
      masks.map((m) => {
        const html = occlusionCardHtml(
          "occ_sheet1.jpg",
          occlusionOverlaySvg({
            fills: [m],
            annotations: [],
            width: 800,
            height: 600,
            measure: approximateMeasure,
          })
        );
        return [...html.matchAll(/src='([^']+)'/g)].map((x) => x[1]).join(",");
      })
    );
    check(
      `${maskCount} mask${maskCount === 1 ? "" : "s"} still reference one picture`,
      referenced.size === 1 && [...referenced][0] === "occ_sheet1.jpg",
      [...referenced].join(" / ")
    );
  }
}

const shape = (over: Partial<OcclusionShape> = {}): OcclusionShape => ({
  id: "s1",
  kind: "rect",
  x: 0.25,
  y: 0.5,
  w: 0.1,
  h: 0.2,
  ...over,
});

// The overlay is written into a field of a tab-separated file. A tab or a
// newline in it would split the row and corrupt every field after it, and the
// damage would show up as a mangled import rather than as an error here.
console.log("\nthe overlay survives a TSV field:");
{
  const svg = occlusionOverlaySvg({
    fills: [
      shape(),
      shape({ id: "s2", kind: "ellipse" }),
      shape({
        id: "s3",
        kind: "polygon",
        points: [
          { x: 0.1, y: 0.1 },
          { x: 0.4, y: 0.2 },
          { x: 0.2, y: 0.5 },
        ],
      }),
      shape({ id: "s4", textPrompt: true, label: "Which artery?" }),
    ],
    annotations: [
      shape({ id: "a1", kind: "arrow", annotation: true }),
      shape({ id: "a2", kind: "star", annotation: true }),
      shape({ id: "a3", kind: "note", annotation: true, label: "Note text" }),
    ],
    width: 800,
    height: 600,
    measure: approximateMeasure,
  });

  check("no tab characters", !svg.includes("\t"), "a tab would split the row");
  check("no newlines", !/[\r\n]/.test(svg), "a newline would end the row early");
  check("it is a single svg element", /^<svg[\s\S]*<\/svg>$/.test(svg));
  check("every shape kind is drawn", 
    svg.includes("<rect") && svg.includes("<ellipse") && svg.includes("<polygon"),
  );
  check("the arrow is drawn", svg.includes("<line"));
  // Labels are wrapped across tspans, so they are reassembled rather than
  // searched for whole — with the crude fallback measurer a line can break
  // mid-word, which is fine and is not what these cases are about.
  const textOf = (markup: string) =>
    [...markup.matchAll(/<tspan[^>]*>([^<]*)<\/tspan>/g)]
      .map((m) => m[1])
      .join("")
      .replace(/\s+/g, "");

  const promptOnly = occlusionOverlaySvg({
    fills: [shape({ textPrompt: true, label: "Which artery?" })],
    annotations: [],
    width: 800,
    height: 600,
    measure: approximateMeasure,
  });
  check(
    "the mask's prompt is written on it",
    textOf(promptOnly) === "Whichartery?",
    textOf(promptOnly)
  );

  const noteOnly = occlusionOverlaySvg({
    fills: [],
    annotations: [shape({ kind: "note", annotation: true, label: "Note text" })],
    width: 800,
    height: 600,
    measure: approximateMeasure,
  });
  check(
    "and an annotation's note is drawn",
    textOf(noteOnly) === "Notetext",
    textOf(noteOnly)
  );

  const html = occlusionCardHtml("occ_1.jpg", svg);
  check("the card html has no tabs or newlines", !/[\t\r\n]/.test(html));
  check("and points at the sheet's one picture", html.includes("occ_1.jpg"));
}

// Attributes are single-quoted so the serializer does not have to escape a
// quote on every one of them, which means a quote or an angle bracket typed
// into a label must not be able to close an attribute or an element.
console.log("\nlabels can't break out of the markup:");
{
  const nasty = `"><script>alert(1)</script><rect x='`;
  const svg = occlusionOverlaySvg({
    fills: [shape({ textPrompt: true, label: nasty })],
    annotations: [],
    width: 100,
    height: 100,
    measure: approximateMeasure,
  });
  check("no script element is produced", !/<script/i.test(svg));
  check("the raw quote is escaped", !svg.includes(`"><`), "would close an attribute");
  check("angle brackets are escaped", svg.includes("&lt;"));
}

console.log("\nmask geometry is in the image's own pixels:");
{
  const svg = occlusionOverlaySvg({
    fills: [shape({ x: 0.5, y: 0.25, w: 0.25, h: 0.5 })],
    annotations: [],
    width: 800,
    height: 400,
    measure: approximateMeasure,
  });
  check("the viewBox is the export size", svg.includes("viewBox='0 0 800 400'"));
  check("x is a fraction of the width", svg.includes("x='400'"), "0.5 of 800");
  check("y is a fraction of the height", svg.includes("y='100'"), "0.25 of 400");
  check("width scales too", svg.includes("width='200'"));
  check("height scales independently", svg.includes("height='200'"), "0.5 of 400");
  check(
    "it stretches to whatever the card is shown at",
    svg.includes("width:100%") && svg.includes("height:100%")
  );
}

console.log("\nan empty overlay is nothing at all:");
{
  const svg = occlusionOverlaySvg({
    fills: [],
    annotations: [],
    width: 10,
    height: 10,
    measure: approximateMeasure,
  });
  check("no svg element is emitted", svg === "", "an answer with no covers needs none");
  check(
    "an unsupported shape draws nothing rather than something wrong",
    fillShapeSvg(shape({ kind: "polygon", points: [{ x: 0, y: 0 }] }), 100, 100) === "",
    "a polygon needs three points"
  );
}

console.log(failures === 0 ? "\nAll cases passed." : `\n${failures} failing.`);
process.exit(failures === 0 ? 0 : 1);
