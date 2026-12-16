import test from "node:test";
import assert from "node:assert/strict";
import { makeDb, IDS } from "./harness.mjs";

const { db, as, ph, lagos } = await makeDb();
const q = (sql, p) => db.query(sql, p);
const denied = (promise) => assert.rejects(promise, /row-level security|permission denied/i);
let n = 0;
const slug = (p) => `${p}-${++n}`;

async function newPost(uid, over = {}) {
  const s = over.slug ?? slug("post");
  const r = await as(uid, () => q(
    "insert into posts (branch_id, slug, title, status, body_html) values ($1,$2,$3,$4,'<p>hi</p>') returning *",
    [over.branch ?? ph, s, over.title ?? "A title", over.status ?? "draft"]));
  return r.rows[0];
}

test("visitors see only published posts and can write nothing", async () => {
  const d = await newPost(IDS.ed);
  const p = await newPost(IDS.ap, { status: "published" });
  const rows = (await as(null, () => q("select id from posts"))).rows.map((r) => r.id);
  assert.ok(rows.includes(p.id)); assert.ok(!rows.includes(d.id));
  await denied(as(null, () => q("insert into posts (branch_id,slug,title) values ($1,'x-anon','t')", [ph])));
  await denied(as(null, () => q("update posts set title='hacked' where id=$1", [p.id])));
  await denied(as(null, () => q("delete from posts where id=$1", [p.id])));
});

test("editors can draft and submit, never publish", async () => {
  const d = await newPost(IDS.ed);
  assert.equal(d.status, "draft");
  assert.equal(d.author_id, IDS.ed);
  const sub = await as(IDS.ed, () => q("update posts set status='pending' where id=$1 returning status", [d.id]));
  assert.equal(sub.rows[0].status, "pending");
  await denied(as(IDS.ed, () => q("update posts set status='published' where id=$1", [d.id])));
  await denied(newPost(IDS.ed, { status: "published" }));
});

test("approval fields cannot be forged", async () => {
  // author spoofing on insert
  const r = await as(IDS.ed, () => q("insert into posts (branch_id,slug,title,author_id) values ($1,$2,'t',$3) returning author_id", [ph, slug("spoof"), IDS.ap]));
  assert.equal(r.rows[0].author_id, IDS.ed);
  // editor tries to pre-fill approver and publish date on a draft
  const d = await newPost(IDS.ed);
  const u = await as(IDS.ed, () => q("update posts set approved_by=$2, published_at='2020-01-01' where id=$1 returning approved_by, published_at", [d.id, IDS.ap]));
  assert.equal(u.rows[0].approved_by, null); assert.equal(u.rows[0].published_at, null);
  // approver publishes: DB records who and when, ignoring what the client sent
  await as(IDS.ed, () => q("update posts set status='pending' where id=$1", [d.id]));
  const pub = await as(IDS.ap, () => q("update posts set status='published', approved_by=$2, published_at='2001-01-01' where id=$1 returning approved_by, published_at, status", [d.id, IDS.su]));
  assert.equal(pub.rows[0].approved_by, IDS.ap);
  assert.ok(new Date(pub.rows[0].published_at).getFullYear() >= 2026);
  // editing a published post keeps the original approver and date
  const again = await as(IDS.su, () => q("update posts set title='Fixed typo' where id=$1 returning approved_by, published_at", [d.id]));
  assert.equal(again.rows[0].approved_by, IDS.ap);
  assert.equal(new Date(again.rows[0].published_at).getTime(), new Date(pub.rows[0].published_at).getTime());
});

test("editors cannot touch published posts; approvers can send back and unpublish", async () => {
  const p = await newPost(IDS.ap, { status: "published" });
  const e1 = await as(IDS.ed, () => q("update posts set title='nope' where id=$1", [p.id]));
  assert.equal(e1.affectedRows, 0);
  const e2 = await as(IDS.ed, () => q("delete from posts where id=$1", [p.id]));
  assert.equal(e2.affectedRows, 0);
  const back = await as(IDS.ap, () => q("update posts set status='draft', review_note='Please add a photo' where id=$1 returning status, review_note, published_at", [p.id]));
  assert.equal(back.rows[0].status, "draft"); assert.equal(back.rows[0].published_at, null);
  assert.equal(back.rows[0].review_note, "Please add a photo");
  const visible = await as(null, () => q("select id from posts where id=$1", [p.id]));
  assert.equal(visible.rows.length, 0);
});

test("editors delete only drafts they wrote; approvers delete any", async () => {
  const mine = await newPost(IDS.ed), theirs = await newPost(IDS.ed2);
  assert.equal((await as(IDS.ed, () => q("delete from posts where id=$1", [theirs.id]))).affectedRows, 0);
  assert.equal((await as(IDS.ed, () => q("delete from posts where id=$1", [mine.id]))).affectedRows, 1);
  assert.equal((await as(IDS.ap, () => q("delete from posts where id=$1", [theirs.id]))).affectedRows, 1);
});

test("people without a staff role can neither read drafts nor write", async () => {
  const d = await newPost(IDS.ed);
  for (const uid of [IDS.me, IDS.ba]) {
    const seen = await as(uid, () => q("select id from posts where id=$1", [d.id]));
    if (uid === IDS.me) assert.equal(seen.rows.length, 0);
  }
  await denied(as(IDS.me, () => q("insert into posts (branch_id,slug,title) values ($1,$2,'t')", [ph, slug("member")])));
  await denied(as(IDS.ba, () => q("insert into posts (branch_id,slug,title,status) values ($1,$2,'t','published')", [ph, slug("ba")])));
});

test("staff of one branch cannot write to another", async () => {
  await denied(newPost(IDS.edL, { branch: ph }));
  const lagosPost = await newPost(IDS.edL, { branch: lagos });
  assert.equal(lagosPost.branch_id, lagos);
  const peek = await as(IDS.ed, () => q("select id from posts where id=$1", [lagosPost.id]));
  assert.equal(peek.rows.length, 0);
  // moving a post to another branch is blocked too
  const mine = await newPost(IDS.ed);
  assert.equal((await as(IDS.ed, () => q("update posts set branch_id=$2 where id=$1", [mine.id, lagos]).catch(() => ({ affectedRows: -1 })))).affectedRows <= 0, true);
});

test("nobody can grant themselves a role", async () => {
  await denied(as(IDS.me, () => q("insert into roles (user_id,branch_id,role) values ($1,$2,'super_admin')", [IDS.me, ph])));
  await denied(as(IDS.ed, () => q("insert into roles (user_id,branch_id,role) values ($1,$2,'approver')", [IDS.ed, ph])));
});

test("bad data is rejected by the database", async () => {
  await assert.rejects(as(IDS.ed, () => q("insert into posts (branch_id,slug,title) values ($1,'Bad Slug!','t')", [ph])), /posts_slug_fmt|check/i);
  await assert.rejects(as(IDS.ed, () => q("insert into posts (branch_id,slug,title,category) values ($1,$2,'t','Gossip')", [ph, slug("cat")])), /check/i);
  await assert.rejects(as(IDS.ed, () => q("insert into posts (branch_id,slug,title) values ($1,$2,'')", [ph, slug("empty")])), /check/i);
});

test("media library is staff-only; uploaders delete their own, approvers any", async () => {
  const add = (uid, key) => as(uid, () => q("insert into media (branch_id,object_key,url,kind,content_type,size_bytes) values ($1,$2,$3,'image','image/webp',1234) returning id", [ph, key, `https://m.test/${key}`]));
  const a = (await add(IDS.ed, "media/a.webp")).rows[0].id;
  const b = (await add(IDS.ed2, "media/b.webp")).rows[0].id;
  await denied(as(null, () => q("select * from media")));
  assert.equal((await as(IDS.me, () => q("select * from media"))).rows.length, 0);
  await denied(as(IDS.me, () => q("insert into media (branch_id,object_key,url,kind,content_type,size_bytes) values ($1,'x','u','image','image/png',1)", [ph])));
  // cannot attribute an upload to somebody else
  await denied(as(IDS.ed, () => q("insert into media (branch_id,object_key,url,kind,content_type,size_bytes,uploaded_by) values ($1,'y','u','image','image/png',1,$2)", [ph, IDS.ap])));
  assert.equal((await as(IDS.ed, () => q("delete from media where id=$1", [b]))).affectedRows, 0);
  assert.equal((await as(IDS.ed, () => q("delete from media where id=$1", [a]))).affectedRows, 1);
  assert.equal((await as(IDS.ap, () => q("delete from media where id=$1", [b]))).affectedRows, 1);
});

test("events follow the same approval rules", async () => {
  const ev = (await as(IDS.ed, () => q("insert into events (branch_id,slug,title,event_date,status) values ($1,$2,'Meeting','2027-01-10','draft') returning *", [ph, slug("ev")]))).rows[0];
  assert.equal(ev.author_id, IDS.ed);
  await denied(as(IDS.ed, () => q("update events set status='published' where id=$1", [ev.id])));
  assert.equal((await as(null, () => q("select id from events where id=$1", [ev.id]))).rows.length, 0);
  const pub = await as(IDS.ap, () => q("update events set status='published' where id=$1 returning approved_by", [ev.id]));
  assert.equal(pub.rows[0].approved_by, IDS.ap);
  assert.equal((await as(null, () => q("select id from events where id=$1", [ev.id]))).rows.length, 1);
});

test("gallery: items are public only with a published album; editors cannot change a published album", async () => {
  const album = (await as(IDS.ed, () => q("insert into gallery_albums (branch_id,slug,title) values ($1,$2,'Puus Kaat') returning *", [ph, slug("alb")]))).rows[0];
  const item = (await as(IDS.ed, () => q("insert into gallery_items (album_id,kind,url,alt,position) values ($1,'image','https://m.test/1.webp','Dancers',0) returning *", [album.id]))).rows[0];
  assert.equal((await as(null, () => q("select * from gallery_items where id=$1", [item.id]))).rows.length, 0);
  await as(IDS.ap, () => q("update gallery_albums set status='published' where id=$1", [album.id]));
  assert.equal((await as(null, () => q("select * from gallery_items where id=$1", [item.id]))).rows.length, 1);
  await denied(as(IDS.ed, () => q("insert into gallery_items (album_id,kind,url) values ($1,'image','https://m.test/2.webp')", [album.id])));
  assert.equal((await as(IDS.ed, () => q("delete from gallery_items where id=$1", [item.id]))).affectedRows, 0);
  assert.equal((await as(IDS.ap, () => q("delete from gallery_items where id=$1", [item.id]))).affectedRows, 1);
});
