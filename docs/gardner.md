# Gardner Street render study

Open `/?start=gardner` on the Vite development server for a view across the street. Use `/?start=pearls` to go straight to the entrance. Press E to enter, walk up to the counter and press E to order. T toggles rain outside.

## Reproduce the comparisons

Set up [the browser checks](../CONTRIBUTING.md#browser-checks). Run the original build and the prototype on separate local Vite ports. The example assumes the original version is on 5180 and the prototype on 5173. Run both capture commands from the prototype checkout.

```sh
node tests/gardner-views.mjs http://127.0.0.1:5180/ original
node tests/gardner-views.mjs http://127.0.0.1:5173/ prototype
node tests/gardner-stream.mjs http://127.0.0.1:5173/
```

Open `/tests/gardner-review.html` on the prototype server. The two capture runs save four views per profile and frame counters under the ignored `checks/gardner/` directory. They use a fixed 74° vertical field of view so the original and updated street line up. Moving pedestrians can differ. Pass `desktop`, `phone` or `safe` as a final argument to repeat one profile.

The samples are short, stationary checks. Browser emulation misses real device heat, GPU memory limits and iOS reloads. Before a wider rollout, measure the first approach and repeated trips on a physical phone, then test rotation, backgrounding and WebGL recovery.

## What is reusable

- `src/gardnerPlan.js` projects the survey into local street coordinates. A frontage must match the location, width and direction of a mapped edge before its ground-floor wall is opened. Collision edges stay in place.
- `src/gardnerRow.js` groups shell geometry and small props separately. `src/gardner.js` creates them on approach and swaps to cheaper distant fronts. Each visit reuses the groups. The [city renderer](city.md) releases small props and surface buffers when their districts leave the active area.
- `src/gardnerGlass.js` captures two orthographic elevations into one texture. The shader moves the reflected view with the player. It approximates the static opposite frontage and omits moving vehicles and pedestrians. Safe mode skips the capture. The streaming check verifies the target is released after leaving and recreated on return.
- `src/gardnerArt.js` draws a shared shop graphics atlas and uses local pavement coordinates across terrain seams. The materials reuse the existing mobile texture limits.
- The lighting and camera adjustments now apply throughout Brighton in `src/game.js`. The sun direction stays fixed between streets.

The shop designs are artistic interpretations. The [Pearls frontage photo](https://travel.nyc3.cdn.digitaloceanspaces.com/image/united-kingdom/england/brighton-and-hove/pearls-bubble-tea-brighton-and-hove-1605796444.jpg) guided sign and display placement. [Sofia City](https://sofiacity.pages.dev/) was a visual reference for street lighting and materials.
