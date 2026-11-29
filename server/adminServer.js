import { createServer } from "node:http";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SESSION_TTL_MS = 20 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 6;
const sessions = new Map();
const attempts = new Map();

function configuredHash(value = process.env.ZERO_ADMIN_PASSWORD_HASH || "") {
  const match = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/i.exec(value);
  return match ? { salt: Buffer.from(match[1], "hex"), hash: Buffer.from(match[2], "hex") } : null;
}

function secureCookie(req) {
  return process.env.ZERO_ADMIN_COOKIE_SECURE !== "false" || req.headers["x-forwarded-proto"] === "https";
}

function json(res, status, value, extraHeaders = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", ...extraHeaders });
  res.end(JSON.stringify(value));
}

function readBody(req, limit = 4096) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > limit) { reject(new Error("Body too large")); req.destroy(); }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(raw || "{}")); } catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function cookieValue(req, name) {
  const cookies = req.headers.cookie || "";
  for (const entry of cookies.split(";")) {
    const [key, ...value] = entry.trim().split("=");
    if (key === name) return value.join("=");
  }
  return "";
}

function adminCookiePath(req) {
  const pathname = new URL(req.url, "http://localhost").pathname;
  return pathname.match(/^(.*\/api\/admin)(?:\/|$)/)?.[1] || "/api/admin";
}

function sessionFor(req) {
  const token = cookieValue(req, "zero_admin_session");
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expires <= Date.now()) { sessions.delete(token); return null; }
  session.expires = Date.now() + SESSION_TTL_MS;
  return { token, session };
}

function checkOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (!origin || !host) return false;
  const protocol = req.headers["x-forwarded-proto"]?.split(",")[0].trim() || "http";
  return origin === `${protocol}://${host}`;
}

function validCommand(action, payload) {
  if (typeof action !== "string" || !payload || typeof payload !== "object" || Array.isArray(payload)) return false;
  if (["player.speed_up", "player.speed_down", "player.spawn", "player.invincible", "world.effects", "debug.enabled", "debug.collision", "debug.objects", "debug.fps"].includes(action)) return true;
  if (action === "player.teleport") return Number.isFinite(payload.x) && Number.isFinite(payload.y) && Math.abs(payload.x) <= 100000 && Math.abs(payload.y) <= 100000;
  if (["inventory.add", "inventory.remove"].includes(action)) return /^[a-z0-9_-]{1,64}$/.test(payload.itemId || "") && Number.isInteger(payload.amount) && payload.amount >= 1 && payload.amount <= 999;
  if (action === "inventory.unlock") return true;
  if (action === "world.time") return Number.isFinite(payload.time) && payload.time >= 0 && payload.time <= 17999;
  if (action === "world.time_rate") return Number.isFinite(payload.rate) && payload.rate >= 0 && payload.rate <= 8;
  if (["world.region", "world.unlock"].includes(action)) return /^[a-z0-9-]{1,48}$/.test(payload.regionId || "");
  if (["quest.complete", "quest.unlock", "quest.reset"].includes(action)) return /^[a-z0-9_-]{1,64}$/.test(payload.questId || "");
  return false;
}

export function createAdminServer() {
  return createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname.split("/").filter(Boolean).slice(-2).join("/");
    if (!path.startsWith("admin/")) return json(res, 404, { message: "Not found" });
    const configured = configuredHash();
    if (path === "admin/status" && req.method === "GET") return json(res, 200, { authConfigured: Boolean(configured) });
    if (!configured) return json(res, 503, { message: "Admin authentication is not configured." });
    if (!["GET", "HEAD"].includes(req.method) && !checkOrigin(req)) return json(res, 403, { message: "Origin rejected." });

    if (path === "admin/session" && req.method === "POST") {
      const ip = req.socket.remoteAddress || "unknown";
      const now = Date.now();
      let rate = attempts.get(ip);
      if (!rate || now - rate.start > RATE_WINDOW_MS) { rate = { start: now, count: 0 }; attempts.set(ip, rate); }
      if (rate.count >= MAX_LOGIN_ATTEMPTS) return json(res, 429, { message: "Too many attempts. Try again later." });
      rate.count++;
      let body;
      try { body = await readBody(req, 2048); } catch { return json(res, 400, { message: "Invalid request." }); }
      if (typeof body.password !== "string" || body.password.length > 512) return json(res, 400, { message: "Invalid request." });
      const expected = configuredHash();
      const actual = scryptSync(body.password, expected.salt, expected.hash.length);
      const accepted = timingSafeEqual(actual, expected.hash);
      if (!accepted) return json(res, 401, { authenticated: false, message: "Mật khẩu không đúng." });
      const token = randomBytes(32).toString("hex");
      sessions.set(token, { expires: now + SESSION_TTL_MS });
      const secure = secureCookie(req) ? "; Secure" : "";
      return json(res, 200, { authenticated: true }, { "Set-Cookie": `zero_admin_session=${token}; HttpOnly; SameSite=Strict; Path=${adminCookiePath(req)}; Max-Age=1200${secure}` });
    }

    const session = sessionFor(req);
    if (path === "admin/session" && req.method === "DELETE") {
      if (session) sessions.delete(session.token);
      return json(res, 200, { loggedOut: true }, { "Set-Cookie": `zero_admin_session=; HttpOnly; SameSite=Strict; Path=${adminCookiePath(req)}; Max-Age=0` });
    }
    if (path === "admin/session" && req.method === "GET") return json(res, 200, { authenticated: Boolean(session) });
    if (!session) return json(res, 401, { authorized: false, message: "Admin session required." });
    if (path === "admin/command" && req.method === "POST") {
      let body;
      try { body = await readBody(req); } catch { return json(res, 400, { authorized: true, approved: false, message: "Invalid request." }); }
      if (!validCommand(body.action, body.payload)) return json(res, 400, { authorized: true, approved: false, message: "Command rejected by server validation." });
      return json(res, 200, { authorized: true, approved: true, action: body.action, payload: body.payload });
    }
    return json(res, 404, { message: "Not found" });
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const server = createAdminServer();
  const port = Math.max(1, Math.min(65535, Number(process.env.ZERO_ADMIN_PORT) || 8787));
  server.listen(port, "127.0.0.1", () => console.log(`ZERO admin API listening on 127.0.0.1:${port}`));
}
