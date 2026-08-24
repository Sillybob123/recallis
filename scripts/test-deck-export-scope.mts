// What "export this deck" has to mean.
//
// A deck imported from Anki does not arrive as one deck. Anki's tree lives in
// the names, so a package with "Anatomy", "Anatomy::Thorax" and
// "Anatomy::Abdomen" becomes three decks here, and the cards are almost always
// in the leaves. Exporting only the deck that was clicked therefore produced an
// empty file — and when the row clicked was a grouping level with no deck of
// its own, nothing happened at all. Both read as "I'm not allowed to export
// decks I imported".
//
// The prefix test is the part worth pinning: "Anatomy" owns "Anatomy::Thorax"
// but must not swallow "Anatomy II", which a bare startsWith would.
import { decksUnder, normalizeDeckPath } from "../src/lib/deckPath";
import type { Deck } from "../src/types";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const deck = (name: string): Deck =>
  ({ id: name, name, description: "", color: "#000", createdAt: 0 }) as unknown as Deck;

const decks = [
  deck("Anatomy"),
  deck("Anatomy::Thorax"),
  deck("Anatomy::Thorax::Pleura"),
  deck("Anatomy::Abdomen"),
  deck("Anatomy II"),
  deck("Anatomy II::Pelvis"),
  deck("Physiology"),
];
const names = (ds: Deck[]) => ds.map((d) => normalizeDeckPath(d.name)).sort();

console.log("exporting a branch:");
{
  const under = names(decksUnder(decks, "Anatomy"));
  check(
    "takes the deck itself",
    under.includes("Anatomy"),
    "the root is part of its own branch"
  );
  check("and its children", under.includes("Anatomy::Thorax"));
  check(
    "and their children, however deep",
    under.includes("Anatomy::Thorax::Pleura"),
    "the tree has no depth limit"
  );
  check("and its siblings' subtrees", under.includes("Anatomy::Abdomen"));
  check("four decks in all", under.length === 4, under.join(", "));
}

console.log("\nand nothing it doesn't own:");
{
  const under = names(decksUnder(decks, "Anatomy"));
  check(
    "a deck that merely starts with the same letters is not in it",
    !under.includes("Anatomy II"),
    "the classic bare-startsWith bug"
  );
  check("nor that deck's children", !under.includes("Anatomy II::Pelvis"));
  check("nor an unrelated deck", !under.includes("Physiology"));
}

console.log("\na leaf is its own branch:");
{
  const under = names(decksUnder(decks, "Anatomy::Thorax"));
  check("it includes itself", under.includes("Anatomy::Thorax"));
  check("and what is under it", under.includes("Anatomy::Thorax::Pleura"));
  check("but not its parent", !under.includes("Anatomy"), "export is downward");
  check("nor its siblings", !under.includes("Anatomy::Abdomen"));
}

console.log("\nedges:");
{
  check("an unknown deck yields nothing", decksUnder(decks, "Nope").length === 0);
  check("an empty path yields nothing", decksUnder(decks, "").length === 0);
  check("no decks at all yields nothing", decksUnder([], "Anatomy").length === 0);
  // The older " · " separator is still in stored names; it must not split a
  // branch in two.
  const legacy = [deck("Anatomy · Thorax"), deck("Anatomy")];
  check(
    "the older separator is understood",
    names(decksUnder(legacy, "Anatomy")).includes("Anatomy::Thorax"),
    "decks saved before '::' still export with their parent"
  );
}

console.log(failures === 0 ? "\nAll cases passed." : `\n${failures} failing.`);
process.exit(failures === 0 ? 0 : 1);
