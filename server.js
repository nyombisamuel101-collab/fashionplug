const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const adminEmail = process.env.ADMIN_EMAIL || "fashionplug@gmail.com";
const adminPassword = process.env.ADMIN_PASSWORD;
const sessions = new Map();
const dataDir = path.join(root, "data");
const productsFile = path.join(dataDir, "products.json");

if (!adminPassword) {
  console.error("ADMIN_PASSWORD environment variable is required.");
  process.exit(1);
}

fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(productsFile)) fs.writeFileSync(productsFile, "[]\n");

let pg;
let pool;
if (process.env.DATABASE_URL) {
  ({ Pool: pg } = require("pg"));
  pool = new pg({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
}

async function initStore() {
  if (!pool) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS products (
    id BIGINT PRIMARY KEY,
    data JSONB NOT NULL
  )`);
  const existing = await pool.query("SELECT COUNT(*) FROM products");
  if (Number(existing.rows[0].count) === 0) {
    const seed = JSON.parse(fs.readFileSync(productsFile, "utf8"));
    for (const product of seed) {
      await pool.query("INSERT INTO products (id, data) VALUES ($1, $2::jsonb)", [product.id, JSON.stringify(product)]);
    }
  }
}

async function getProducts() {
  if (pool) {
    const result = await pool.query("SELECT data FROM products ORDER BY (data->>'id')::bigint DESC");
    return result.rows.map(row => row.data);
  }
  return JSON.parse(fs.readFileSync(productsFile, "utf8"));
}

async function saveProduct(product) {
  if (pool) {
    await pool.query(
      `INSERT INTO products (id, data) VALUES ($1, $2::jsonb)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [product.id, JSON.stringify(product)]
    );
  } else {
    const products = await getProducts();
    const index = products.findIndex(item => String(item.id) === String(product.id));
    if (index >= 0) products[index] = product;
    else products.unshift(product);
    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
  }
}

async function deleteProduct(id) {
  if (pool) await pool.query("DELETE FROM products WHERE id = $1", [id]);
  else {
    const products = (await getProducts()).filter(item => String(item.id) !== String(id));
    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
  }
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
      if (body.length > 100000) reject(new Error("Request too large"));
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
  return sessions.has(decodeURIComponent(match[1])) ? decodeURIComponent(match[1]) : null;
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
      if (!secureEqual(body.email || "", adminEmail) || !secureEqual(body.password || "", adminPassword)) {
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

  if (req.method === "GET" && url.pathname === "/api/products") {
    try { return sendJson(res, 200, await getProducts()); }
    catch (error) { return sendJson(res, 500, { error: "Could not load products" }); }
  }

  if ((req.method === "POST" || req.method === "PUT") && url.pathname === "/api/products") {
    if (!sessionFromRequest(req)) return sendJson(res, 401, { error: "Admin login required" });
    try {
      const product = JSON.parse(await readBody(req));
      if (!product.id || !product.name) return sendJson(res, 400, { error: "Invalid product" });
      await saveProduct(product);
      return sendJson(res, 200, product);
    } catch {
      return sendJson(res, 400, { error: "Invalid request" });
    }
  }

  const deleteMatch = url.pathname.match(/^\/api\/products\/([^/]+)$/);
  if (req.method === "DELETE" && deleteMatch) {
    if (!sessionFromRequest(req)) return sendJson(res, 401, { error: "Admin login required" });
    await deleteProduct(decodeURIComponent(deleteMatch[1]));
    return sendJson(res, 200, { deleted: true });
  }

  if (req.method !== "GET" && req.method !== "HEAD") return sendJson(res, 405, { error: "Method not allowed" });

  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.resolve(root, "." + requestedPath);
  if (!filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  fs.readFile(filePath, (error, data) => {
    if (error) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream" });
    res.end(req.method === "HEAD" ? undefined : data);
  });
});

initStore().then(() => server.listen(port, () => console.log(`THE FASHION PLUG running at http://localhost:${port}`))).catch(error => {
  console.error(error);
  process.exit(1);
});
