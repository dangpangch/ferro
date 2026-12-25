// Shared download/cache helpers for the font subset builders.
import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { path7za } = require("7zip-bin");

export const statIfExists = async (file) => {
  try {
    return await fs.stat(file);
  } catch {
    return null;
  }
};

export const ensureArchive = async ({ url, archivePath }) => {
  const stat = await statIfExists(archivePath);
  if (stat && stat.size > 0) return;
  await fs.mkdir(path.dirname(archivePath), { recursive: true });
  console.log(`downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`download failed: ${response.status} ${response.statusText}`);
  const temporary = `${archivePath}.part`;
  await fs.writeFile(temporary, Buffer.from(await response.arrayBuffer()));
  await fs.rename(temporary, archivePath);
};

export const ensureExtracted = async ({ archivePath, extractPath, probe }) => {
  if (await statIfExists(probe)) return;
  await fs.mkdir(extractPath, { recursive: true });
  try {
    await fs.chmod(path7za, 0o755);
  } catch {}
  execFileSync(path7za, ["x", "-y", `-o${extractPath}`, archivePath], { stdio: "inherit" });
};
