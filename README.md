# Brighton Racer

[Play Brighton Racer](https://brightonracer.com) · [Contribute](CONTRIBUTING.md) · [Report a bug](https://github.com/montyanderson/brighton-racer/issues/new)

Explore Brighton and Hove on foot, by train or in one of 20 vehicles. Meet other drivers on St James’s Street, race through the Falmer players’ tunnel or take a convertible into the Channel. Freeplay opens by default.

**Press M and choose Play** to line up against computer drivers or try jumps, time trials and pier rides. **Press G** to change vehicles or customise paint, wheels, stripes and glass.

[Race the quarter mile](https://brightonracer.com/?start=speed-trial) · [Play dodgems](https://brightonracer.com/?start=dodgems) · [Jump on Marine Drive](https://brightonracer.com/?start=jump) · [Drop into the Channel](https://brightonracer.com/?start=cliff-jump) · [Ride Crazy Mouse](https://brightonracer.com/?start=coaster) · [Drive The Level](https://brightonracer.com/?start=skate) · [Visit the Pavilion](https://brightonracer.com/?start=pavilion)

![Driving up St James’s Street in a red Kestrel S6](docs/st-jamess-street.jpg)

## Run locally

Use Node.js 24 with npm and Python 3.10 or later. The game data, textures, fonts and sound effects are included in the checkout or installed from the lockfile. You can build and play without a Cloudflare account.

```sh
git clone https://github.com/montyanderson/brighton-racer.git
cd brighton-racer
npm ci
npm run dev
```

Open the address Vite prints for solo play with live editing. If a device struggles with the full scene, append `?safe=1` to the URL.

For **local multiplayer**, run `npm run multiplayer` and open [127.0.0.1:8787](http://127.0.0.1:8787/) in two tabs. This builds the client, starts an asset server on port 4188 and runs the Worker and its Freeplay Durable Object locally with Miniflare. Restart after edits. The room is separate from the public game.

See [Freeplay](docs/freeplay.md) for routes, controls, simulation and tests. For the rendering architecture and instructions for comparing changes around town, see [Rendering Brighton and Hove](docs/city.md).

## Controls

| Action | Key |
| --- | --- |
| Drive or walk | W A S D |
| Boost or sprint | Shift |
| Handbrake | Space |
| Enter or leave a car | F |
| Interact, board or leave a ride, quit a trial | E |
| Choose or customise a vehicle | G |
| Map, activities and destinations | M |
| Change camera or look back | C or Q |
| Repair, recover or restart a trial | R |
| Rain, sound, HUD | T, V, H |
| Pause | Esc |

Touch controls appear on mobile. Select the online count to leave or rejoin multiplayer.

## Make a change

[Pull requests are welcome](CONTRIBUTING.md). Start with a fork and run `npm run deploy:check` before opening your PR. It tests driving physics, shopfront placement and roof geometry, checks the Worker syntax, builds the game and validates the release package offline. GitHub runs this check on pull requests to `main`.

| Area | Start here |
| --- | --- |
| Loading, device limits, rendering | `src/boot.js`, `src/device.js`, `src/render.js` |
| Simulation and driving | `src/game.js`, `src/dynamics.js`, `src/chassis.js`, `src/contacts.js` |
| Garage and shared paint codes | `src/garage.js`, `src/finish.js` |
| Streets, shops and scenery | `src/streets.js`, `src/brighton.js`, `src/frontage.js` |
| Terrain and districts | `src/grade.js`, `src/districts.js`, `vite.config.mjs` |
| Live play | `src/online.js`, `worker/live.mjs` |
| Cloudflare release | [Deployment guide](docs/deploy.md), `ops/cloudflare.py` |

## Map and asset credits

The game is a stylised reconstruction. Some locations are historical, and some interiors and building details are inferred.

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), including [Geofabrik Sussex extracts](https://download.geofabrik.de/europe/united-kingdom/england.html). The adapted map databases are provided under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Terrain and buildings use the Environment Agency’s 2022 LiDAR [digital terrain model](https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_dtm/2022/1/TQ3000) and [digital surface model](https://www.data.gov.uk/dataset/cf3f1137-c12b-44a1-a835-e80fe4a60b92/lidar-composite-dsm-2022-1m). Contains Environment Agency information © Environment Agency and/or database right, licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- Trader map © [Brighton Open Market](https://brightonopenmarket.co.uk/). Shop signs, photographs, illustrations and trademarks belong to their respective owners.
- Barlow, Barlow Condensed and Racing Sans One are supplied through Fontsource. See the font packages for licence files.
