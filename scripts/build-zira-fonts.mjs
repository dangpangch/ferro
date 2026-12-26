// Build the Latin subsets of the Zira fonts used by this site.
// Run with: npm run build:zira-fonts
// The full WOFF2 archive is downloaded from the upstream GitHub release and
// cached under node_modules/.cache so repeated runs do not download it again.
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { ensureArchive, ensureExtracted, statIfExists } from "./font-cache.mjs";

const require = createRequire(import.meta.url);
const subsetFont = require("subset-font");

const VERSION = "0.1.0";
const ARCHIVE_NAME = "zira-woff2.zip";
const DOWNLOAD_URL = `https://github.com/dangpangch/zira-font/releases/download/v${VERSION}/${ARCHIVE_NAME}`;
const CACHE_DIR = path.join("node_modules", ".cache", "zira-fonts", VERSION);
const ARCHIVE_PATH = path.join(CACHE_DIR, ARCHIVE_NAME);
const EXTRACT_DIR = path.join(CACHE_DIR, "extracted");

const FAMILIES = [
  { dir: "serif", name: "ZiraSerif" },
  { dir: "sans", name: "ZiraSans" },
  { dir: "mono", name: "ZiraMono" },
];
const STYLES = ["Regular", "Bold", "Italic", "BoldItalic"];

// Zira covers Latin text; Chinese glyphs come from the separate Sarasa subset.
const SOURCE_DIRS = [
  "archetypes",
  "assets",
  "exampleSite/content",
  "exampleSite/data",
  ".dpch/content",
  ".dpch/data",
  "i18n",
  "layouts",
  "licenses",
  "scripts",
];
const SOURCE_FILES = [
  ".gitignore",
  "LICENSE",
  "README.md",
  "README.en.md",
  "THIRD_PARTY_NOTICES.md",
  "exampleSite/README.md",
  "exampleSite/go.mod",
  "exampleSite/hugo.yaml",
  ".dpch/hugo.yaml",
  "go.mod",
  "package.json",
  "theme.toml",
];
const SOURCE_FILE_SET = new Set(SOURCE_FILES);
const EXTENSIONS = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".toml",
  ".txt",
  ".yaml",
  ".yml",
]);
const EXCLUDED_PATHS = new Set([
  "assets/site-code.json",
  "assets/vendor",
  "data/siteSource.json",
  "exampleSite/.hugo_build.lock",
  "exampleSite/public",
  "exampleSite/resources",
]);
const EXTRA_RANGES = [
  [0x0020, 0x007e], // Basic Latin
  [0x00a0, 0x00ff], // Latin-1 Supplement
];

const collectFiles = async (target, files) => {
  if (EXCLUDED_PATHS.has(target.replaceAll("\\", "/"))) return;
  const stat = await statIfExists(target);
  if (!stat) return;
  if (stat.isDirectory()) {
    for (const name of await fs.readdir(target)) {
      await collectFiles(path.join(target, name), files);
    }
  } else if (
    EXTENSIONS.has(path.extname(target)) ||
    SOURCE_FILE_SET.has(target.replaceAll("\\", "/"))
  ) {
    files.push(target);
  }
};

const files = [];
for (const target of [...SOURCE_DIRS, ...SOURCE_FILES]) {
  await collectFiles(target, files);
}

const chars = new Set();
for (const file of files) {
  const text = await fs.readFile(file, "utf8");
  for (const char of text) {
    // Keep Latin and punctuation characters; CJK is handled by Sarasa.
    if (char.codePointAt(0) <= 0x2fff) chars.add(char);
  }
}
for (const [start, end] of EXTRA_RANGES) {
  for (let codePoint = start; codePoint <= end; codePoint += 1) {
    chars.add(String.fromCodePoint(codePoint));
  }
}
const sortedChars = [...chars].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
const subsetText = sortedChars.join("");

await ensureArchive({ url: DOWNLOAD_URL, archivePath: ARCHIVE_PATH });
await ensureExtracted({
  archivePath: ARCHIVE_PATH,
  extractPath: EXTRACT_DIR,
  probe: path.join(EXTRACT_DIR, "serif", "WOFF2", "ZiraSerif-Regular.woff2"),
});

await fs.mkdir(path.join("static", "fonts", "zira"), { recursive: true });
const outputs = [];
for (const family of FAMILIES) {
  for (const style of STYLES) {
    const name = `${family.name}-${style}`;
    const source = await fs.readFile(
      path.join(EXTRACT_DIR, family.dir, "WOFF2", `${name}.woff2`),
    );
    const output = await subsetFont(source, subsetText, { targetFormat: "woff2" });
    outputs.push({ file: path.join("static", "fonts", "zira", `${name}.woff2`), output });
  }
}

for (const { file, output } of outputs) {
  await fs.writeFile(file, output);
  console.log(`wrote ${file} (${(output.length / 1024).toFixed(1)} KB)`);
}
console.log(
  `wrote ${outputs.length} Zira subsets (${sortedChars.length} characters from ${files.length} files)`,
);
