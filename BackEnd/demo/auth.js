/**
 * Auth helpers for the hosted demo.
 *
 * The real API signs JWTs with jsonwebtoken, hashes passwords with bcrypt and
 * keeps refresh tokens in Mongo. The demo keeps the same token shape (HS256 JWT
 * with id, role and exp) but signs with node:crypto and a demo-only secret, so
 * the function needs no database and no extra dependency. Nothing here is a
 * production secret: every account is disposable demo data.
 */
import crypto from "node:crypto";

let secret;
// A fixed demo key, so a token issued by one instance still verifies on the next.
const signingKey = () => secret ??= Buffer.from(globalThis.__BORO_SECRET || "borobazar-demo-hs256-signing-key");
const ACCESS_TTL = 60 * 60; // 1 hour
const REFRESH_TTL = 60 * 60 * 24 * 7;

const b64 = (value) => Buffer.from(value).toString("base64url");

export const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 32).toString("hex");
  return salt + ":" + hash;
};

export const verifyPassword = (password, stored) => {
  if (!stored) return false;
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(String(password), salt, 32).toString("hex");
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(test, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export const signToken = (payload, ttlSeconds = ACCESS_TTL) => {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64(JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds }));
  const sig = crypto.createHmac("sha256", signingKey()).update(head + "." + body).digest("base64url");
  return head + "." + body + "." + sig;
};

export const verifyToken = (token) => {
  try {
    const [head, body, sig] = String(token).split(".");
    if (!head || !body || !sig) return null;
    const expected = crypto.createHmac("sha256", signingKey()).update(head + "." + body).digest("base64url");
    if (expected.length !== sig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
    const claims = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (claims.exp && claims.exp < Math.floor(Date.now() / 1000)) return null;
    return claims;
  } catch (error) {
    return null;
  }
};

export const issueTokens = (user) => ({
  accessToken: signToken({ id: user._id, role: user.role, type: "access" }, ACCESS_TTL),
  refreshToken: signToken({ id: user._id, type: "refresh" }, REFRESH_TTL),
});

export const cookieOptions = (maxAgeSeconds) => ({
  httpOnly: true,
  sameSite: "lax",
  secure: true,
  path: "/",
  maxAge: maxAgeSeconds * 1000,
});

export const readCookie = (req, name) => {
  const raw = req.headers.cookie || "";
  const found = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(name + "="));
  try { return found ? decodeURIComponent(found.slice(name.length + 1)) : ""; } catch { return ""; }
};

const bearer = (req) => {
  const header = req.headers.authorization || "";
  return header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
};

/**
 * Protected route middleware. The real API reads the httpOnly accessToken cookie;
 * the demo accepts that cookie or a Bearer header, so the API console on the
 * landing page can call protected routes without pretending to be a browser.
 */
export const protect = (store) => (req, res, next) => {
  const token = bearer(req) || readCookie(req, "accessToken");
  if (!token) return res.status(401).json({ success: false, message: "Not authorized, no token" });
  const claims = verifyToken(token);
  if (!claims || claims.type !== "access") {
    return res.status(401).json({ success: false, message: "Not authorized, token failed" });
  }
  const user = store.findUserById(claims.id);
  if (!user) return res.status(401).json({ success: false, message: "User not found" });
  req.user = user;
  next();
};

export const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  return res.status(403).json({ success: false, message: "Not authorized as admin" });
};

export const user = (req, res, next) => {
  if (req.user && req.user.role === "user") return next();
  return res.status(403).json({ success: false, message: "Not authorized" });
};

export const ACCESS_TTL_SECONDS = ACCESS_TTL;
export const REFRESH_TTL_SECONDS = REFRESH_TTL;
