// Post-build step for the static export (`output: "export"`). Run by `npm run build` right after `next build`.
//
// Why it exists: Next.js (Turbopack) writes each route's segment prefetch payloads as nested folders, e.g.
//   out/privacy/__next.privacy/__PAGE__.txt
//   out/services/ai-voice-agents/__next.services/$d$slug/__PAGE__.txt
// but the browser requests the same payloads with dots instead of folder separators, e.g.
//   out/privacy/__next.privacy.__PAGE__.txt
//   out/services/ai-voice-agents/__next.services.$d$slug.__PAGE__.txt
// A plain static host answers those requests with 404 (console errors and failed prefetches; navigation still
// works, but only through a full page load). This script adds the dotted copies next to the nested ones.
//
// It is safe to run repeatedly: aliases that already exist are left alone. It exits with a non-zero code if any
// alias is still missing afterwards, so a broken export cannot pass unnoticed. If a future Next.js writes the
// dotted names itself, there will be nothing to copy and the script simply reports that.

import { copyFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";

const ROOT = "out";
const SEGMENT_FOLDER_PREFIX = "__next.";
const ASSET_FOLDER = "_next";

async function exists(path) {
  return stat(path).then(
    () => true,
    () => false,
  );
}

// Finds every "__next.<segment>" folder in the export (not descending into them, and skipping the _next assets).
async function findSegmentFolders(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === ASSET_FOLDER) continue;
    const path = join(dir, entry.name);
    if (entry.name.startsWith(SEGMENT_FOLDER_PREFIX)) {
      found.push({ parent: dir, name: entry.name, path });
    } else {
      found.push(...(await findSegmentFolders(path)));
    }
  }
  return found;
}

// Lists every .txt payload below a segment folder, at any depth, with the folder names leading to it.
async function listPayloads(folder, trail = []) {
  const found = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      found.push(...(await listPayloads(join(folder, entry.name), [...trail, entry.name])));
    } else if (entry.name.endsWith(".txt")) {
      found.push({ trail, file: entry.name });
    }
  }
  return found;
}

if (!(await exists(ROOT))) {
  console.error(`postbuild: "${ROOT}" was not found. Run "next build" first.`);
  process.exit(1);
}

const plan = [];
for (const folder of await findSegmentFolders(ROOT)) {
  for (const { trail, file } of await listPayloads(folder.path)) {
    plan.push({
      source: join(folder.path, ...trail, file),
      alias: join(folder.parent, `${[folder.name, ...trail].join(".")}.${file}`),
    });
  }
}

let created = 0;
for (const { source, alias } of plan) {
  if (await exists(alias)) continue;
  await copyFile(source, alias);
  created += 1;
}

const missing = [];
for (const { alias } of plan) {
  if (!(await exists(alias))) missing.push(alias);
}

if (missing.length > 0) {
  console.error(`postbuild: ${missing.length} segment alias file(s) are still missing:`);
  for (const alias of missing) console.error(`  ${alias}`);
  process.exit(1);
}

console.log(
  plan.length === 0
    ? "postbuild: no nested segment folders found, nothing to alias."
    : `postbuild: segment aliases verified (${plan.length} payloads, ${created} created, ${plan.length - created} already present).`,
);
