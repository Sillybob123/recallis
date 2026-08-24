// Occlusion masks as SVG, for export.
//
// Exporting used to bake one full JPEG per mask: a sheet with twenty masks
// wrote twenty-one photographs of the same slide, each differing only in which
// rectangles were painted over. A deck of thirty such sheets is hundreds of
// megabytes, which is fine on a laptop and miserable to sync to a phone —
// which is the whole point of putting cards in Anki.
//
// The masks are vectors already: every shape is stored as fractions of the
// image, which is exactly what an SVG viewBox wants. So a sheet now ships one
// picture, and each card carries a few hundred bytes of overlay drawn on top
// of it. Twenty-one images become one, and the text costs less than a
// rounding error against the photograph it sits on.
//
// This mirrors drawAnnotationOnCanvas and fillShapeOnCanvas in shapes.ts —
// the same geometry, the same colours, the same text fitting — because an
// exported card that looks unlike the card you studied is a bug even when
// every mask is in the right place. Kept apart from ankiExport so it can be
// tested without a canvas or Firebase.

import type { OcclusionShape } from "../types";
import {
  DEFAULT_ANNOTATION_COLOR,
  annotationWeight,
  arrowEnds,
  arrowHead,
  shapeColor,
  shapeKind,
  shapeOpacity,
  starPoints,
} from "./shapes";
import { fitText, type MeasureText } from "./fitText";

/**
 * Two decimal places in pixel space.
 *
 * Sub-pixel precision on a mask edge is invisible and every digit is paid for
 * on every card, so the coordinates are trimmed rather than written out at
 * whatever precision the arithmetic happened to produce.
 */
function n(v: number): string {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
}

/** Escapes text for XML content. Attributes are single-quoted, see svgOpen. */
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "&#39;")
    .replace(/"/g, "&quot;");
}

/**
 * A rough character-width model, used only when no real measurer is supplied.
 *
 * The export path passes a canvas-backed one so the wrapping matches the
 * screen exactly; this exists so the module can be used, and tested, without
 * a DOM. It is deliberately a slight over-estimate — text that wraps one word
 * early is tidy, text that overflows its plate is not.
 */
export const approximateMeasure: MeasureText = (text, size) => text.length * size * 0.55;

/**
 * The font named in the exported SVG.
 *
 * Not FIT_FONT_STACK: that stack is quoted for CSS and carries names that only
 * exist on the machine the card was made on. Anki renders on a phone as often
 * as a desktop, so this asks for the generic families every platform has.
 */
export const FIT_FONT_FAMILY = "-apple-system, system-ui, Segoe UI, Roboto, sans-serif";

function fillAttrs(s: OcclusionShape, colorOverride?: string): string {
  const opacity = shapeOpacity(s);
  const fill = colorOverride ?? shapeColor(s);
  return `fill='${esc(fill)}'${opacity < 1 ? ` fill-opacity='${n(opacity)}'` : ""}`;
}

/** One mask or cover, painted solid — the SVG twin of fillShapeOnCanvas. */
export function fillShapeSvg(
  s: OcclusionShape,
  W: number,
  H: number,
  colorOverride?: string
): string {
  const kind = shapeKind(s);
  const a = fillAttrs(s, colorOverride);
  if (kind === "rect") {
    return `<rect x='${n(s.x * W)}' y='${n(s.y * H)}' width='${n(s.w * W)}' height='${n(s.h * H)}' ${a}/>`;
  }
  if (kind === "ellipse") {
    return `<ellipse cx='${n((s.x + s.w / 2) * W)}' cy='${n((s.y + s.h / 2) * H)}' rx='${n((s.w / 2) * W)}' ry='${n((s.h / 2) * H)}' ${a}/>`;
  }
  if (kind === "polygon" && s.points && s.points.length >= 3) {
    const pts = s.points.map((p) => `${n(p.x * W)},${n(p.y * H)}`).join(" ");
    return `<polygon points='${pts}' ${a}/>`;
  }
  return "";
}

/** One annotation — the SVG twin of drawAnnotationOnCanvas. */
export function annotationSvg(
  s: OcclusionShape,
  W: number,
  H: number,
  measure: MeasureText = approximateMeasure
): string {
  const color = s.color ?? DEFAULT_ANNOTATION_COLOR;
  const kind = shapeKind(s);
  const lineWidth = Math.max(annotationWeight(s) * W, 1.5);

  if (kind === "arrow") {
    const { from, to } = arrowEnds(s);
    const head = arrowHead(from, to, annotationWeight(s));
    const pts = head.map((p) => `${n(p.x * W)},${n(p.y * H)}`).join(" ");
    return (
      `<line x1='${n(from.x * W)}' y1='${n(from.y * H)}' x2='${n(to.x * W)}' y2='${n(to.y * H)}'` +
      ` stroke='${esc(color)}' stroke-width='${n(lineWidth)}' stroke-linecap='round'/>` +
      `<polygon points='${pts}' fill='${esc(color)}'/>`
    );
  }

  if (kind === "star") {
    const pts = starPoints(s)
      .map((p) => `${n(p.x * W)},${n(p.y * H)}`)
      .join(" ");
    return (
      `<polygon points='${pts}' fill='${esc(color)}'` +
      ` stroke='rgba(255,255,255,0.9)' stroke-width='${n(Math.max(lineWidth * 0.35, 1))}'` +
      ` stroke-linejoin='round'/>`
    );
  }

  if (kind !== "note") return "";
  const text = (s.label ?? "").trim();
  if (!text) return "";

  const x = s.x * W;
  const y = s.y * H;
  const boxW = s.w * W;
  const boxH = s.h * H;
  const fit = fitText(text, boxW, boxH, measure, { padding: 4 });
  const radius = Math.min(6, boxW / 4, boxH / 4);

  // A plate behind the text, because a label landing on a pale part of an
  // anatomy plate is unreadable without one.
  let out =
    `<rect x='${n(x)}' y='${n(y)}' width='${n(boxW)}' height='${n(boxH)}' rx='${n(radius)}'` +
    ` fill='rgba(255,255,255,0.93)' stroke='${esc(color)}' stroke-width='${n(Math.max(boxH * 0.02, 1))}'/>`;

  if (fit.lines.length) {
    const step = fit.fontSize * fit.lineHeight;
    const top = y + boxH / 2 - ((fit.lines.length - 1) * step) / 2;
    // Clipped as well as fitted, matching the canvas: a box too small for the
    // smallest type stops at its own edge rather than writing over the image.
    const clipId = `c${s.id.replace(/[^a-zA-Z0-9]/g, "")}`;
    out +=
      `<clipPath id='${clipId}'><rect x='${n(x)}' y='${n(y)}' width='${n(boxW)}' height='${n(boxH)}'/></clipPath>` +
      `<text clip-path='url(#${clipId})' x='${n(x + boxW / 2)}' y='${n(top)}'` +
      ` font-family='${esc(FIT_FONT_FAMILY)}' font-size='${n(fit.fontSize)}' font-weight='700'` +
      ` fill='${esc(color)}' text-anchor='middle' dominant-baseline='central'>` +
      fit.lines
        .map(
          (line, i) =>
            `<tspan x='${n(x + boxW / 2)}' y='${n(top + i * step)}'>${esc(line)}</tspan>`
        )
        .join("") +
      `</text>`;
  }
  return out;
}



/**
 * The question written across a covered mask.
 *
 * Mirrors drawPromptText on the canvas path: same fitter, same weight, same
 * white on a dark halo. Canvas used a shadow, which SVG has no cheap
 * equivalent for, so the legibility comes from a stroke painted underneath
 * the fill — the same trick, one element instead of a filter.
 */
export function promptTextSvg(
  s: OcclusionShape,
  W: number,
  H: number,
  measure: MeasureText = approximateMeasure
): string {
  const text = s.label?.trim();
  if (!text) return "";
  const boxX = s.x * W;
  const boxY = s.y * H;
  const boxW = s.w * W;
  const boxH = s.h * H;
  const padding = Math.max(Math.min(boxW, boxH) * 0.08, 4);
  const fit = fitText(text, boxW, boxH, measure, {
    max: Math.max(boxH * 0.45, 10),
    padding,
  });
  if (!fit.lines.length) return "";

  const step = fit.fontSize * fit.lineHeight;
  const top = boxY + boxH / 2 - ((fit.lines.length - 1) * step) / 2;
  const clipId = `p${s.id.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    `<clipPath id='${clipId}'><rect x='${n(boxX)}' y='${n(boxY)}' width='${n(boxW)}' height='${n(boxH)}'/></clipPath>` +
    `<text clip-path='url(#${clipId})' x='${n(boxX + boxW / 2)}' y='${n(top)}'` +
    ` font-family='${esc(FIT_FONT_FAMILY)}' font-size='${n(fit.fontSize)}' font-weight='600'` +
    ` fill='#ffffff' stroke='rgba(0,0,0,0.6)' stroke-width='${n(Math.max(fit.fontSize * 0.12, 1))}'` +
    ` paint-order='stroke' stroke-linejoin='round'` +
    ` text-anchor='middle' dominant-baseline='central'>` +
    fit.lines
      .map(
        (line, i) =>
          `<tspan x='${n(boxX + boxW / 2)}' y='${n(top + i * step)}'>${esc(line)}</tspan>`
      )
      .join("") +
    `</text>`
  );
}

export interface OverlayOptions {
  /** masks and covers painted solid over the image */
  fills: OcclusionShape[];
  /** annotations drawn on top, never hidden */
  annotations: OcclusionShape[];
  width: number;
  height: number;
  /** canvas-backed at export time so wrapping matches the screen */
  measure?: MeasureText;
}

/**
 * The overlay for one card, as a standalone <svg> element.
 *
 * Sized in the image's own pixel space via viewBox and stretched to whatever
 * width the card is shown at, so the same overlay is correct on a phone and a
 * desktop without knowing either.
 */
export function occlusionOverlaySvg(opts: OverlayOptions): string {
  const { fills, annotations, width: W, height: H, measure } = opts;
  const body =
    fills.map((s) => fillShapeSvg(s, W, H)).join("") +
    // Prompts go after every fill, so a mask overlapping another can't bury
    // the question written on it.
    fills
      .filter((s) => s.textPrompt)
      .map((s) => promptTextSvg(s, W, H, measure))
      .join("") +
    annotations.map((s) => annotationSvg(s, W, H, measure)).join("");
  if (!body) return "";
  return (
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${n(W)} ${n(H)}'` +
    ` preserveAspectRatio='none'` +
    ` style='position:absolute;top:0;left:0;width:100%;height:100%'>${body}</svg>`
  );
}

/**
 * The image plus its overlay, as the HTML that goes in an Anki field.
 *
 * inline-block with a relative position is what lets the SVG sit exactly over
 * the picture at any size; max-width keeps a wide slide inside a phone screen.
 * All one line, because the field is written into a tab-separated file.
 */
export function occlusionCardHtml(imageName: string, svg: string): string {
  return (
    `<div style='position:relative;display:inline-block;max-width:100%'>` +
    `<img src='${esc(imageName)}' style='display:block;max-width:100%;height:auto'>` +
    svg +
    `</div>`
  );
}
