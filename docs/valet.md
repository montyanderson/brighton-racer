# Washing a car in Brighton

[![The crew at work on Eastern Road](wizard.jpg)](https://brightonracer.com/?start=wizard)

Take a car onto the shingle or make a few tight turns on wet grass. Look at the lower doors, wheel arches and rear glass in photo mode. Driving on tarmac slowly deposits a finer film. A trip into the sea washes off some of the mud and leaves salt behind. Turn back onto a hard surface to see the tyres print what they picked up.

## Try the bays

1. Open [Wizard on Eastern Road](https://brightonracer.com/?start=wizard) or the [Marina with a Duke Six](https://brightonracer.com/?start=marina-wash&car=duke&light=night). These direct starts give the car a coat of dirt so the effect is easy to see. Visiting through the map keeps its current finish.
2. Hold **W** or the forward arrow straight into a free bay. The assist limits the approach speed once lined up. It uses the car's normal brakes. Slow down before turning in from the road. Boost overrides the assist. Long cars and vans have more room at the Marina. Check the height restriction at the entrance.
3. Let the crew finish, or use **S** or the reverse arrow to leave early. Try **C** twice before entering to see the rinse from the driver's seat. Folding roofs close before the first pass and return to their initial setting afterwards.

The five stages take about eight seconds once parked. A partial rinse lifts some dirt. Wax briefly increases gloss. The wash leaves paint choices, dents, cracked glass, failed lamps and punctures alone. Damage is handled by [repair garages](https://brightonracer.com/?start=marine-garage).

## Source material and interpretation

* The [Wizard listing and photograph](https://localcarwash.co.uk/carwash/wizard-hand-car-wash-brighton) informed the blue steel frame, yellow curtains, roof trusses, skylights, metal staircase and hanging lights. The site uses [OSM way 332896016](https://www.openstreetmap.org/way/332896016) and the adjoining [forecourt canopy](https://www.openstreetmap.org/way/332896015).
* The [Marina car park photograph](https://localcarwash.co.uk/carwash/brighton-marina-hand-car-wash-company-brighton) shows the setting. The [council's Statement of Common Ground, section 2.11](https://www.brighton-hove.gov.uk/sites/default/files/2020-08/Statement_of_Common_Ground_0.pdf#page=8) and [OSM footprint](https://www.openstreetmap.org/way/674873607) locate the wash by the approach ramps. Its three blue lanes, signs and equipment are an interpretation.
* Mapping © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). See the [shop artwork register](identity-sources.json). Game dimensions, the crew, service sequence and clearance limits are for play. Neither venue is a measured architectural model.

## How to change it

`src/valet/plan.js` defines a frame with positive longitudinal distance into a bay. The site mesh, camera ceiling, physical walls, braking point and staff use that same frame. `apron.js` splits the forecourt into the same terrain triangles sampled by the wheels. Keep foundations continuous where the road passes over another level.

The local car holds independent residue, wetness, wax and tyre pickup. `service.js` advances the passes. `finish.js` projects the packed map by panel orientation inside the existing paint and glass materials. Regenerate `film.png` and `suds.png` with `node ops/road-film.mjs`. The pressure jets and the joint transforms for the crew use fixed-size buffers. Dirt, wash effects and tyre trails are local visuals. Other drivers see the vehicle's position and folding roof through the existing multiplayer connection.

Run `node tests/valet.mjs` for the pure simulation. With the development server running, use `node tests/valet-drive.mjs http://127.0.0.1:4179/ desktop` and repeat with `safe` to check the two sites, cockpit, touch controls, lane physics and headroom. These browser checks mute the page locally.
