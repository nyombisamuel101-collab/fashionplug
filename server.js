const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const adminEmail = process.env.ADMIN_EMAIL || "fashionplug@gmail.com";
const adminPassword = process.env.ADMIN_PASSWORD;
const sessions = new Map();

if (!adminPassword) {
  console.error("ADMIN_PASSWORD environment variable is required.");
  process.exit(1);
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml"
};

function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 10000) {
        reject(new Error("Request too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function secureEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function sessionFromRequest(req) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\s*)fp_admin=([^;]+)/);
  if (!match) return null;
  return sessions.get(decodeURIComponent(match[1])) ? match[1] : null;
}

function setSession(res) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, Date.now());
  res.setHeader("Set-Cookie", `fp_admin=${token}; HttpOnly; Path=/; SameSite=Strict${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/api/admin/session") {
    return sendJson(res, 200, { authenticated: Boolean(sessionFromRequest(req)) });
  }

  if (req.method === "POST" && url.pathname === "/api/admin/login") {
    try {
      const body = JSON.parse(await readBody(req));
      const emailMatches = secureEqual(body.email || "", adminEmail);
      const passwordMatches = secureEqual(body.password || "", adminPassword);
      if (!emailMatches || !passwordMatches) {
        await new Promise(resolve => setTimeout(resolve, 250));
        return sendJson(res, 401, { error: "Wrong login" });
      }
      setSession(res);
      return sendJson(res, 200, { authenticated: true });
    } catch {
      return sendJson(res, 400, { error: "Invalid request" });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/admin/logout") {
    const token = sessionFromRequest(req);
    if (token) sessions.delete(token);
    res.setHeader("Set-Cookie", "fp_admin=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict");
    return sendJson(res, 200, { authenticated: false });
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.resolve(root, "." + requestedPath);
  if (!filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream" });
    res.end(req.method === "HEAD" ? undefined : data);
  });
});

server.listen(port, () => console.log(`THE FASHION PLUG running at http://localhost:${port}`));
