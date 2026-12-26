const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.argv[2] || 8082);
const ROOT = path.resolve(process.argv[3] || __dirname);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
  try {
    const cleanUrl = decodeURIComponent((req.url || "/").split("?")[0]);
    if (cleanUrl === "/api/backgrounds") {
      const bgDir = path.join(ROOT, "assets", "backgrounds");
      fs.readdir(bgDir, (err, files) => {
        if (err) {
          res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
          return res.end("[]");
        }
        const exts = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
        const imgs = files.filter((f) => exts.has(path.extname(f).toLowerCase()));
        const nat = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
        const gemini = imgs.filter((f) => f.toLowerCase().startsWith("gemini")).sort(nat);
        const other = imgs.filter((f) => !f.toLowerCase().startsWith("gemini")).sort(nat);
        const list = [...gemini, ...other].map((f) => "assets/backgrounds/" + f);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        return res.end(JSON.stringify(list));
      });
      return;
    }
    const rel = cleanUrl === "/" ? "/index.html" : cleanUrl;
    const filePath = path.resolve(ROOT, "." + rel);
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404);
        return res.end("Not Found");
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Content-Length": stat.size,
        "Cache-Control": "no-store",
      });
      fs.createReadStream(filePath).pipe(res);
    });
  } catch (e) {
    res.writeHead(500);
    res.end("Server Error");
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Kalaland server running at http://127.0.0.1:${PORT}/ (${ROOT})`);
});
