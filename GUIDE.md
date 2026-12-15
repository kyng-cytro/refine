# Self-Hosting Guide

---

## Prerequisites

- A Cloudflare account, or Docker with a domain or stable IP reachable from your devices
- An API key from at least one provider (OpenAI, Anthropic, Google AI)

---

## Deploy on Cloudflare

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/kyng-cytro/refine)

Cloudflare copies this repo to your GitHub or GitLab account, creates a D1 database, and deploys the server as a Worker. You'll be asked for two secrets:

- `ADMIN_TOKEN`: your admin panel password. Pick something long and random.
- `ENCRYPTION_KEY`: encrypts your provider API keys. Generate one with `openssl rand -hex 16` and keep a copy, because changing it later makes saved keys unreadable.

When it finishes, open `https://<your-worker>.workers.dev/admin/` and continue with [Initial setup](#initial-setup).

To deploy from your own machine instead:

```bash
git clone https://github.com/kyng-cytro/refine && cd refine
bun install
bunx wrangler login
bun run deploy
bunx wrangler secret put ADMIN_TOKEN
bunx wrangler secret put ENCRYPTION_KEY
```

---

## Deploy with Docker

The server is published as a prebuilt image at `ghcr.io/kyng-cytro/refine` — no need to clone or build. Run it with a persistent volume for the SQLite database:

```bash
docker run -d --name refine \
  -p 3000:3000 \
  -v refine-data:/data \
  -e HOST="https://refine.yourdomain.com" \
  -e ADMIN_TOKEN="a-strong-random-secret" \
  -e ENCRYPTION_KEY="$(openssl rand -hex 16)" \
  --restart unless-stopped \
  ghcr.io/kyng-cytro/refine:latest
```

Pin to a specific version (e.g. `ghcr.io/kyng-cytro/refine:0.1.0`) instead of `:latest` if you want reproducible deploys.

`HOST` is the address your devices will reach — use a LAN IP for local-only (`http://192.168.1.x:3000`) or a domain for external access. Migrations run automatically on startup.

The admin panel is at `http://your-host:3000/admin/`.

---

## Initial setup

1. Open `https://refine.yourdomain.com/admin/` and enter your `ADMIN_TOKEN`.
2. Go to **Providers** and add an API key for at least one provider.
3. Go to **Devices**, click **New Pairing Token**, and pick the device type:
   - **Mobile** — scan the QR code in the Refine Android app.
   - **Desktop** — click **Open in Refine** (or copy the link) on the machine running the desktop app; it opens the app via the `refine://` handler. Manual server-URL + token entry also works.
   - **Browser** — copy the server URL and token for manual entry.

### Getting the apps

- **Desktop** — download the installer for your OS (Windows `.exe`, macOS `.dmg`, Linux `.AppImage`/`.deb`) from the [latest release](https://github.com/kyng-cytro/refine/releases). Builds are unsigned for now, so expect a one-time "unidentified developer"/SmartScreen prompt on macOS/Windows.
- **Mobile** — grab the Android APK linked from the [latest release](https://github.com/kyng-cytro/refine/releases).

---

## Device management

Under **Devices** in the admin panel:

- View connected devices with their type (mobile/desktop/browser) and pairing label
- Re-pair a device with a new QR code or link, for example after moving the server. It keeps its history, tones and overrides, and the old connection stops working
- Set session expiry or revoke a session
- Override model availability per device

---

## Updating

### Cloudflare

In your copy of the repo, open **Actions → Update Refine → Run workflow**. It pulls in the latest version, and Cloudflare redeploys on the push. Your `wrangler.jsonc` and workflow files are left alone; any other edits you made to the code are overwritten.

### Docker

```bash
docker pull ghcr.io/kyng-cytro/refine:latest
docker rm -f refine
# re-run the same `docker run …` command from Deploy
```

Your data is preserved in the `refine-data` volume; migrations run automatically on startup.

---

## Environment variables

On Docker, pass these with `-e`. On Cloudflare, add them under **Settings → Variables and Secrets**. `PORT`, `DATABASE_URL` and `TURSO_AUTH_TOKEN` are Docker only.

| Variable | Required | Default | Description |
|---|---|---|---|
| `HOST` | No | The address you open it on | Public URL — used in pairing links. Set it when running behind a reverse proxy |
| `PORT` | No | `3000` | Port the server listens on |
| `APP_ENV` | No | `production` | `development` / `production` / `test` |
| `LOG_LEVEL` | No | `info` | `trace` / `debug` / `info` / `warn` / `error` / `fatal` |
| `DATABASE_URL` | No | `file:/data/refine.db` | Local file path or remote libsql URL |
| `TURSO_AUTH_TOKEN` | No | — | Auth token for remote libsql / Turso |
| `HISTORY_RETENTION_DAYS` | No | `0` | Delete history older than this many days (`0` keeps it forever) |
| `ADMIN_TOKEN` | Yes | — | Password for the admin panel and admin endpoints |
| `ENCRYPTION_KEY` | Yes | — | Key for encrypting provider API keys at rest |
