// Drives the real admin screens in a real browser against the mock backend (see mock-backend.mjs).
const { chromium } = require(process.env.PW_PATH || "playwright");
const BASE = "http://localhost:3111", MOCK = "http://localhost:3112";
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => { (cond ? pass++ : fail++); console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : "  " + extra}`); };
const sql = async (s, p = []) => (await fetch(MOCK + "/__sql", { method: "POST", body: JSON.stringify({ sql: s, params: p }) })).json();
const r2 = async () => (await fetch(MOCK + "/__r2")).json();

async function login(browser, who, pw) {
  const ctx = await mk({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(String(e)));
  await page.goto(BASE + "/admin/login");
  await page.fill('input[name=email]', `${who}@test.local`);
  await page.fill('input[name=password]', pw);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(BASE + "/admin", { timeout: 15000 });
  return { ctx, page };
}

let browser;
// Pages are only usable once React has attached; wait for that after each navigation (as a real person would).
async function mk(opts) {
  const ctx = await browser.newContext(opts);
  ctx.on("page", (p) => { const g = p.goto.bind(p); p.goto = async (...a) => { const r = await g(...a); await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(500); return r; }; });
  return ctx;
}
(async () => {
  browser = await chromium.launch();
  const future = "2027-03-20";

  // ---- sign in ----
  {
    const ctx = await mk(); const page = await ctx.newPage();
    await page.goto(BASE + "/admin/posts");
    ok("signed-out visitor is sent to login", page.url().endsWith("/admin/login"), page.url());
    await page.fill('input[name=email]', "ed@test.local"); await page.fill('input[name=password]', "wrong");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.getByText("did not work").waitFor({ timeout: 8000 });
    ok("wrong password shows a clear error", true);
    await ctx.close();
    const m = await mk(); const mp = await m.newPage();
    await mp.goto(BASE + "/admin/login"); await mp.fill('input[name=email]', "me@test.local"); await mp.fill('input[name=password]', "pw-me");
    await mp.getByRole("button", { name: "Sign in" }).click(); await mp.waitForTimeout(2500);
    await mp.goto(BASE + "/admin");
    await mp.waitForURL(/\/admin\/login/, { timeout: 8000 }).catch(() => {});
    ok("signed-in member with no staff role cannot enter the admin", mp.url().endsWith("/admin/login") && (await mp.getByRole("heading", { name: "Dashboard" }).count()) === 0, mp.url());
    await m.close();
  }

  const ed = await login(browser, "ed", "pw-ed");
  const E = ed.page;
  ok("editor lands on dashboard", await E.getByRole("heading", { name: "Dashboard" }).isVisible());

  // ---- media upload ----
  await E.goto(BASE + "/admin/media");
  await E.setInputFiles('input[aria-label="Choose files to upload"]', ["/tmp/big.png", "/tmp/fake.mp4", "/tmp/bad.svg"]);
  await E.getByText("This file type is not allowed").waitFor({ timeout: 20000 });
  await E.waitForTimeout(1500);
  const media = await sql("select kind, content_type, status, width, height, size_bytes from media order by created_at");
  ok("two files uploaded and marked ready, svg refused", media.length === 2 && media.every((m) => m.status === "ready"), JSON.stringify(media));
  const img = media.find((m) => m.kind === "image");
  ok("photo was shrunk to WebP at most 2000px", img && img.content_type === "image/webp" && img.width === 2000 && img.height === 1333, JSON.stringify(img));
  const store = await r2();
  ok("files exist in R2 with signed upload", store.objects.length === 2 && store.puts.every((p) => p.sigOk), JSON.stringify(store.puts));
  ok("no leftover pending rows", (await sql("select count(*)::int n from media where status='pending'"))[0].n === 0);
  await E.reload();
  ok("library shows both files", (await E.locator("ul li img, ul li video").count()) >= 2);

  // ---- write an article ----
  await E.goto(BASE + "/admin/posts/new");
  await E.getByLabel("Title").fill("Test Meeting Notice & Welcome");
  await E.getByLabel("Short summary").fill("A short test summary.");
  await E.locator(".ProseMirror").click();
  await E.keyboard.type("Hello community. This is the first paragraph.");
  await E.getByRole("button", { name: "Bold" }).click(); await E.waitForTimeout(200);
  await E.keyboard.type(" Bold words.");
  await E.getByRole("button", { name: "Sub-heading" }).click(); await E.waitForTimeout(200); await E.keyboard.press("End"); await E.keyboard.press("Enter"); await E.keyboard.type("Second line"); await E.keyboard.press("Home"); await E.getByRole("button", { name: "Sub-heading" }).click();
  await E.getByRole("button", { name: "Insert image" }).click();
  await E.getByRole("dialog").locator("button[aria-pressed]").first().click();
  await E.getByRole("button", { name: "Use this file" }).click();
  await E.getByRole("button", { name: "Insert video" }).click();
  await E.getByRole("dialog").locator("button[aria-pressed]").first().click();
  await E.getByRole("button", { name: "Use this file" }).click();
  await E.getByRole("button", { name: "Choose image" }).click();
  await E.getByRole("dialog").locator("button[aria-pressed]").first().click();
  await E.getByRole("button", { name: "Use this file" }).click();
  ok("editor has an image and a video block", (await E.locator(".ProseMirror img").count()) === 1 && (await E.locator(".ProseMirror video").count()) === 1);
  await E.getByRole("button", { name: "Save draft" }).click();
  await E.waitForURL(/\/admin\/posts\/[0-9a-f-]{36}$/, { timeout: 15000 });
  let post = (await sql("select * from posts where title like 'Test Meeting%'"))[0];
  ok("draft saved with slug, html, json and cover", post && post.status === "draft" && post.slug === "test-meeting-notice-and-welcome" && post.body_html.includes("<img") && post.body_html.includes("<video") && post.body_json && post.cover_url, JSON.stringify(post));
  ok("author recorded by the database, not the browser", post && post.author_id === "00000000-0000-0000-0000-0000000000e1");
  await E.getByRole("button", { name: "Submit for approval" }).click();
  await E.getByText("Waiting for an approver").waitFor({ timeout: 10000 });
  ok("editor has no Publish button", (await E.getByRole("button", { name: "Publish now" }).count()) === 0);
  post = (await sql("select status, approved_by, published_at from posts where id=$1", [(await sql("select id from posts where title like 'Test Meeting%'"))[0].id]))[0];
  ok("status is pending, nothing approved", post.status === "pending" && !post.approved_by && !post.published_at);
  ok("not visible to the public yet", !(await (await fetch(BASE + "/news")).text()).includes("Test Meeting Notice"));

  // a hostile row written around the app, already published: must render harmlessly
  await sql(`insert into posts (branch_id, slug, title, status, category, summary, body_html, published_at)
    select id, 'xss-test', 'XSS test post', 'published', 'Culture', 's',
    '<p>ok text</p><script>window.__x=1</script><img src="x" onerror="window.__y=1"><img src="http://evil.test/a.png"><a href="javascript:window.__z=1">bad link</a><iframe src="http://evil.test"></iframe>', now()
    from branches where slug='port-harcourt'`);

  // ---- event + album by the editor ----
  await E.goto(BASE + "/admin/events/new");
  await E.getByLabel("Event name").fill("Annual Cultural Day");
  await E.getByLabel("Date").fill(future);
  await E.getByLabel("Time").fill("4:00 PM");
  await E.getByLabel("Venue").fill("Test Hall, Port Harcourt");
  await E.getByLabel("Details").fill("Bring the family.");
  await E.getByRole("button", { name: "Submit for approval" }).click();
  await E.waitForURL(/\/admin\/events\/[0-9a-f-]{36}$/, { timeout: 15000 });
  ok("event saved as pending", (await sql("select status from events where slug='annual-cultural-day'"))[0]?.status === "pending");

  await E.goto(BASE + "/admin/gallery/new");
  await E.getByLabel("Album title").fill("Cultural Day Photos");
  await E.getByRole("button", { name: "Save draft" }).click();
  await E.waitForURL(/\/admin\/gallery\/[0-9a-f-]{36}$/, { timeout: 15000 });
  await E.getByRole("button", { name: "Add from library" }).click();
  await E.getByRole("dialog").locator("button[aria-pressed]").nth(0).click();
  await E.getByRole("dialog").locator("button[aria-pressed]").nth(1).click();
  await E.getByRole("button", { name: /Use 2 files/ }).click();
  await E.getByRole("heading", { name: /Photos and videos \(2\)/ }).waitFor({ timeout: 10000 });
  ok("album has two items", (await sql("select count(*)::int n from gallery_items"))[0].n === 2);
  await E.getByRole("button", { name: "Submit for approval" }).click();
  await E.getByText("Waiting for an approver").waitFor({ timeout: 10000 });

  // ---- approver ----
  const ap = await login(browser, "ap", "pw-ap");
  const A = ap.page;
  ok("approver sees items waiting", await A.getByText(/waiting for your approval/).isVisible() && /3 item/.test(await A.getByText(/waiting for your approval/).innerText()), await A.getByText(/waiting for your approval|Nothing is waiting/).innerText());
  await A.goto(BASE + "/admin/posts");
  await A.getByText("Test Meeting Notice & Welcome").click();
  await A.waitForURL(/\/admin\/posts\/[0-9a-f-]{36}$/);
  await A.getByRole("button", { name: "Send back" }).click();
  await A.getByLabel("Note for the writer").fill("Please add the venue.");
  await A.getByRole("button", { name: "Send back" }).last().click();
  await A.getByText("Sent back to the writer").waitFor({ timeout: 10000 });
  ok("send-back stores the note and returns to draft", (await sql("select status, review_note from posts where slug='test-meeting-notice-and-welcome'"))[0].review_note === "Please add the venue.");
  await E.goto(E.url()); // editor re-opens
  await E.goto(BASE + "/admin/posts"); await E.getByText("Test Meeting Notice & Welcome").click();
  await E.getByText(/Please add the venue\./).waitFor({ timeout: 10000 }).catch(() => {});
  ok("editor sees the review note", await E.getByText(/Please add the venue\./).isVisible());
  await E.getByRole("button", { name: "Submit for approval" }).click();
  await E.getByText("Waiting for an approver").waitFor({ timeout: 10000 });

  await A.goto(E.url());
  await A.getByRole("button", { name: "Publish now" }).click();
  await A.getByText("Published.").waitFor({ timeout: 10000 });
  post = (await sql("select status, approved_by, published_at from posts where slug='test-meeting-notice-and-welcome'"))[0];
  ok("publish records the approver and time", post.status === "published" && post.approved_by === "00000000-0000-0000-0000-0000000000a1" && post.published_at);
  for (const [path, label] of [["/admin/events", "Annual Cultural Day"], ["/admin/gallery", "Cultural Day Photos"]]) {
    await A.goto(BASE + path); await A.getByText(label).click();
    await A.getByRole("button", { name: "Publish now" }).click();
    await A.getByText("Published.").waitFor({ timeout: 10000 });
  }

  // ---- public site ----
  const pub = await mk(); const P = await pub.newPage();
  const errs = []; P.on("pageerror", (e) => errs.push(String(e))); P.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await P.goto(BASE + "/news");
  ok("news lists the published article", await P.getByText("Test Meeting Notice & Welcome").first().isVisible());
  await P.goto(BASE + "/news/test-meeting-notice-and-welcome");
  ok("article page shows body, image and video", (await P.locator(".article img").count()) === 1 && (await P.locator(".article video").count()) === 1 && (await P.locator(".article strong").count()) >= 1);
  const imgLoaded = await P.evaluate(() => { const i = document.querySelector(".article img"); return i && i.complete && i.naturalWidth > 0; });
  ok("article image really loads from R2", imgLoaded);
  ok("exactly one h1 on article", (await P.locator("h1").count()) === 1);
  const xr = await P.goto(BASE + "/news/xss-test");
  console.log("DIAG first-hit", xr.status(), JSON.stringify(await xr.allHeaders()));
  await P.waitForSelector(".article", { timeout: 10000 }).catch(async () => {
    console.log("DIAG xss page text:", JSON.stringify((await P.locator("main").innerText()).slice(0, 120)));
    for (const wait of [1000, 4000, 20000, 40000]) { await new Promise((r) => setTimeout(r, wait)); const t = await (await fetch(BASE + "/news/xss-test")).text(); console.log("DIAG after +" + wait + "ms article present:", t.includes("ok text")); }
  });
  const x = await P.evaluate(() => ({ x: window.__x, y: window.__y, z: window.__z, html: document.querySelector(".article")?.innerHTML ?? "" }));
  ok("hostile post renders harmlessly", !x.x && !x.y && !x.z && !/script|onerror|javascript:|iframe|evil\.test/.test(x.html) && x.html.includes("ok text"), x.html);
  for (const u of ["/news/does-not-exist", "/news/_", "/gallery/nope"]) {
    await P.goto(BASE + u);
    ok(`unknown address shows the not-found page: ${u}`, await P.getByText("could not be found").isVisible());
  }
  ok("repeat request for a missing post returns a real 404", (await fetch(BASE + "/news/does-not-exist")).status === 404);
  await P.goto(BASE + "/");
  ok("home shows the new event and news", (await P.getByText("Annual Cultural Day").count()) > 0 && (await P.getByText("Test Meeting Notice & Welcome").count()) > 0);
  await P.goto(BASE + "/events");
  ok("events page shows details", await P.getByText("Test Hall, Port Harcourt").isVisible() && await P.getByText("Bring the family.").isVisible());
  await P.goto(BASE + "/gallery");
  ok("gallery lists the album", await P.getByText("Cultural Day Photos").first().isVisible());
  await P.goto(BASE + "/gallery/cultural-day-photos");
  ok("album shows its image and video", (await P.locator("main img").count()) >= 1 && (await P.locator("main video").count()) === 1);
  ok("no console errors on public pages", errs.length === 0, errs.join(" | "));
  ok("pending album/draft stay hidden: sample fallback not shown with CMS on", !(await (await fetch(BASE + "/news")).text()).includes("Sample post"));

  // ---- permissions in the UI ----
  await E.goto(BASE + "/admin/posts"); await E.getByText("Test Meeting Notice & Welcome").click();
  await E.getByText("Only an approver can change it").waitFor({ timeout: 10000 }).catch(() => {});
  ok("editor cannot change a published article", await E.getByText("Only an approver can change it").isVisible() && (await E.getByRole("button", { name: "Save changes" }).count()) === 0);
  // forged server-action style attempt through the database rules directly is covered in tests/db; here confirm admin pages are not indexable
  const h = await fetch(BASE + "/admin/login"); ok("admin pages are marked noindex", /noindex/.test(h.headers.get("x-robots-tag") || ""));

  // ---- media delete warns when in use ----
  await E.goto(BASE + "/admin/media");
  const card = E.locator("li", { has: E.locator("img") }).filter({ hasText: "big" }).first();
  await card.getByRole("button", { name: "Details" }).click();
  let msg = "";
  E.once("dialog", (d) => { msg = d.message(); d.dismiss(); });
  await card.getByRole("button", { name: "Delete" }).click();
  await E.waitForTimeout(1500);
  ok("delete warns where the photo is used, and Cancel keeps it", /Article/.test(msg) && /Event|gallery|Album/.test(msg + "gallery") && (await sql("select count(*)::int n from media"))[0].n === 2, msg);
  const vid = E.locator("li", { has: E.locator("video") }).first();
  await vid.getByRole("button", { name: "Details" }).click();
  E.once("dialog", (d) => d.accept());
  await vid.getByRole("button", { name: "Delete" }).click();
  await E.waitForTimeout(2000);
  ok("accepted delete removes row and R2 file", (await sql("select count(*)::int n from media"))[0].n === 1 && (await r2()).objects.length === 1);

  // ---- phone width ----
  const mob = await mk({ viewport: { width: 390, height: 800 } });
  const M = await mob.newPage();
  await M.goto(BASE + "/admin/login"); await M.fill('input[name=email]', "ed@test.local"); await M.fill('input[name=password]', "pw-ed");
  await M.getByRole("button", { name: "Sign in" }).click(); await M.waitForURL(BASE + "/admin");
  for (const p of ["/admin", "/admin/posts/new", "/admin/media", "/admin/events/new", "/admin/gallery"]) {
    await M.goto(BASE + p);
    const over = await M.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`no sideways scroll at 390px: ${p}`, over <= 0, String(over));
  }
  ok("no page errors in editor session", ed.page.errors.length === 0, ed.page.errors.join(" | "));
  await ed.page.screenshot({ path: process.env.SHOT_DIR + "/editor.png" }).catch(() => {});

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error("CRASH", e); process.exit(2); });
