# Lantern Platform

Repository: `github.com/furiousnur/lantern-platform`

Personal website for **Md. Nur Alam**, built with **NestJS**, **React** and **MySQL**.

A brass lantern hangs on a rod beside the menu. When you pick a section (or scroll to one), the lantern swings down to it, and every label glows by how close it is to the flame. On phones, the lantern runs along a wire in the bottom menu instead. The admin panel uses the same lantern navigation.

## What's inside

```
lantern-platform/
├─ server/            NestJS API (TypeORM + MySQL, JWT admin auth, file uploads)
│  ├─ src/entities/   tables: settings, sections, experiences, projects, skills, services, education, learning, messages, admins
│  ├─ src/admin/      admin CRUD + reorder + uploads + messages
│  ├─ src/public/     /api/site (all public content) and /api/contact
│  ├─ src/auth/       login, current admin, change name/email/password
│  └─ src/seed.ts     fills the database with your CV content and creates the admin
├─ client/            React + Vite
│  ├─ src/Lantern.jsx the swinging-lantern navigation (spring + pendulum physics)
│  ├─ src/site/       the public portfolio
│  └─ src/admin/      the admin panel
├─ Dockerfile, docker-compose.yml
└─ package.json       root scripts
```

## Push to GitHub

```bash
cd lantern-platform
git init
git add .
git commit -m "Initial commit: Lantern Platform"
git branch -M main
git remote add origin https://github.com/furiousnur/lantern-platform.git
git push -u origin main
```

## Run it locally

You need Node 20+ and MySQL 8 (or MariaDB 10.6+).

1. Create the database:

   ```sql
   CREATE DATABASE portfolio CHARACTER SET utf8mb4;
   CREATE USER 'portfolio'@'localhost' IDENTIFIED BY 'secret';
   GRANT ALL ON portfolio.* TO 'portfolio'@'localhost';
   ```

2. Configure the server:

   ```bash
   cp server/.env.example server/.env
   # edit server/.env: DB password, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
   ```

3. Install, build, seed and start:

   ```bash
   npm run setup     # installs server + client packages
   npm run build     # builds React, then NestJS
   npm run seed      # creates tables, loads your CV content, creates the admin
   npm start         # http://localhost:3000
   ```

- Site: `http://localhost:3000`
- Admin: `http://localhost:3000/admin` (log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`)

**Change the admin password** after the first login: Admin → Account.

### While developing the front end

Run `npm run dev:server` in one terminal and `npm run dev:client` in another, then open `http://localhost:5173`. Vite sends `/api` and `/uploads` to the NestJS server on port 3000.

## Free hosting: Render + TiDB Cloud

1. **Database:** sign up at [tidbcloud.com](https://tidbcloud.com), create a free *Starter* (MySQL-compatible) instance, then run `CREATE DATABASE portfolio;` in its SQL editor. Note the host, port (4000), user and password from **Connect**.
2. **App:** sign up at [render.com](https://render.com) with GitHub, choose **New → Blueprint**, pick this repo, and fill in `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
3. Render builds and starts the app at `https://lantern-platform-xxxx.onrender.com`. The admin panel is at `/admin`.

On the free plan the app sleeps after 15 minutes without visitors and takes about a minute to wake up. Files uploaded in the admin panel are lost when it restarts, so put images you want to keep in `client/public/` and push them to GitHub.

## Run it with Docker

```bash
docker compose up -d --build
```

This starts MySQL and the app on port 3000, seeds the database the first time, and keeps the database and uploads in Docker volumes. Change `JWT_SECRET`, `ADMIN_PASSWORD` and the DB passwords in `docker-compose.yml` before you deploy.

## What the admin panel manages

| Page | What you can do |
| --- | --- |
| Overview | Counts, latest messages, quick links |
| Profile & site | Name, monogram, role, tagline, availability, portrait, hero text and quote, about, contact details, GitHub / LinkedIn / website, résumé PDF, browser title, search description, footer |
| Menu & sections | Rename each menu item, change its icon, heading and intro line, reorder the menu, hide a section |
| Experience | Add / edit / delete roles, highlights, tech tags, "current" flag, reorder, hide |
| Projects | Title, status, summary, description, tech, live and code links, cover image upload, featured (full width), reorder, hide |
| Skills | Skill groups with their tools; highlight a group to set it larger |
| What I do | Services list (numbered I, II, III… on the site) |
| Education · Learning | Degrees and "currently learning" topics |
| Letters | Messages from the contact form: read, mark unread, reply by email, delete |
| Account | Admin name, login email, password |

Delete buttons ask for a second click to confirm. Hidden items stay in the database and can be shown again with the eye button.

## API

Public:

- `GET /api/site`: settings, enabled sections and all visible content in one response
- `POST /api/contact`: `{ name, email, subject, body }` (honeypot field and a 5-per-hour limit per IP)

Admin (header `Authorization: Bearer <token>`):

- `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/account`
- `GET /api/admin/stats`
- `GET | PUT /api/admin/settings`
- `GET | POST /api/admin/:resource`, `PUT | DELETE /api/admin/:resource/:id`, `PUT /api/admin/:resource/reorder`
  (resources: `sections`, `experiences`, `projects`, `skills`, `services`, `education`, `learning`)
- `GET /api/admin/messages`, `PUT | DELETE /api/admin/messages/:id`
- `POST /api/admin/upload` (multipart field `file`: images or PDF, up to 8 MB)

## Notes

- Tables are created and updated from the entities automatically (`DB_SYNC=true`). If you add TypeORM migrations later, set it to `false`.
- `npm run seed` only adds what's missing, so it never overwrites your edits. `npm --prefix server run seed -- --fresh` resets all content to the CV version. It keeps your messages and your admin account.
- Uploaded files are stored in `server/uploads/` and served at `/uploads/...`.
- Fonts (Cormorant Garamond, EB Garamond, IBM Plex Mono) are bundled, so there are no Google Fonts calls.
- The lantern respects "reduce motion": it stops swinging and moves straight to the active item.
