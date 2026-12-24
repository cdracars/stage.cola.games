// Serves the exported site in `out/` the way GitHub Pages does: a folder
// address without its slash redirects, and a missing file gets the 404 page.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
const port = Number(process.argv[2]);

const types = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

async function find(pathname) {
  const file = path.join(root, pathname);
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  const info = await stat(file).catch(() => null);
  if (info?.isFile()) return { file };
  if (!info?.isDirectory()) return null;
  if (!pathname.endsWith("/")) return { redirect: true };
  const index = path.join(file, "index.html");
  return (await stat(index).catch(() => null)) ? { file: index } : null;
}

createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }

  const found = await find(pathname);
  if (found?.redirect) {
    response.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
    return;
  }

  const file = found?.file ?? path.join(root, "404.html");
  response.writeHead(found ? 200 : 404, {
    "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
  });
  response.end(await readFile(file).catch(() => "Not found"));
}).listen(port, "127.0.0.1");
