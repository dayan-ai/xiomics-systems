import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.env.STATIC_DIR ?? "out");
const port = Number(process.env.PORT ?? 3001);
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

async function resolveFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    // A malformed escape such as "/%E0%A4%A" used to throw inside the async handler and kill the server.
    return null;
  }
  const clean = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const target = resolve(join(root, clean));
  if (!target.startsWith(root)) return null;

  const info = await stat(target).catch(() => null);
  if (info?.isDirectory()) return resolveFile(join(pathname, "index.html"));
  if (info?.isFile()) return target;

  if (!extname(target)) {
    const html = `${target}.html`;
    const htmlInfo = await stat(html).catch(() => null);
    if (htmlInfo?.isFile()) return html;
  }

  return null;
}

// Applies the export's Cloudflare-style _headers file, so local QA runs with the same security headers (CSP
// included) as production. Supports exact paths and "*" splats; repeated headers are joined with commas.
async function loadHeaderRules() {
  const text = await readFile(join(root, "_headers"), "utf8").catch(() => "");
  const rules = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      const pattern = new RegExp(`^${line.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
      rules.push({ pattern, headers: [] });
    } else if (rules.length) {
      const index = line.indexOf(":");
      if (index > 0) rules.at(-1).headers.push([line.slice(0, index).trim(), line.slice(index + 1).trim()]);
    }
  }
  return rules;
}
const headerRules = await loadHeaderRules();

function headersFor(pathname) {
  const merged = {};
  for (const rule of headerRules) {
    if (!rule.pattern.test(pathname)) continue;
    for (const [name, value] of rule.headers) merged[name] = merged[name] ? `${merged[name]}, ${value}` : value;
  }
  return merged;
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  const file = await resolveFile(url.pathname);

  if (!file) {
    const notFound = await readFile(join(root, "404.html")).catch(() => null);
    response.writeHead(404, { ...headersFor(url.pathname), "Content-Type": "text/html; charset=utf-8" });
    response.end(notFound ?? "Not found");
    return;
  }

  const body = await readFile(file);
  const extension = extname(file);
  const cache = url.pathname.startsWith("/_next/static/")
    ? "public, max-age=31536000, immutable"
    : "no-cache";

  response.writeHead(200, {
    "Cache-Control": cache,
    ...headersFor(url.pathname),
    "Content-Type": types[extension] ?? "application/octet-stream",
  });
  response.end(body);
});

// Loopback by default so the local preview is not exposed to the network. Set HOST to override.
const host = process.env.HOST ?? "127.0.0.1";

server.listen(port, host, () => {
  console.log(`Static preview: http://${host}:${port}`);
});
