# Setting up the content system

The website works without any of this (it shows the built-in content). Follow these steps to turn on the admin area at `/admin`, where editors write articles, add events, build photo albums and upload pictures and videos.

You need two free accounts: **Supabase** (login and database) and **Cloudflare** (file storage, R2).

## 1. Supabase

1. Create a project at supabase.com.
2. Open **SQL Editor**. Run `supabase/migrations/0001_base.sql`, then run `supabase/migrations/0002_cms.sql`. (Run them once, in that order.)
3. Open **Project Settings, API**. Copy the **Project URL** and the **anon public** key.
   **Never copy the `service_role` key into this website.** It is not needed and it would bypass every safety rule.
4. Open **Authentication, Users, Add user**. Create each person with an email and password, and tick "Auto confirm". Copy each person's **User UID**.
5. Give each person a role. In the SQL Editor, for one person at a time:

```sql
insert into roles (user_id, branch_id, role)
select 'PASTE-THE-USER-UID-HERE', id, 'approver'   -- or 'editor'
from branches where slug = 'port-harcourt';
```

* **editor**: writes and submits. Cannot publish.
* **approver**: publishes, sends work back, unpublishes. Choose these people carefully (for example the Mishkaham and one other leader).

Turn off public sign-ups in **Authentication, Sign In / Providers** so only people you add can have accounts.

## 2. Cloudflare R2

1. In Cloudflare, open **R2** and create a bucket (for example `mda-media`).
2. In the bucket's **Settings**, turn on public access: either connect your own domain (best, for example `media.yourdomain.org`) or enable the `r2.dev` address. Copy that public address.
3. Create an **API token**: R2, Manage API tokens, create a token with **Object Read & Write** for this bucket. Copy the Access Key ID, Secret Access Key, and your Account ID.
4. In the bucket's **Settings, CORS policy**, paste this (replace the first address with your real site address):

```json
[
  {
    "AllowedOrigins": ["https://YOUR-SITE-ADDRESS", "http://localhost:3000"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```

Without the CORS step, uploads from the browser will fail.

## 3. Website settings

Copy `.env.example` to `.env.local` and fill it in. On your host (for example Vercel) add the same values as environment variables, then **redeploy**: the Supabase address and key are baked in when the site is built.

| Setting | Where it comes from |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase step 3 |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Cloudflare step 3 |
| `R2_PUBLIC_BASE_URL` | Cloudflare step 2, no slash at the end |

Leave `R2_ENDPOINT` empty (it is only for tests).

## 4. Using it

Go to `/admin`, sign in, and:

* **Articles**: write with the toolbar (headings, lists, links, images, videos). Press **Submit for approval**. An approver then publishes it or sends it back with a note.
* **Events**, **Gallery**: same flow. A gallery album is a set of photos from the **Media library**.
* **Media library**: drag in photos and videos. Photos are shrunk automatically. Limits: photos 10 MB, videos 300 MB, PDFs 25 MB. Videos: MP4 or WebM, compress them first for slow connections.

Published changes appear on the public site within a minute.

## What is protected

* Permissions are enforced by the database itself, not only by the buttons you see. An editor cannot publish even by tampering with the page.
* Who wrote and who approved an item is recorded by the database and cannot be forged.
* Text written in the editor is cleaned before it is saved and again before it is shown. Images and videos are only allowed from your own R2 address.
* Only certain file types are accepted (no SVG or HTML), and the server checks the uploaded file really matches what was approved.

## Tests included

```
npm run test:db     # database permission rules (needs nothing else)
npm run test:unit   # slugs, upload rules, HTML cleaning
npm run test:e2e    # builds the site against a stand-in server and drives the admin in a real browser
```

The end-to-end test uses stand-ins for Supabase and R2 (that run your real migrations), so **do one real check on your real accounts**: sign in, upload a photo and a video, write and publish an article, and open it on a phone.
