// Runs the real migrations on an in-memory Postgres (PGlite) with a stand-in for Supabase auth.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

export const IDS = {
  ed: "00000000-0000-0000-0000-0000000000e1",   // editor, Port Harcourt
  ed2: "00000000-0000-0000-0000-0000000000e2",  // second editor
  ap: "00000000-0000-0000-0000-0000000000a1",   // approver
  su: "00000000-0000-0000-0000-0000000000a2",   // super admin
  ba: "00000000-0000-0000-0000-0000000000b1",   // branch admin
  me: "00000000-0000-0000-0000-0000000000c1",   // plain member, no staff role
  edL: "00000000-0000-0000-0000-0000000000f1",  // editor of the Lagos branch only
};

export async function makeDb() {
  const db = new PGlite();
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create role anon nologin; create role authenticated nologin;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  for (const f of ["0001_base.sql", "0002_cms.sql"]) await db.exec(readFileSync(new URL(`../../supabase/migrations/${f}`, import.meta.url), "utf8"));
  for (const [k, id] of Object.entries(IDS)) await db.query("insert into auth.users (id, email) values ($1,$2)", [id, `${k}@test.local`]);
  const ph = (await db.query("select id from branches where slug='port-harcourt'")).rows[0].id;
  const lagos = (await db.query("insert into branches (slug,name) values ('lagos','Lagos') returning id")).rows[0].id;
  const grant = (u, b, r) => db.query("insert into roles (user_id, branch_id, role) values ($1,$2,$3)", [u, b, r]);
  await grant(IDS.ed, ph, "editor"); await grant(IDS.ed2, ph, "editor");
  await grant(IDS.ap, ph, "approver"); await grant(IDS.su, ph, "super_admin");
  await grant(IDS.ba, ph, "branch_admin"); await grant(IDS.edL, lagos, "editor");
  await db.query("insert into members (id, branch_id, full_name) values ($1,$2,'A Member')", [IDS.me, ph]);

  // Run `fn` as a signed-in user (uid) or as an anonymous visitor (uid = null).
  async function as(uid, fn) {
    await db.exec(`set role ${uid ? "authenticated" : "anon"}; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false);`);
    try { return await fn(db); }
    finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`); }
  }
  return { db, as, ph, lagos };
}
