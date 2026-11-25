# Insafi backend

Fastify + TypeScript (strict) + MariaDB. Listens on `127.0.0.1:3200` only; nginx is the only public entry.
Architecture and rules: [`../docs/architecture-plan.md`](../docs/architecture-plan.md).

## Requirements

- Node 24 LTS. Dev and tests run `.ts` directly (Node type stripping); production runs the `tsc` output in `dist/`.
- MariaDB 10.11 LTS, the same version locally and in production. Local: standalone install, Windows service `MariaDB1011`,
  port 3307, `bind-address=127.0.0.1` under `[mysqld]` in its `my.ini` (not XAMPP's server on 3306).

## Database accounts (least privilege)

Two accounts per database, never `root`:

| Account | Rights | Used by |
|---|---|---|
| `insafi_migrator` | DDL + DML on `insafi.*` **WITH GRANT OPTION** | `npm run migrate` only |
| `insafi_app` | table-level grants written in each migration | the running API and CLI |

`insafi_app` has `DELETE` on exactly one table (`customers`, only for customers without orders) and only `SELECT, INSERT`
on `audit_log` and `activity`, so history is append-only even if the app is compromised. Orders and payments are never
hard-deleted: orders get `deleted_at`, payments get `voided_at`. MariaDB cannot subtract one table from a database-wide grant, which is why the app account gets
per-table grants, and why every migration that creates a table must also `GRANT` on it to `{{app_account}}`
(the runner substitutes `'DB_APP_USER'@'DB_HOST'`).

Tests use a separate pair, `insafi_test_migrator` / `insafi_test_app`, on `insafi_test`. The migrator there may also DROP
(tests reset the schema; the reset refuses any database not named `*_test`).

One-time setup as an admin account (passwords are random, written only to `.env` / `.env.test`):

```sql
CREATE DATABASE insafi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'insafi_migrator'@'127.0.0.1' IDENTIFIED BY '<random>';
CREATE USER 'insafi_app'@'127.0.0.1' IDENTIFIED BY '<random>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP
  ON insafi.* TO 'insafi_migrator'@'127.0.0.1' WITH GRANT OPTION;
-- repeat with insafi_test / insafi_test_migrator / insafi_test_app
```

The app account gets nothing here; migrations grant it table by table.

## Setup

```powershell
cd backend
npm install
copy .env.example .env        # fill in values; same for .env.test pointing at insafi_test
npm run migrate
npm run create-super-admin -- <username> "Display Name"
npm run dev
```

`create-super-admin` works only while no super admin exists. It prints a generated password, the TOTP secret/URI and 10
recovery codes **once**. In production use the `:prod` variants (they run the compiled `dist/`).

## Account recovery (server only)

Super admins are never reset, unlocked or deactivated through the API (it answers `409 use_cli_for_super_admin`), so a
stolen super admin session cannot shut out the others. Recovery runs on the server, which is the only place with the
`.env` and database access. Each command writes an audit entry (`details.via = "cli"`, no actor).

| Situation | Command (dev) | Production | Effect |
|---|---|---|---|
| Account locked (too many wrong passwords/codes) | `npm run unlock-user -- <username>` | `npm run unlock-user:prod -- <username>` | Clears the lock and the failure counter. Password, 2FA and sessions unchanged. |
| Super admin lost the authenticator and the recovery codes | `npm run reset-super-admin-2fa -- <username>` | `npm run reset-super-admin-2fa:prod -- <username>` | Prints a new TOTP secret/URI and 10 recovery codes **once**; old secret and codes stop working; every session of the account ends; lock cleared. Password unchanged. Refuses CS accounts (reset those from Pengguna). |

Procedure: log in to the VPS over SSH, `cd` to the backend folder, run the command, enter the new secret in the
authenticator app right away and store the recovery codes in a password manager. Never paste the output into chat or tickets.

## Scripts

| Script | What |
|---|---|
| `npm run dev` | API with watch, reads `.env` |
| `npm test` | all tests against `insafi_test`, reads `.env.test` |
| `npm run typecheck` | `tsc --noEmit` over `src` and `test` |
| `npm run build` / `npm start` | compile to `dist/` and run it (production) |
| `npm run migrate` / `migrate:prod` | apply pending `migrations/NNN_name.sql` (dev: `src`, prod: `dist`) |
| `npm run seed-content` / `seed-content:prod` | fill the CMS from `seed/content.json` (see "Website content") |

## Endpoints so far

| Route | Access |
|---|---|
| `GET /health` | public; 503 if the DB is unreachable |
| `POST /api/admin/auth/login` | public, rate-limited per IP; body `{username, password, otp?, recoveryCode?}` |
| `POST /api/admin/auth/logout` | `super_admin`, `cs` |
| `GET /api/admin/me` | `super_admin`, `cs` |
| `GET /api/admin/audit-log` | `super_admin` (latest 100) |
| `GET /api/admin/bootstrap`, `dashboard`, `search`, `orders`, `orders/:id`, `customers`, `customers/:id`, `payments`, `files/:id` | `super_admin`, `cs` |
| `POST /api/admin/orders`, `PUT orders/:id`, `PATCH orders/:id/stage`, `POST orders/:id/complete`, `POST orders/:id/duplicate` | `super_admin`, `cs` (CS may not set or leave stage `batal`) |
| `POST /api/admin/customers`, `PUT customers/:id`, `POST payments`, `POST files` | `super_admin`, `cs` |
| `DELETE /api/admin/orders/:id`, `DELETE payments/:id` (void), `DELETE customers/:id`, `PUT settings` | `super_admin` only |

| `POST /api/admin/media` (multipart: `file` + `alt`), `GET media`, `PATCH media/:id` (alt), `DELETE media/:id` | `super_admin` only |
| `GET /media/:hash/:width.webp\|avif` | public, immutable cache (nginx serves the same folder directly in production) |

Accounts and 2FA (Tahap 4), all in `src/accounts.ts`:

| Route | Access |
|---|---|
| `GET /api/admin/users`, `POST users` (CS only, returns a one-time `temporaryPassword`), `PATCH users/:id` (name; active for CS only), `POST users/:id/reset-password` (CS only), `POST users/:id/reset-2fa` (CS only) | `super_admin` |
| `POST /api/admin/me/password` | `super_admin`, `cs` (also while the password is temporary); signs out the other devices |
| `GET /api/admin/me/security`, `POST me/2fa/new`, `POST me/2fa/enable`, `POST me/2fa/recovery-codes` | `super_admin`, `cs` |

Accounts created or reset by a super admin carry `must_change_password`; until the person sets their own password every
other route answers `403 password_change_required`. Super admins are only created with the CLI and keep 2FA mandatory.

Public images (Tahap 3): uploads are checked by their bytes (JPEG/PNG/WebP/AVIF only; SVG, GIF/animation, TIFF refused),
limited to `MEDIA_MAX_PIXELS` (default 80 MP, checked before decoding), decoded once to catch truncated files, then
re-encoded as WebP + AVIF at 480/960/1600/2400 px (never upscaled). Re-encoding drops EXIF/GPS and normalises colour to
sRGB. The untouched original stays in `DATA_DIR/media/originals/<id>` (private, never served); variants live in
`DATA_DIR/media/public/<hash>/`. Deleting hides the image and removes its public files but keeps the original. A 24 MP
photo takes about 5 s to process.

Order rules (DP 50% before production, full payment before shipping, locked invoice numbers, price snapshots) are ported
from the SQLite dashboard into `src/orders/` and enforced server-side. Every money-touching change locks the order row
(`SELECT ... FOR UPDATE`) so simultaneous payments and edits of one order are serialized. Private files (designs, payment
proofs) are stored under `DATA_DIR/private/<uuid>`, type-checked by their bytes, and only served to logged-in users.

Every route must declare `config: { access: 'public' | Role[] }`; a route without it makes the server fail to start.

## Website content (CMS, Tahap 5)

`src/content/`. Types: `product`, `material`, `size_chart`, `portfolio`, `contact` (one entry, slug `utama`), `page`.
Every save is a new row in `content_revisions` (append-only: the runtime account has only SELECT/INSERT); the newest
revision is the draft, `published_revision` is what the site shows. Restoring an old version creates a new draft.

| Route | Access |
|---|---|
| `GET /api/admin/content?type=`, `GET content/:id` (with history), `GET content/preview` (public shape, drafts) | `super_admin` |
| `POST /api/admin/content`, `PUT content/:id/draft` (`baseRevision`, 409 if stale), `POST content/:id/publish` (`revision` = newest), `/unpublish`, `/restore` (`revision`, `baseRevision`), `PATCH content/:id` (`sortOrder`, `archived`), `POST content/publish-drafts` | `super_admin` |
| `GET /api/admin/settings/revisions`, `POST settings/revisions/:id/restore` (`updatedAt` of the config you looked at) | `super_admin` |
| `GET /api/admin/media?ids=a,b` (up to 60 ids) | `super_admin` |
| `POST /api/admin/content/preview-token` → `{token, expiresAt}` (audited, the token itself is not logged) | `super_admin` |
| `GET /api/public/content/preview` with header `X-Preview-Token` | public, but returns drafts only for a valid token (else 401); always `no-store`, `noindex`, `Referrer-Policy: no-referrer`; 60/min/IP. Called by the website's server only. |
| `GET /api/public/content` | public: published content + prices, no cookie, `Cache-Control: public, max-age=60, stale-while-revalidate=300`, `ETag`/304, 120 requests/min/IP, bounded by `CONTENT_MAX_PUBLIC_BYTES` (default 1.5 MB; a publish that would exceed it is refused with 413) |

Rules:
- **Prices live only in the order configuration** (`settings.config`, edited in Pengaturan). The schemas are `.strict()`, so a
  `price`/`jersey`/… field in content is refused. The public payload's `pricing` and `materials[].jersey/pants` are a
  projection of that configuration. Every save of Pengaturan writes a `settings_revisions` row and an audit entry with
  `changes: [{field, from, to}]`; restoring an old revision does the same with `action: settings_restored`.
- **Plain text only.** Text fields refuse anything that starts like an HTML tag (`<` directly followed by a letter, `/`, `!`
  or `?`), `javascript:`/`vbscript:`/`data:text/html`, `on…=` handlers and control characters. The website must still
  render the text escaped.
- Images reference the media library (`mediaId`); the public payload resolves them to URLs, size and alt text. An image
  used by a draft or published item cannot be deleted (409). `vectorFile` may only point at a static SVG of the website.
- Materials in the CMS only add description/photos to a material id that exists in the price configuration.

Draft preview on the website (Tahap 6): the token is `base64url(claims).HMAC-SHA256` signed with `PREVIEW_TOKEN_SECRET`
(required, at least 32 random bytes, base64; the `.env.example` placeholder is refused). Claims hold only the expiry
(at most 10 minutes), the environment (`NODE_ENV:DB_NAME`, so a dev token fails in production) and a nonce: no user data.
It only unlocks draft website content. The website puts it in `?preview=` and forwards it as a header; nginx must log
`$uri`, not `$request_uri`, so the token stays out of access logs (Tahap 7).

Seeding (fills an empty site; safe to run again, existing type+slug entries are skipped):

```powershell
npm run seed-content                                   # dev: website = repo root
npm run seed-content:prod -- --website-dir /srv/insafi-web   # production
```

It reads `seed/content.json` (made by `node backend/seed/extract-from-website.mjs` from the website's `src/lib`, read-only)
and the image files under `<website>/public/media` (read-only), runs every image through the normal media pipeline
(about 3 minutes for the ~180 images), and publishes each entry. If the business-profile WhatsApp still has the old
shipped default, it is set to the public contact number (audited as a settings revision).

## Security notes

- **Back up `TOTP_ENC_KEY` separately from the database dumps.** TOTP secrets are stored AES-256-GCM encrypted with it.
  Without the key, restored dumps cannot verify any 2FA code (super admins would need recovery codes or a manual reset).
  Keeping it next to the dump defeats the encryption, so store it apart (e.g. a password manager), not in the same archive.
- Passwords: argon2id (m=19456, t=2, p=1), min 12 chars, breached-password list (see below).
- Login lock: after 5 failures, locked 1 min, then 2, 4, ... capped at 60 min; the counter resets on success. Plus
  10 attempts / minute / IP (in memory). Every failure answers the same `invalid_credentials`. A wrong current password
  (change password, enable 2FA, new recovery codes) or a wrong 2FA code inside a session counts toward the same lock;
  when it locks the account, all its sessions end. A typo in the code for a *new* 2FA secret does not count.
- Orders: only a super admin may set a total of Rp0 (CS gets 403 on create, edit and duplicate). The audit entry of every
  order create/edit records `totalBefore`, `totalAfter`, `discountType` and `discount`.
- Ids (orders, customers, payments, files, activity) are `ascii_bin` since migration 005: exact and case-sensitive.
- Error logs never contain the SQL text of a database error (it carries bound values).
- Common passwords: 29,951 breached passwords of 12+ characters in `resources/common-passwords.txt` (source and hashes
  in `resources/README.md`), loaded once at start.
- Real client IP: Fastify trusts `X-Forwarded-For` only from `127.0.0.1`. nginx must set it from `$remote_addr` after
  `real_ip` has resolved `CF-Connecting-IP` (only from Cloudflare ranges), see Tahap 7.
- Cookies: `__Host-insafi_sid` (HttpOnly, Secure, SameSite=Lax, Path=/) when `COOKIE_SECURE=true` (forced in production);
  `insafi_sid` without Secure for plain `http://localhost` dev.
- CSRF: non-GET requests need `Origin` equal to `ALLOWED_ORIGIN`; only JSON bodies are parsed (`text/plain` and forms → 415).
- Headers on every response: `nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, strict CSP,
  `X-Robots-Tag: noindex`, `Cache-Control: no-store`, HSTS when secure.
- A failed migration may be half-applied (MariaDB auto-commits DDL): fix by hand, then rerun.
