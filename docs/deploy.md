# Releasing Brighton Racer

The reviewed `main` branch is the release source. Publishing is a manual maintainer action. Contributors can run the entire offline check without credentials.

```sh
npm ci
npm run deploy:check
```

The game uses one Cloudflare Worker named `brighton-racer` on `brightonracer.com`. The client opens a same-origin WebSocket at `/live`. The Worker routes it through the `ROOMS` binding to one shared `Freeplay` Durable Object. The `ASSETS` binding serves the built game. The local equivalent is `npm run multiplayer`.

`worker/live.mjs`, `worker/vehicles.mjs`, `worker/grids.mjs`, `worker/courses.mjs` and `worker/roads.mjs` ship together. Keep the module list in `ops/cloudflare.py` in sync with imports. The same socket handles freeplay and opt-in races. Each entrant carries a small grid snapshot in the [WebSocket attachment](https://developers.cloudflare.com/durable-objects/api/hibernatable-websockets-api/), so the room can recover a race after hibernating without a database of players. The browser imports the same vehicle table for steering, contact dimensions and model IDs. Keep existing primary IDs stable and run `npm run test:room` against the local simulator after editing the table.

## Production

1. Start from a clean checkout of the reviewed commit. Check the Worker changes, package scripts and dependencies before providing credentials.
2. Use a secret manager to supply `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` to the release process. Restrict the token to the account and zone for the game. The uploader reads the active zone, manages Workers scripts and custom domains, and reads DNS records when binding a new domain. Existing key-based setups can provide `CLOUDFLARE_EMAIL` and `CLOUDFLARE_API_KEY` in place of the token. Never put values in the repository, issue tracker or PR workflow.
3. Run `npm run deploy`. This runs the tests and build first, then calls `python3 ops/cloudflare.py --publish`. The uploader checks the account, hostname and existing bindings, uploads changed static assets, publishes the module and checks the custom domain. It disables the workers.dev endpoint and preview URLs. The first deployment creates the SQLite-backed class with migration tag `freeplay-v1`. Preserve that class and migration history when updating the Worker.
4. Run `npm run verify:live` against the same build. It compares every live asset with `dist/`. Open two tabs on [the game](https://brightonracer.com) to check the live count, movement and garage changes.

On a failed startup, the page checks the current HTML and each script and stylesheet in its build manifest before trying a single reload. An interrupted WebGL session uses the separate graphics recovery path. Reproduce a partial rollout on a local production preview with `node tests/recovery.mjs http://127.0.0.1:4188/ desktop rolling`. Use `safe` in place of `desktop` to check WebKit.

The offline check validates files and assembles the Worker metadata without contacting Cloudflare. It cannot verify account permissions, DNS or the live room. For a rollback, review any Durable Object migrations before redeploying a known good revision.

## Keeping both builds available during a switch

When the game is already live, use two releases to give the new hashed assets time to propagate. Keep a clean copy of the current live `dist` from its Git revision, for example in `checks/previous`. Every file in that copy must match the public site. Keep both client revisions compatible with the new Worker during this switch.

1. From the new revision run `npm run deploy:check`. Save a copy of the clean `dist` for the following release outside the build directory.
2. Run `python3 ops/rollout.py --prepare checks/previous`. This checks the old files against the public site and combines both sets of hashed assets in `dist`, keeping the existing home page. The prepared page is local until published.
3. Run `python3 ops/cloudflare.py --dry-run`, then `python3 ops/cloudflare.py --publish` with the usual release credentials.
4. Run `python3 ops/rollout.py --promote`. It verifies every staged file on the domain before changing the local home page. If propagation is incomplete, the existing entry stays in place. Repeat this step once the assets are available.
5. Repeat the dry run and publish commands from step 3, then run `npm run verify:live` and the two-browser check.

Only the home page changes in the second release. Run the commands against the prepared directory without rebuilding between phases. The next clean build drops the extra hashes. To abandon a switch, rebuild the intended Git revision and verify the live page before starting a new rollout.
