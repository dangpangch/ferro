// Snapshot this site's own source for the About page code browser.
// Run automatically before `npm run dev` and `npm run build`.
import fs from "node:fs/promises";
import { execFileSync } from "node:child_process";

const rootFiles = [".gitignore", "LICENSE", "README.en.md", "README.md", "THIRD_PARTY_NOTICES.md", "go.mod", "hugo.yaml", "package.json", "theme.toml"];
const rootDirectories = ["archetypes", "assets", "content", "data", "exampleSite", "i18n", "layouts", "licenses", "scripts"];
const excludedPaths = new Set([
  "assets/site-code.json",
  "assets/css/main.min.css",
  "assets/vendor",
  "data/siteSource.json",
  "exampleSite/.hugo_build.lock",
  "exampleSite/public",
  "exampleSite/resources",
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

const nameOf = (path) => path.split("/").pop();

const isBinary = (path) => {
  const name = nameOf(path);
  return binaryExtensions.has(name.slice(name.lastIndexOf(".")).toLowerCase());
};

const languageFor = (path) => {
  const name = nameOf(path).toLowerCase();
  if (name === "dockerfile") return "dockerfile";
  if (name === "makefile") return "makefile";
  if (name === ".prettierrc") return "json";
  if (name === ".editorconfig") return "ini";
  const dot = name.lastIndexOf(".");
  return (dot >= 0 && languageByExtension[name.slice(dot)]) || "plaintext";
};

const sortEntries = (entries) =>
  entries.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

const entries = [];
for (const name of rootFiles) {
  try {
    await fs.access(name);
    entries.push({ name, kind: "file", path: name });
  } catch {}
}
for (const name of rootDirectories) {
  try {
    const stat = await fs.stat(name);
    if (stat.isDirectory()) entries.push({ name, kind: "dir", path: name });
  } catch {}
}
sortEntries(entries);

const files = {};
const warnings = [];

const visit = async (entry) => {
  if (entry.kind === "file") {
    const content = isBinary(entry.path)
      ? { binary: true }
      : { language: languageFor(entry.path), content: (await fs.readFile(entry.path, "utf8")).replace(/\r\n/g, "\n") };
    files[entry.path] = content;
    return { name: entry.name, kind: "file", icon: iconFor(entry.name), path: entry.path };
  }

  const absolute = entry.path.split("/");
  const children = [];
  const dirents = await fs.readdir(entry.path, { withFileTypes: true });
  for (const dirent of dirents) {
    const childPath = [...absolute, dirent.name].join("/");
    if (excludedPaths.has(childPath)) continue;
    if (dirent.isDirectory()) {
      children.push(await visit({ name: dirent.name, kind: "dir", path: childPath }));
    } else if (dirent.isFile()) {
      children.push(await visit({ name: dirent.name, kind: "file", path: childPath }));
    }
  }
  sortEntries(children);
  const realChildren = children.filter((child) => child.kind !== "dir" || child.children.length > 0);
  if (!realChildren.length) warnings.push(`empty directory skipped: ${entry.path}`);
  return { name: entry.name, kind: "dir", children: realChildren };
};

const tree = [];
for (const entry of entries) {
  tree.push(await visit(entry));
}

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

let branch = "local";
try {
  branch =
    execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { encoding: "utf8" }).trim() || "local";
  if (branch === "HEAD") branch = process.env.GITHUB_REF_NAME || "local";
} catch {}

const filecount = Object.keys(files).length;
await fs.mkdir("data", { recursive: true });
await fs.mkdir("assets", { recursive: true });
await fs.writeFile(
  "data/siteSource.json",
  `${JSON.stringify({ branch, filecount, tree }, null, 2)}\n`,
);
await fs.writeFile("assets/site-code.json", `${JSON.stringify({ files })}\n`);
for (const warning of warnings) console.warn(warning);
console.log(`snapshotted site source: ${filecount} files on ${branch}`);
