// Snapshot the Ferro repository for the example site's About code browser.
// Runs before the example site's dev/build flow; output files are ignored by git.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = path.join(root, "exampleSite");
const excludedPaths = new Set([
  "assets/css/main.min.css",
  "layouts/_partials/icon-sprite.html",
  "package-lock.json",
  "exampleSite/assets/site-code.json",
  "exampleSite/data/siteSource.json",
]);

const binaryExtensions = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".bmp", ".avif",
  ".woff", ".woff2", ".ttf", ".otf", ".eot",
  ".pdf", ".zip", ".gz", ".tar", ".tgz", ".mp4", ".mov", ".mp3", ".wav", ".ogg", ".webm",
  ".wasm", ".so", ".dll", ".dylib", ".exe", ".bin", ".pyc", ".class", ".jar",
]);

const languageByExtension = {
  ".go": "go", ".js": "javascript", ".mjs": "javascript", ".cjs": "javascript", ".jsx": "javascript",
  ".ts": "typescript", ".tsx": "typescript", ".mts": "typescript", ".cts": "typescript",
  ".json": "json", ".jsonc": "json", ".md": "markdown", ".mdx": "markdown",
  ".yml": "yaml", ".yaml": "yaml", ".toml": "ini", ".ini": "ini", ".cfg": "ini",
  ".css": "css", ".scss": "scss", ".less": "less",
  ".html": "xml", ".htm": "xml", ".xml": "xml", ".svg": "xml",
  ".sh": "bash", ".bash": "bash", ".zsh": "bash",
  ".sql": "sql", ".py": "python", ".rs": "rust",
  ".c": "c", ".h": "c", ".cc": "cpp", ".cpp": "cpp", ".hpp": "cpp",
  ".scm": "scheme", ".lisp": "lisp",
  ".txt": "plaintext", ".mod": "plaintext", ".sum": "plaintext", ".lock": "plaintext",
};

const iconFor = (name) => {
  const lower = name.toLowerCase();
  if (lower === "license" || /\.(md|mdx|txt)$/.test(lower)) return "file-text";
  if (/\.(go|ts|tsx|js|mjs|cjs|jsx|json|toml|ya?ml|css|scss|html|sh|scm|sql|rs)$/.test(lower)) return "code";
  return "file";
};

const nameOf = (filePath) => filePath.split("/").pop();

const isBinary = (filePath) => {
  const name = nameOf(filePath);
  return binaryExtensions.has(name.slice(name.lastIndexOf(".")).toLowerCase());
};

const languageFor = (filePath) => {
  const name = nameOf(filePath).toLowerCase();
  if (name === "dockerfile") return "dockerfile";
  if (name === "makefile") return "makefile";
  if (name === ".prettierrc") return "json";
  if (name === ".editorconfig") return "ini";
  const dot = name.lastIndexOf(".");
  return (dot >= 0 && languageByExtension[name.slice(dot)]) || "plaintext";
};

const sortEntries = (entries) =>
  entries.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

let tracked;
try {
  tracked = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
} catch (error) {
  console.error(`build-example-source: git ls-files failed: ${error.message}`);
  process.exit(1);
}

const filePaths = [];
for (const filePath of new Set(tracked.split("\0"))) {
  if (!filePath || excludedPaths.has(filePath)) continue;
  try {
    if ((await fs.stat(path.join(root, filePath))).isFile()) filePaths.push(filePath);
  } catch {}
}
filePaths.sort();

const rootNode = { children: new Map() };
for (const filePath of filePaths) {
  const parts = filePath.split("/");
  let dir = rootNode;
  for (let index = 0; index < parts.length - 1; index += 1) {
    const part = parts[index];
    let child = dir.children.get(part);
    if (!child) {
      child = { children: new Map() };
      dir.children.set(part, child);
    }
    dir = child;
  }
  dir.children.set(parts.at(-1), {
    name: parts.at(-1),
    kind: "file",
    icon: iconFor(parts.at(-1)),
    path: filePath,
  });
}

const toNode = (name, node) => {
  if (node.kind === "file") return node;
  return {
    name,
    kind: "dir",
    children: sortEntries(
      [...node.children.entries()].map(([childName, child]) => toNode(childName, child)),
    ),
  };
};

const tree = sortEntries(
  [...rootNode.children.entries()].map(([name, node]) => toNode(name, node)),
);

const countFiles = (nodes) =>
  nodes.reduce((count, node) => count + (node.kind === "dir" ? countFiles(node.children) : 1), 0);
const openLargestDirectory = (nodes) => {
  let best = null;
  let bestCount = -1;
  for (const node of nodes) {
    if (node.kind !== "dir") continue;
    const count = countFiles(node.children);
    if (count > bestCount) {
      best = node;
      bestCount = count;
    }
  }
  if (best) best.open = true;
};
openLargestDirectory(tree);

const files = {};
for (const filePath of filePaths) {
  if (isBinary(filePath)) {
    files[filePath] = { binary: true };
  } else {
    const content = (await fs.readFile(path.join(root, filePath), "utf8")).replace(/\r\n/g, "\n");
    files[filePath] = { language: languageFor(filePath), content };
  }
}

let readme = "";
try {
  readme = (await fs.readFile(path.join(root, "README.md"), "utf8")).replace(/\r\n/g, "\n");
} catch {}

let branch = "local";
try {
  branch =
    execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: root, encoding: "utf8" }).trim() ||
    "local";
  if (branch === "HEAD") branch = process.env.GITHUB_REF_NAME || "local";
} catch {}

const filecount = filePaths.length;
await fs.mkdir(path.join(site, "data"), { recursive: true });
await fs.mkdir(path.join(site, "assets"), { recursive: true });
await fs.writeFile(
  path.join(site, "data/siteSource.json"),
  `${JSON.stringify({ branch, filecount, readme, tree }, null, 2)}\n`,
);
await fs.writeFile(path.join(site, "assets/site-code.json"), `${JSON.stringify({ files })}\n`);
console.log(`snapshotted Ferro source: ${filecount} files on ${branch}`);
