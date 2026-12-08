/**
 * Builds the offline, single-file copy of the Drugs & Bugs page.
 *
 * public/drugs/ is the source of truth: index.html + drugs.css + the three
 * scripts, which is what ships at recallis.org/drugs. This inlines them back
 * into one self-contained .html that works from a Finder double-click with no
 * server and no network - useful on a laptop in a lecture hall, and the form
 * the file has always taken on disk.
 *
 * The point is that the two can never drift: the offline copy is generated,
 * never hand-edited. Edit public/drugs/ and re-run this.
 *
 *   node scripts/build-drugs-standalone.mjs ~/path/to/drugs-bugs.html
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "drugs");
const out = process.argv[2];
if (!out) {
  console.error("usage: node scripts/build-drugs-standalone.mjs <outfile.html>");
  process.exit(1);
}
const read = f => readFileSync(join(SRC, f), "utf8");

let html = read("index.html");

/* The CSP and the font preconnects are for the hosted copy. A file:// page has
   no origin for 'self' to match, so leaving the policy in would block its own
   scripts; and the webfont cannot load offline anyway - the stack falls back to
   the system UI font, which is what the page was designed against. */
html = html
  .replace(/<meta http-equiv="Content-Security-Policy"[\s\S]*?>\n/, "")
  .replace(/<link rel="preconnect"[^>]*>\n/g, "")
  .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n/, "")
  .replace(/<link rel="icon"[^>]*>\n/g, "")
  .replace(/<link rel="apple-touch-icon"[^>]*>\n/g, "")
  .replace('<link rel="stylesheet" href="./drugs.css">', () => `<style>\n${read("drugs.css")}\n</style>`);

/* The replacement is a FUNCTION, not a string, and that is load-bearing. With a
   string, replace() interprets $ patterns in it - and this code is full of them:
   `$$` is the page's querySelectorAll helper and means "a literal $" to replace(),
   while `$'` would splice in the rest of the document. Inlining with a string
   silently corrupted every $$ in the file and duplicated the remaining script
   tags. A function replacement is handed the text verbatim. */
for (const f of ["data.js", "app.js", "practice.js"]) {
  html = html.replace(`<script src="./${f}"></script>`, () => `<script>\n${read(f)}\n</script>`);
}

for (const leftover of [/<link rel="stylesheet"/, /<script src="\.\//]) {
  if (leftover.test(html)) throw new Error(`an external reference survived inlining: ${leftover}`);
}

writeFileSync(out, html);
console.log(`${out}  ${(html.length / 1024).toFixed(0)} KB`);
