# Mwaghavul community website (Port Harcourt)

Next.js, TypeScript, Tailwind. Built so it can grow into the national Mwaghavul Development Association site.

```
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build
```

The public pages work on their own using the content in `src/lib/content.ts`.
The content management system (`/admin`: articles, events, gallery, media library) turns on once Supabase and Cloudflare R2 are configured: see **SETUP-CMS.md**.

Folders: `src/app/(site)` public pages, `src/app/admin` staff area, `src/lib/cms` CMS logic, `supabase/migrations` database, `tests` test suites.
