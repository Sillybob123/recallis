import JSZip from "jszip";
import { ref, getBlob } from "firebase/storage";
import { storage } from "../firebase";
import type { Card, OcclusionSheet, OcclusionShape } from "../types";
import { serializeAnkiFile } from "./ankiTsv";
import {
  annotationsForCard,
  buildUnits,
  companionsFor,
  coversFor,
} from "./shapes";
import { EXPORT_QUALITY, exportDimensions } from "./exportImage";
import {
  occlusionCardHtml,
  occlusionOverlaySvg,
} from "./occlusionSvg";
import { canvasMeasure } from "./fitText";
import { formatTagString } from "./tags";

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image"));
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      "image/jpeg",
      EXPORT_QUALITY
    );
  });
}

function exportCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const { width, height } = exportDimensions(
    img.naturalWidth,
    img.naturalHeight
  );
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  warnings: string[];
}

/** One deck's contents, named by its full "A::B::C" path. */
export interface ExportDeckInput {
  name: string;
  cards: Card[];
  sheets: OcclusionSheet[];
}

/** The base picture, with nothing painted on it. */
async function bakeBase(img: HTMLImageElement): Promise<Blob> {
  const canvas = exportCanvas(img);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvasToBlob(canvas);
}

/**
 * Exports one or more decks as a zip containing a single Anki-importable .txt
 * in the same header-directive format Anki itself exports:
 *
 *   #separator:tab
 *   #html:true
 *   #notetype column:1
 *   #deck column:2
 *   Cloze<TAB>DeckName<TAB>{{c1::...}} text<TAB>extra
 *   Basic<TAB>DeckName<TAB>front<TAB>back
 *
 * Anki reads the notetype/deck columns natively, so one import maps every row
 * to the right note type and deck automatically.
 *
 * Several decks rather than one because a deck imported from Anki arrives as a
 * tree — "Anatomy", "Anatomy::Thorax", "Anatomy::Abdomen" — and the cards
 * usually sit in the leaves. Exporting only the deck you clicked produced an
 * empty file, or no file at all when the row you clicked was a grouping level
 * with no deck of its own. Each row carries its own deck path, so Anki
 * rebuilds the same tree on the way back in.
 */
export async function exportDecksToAnki(
  decks: ExportDeckInput[],
  rootName?: string
): Promise<ExportResult> {
  const zip = new JSZip();
  const media = zip.folder("media")!;
  const warnings: string[] = [];
  const rows: string[][] = [];
  // One canvas for every text measurement in the export, so the wrapping in
  // an exported card matches the wrapping on screen.
  const measure = canvasMeasure(600);

  let mediaCount = 0;
  let cardCount = 0;

  for (const entry of decks) {
    const deckName = entry.name;
    for (const card of entry.cards) {
      const tags = formatTagString(card.tags);
      if (card.data.type === "basic") {
        rows.push(["Basic", deckName, card.data.front, card.data.back, tags]);
      } else {
        rows.push(["Cloze", deckName, card.data.text, card.data.extra ?? "", tags]);
      }
      cardCount++;
    }

    for (const sheet of entry.sheets) {
      if (buildUnits(sheet.shapes).length === 0) continue;
      try {
        const blob = await getBlob(ref(storage, sheet.imagePath));
        const img = await loadImageFromBlob(blob);
        const { width: W, height: H } = exportDimensions(
          img.naturalWidth,
          img.naturalHeight
        );

        // One picture for the whole sheet. Every card points at this same
        // file and differs only in the overlay drawn on top of it, which is
        // the entire reason an export now fits on a phone.
        const baseName = `occ_${sheet.id}.jpg`;
        media.file(baseName, await bakeBase(img));
        mediaCount++;

        const shapeById = new Map(sheet.shapes.map((s) => [s.id, s]));
        for (const unit of buildUnits(sheet.shapes)) {
          const unitShapes = unit.shapeIds
            .map((id) => shapeById.get(id))
            .filter((s): s is OcclusionShape => Boolean(s));
          // On a text-box mask the label is the prompt drawn onto the mask
          // already — echoing it above the answer looks like a stray caption.
          const answerLabel = unitShapes.some((s) => s.textPrompt)
            ? ""
            : unit.label ?? "";
          // This unit's masks, plus any companion that exists to stop this
          // particular card giving itself away. Deliberately not every mask,
          // even on a hide-all sheet: with them all painted the same colour
          // the card can't say which one it is asking about.
          const companions = companionsFor(sheet.shapes, unit.shapeIds);
          const covers = coversFor(sheet.shapes, unit.shapeIds);

          const qSvg = occlusionOverlaySvg({
            fills: [
              ...unitShapes,
              ...sheet.shapes.filter((s) => companions.has(s.id)),
              ...covers,
            ],
            annotations: annotationsForCard(sheet.shapes, {
              revealed: false,
              unitShapeIds: unit.shapeIds,
            }),
            width: W,
            height: H,
            measure,
          });
          // The answer lifts the masks and keeps the covers, exactly as the
          // baked answer image used to.
          const aSvg = occlusionOverlaySvg({
            fills: covers,
            annotations: annotationsForCard(sheet.shapes, {
              revealed: true,
              unitShapeIds: unit.shapeIds,
            }),
            width: W,
            height: H,
            measure,
          });

          rows.push([
            "Basic",
            deckName,
            occlusionCardHtml(baseName, qSvg),
            `${answerLabel ? `<b>${answerLabel}</b><br>` : ""}${occlusionCardHtml(baseName, aSvg)}`,
            formatTagString(sheet.tags),
          ]);
          cardCount++;
        }
      } catch {
        warnings.push(
          `Could not export images for sheet "${sheet.title}" — your Firebase Storage bucket likely needs CORS configured (see README). It was skipped in this export.`
        );
      }
    }
  }

  const txt = serializeAnkiFile(rows, {
    notetypeColumn: 1,
    deckColumn: 2,
    // Fields are columns 3-4; tags ride in column 5 so Anki restores them.
    tagsColumn: 5,
    html: true,
  });
  const base = rootName || decks[0]?.name || "deck";
  const safeName =
    base.replace(/::/g, " - ").replace(/[^a-z0-9 _·-]/gi, "").trim() || "deck";
  zip.file(`${safeName}.txt`, txt);

  const deckList = decks
    .filter((d) => d.cards.length > 0 || d.sheets.length > 0)
    .map((d) => `  - ${d.name}`)
    .join("\n");

  zip.file(
    "HOW TO IMPORT INTO ANKI.txt",
    `Exported from Recallis — "${base}"
${new Date().toString()}

${cardCount} note${cardCount === 1 ? "" : "s"} across ${decks.length} deck${decks.length === 1 ? "" : "s"}:
${deckList || "  (none)"}

HOW TO IMPORT
1. ${mediaCount > 0 ? `Copy every file inside the "media" folder into your Anki collection.media folder (in Anki: Tools > Check Media... shows the folder path).` : "This export has no media files — skip straight to step 2."}
2. In Anki: File > Import, choose "${safeName}.txt".
3. Anki reads the built-in header lines automatically: the note type column
   and deck column are already mapped, HTML is enabled, separator is Tab.
   Just confirm and click Import.
4. Cloze rows use Anki's native {{c1::...}} syntax and import into the
   built-in Cloze note type, working exactly like cards made in Anki itself.
5. Sub-decks are recreated from the deck column, so the tree you had here is
   the tree you get back.

ABOUT THE IMAGE OCCLUSION CARDS
Each sheet ships one picture. The masks are drawn over it as SVG inside the
note itself, so twenty masks cost one image rather than twenty-one — which is
what keeps this small enough to sync to a phone. Nothing extra is needed to
read them; Anki renders it on desktop, AnkiMobile and AnkiDroid alike.

${warnings.length ? "WARNINGS:\n" + warnings.join("\n") : "No warnings — everything exported cleanly."}
`
  );

  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: `${safeName}-anki-export.zip`, warnings };
}

/** A single deck, for callers that have only one. */
export async function exportDeckToAnki(
  deckName: string,
  cards: Card[],
  sheets: OcclusionSheet[]
): Promise<ExportResult> {
  return exportDecksToAnki([{ name: deckName, cards, sheets }], deckName);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
