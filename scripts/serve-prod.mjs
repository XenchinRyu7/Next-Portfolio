/**
 * Local production-like preview for this Vercel SSR build.
 *
 * `astro preview` is not supported by @astrojs/vercel, and `astro dev` serves
 * unminified, unbundled modules with HMR (which makes Lighthouse numbers look
 * dramatically worse than production). Run `pnpm build` first, then this
 * script serves the built static assets with compression + the SSR function,
 * matching Vercel closely enough for local Lighthouse checks.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const staticDir = path.join(root, "dist", "client");
const serverEntry = path.join(
  root,
  ".vercel",
  "output",
  "functions",
  "_render.func",
  "dist",
  "server",
  "entry.mjs"
);

if (!fs.existsSync(serverEntry)) {
  console.error(
    "Production build not found. Run `pnpm build` before `pnpm preview:prod`."
  );
  process.exit(1);
}

const entry = await import(serverEntry);

const mime = {
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

const compressible = (type) =>
  /^(text\/|application\/(javascript|json|xml)|image\/svg)/.test(type);

const staticCache = new Map();

function loadStaticFile(filePath, ext) {
  let cached = staticCache.get(filePath);
  if (!cached) {
    const raw = fs.readFileSync(filePath);
    const type = mime[ext] || "application/octet-stream";
    const headers = { "content-type": type };
    const compress = compressible(type);
    if (compress) {
      headers["vary"] = "Accept-Encoding";
    }
    cached = { raw, type, compress, br: null, gzip: null };
    staticCache.set(filePath, cached);
  }
  return cached;
}

function encodePayload(buf, type, acceptEncoding) {
  const supportsBr = /\bbr\b/.test(acceptEncoding);
  const supportsGzip = /\bgzip\b/.test(acceptEncoding);
  if (supportsBr) {
    return {
      body: zlib.brotliCompressSync(buf, {
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
      }),
      encoding: "br",
    };
  }
  if (supportsGzip) {
    return { body: zlib.gzipSync(buf, { level: 6 }), encoding: "gzip" };
  }
  return { body: buf, encoding: "" };
}

const port = Number(process.env.PORT || 4321);

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || `localhost:${port}`;
    const url = new URL(req.url || "/", `http://${host}`);
    const acceptEncoding = String(req.headers["accept-encoding"] || "");

    const decodedPath = decodeURIComponent(url.pathname);
    const filePath = path.join(staticDir, decodedPath);
    if (
      filePath.startsWith(staticDir) &&
      fs.existsSync(filePath) &&
      fs.statSync(filePath).isFile()
    ) {
      const ext = path.extname(filePath).toLowerCase();
      const file = loadStaticFile(filePath, ext);
      const headers = {
        "content-type": file.type,
        "cache-control": url.pathname.startsWith("/_astro/")
          ? "public, max-age=31536000, immutable"
          : "public, max-age=0, must-revalidate",
      };
      if (file.compress) headers.vary = "Accept-Encoding";

      if (file.compress && (acceptEncoding.includes("br") || acceptEncoding.includes("gzip"))) {
        if (acceptEncoding.includes("br")) {
          if (!file.br) file.br = encodePayload(file.raw, file.type, "br").body;
          headers["content-encoding"] = "br";
          res.writeHead(200, headers);
          res.end(req.method === "HEAD" ? undefined : file.br);
        } else {
          if (!file.gzip) file.gzip = encodePayload(file.raw, file.type, "gzip").body;
          headers["content-encoding"] = "gzip";
          res.writeHead(200, headers);
          res.end(req.method === "HEAD" ? undefined : file.gzip);
        }
        return;
      }

      res.writeHead(200, headers);
      res.end(req.method === "HEAD" ? undefined : file.raw);
      return;
    }

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined) {
        headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
    }
    const request = new Request(url, {
      method: req.method,
      headers,
    });
    const response = await entry.default.fetch(request);
    const body = Buffer.from(await response.arrayBuffer());
    const outHeaders = {};
    response.headers.forEach((value, key) => {
      outHeaders[key] = value;
    });
    const contentType = outHeaders["content-type"] || "";
    if (compressible(contentType) && body.length > 1024) {
      const encoded = encodePayload(body, contentType, acceptEncoding);
      if (encoded.encoding) {
        outHeaders["content-encoding"] = encoded.encoding;
        outHeaders["vary"] = outHeaders["vary"]
          ? `${outHeaders["vary"]}, Accept-Encoding`
          : "Accept-Encoding";
        delete outHeaders["content-length"];
        res.writeHead(response.status, outHeaders);
        res.end(req.method === "HEAD" ? undefined : encoded.body);
        return;
      }
    }
    res.writeHead(response.status, outHeaders);
    res.end(req.method === "HEAD" ? undefined : body);
  } catch (error) {
    console.error(error);
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end(String(error));
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Production preview ready: http://127.0.0.1:${port}`);
});
