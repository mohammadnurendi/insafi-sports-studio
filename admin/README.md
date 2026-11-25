# Insafi admin UI (Tahap 4)

Order dashboard for the team, served at `https://admin.insafisports.com/admininsafiid/` (the root of the subdomain
redirects there). It is a **static export** (Next.js `output: 'export'`): `npm run build` writes plain files to `out/`,
nginx serves them, and every request goes to the backend under `/api/admin/*` on the same origin (cookies and the CSRF
`Origin` check depend on that). No Node process runs for this UI in production.

**Why a subdomain** (Tahap 0 decision, see `docs/architecture-plan.md` section 2): the public site on `insafisports.com`
never receives the admin session. The cookie is `__Host-insafi_sid` (Secure, no `Domain`, so host-only), and the backend
only accepts non-GET requests whose `Origin` is `https://admin.insafisports.com` (`ALLOWED_ORIGIN`). An XSS bug on a public
page therefore cannot act as an admin. The public site only calls `/api/public/*` (read-only, no cookie). Keep the
`/admininsafiid` basePath: the UI and its links depend on it.

## Roles in the UI

| Menu | `cs` | `super_admin` |
|---|---|---|
| Dashboard, Pesanan, Produksi, Keuangan, Pelanggan | yes | yes |
| Akun saya (own password, 2FA) | yes | yes |
| Pengaturan (prices, invoice, team) | no | yes |
| Konten website (CMS: products, materials, size charts, portfolio, contact, pages; price history; draft preview) | no | yes |
| Pengguna (create CS, reset password/2FA, deactivate) | no | yes |
| Riwayat aktivitas (audit log) | no | yes |

Hiding a menu entry or button is courtesy only; the backend refuses the same actions with 403 (see `backend/README.md`).
A new or reset account has a temporary password: the UI forces a new one before anything else loads
(the backend answers `password_change_required` to every other route until then).

## Run locally

```powershell
cd backend ; npm run dev        # API on :3200 (ALLOWED_ORIGIN must be http://localhost:3100)
cd admin   ; npm run dev        # UI on :3100/admininsafiid, proxies /api to :3200
```

`next dev` rewrites `/api/*` to `API_ORIGIN` (default `http://127.0.0.1:3200`). `npm run build` ignores rewrites; in
production nginx does the same job (Tahap 7).

`NEXT_PUBLIC_SITE_ORIGIN` (build time, not a secret): the public website opened by "Lihat di website" in Konten website
(draft preview with a token valid for at most 10 minutes). Default in development `http://localhost:8080` (the website's
Vite port; set it if Vite picked another one). Production builds must set it (e.g. `https://insafisports.com`),
otherwise the button stays disabled.

## Notes

- Files shared with the backend (`app/lib/domain.js`, `catalog.js`, `payment-rules.js`, `order-edit.js`, `invoice-number.js`,
  `default-config.*`) are copies of `backend/src/orders/lib/`. The backend is the authority; these only give instant feedback
  in the form. Keep them in sync when a rule changes: `backend/test/shared-rules.test.ts` fails as soon as they differ.
- 2FA setup shows the secret as text (no QR code, to avoid a dependency): add the account manually in the authenticator app.
- `npm test` covers the API client (login, second step, error sentences). Business rules are tested in `backend/`.
- Lint (`npm run lint`, after Tahap 0: 40 = 4 errors + 36 warnings). `useData`, `Modal` and the page resets were fixed; the
  4 remaining `set-state-in-effect` errors (initial route and customer opening in `AdminApp`, loading in `FinanceDialog`
  and `OrderEditor`) need the data loading rewritten and are on the Tahap 7 deferred list. Warnings: unused variables,
  `<img>` and hook dependencies. None of them affect the build.
- `next.config.ts` sets `agentRules: false`: otherwise `next dev` writes `AGENTS.md` / `CLAUDE.md` when an AI agent runs it.
- Konten website (`app/components/Content.jsx`): one generic form driven by a field spec per content type (keep it in step
  with `backend/src/content/schemas.ts`). Draft preview renders CMS text as React text, never as HTML. Prices are shown
  read-only there and edited in Pengaturan. Pengaturan warns when the business-profile WhatsApp differs from the CMS contact.
- `next dev` also proxies `/media/*` to the backend so the editor can show library images (nginx does this in production).
- Known accessibility gap: `Field` wraps the control in its `<label>`, so a textarea's accessible name includes its current
  text ("Deskripsi Desain cream …"). Use `htmlFor`/`id` when this is reworked.
- The order editor tabs are an ARIA tablist (arrow keys, Home/End); browser tests select them by role `tab`.
