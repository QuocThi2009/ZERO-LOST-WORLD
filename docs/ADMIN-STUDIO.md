# ZERO ADMIN STUDIO backend

The game remains a static ES module app and does not ship a password or a browser-only authentication check. `server/adminServer.js` is an optional, dependency-free Node API. The Admin Studio keyboard entry is **Alt+Shift+A**. It stays locked unless `GET ./api/admin/status` reports `authConfigured: true`.

## Production setup

1. Run the Node API behind an HTTPS reverse proxy on the same origin as the game, mapping the game's `./api/admin/*` path to this API. Keep the proxy and API on a private network; the API binds to `127.0.0.1` by default.
2. Generate a random 16-byte salt and a 64-byte scrypt hash for the chosen administrator password. Store only `scrypt$<32 hex salt>$<128 hex hash>` in the deployment secret store as `ZERO_ADMIN_PASSWORD_HASH`. Do not put the password or hash in this repository or client JavaScript.
3. Set `ZERO_ADMIN_COOKIE_SECURE=true`, `ZERO_ADMIN_PORT` if needed, and serve the game and API over HTTPS. Keep the proxy's `Host` and `X-Forwarded-Proto` headers correct.
4. The API uses a short-lived HttpOnly, SameSite=Strict cookie, limits login attempts by source IP, checks request origins, caps JSON request sizes, and validates every command before approving it. Password and admin session tokens are never written to localStorage.

To generate the hash, use Node's built-in `crypto.scryptSync(password, salt, 64)` and a cryptographically random salt. Supply the password from a secret manager or a protected prompt; do not put it in a command saved to shell history.

## Static hosting limitation

GitHub Pages cannot run this Node API or reverse proxy. On GitHub Pages alone, the studio deliberately reports that authentication is not configured and keeps its password field disabled. Deploy the API on a server and route the same-origin path to it before enabling the feature. The approved gameplay tools update the current browser game and its existing v3 local save; the server authorizes commands but does not host or synchronize save data.

The current game has no health, energy, currency, or combat systems, so those Admin actions are shown disabled rather than simulated.
