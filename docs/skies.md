# Skies over the Channel

[![Sunrise from the beach west of Palace Pier](first-light.jpg)](https://brightonracer.com/?start=dawn)

Choose **First light** under **Play → Drives**. Look east across the shingle and the low sun shines through the pier. Press **P** to take a photograph. [Sunset beach](https://brightonracer.com/?start=sunset) faces the other way, towards the West Pier.

## Time controls

Press **N** to step through Day, Sunset, Night and Dawn. The light stays at that time while clouds move and the waves change. The same choices are on the map under **Controls → Time of day**. Press **T** for rain.

Select **Rolling day** in that menu or [open a rolling drive](https://brightonracer.com/?start=james&light=cycle&car=fenn). One game hour lasts 90 seconds. The clock on the minimap shows game time. The cycle runs from a common epoch, so friends who choose it see the same time if their device clocks agree. You can keep a favourite fixed time while another player follows the cycle. **N** leaves the cycle for Day.

Photo mode holds the current sky. Change the time or weather for the shot and close the camera to return to your drive. Rolling time catches up when you resume. Direct links accept `light=day`, `light=sunset`, `light=night`, `light=dawn` and `light=cycle`.

## Rendering

The sun follows an accelerated spring arc. A second direction describes a gibbous moon. These are artistic choices for driving and photography. The game does not predict sunrise or moon phase for a given date.

Moving clouds pass in front of the sky lights. A small table of cloud density from the existing panorama reduces the direct light on the street and the highlights on the water. The sky, sea and stars use the same wind. Cars refresh the sky in their reflections at ten game minute intervals while parked. On High and Ultra desktop settings, the glare pass uses the depth of the scene to scatter light through gaps between buildings and pier supports. Phone graphics use the direct sky shader.

## Data and credit

- The moon uses [NASA’s CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/), visualisation by Ernie Wright for NASA’s Scientific Visualization Studio. The brightness table uses [LROC wide-angle camera data](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720/lroc_color_2k.jpg) from the Lunar Reconnaissance Orbiter. Surface slopes come from [LOLA elevation samples](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720/ldem_4_uint.tif).
- The 1,600 stellar sources are local brightness peaks from the celestial projection in [NASA’s Deep Star Maps 2020](https://science.nasa.gov/svs/deep-star-maps-2020/) by Ernie Wright. The [4K EXR](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004800/a004851/starmap_2020_4k.exr) includes data from Hipparcos, Tycho and Gaia, among others. The game projects those directions at Brighton’s latitude. Visible intensity, colour and size are adjusted for small screens.

### Rebuilding the tables

The checked-in tables are sufficient to build the game. For an optional rebuild put the three linked data files in `references/sky/` with their original names. Run `npm run sky:art`. The offline script verifies all three file hashes. It writes a 160 × 180 RGB data texture with an orthographic lunar hemisphere in the first 160 rows and six bytes per star below it. The separate light meter reads `public/sky.jpg` and produces the 128 × 32 cloud table. Gameplay makes no requests to external data services.

Run `node tests/sky-clock.mjs` to check a full day, every preset transition, the cyclic boundary, the lighting range and the star table. With the local dev server running, run `node tests/rolling-day.mjs http://127.0.0.1:4179/ desktop` and repeat with `safe` to test the controls, rain, photo mode and both arrivals at First light.
