---
"@refine/api": minor
"@refine/admin": minor
---

The server can now run on Cloudflare Workers with D1, alongside the existing Docker image, with a one-click deploy button. Pairing links use the address the server was opened on when `HOST` is unset, and the default tones are added once by a migration, so deleting one is permanent.

Error responses no longer include server stack traces and request headers are no longer logged. The admin shows readable error messages, and session expiry keeps the time you picked in your own timezone.
