# Contributing to Brighton Racer

A good first PR might fix one shopfront, improve a junction or reproduce a driving bug in a test. If you spot something wrong with the map, include the nearest street or landmark and which way you were facing. A short route from a map destination is especially helpful.

## Open a pull request

1. [Fork the repository](https://github.com/montyanderson/brighton-racer/fork) on GitHub and clone your fork. Use a GitHub no-reply email for your commits if you want to keep your address private.
2. Create a branch from the current `main`, for example `git switch -c fix-pier-entrance`.
3. Run `npm ci` and `npm run dev`. The [README](README.md) covers controls and local multiplayer.
4. Make one focused change. Run `npm run deploy:check` and any relevant browser checks below. Mention anything you couldn't test.
5. Push your branch with `git push -u origin HEAD`. Open a pull request against `montyanderson/brighton-racer:main`. Describe how to try the change and include before and after views for visual work.

You don't need production access. The PR workflow uses read-only repository permissions and runs without Cloudflare credentials. A maintainer reviews changes before release.

## Browser checks

Install the test browsers once with `npx playwright install chromium webkit`. You can also set `CHROMIUM_PATH` to a local Chromium executable. Tests save screenshots in the ignored `checks/` directory.

- With Vite running, `node tests/interface.mjs http://127.0.0.1:5173/ desktop` checks the HUD, map, place search and garage with sound muted. Replace `desktop` with `phone` for WebKit in portrait and landscape. Set `CAPTURE_UI=1` to save screenshots. `node tests/frame-pacing.mjs` checks the Power saver cadence without opening a browser. Run `node tests/laptop.mjs http://127.0.0.1:5173/` against Vite for a muted drive that measures the parked frame rate and the first frame after acceleration. Use a machine with hardware acceleration for timing checks.
- With Vite running, `node tests/speed-meet.mjs http://127.0.0.1:5173/ desktop` drives all ten heats. Use `safe` and `wide` for portrait and landscape WebKit. The headless simulation in `npm test` also checks jump starts and missed shifts.
- If you change vehicle geometry, [rebuild the distant traffic models](docs/city.md#changing-a-vehicle) with `npm run traffic:pack`. With Vite running, `node tests/venue-stream.mjs http://127.0.0.1:5173/` checks Open Market and all 13 Palace Pier rides on desktop and WebKit phone profiles.
- For active wings, lamps, cockpit geometry and garage comparison, see the [Saltdean tests](docs/saltdean.md#checks).
- Run `npm run test:finishes` for paint, wheel and tint checks on all 138 road vehicles. Run `npm run test:vehicles` to check geometry budgets, garage repairs, distance swaps and wheel layouts. Both start their own server. With Vite running, `node tests/driver-view.mjs http://127.0.0.1:5173/ desktop` checks the 123 steering-wheel views, including looking back, returning to the garage and seeing damage inside the car. After changing a model, regenerate the preview images with `npm run showroom`. With Vite running, `node tests/fleet.mjs http://127.0.0.1:5173/ desktop` checks model selection, driver positions and repeated garage visits.
- With Vite running, `node tests/convertible.mjs http://127.0.0.1:5173/ desktop` checks the roof controls, headroom and cockpit. Run `node tests/skipper.mjs http://127.0.0.1:5173/ desktop` for the beach transition and `node tests/timed.mjs http://127.0.0.1:5173/ desktop --gold surf-run` for both crossings. Substitute `safe` for the WebKit phone profile.
- On the production preview, `node tests/recovery.mjs http://127.0.0.1:4188/ safe` simulates interrupted downloads on a WebKit phone profile. Use `desktop` to check Chromium.
- With `npm run dev` running, try `node tests/impact.mjs http://127.0.0.1:5173/ desktop`. Use the port Vite prints. This test needs the development build to inspect damage and recovery.
- With `npm run multiplayer` running and other game tabs closed, run the following checks one at a time in another terminal.

```sh
npm run test:room
npm run test:garage
node tests/garage.mjs http://127.0.0.1:8787/ portrait
node tests/online.mjs http://127.0.0.1:8787/ local garage
```

See [Freeplay](docs/freeplay.md) for the driving and garage tests and [Rendering Brighton and Hove](docs/city.md) for city captures and rebuilding the survey layers.

For rendering changes, try a desktop view and a narrow phone view. Check `?safe=1` too. For networking changes, check both tabs can reconnect, exchange car finishes and collide. Keep packet validation in the Worker in sync with the client.

## Map and texture changes

Run `npm run survey:shops` to find buildings that still need a local photograph or a sign. The [frontage guide](docs/frontages.md) explains how to update a branch and check it in the game.

- Keep edits local to the feature you are changing. Game coordinates are in metres, with x increasing east and z increasing south. The origin is near 50.8262° N, 0.1355° W.
- Keep building indices stable. The district packer and material tables depend on them. Avoid reformatting whole map datasets.
- The processed map in `src/` is checked in. The optional GIS scripts in `ops/` are for rebuilding specific layers from local source extracts. They can overwrite data. Read the script first and inspect the diff. No raw survey archives or GIS libraries are needed to run the game.
- If you change a desktop texture listed in `ops/phone-textures.mjs`, run `npm run textures` to refresh the smaller phone versions. Check mobile memory usage before increasing texture sizes.
- Only contribute work you can share. Credit sources and permissions for new data or artwork. Remove faces, real number plates, contact information and location metadata from imagery. Keep private files, screenshots with personal details, credentials and local paths out of commits and issues.
