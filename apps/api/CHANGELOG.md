# @refine/api

## 0.5.0

### Minor Changes

- 24fbc29: The server can now run on Cloudflare Workers with D1, alongside the existing Docker image, with a one-click deploy button. Pairing links use the address the server was opened on when `HOST` is unset, and the default tones are added once by a migration, so deleting one is permanent.

  Error responses no longer include server stack traces and request headers are no longer logged. The admin shows readable error messages, and session expiry keeps the time you picked in your own timezone.

- c8742c7: Devices can be re-paired from the admin. It issues a new QR code or link for an existing device, which keeps its history, tones and model overrides, and the old connection stops working.

## 0.4.0

### Minor Changes

- 6124562: Apps and the server now report their versions to each other. When either side is out of date the app prompts to update, and when it's below the minimum supported version it blocks with an option to update or disconnect. The desktop app updates itself on Windows and Linux AppImage, the mobile app receives over-the-air updates, Settings shows the app and server versions, and the admin Devices tab shows each device's app version.

### Patch Changes

- 6124562: Start tray-only at login on macOS, turn auto apply on by default, and add a button to clear history.
- 6124562: Reject duplicate global tone slugs, renaming any existing duplicates during migration, and return a 409 instead of a 500 when a tone slug is taken. Undo deletes in the UI when the request fails, show errors when saving a tone fails on mobile, and fix pairing links whose device name contains a `%`.

## 0.3.1

### Patch Changes

- 9d0a5e2: Stop leaked model reasoning such as "user safety: safe" being returned as refined text, and move the system prompt into its own lib.

## 0.3.0

### Minor Changes

- fcc8818: Record every refine in a dedicated `usage` table with token counts and a cost snapshot computed from the model's list price at request time. Usage rows survive history pruning and privacy settings via optional links to history and session, and the admin usage endpoint now reads stored costs instead of a hardcoded price map. Existing history token data is backfilled into the new table.

## 0.2.0

### Minor Changes

- 69347d2: Add a usage overview to the admin dashboard: total refines and tokens, refines-per-day, and breakdowns by model, tone, and device over a selectable time range. Backed by a new `GET /admin/usage` endpoint that aggregates history (excluding private entries). Cost estimates are shown when an operator-provided per-model price map is configured.
- 897739c: Record token usage on each refine and honor per-request `save`/`private` flags: `save: false` skips history persistence entirely, and `private: true` stores the entry but hides it from the admin history view. Adds `is_private` and token columns to the history table.
- cb9754b: Add `POST /admin/history/prune` so retention can be driven by an external scheduler (e.g. cron-job.org) instead of only the built-in interval. Uses `HISTORY_RETENTION_DAYS` by default, or an optional `?days=N` override, and returns the number of rows deleted.
- 4e41f50: Add an optional history retention policy. Set `HISTORY_RETENTION_DAYS` to auto-delete history older than N days; a cleanup job runs at startup and every 12 hours. Unset or `0` keeps history forever.

## 0.1.0

### Minor Changes

- [#6](https://github.com/kyng-cytro/refine/pull/6) [`704aa74`](https://github.com/kyng-cytro/refine/commit/704aa744910d0697103622af91a54cc700a84ee2) Thanks [@kyng-cytro](https://github.com/kyng-cytro)! - Initial 0.1.0 release: self-hostable API + admin (Docker image on GHCR), the Electron desktop app (Windows/macOS/Linux installers), and the mobile app (EAS Android build). Includes device types (mobile/desktop/browser) across pairing.

## 0.1.0

### Minor Changes

- [#2](https://github.com/kyng-cytro/refine/pull/2) [`2705d25`](https://github.com/kyng-cytro/refine/commit/2705d25a0bcdc7166bed5bd71363e14f8bc836eb) Thanks [@kyng-cytro](https://github.com/kyng-cytro)! - Add the Electron desktop app (Material 3 UI, global-shortcut refine flow, system tray, overlay indicator, `refine://` deep-link pairing) and first-class device types (`mobile` | `desktop` | `browser`) threaded through pairing tokens, sessions, the deep link, and the admin UI.

### Patch Changes

- Updated dependencies [[`2705d25`](https://github.com/kyng-cytro/refine/commit/2705d25a0bcdc7166bed5bd71363e14f8bc836eb)]:
  - @refine/schemas@0.1.0
  - @refine/db@0.1.0
