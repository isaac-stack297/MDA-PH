// A stand-in for Supabase (REST + login) and Cloudflare R2 for testing, running the REAL migrations.
// Database permissions (RLS) are enforced by Postgres itself (PGlite), as the signed-in user's role.
// It is NOT the real Supabase/R2: see SETUP-CMS.md for what still needs checking on the real services.
import http from "node:http";
import crypto from "node:crypto";
import { makeDb, IDS } from "../db/harness.mjs";

const PORT = Number(process.env.MOCK_PORT || 3112);
const SECRET = "test-jwt-secret";
const PASSWORDS = { ed: "pw-ed", ed2: "pw-ed2", ap: "pw-ap", me: "pw-me" };
const b64 = (b) => Buffer.from(b).toString("base64url");
const sign = (payload) => { const h = b64(JSON.stringify({ alg: "HS256", typ: "JWT" })), p = b64(JSON.stringify(payload)); return `${h}.${p}.${crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url")}`; };
function verify(token) {
  const [h, p, s] = (token || "").split(".");
  if (!s) return null;
  if (crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url") !== s) return null;
  const pl = JSON.parse(Buffer.from(p, "base64url").toString());
  return pl.exp && pl.exp < Date.now() / 1000 ? null : pl;
}

const { db } = await makeDb();
await db.exec("grant all on all tables in schema public to authenticated; grant select on all tables in schema public to anon;"); // real Supabase has the same defaults; RLS still decides
let lock = Promise.resolve();
const serial = (fn) => (lock = lock.then(fn, fn));

const users = Object.entries(IDS).map(([k, id]) => ({ key: k, id, email: `${k}@test.local`, password: PASSWORDS[k] })).filter((u) => u.password);
const refresh = new Map();
function session(u) {
  const now = Math.floor(Date.now() / 1000);
  const access_token = sign({ sub: u.id, role: "authenticated", aud: "authenticated", email: u.email, exp: now + 3600, iat: now });
  const refresh_token = crypto.randomUUID(); refresh.set(refresh_token, u.id);
  return { access_token, token_type: "bearer", expires_in: 3600, expires_at: now + 3600, refresh_token, user: userObj(u) };
}
const userObj = (u) => ({ id: u.id, aud: "authenticated", role: "authenticated", email: u.email, app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" });

// ---------- PostgREST subset ----------
const TABLES = new Set(["branches", "roles", "posts", "media", "events", "gallery_albums", "gallery_items", "members"]);
const ident = (s) => { if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw Object.assign(new Error("bad identifier " + s), { code: "PGRST100" }); return `"${s}"`; };
function splitTop(s) { const out = []; let d = 0, cur = ""; for (const c of s) { if (c === "(") d++; if (c === ")") d--; if (c === "," && d === 0) { out.push(cur); cur = ""; } else cur += c; } if (cur) out.push(cur); return out.map((x) => x.trim()).filter(Boolean); }
function selectList(sel) {
  if (!sel || sel === "*") return "t.*";
  return splitTop(sel).map((c) => {
    const m = c.match(/^([a-z_]+)\(count\)$/);
    if (m) return `(select jsonb_build_array(jsonb_build_object('count', count(*))) from ${ident(m[1])} e where e.album_id = t.id) as ${ident(m[1])}`;
    return `t.${ident(c)}`;
  }).join(", ");
}
function buildWhere(params, args) {
  const conds = [];
  for (const [k, v] of params) {
    if (["select", "order", "limit", "offset", "columns", "on_conflict"].includes(k)) continue;
    const m = v.match(/^(not\.)?(eq|neq|ilike|like|gt|gte|lt|lte|is|in)\.(.*)$/s);
    if (!m) throw Object.assign(new Error("unsupported filter " + k + "=" + v), { code: "PGRST100" });
    const [, neg, op, val] = m; const col = ident(k);
    let c;
    if (op === "is") c = `${col} is ${val === "null" ? "null" : val === "true" ? "true" : "false"}`;
    else if (op === "in") { const items = val.replace(/^\(|\)$/g, "").split(",").map((x) => x.replace(/^"|"$/g, "")); args.push(items); c = `${col}::text = any($${args.length}::text[])`; }
    else { args.push(val); const sym = { eq: "=", neq: "<>", ilike: "ilike", like: "like", gt: ">", gte: ">=", lt: "<", lte: "<=" }[op]; c = `${col}::text ${sym} $${args.length}`; if (["gt", "gte", "lt", "lte"].includes(op)) c = `${col} ${sym} $${args.length}`; }
    conds.push(neg ? `not (${c})` : c);
  }
  return conds.length ? " where " + conds.join(" and ") : "";
}
function orderBy(o) {
  if (!o) return "";
  return " order by " + splitTop(o).map((p) => { const [c, ...f] = p.split("."); return `t.${ident(c)} ${f.includes("desc") ? "desc" : "asc"}${f.includes("nullsfirst") ? " nulls first" : f.includes("nullslast") ? " nulls last" : ""}`; }).join(", ");
}
const jv = (v, args) => { if (v !== null && typeof v === "object") { args.push(JSON.stringify(v)); return `$${args.length}::jsonb`; } args.push(v); return `$${args.length}`; };

async function rest(req, res, url, body) {
  const table = url.pathname.replace("/rest/v1/", "");
  if (!TABLES.has(table)) return send(res, 404, { code: "PGRST205", message: "no such table" });
  const auth = (req.headers.authorization || "").replace(/^Bearer /, "");
  const claims = verify(auth);
  const uid = claims && claims.role === "authenticated" ? claims.sub : null;
  const params = [...url.searchParams.entries()];
  const q = url.searchParams;
  const prefer = req.headers.prefer || "";
  const wantRows = /return=representation/.test(prefer);
  const args = []; let sql;
  const t = ident(table);
  const head = req.method === "HEAD";
  const wantCount = /count=exact/.test(prefer);
  let countSql = null, countArgs = [];

  if (req.method === "GET" || head) {
    const where = buildWhere(params, args);
    sql = `select to_jsonb(x) as j from (select ${selectList(q.get("select"))} from ${t} t${where}${orderBy(q.get("order"))}${q.get("limit") ? ` limit ${parseInt(q.get("limit"), 10)}` : ""}) x`;
    if (wantCount) { countArgs = []; countSql = `select count(*)::int as n from ${t} t${buildWhere(params, countArgs)}`; }
  } else if (req.method === "POST") {
    const rows = Array.isArray(body) ? body : [body];
    const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
    const vals = rows.map((r) => "(" + cols.map((c) => (c in r ? jv(r[c], args) : "default")).join(",") + ")").join(",");
    sql = `with r as (insert into ${t} (${cols.map(ident).join(",")}) values ${vals} returning *) select to_jsonb(x) as j from (select ${selectList(q.get("select"))} from r t) x`;
  } else if (req.method === "PATCH") {
    const cols = Object.keys(body);
    const set = cols.map((c) => `${ident(c)} = ${jv(body[c], args)}`).join(", ");
    sql = `with r as (update ${t} set ${set}${buildWhere(params, args)} returning *) select to_jsonb(x) as j from (select ${selectList(q.get("select"))} from r t) x`;
  } else if (req.method === "DELETE") {
    sql = `with r as (delete from ${t}${buildWhere(params, args)} returning *) select to_jsonb(x) as j from (select ${selectList(q.get("select"))} from r t) x`;
  } else return send(res, 405, { message: "method" });

  const out = await serial(async () => {
    await db.exec("begin");
    try {
      await db.exec(`set local role ${uid ? "authenticated" : "anon"}`);
      await db.query("select set_config('request.jwt.claim.sub', $1, true)", [uid ?? ""]);
      const r = await db.query(sql, args);
      let n = null; if (countSql) n = (await db.query(countSql, countArgs)).rows[0].n;
      await db.exec("commit");
      return { rows: r.rows.map((x) => x.j), n };
    } catch (e) { await db.exec("rollback").catch(() => {}); return { error: e }; }
  });
  if (out.error) { const e = out.error; const code = e.code || "XX000"; return send(res, code === "42501" ? 403 : 400, { code, message: e.message, details: null, hint: null }); }
  const headers = out.n !== null ? { "Content-Range": `${out.rows.length ? `0-${out.rows.length - 1}` : "*"}/${out.n}` } : {};
  const single = /vnd\.pgrst\.object/.test(req.headers.accept || "");
  if (single) {
    if (out.rows.length !== 1) return send(res, 406, { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: `The result contains ${out.rows.length} rows`, hint: null });
    return send(res, req.method === "POST" ? 201 : 200, out.rows[0], headers);
  }
  if (req.method === "GET" || head) return send(res, 200, head ? "" : out.rows, headers);
  if (!wantRows) return send(res, req.method === "POST" ? 201 : 204, null, headers);
  return send(res, req.method === "POST" ? 201 : 200, out.rows, headers);
}

// ---------- fake R2 ----------
const objects = new Map(); // key -> {body, type}
const puts = [];

function send(res, status, body, headers = {}) {
  const h = { "Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "*", ...headers };
  if (body === null || body === "") { res.writeHead(status, h); return res.end(); }
  if (Buffer.isBuffer(body)) { res.writeHead(status, h); return res.end(body); }
  res.writeHead(status, { "Content-Type": "application/json", ...h }); res.end(JSON.stringify(body));
}
const readBody = (req) => new Promise((r) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => r(Buffer.concat(c))); });

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (req.method === "OPTIONS") return send(res, 204, null, { "Access-Control-Allow-Methods": "GET,PUT,POST,DELETE,HEAD,PATCH", "Access-Control-Allow-Headers": req.headers["access-control-request-headers"] || "*", "Access-Control-Max-Age": "600" });

    if (url.pathname.startsWith("/rest/v1/")) {
      const raw = await readBody(req);
      return await rest(req, res, url, raw.length ? JSON.parse(raw.toString()) : null);
    }
    if (url.pathname === "/auth/v1/token") {
      const body = JSON.parse((await readBody(req)).toString() || "{}");
      if (url.searchParams.get("grant_type") === "password") {
        const u = users.find((x) => x.email === body.email && x.password === body.password);
        if (!u) return send(res, 400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
        return send(res, 200, session(u));
      }
      const id = refresh.get(body.refresh_token); const u = users.find((x) => x.id === id);
      if (!u) return send(res, 400, { code: 400, error_code: "refresh_token_not_found", msg: "Invalid Refresh Token" });
      return send(res, 200, session(u));
    }
    if (url.pathname === "/auth/v1/user") {
      const c = verify((req.headers.authorization || "").replace(/^Bearer /, ""));
      const u = c && users.find((x) => x.id === c.sub);
      return u ? send(res, 200, userObj(u)) : send(res, 401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" });
    }
    if (url.pathname === "/auth/v1/logout") return send(res, 204, null);

    if (url.pathname.startsWith("/r2/")) { // path-style: /r2/<bucket>/<key>
      const key = url.pathname.split("/").slice(3).join("/");
      if (req.method === "PUT") {
        const sigOk = url.searchParams.has("X-Amz-Signature") && /content-type/.test(url.searchParams.get("X-Amz-SignedHeaders") || "");
        const body = await readBody(req);
        puts.push({ key, size: body.length, type: req.headers["content-type"], signed: url.searchParams.get("X-Amz-SignedHeaders"), sigOk });
        if (!sigOk) return send(res, 403, "denied");
        objects.set(key, { body, type: req.headers["content-type"] });
        return send(res, 200, null, { ETag: '"x"' });
      }
      const o = objects.get(key);
      if (req.method === "HEAD") return o ? send(res, 200, null, { "Content-Length": String(o.body.length), "Content-Type": o.type, ETag: '"x"' }) : send(res, 404, null);
      if (req.method === "DELETE") { objects.delete(key); return send(res, 204, null); }
    }
    if (url.pathname.startsWith("/pub/")) {
      const o = objects.get(url.pathname.slice(5));
      return o ? send(res, 200, o.body, { "Content-Type": o.type }) : send(res, 404, "nope");
    }
    // test controls
    if (url.pathname === "/__sql") { const b = JSON.parse((await readBody(req)).toString()); const r = await serial(() => db.query(b.sql, b.params || [])); return send(res, 200, r.rows); }
    if (url.pathname === "/__r2") return send(res, 200, { objects: [...objects].map(([k, v]) => ({ key: k, size: v.body.length, type: v.type })), puts });
    if (url.pathname === "/__r2/put") { const b = JSON.parse((await readBody(req)).toString()); objects.set(b.key, { body: Buffer.from(b.data, "base64"), type: b.type }); return send(res, 200, {}); }
    if (url.pathname === "/__ready") return send(res, 200, { ok: true });
    send(res, 404, { message: "not found " + url.pathname });
  } catch (e) { console.error(e); send(res, 500, { message: String(e.message) }); }
}).listen(PORT, () => console.log("mock ready on", PORT));
