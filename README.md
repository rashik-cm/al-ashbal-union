# Al Ashbal Students’ Union (core release)
Needs Node 20+ and PostgreSQL.
1. `npm install`
2. Copy `.env.example` to `.env.local` and set DATABASE_URL. Also export it in your terminal.
3. `npm run db:setup`
4. `ADMIN_EMAIL=you@example.org ADMIN_PASSWORD='a-long-password' npm run admin:create`
5. `npm run dev`, then open http://localhost:3000/admin

Roles: set ADMIN_ROLE to editor, content_manager or media_manager for other accounts.
Production: `npm run build && npm start` behind HTTPS.

Uploads are stored in PostgreSQL (5 MB each). Upgrading an earlier copy: run `npm run db:setup` again.

Not yet built: cloud storage, translated content (only the menu is translated), Tailwind, website settings and SEO editor,
charts, albums and lightbox, video embeds, map, newsletter,
contact-form rate limiting. All content types share one `content` table for now.

Home page video: save your own MP4 as public/hero.mp4, then run `npm run build` again.
