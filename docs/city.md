# Rendering Brighton and Hove

The [Gardner Street study](gardner.md) supplied the first shop interiors, painted graphics and camera changes. The full map uses the [shared day and night lighting](skies.md), common exposure and camera damping. The detailed Pearls row keeps its own geometry and reflection capture.

## Street fronts

The central survey stores a shop’s position, orientation and frontage width together. The outer survey keeps premises and frontage measurements separately. `src/shopPlan.js` joins them and indexes the positions in 16 m cells. The six bespoke shop IDs stay stable. Public facilities are excluded from the display system. Motorcycle parking and cycle hire use their original point coordinates to find the kerb.

The renderer checks the distance, alignment and fit of each storefront against a surveyed building edge. Each match opens an interval below its own lintel, leaving the collision edge, roof and adjoining masonry in place. Identical overlapping survey edges both need the same cut. The current survey gives 3,759 fitted displays and 45 independent shells. Those counts exclude the hand-built fronts. The test in `tests/shop-plan.mjs` scans both datasets and checks the bay dimensions and overlapping cuts.

Use `src/shopfront.js` for display boxes and glazing, `src/frontage.js` for the streamed sign textures, and `src/streetDetail.js` with `src/windowStock.js` for window contents. The eight shared room backgrounds are original image-generated illustrations. Shops select one view by use, with smaller textures and fewer display props on phones. The backgrounds are illustrative and only visible behind the glass. The [shopfront survey](frontages.md) documents branch-specific paint, lettering and entrances. Name and business type come from the map. Fittings, planting and unclassified ground are interpretations. Use a dedicated model for a specific, documented interior.

The projecting signs use one set of dimensions in both street passes. `src/shopFittings.js` places the metal bracket, the casing and the two printed faces. A close view adds the mouldings, panel doors and small hardware to the existing instance batches. Gold or white street numbers use a shared glyph sheet. Safe mode omits the lettering over doors and keeps the larger joinery. The sign, window and street layers use the same positions on sloping roads.

On desktop, `src/shopEffects.js` shades sign paint with the sky and estimates raised lettering from the embossing at a colour boundary. The nearby glass uses the car’s existing reflection capture. Rain beads and their trails follow the surface of the pane as the camera moves. Phones use the simpler sky model and prepainted signs.

## The Dome estate

The origin in [the Church Street plan](../src/dome/plan.js) is on the north elevation. Local X increases towards New Road. The plot anchors come from the central OpenStreetMap survey, including [the museum](https://www.openstreetmap.org/way/104520966), [the Corn Exchange](https://www.openstreetmap.org/way/104520965) and [the Studio Theatre](https://www.openstreetmap.org/way/104520964). The [roof profiles](../src/dome/structure.js) use Environment Agency 2022 terrain and surface returns from tile TQ3000, aligned to the street edge. The dome, its lantern and the copper domes have separate surfaces for vehicles landing on roofs.

- Historic England describes [the octagon and garden side](https://historicengland.org.uk/listing/the-list/list-entry/1380398), [the former library and museum](https://historicengland.org.uk/listing/the-list/list-entry/1380395) and [the 1934 entrance](https://historicengland.org.uk/listing/the-list/list-entry/1380399). The [museum aerial](https://www.museumsassociation.org/museums-journal/news/2025/03/25m-museum-estate-and-development-fund-to-open-for-applications-in-may/) helped locate the glazed ridges behind the parapet.
- Brighton Dome’s [Church Street views](https://brightondome.org/), [architectural details](https://brightondome.org/the-work-completed-so-far/architectural-details/), [Studio Theatre](https://brightondome.org/studio-theatre/) and [photos of the refurbishment](https://brightondome.org/news/marking-reopening-week-with-more-shots-of-our-new-spaces/) guided the materials, fanlight, lettering, canopy and café terrace.
- The [tiled entrance](https://brightondome.org/plan-your-visit/facilities-at-brighton-dome/), [foyer](https://brightondome.org/concert-hall-foyer/) and [auditorium photos](https://www.aedas.com/en/project/brighton-dome-concert-hall/) informed the interior. The floor is set up for standing. Its corridor, seating, balcony, timber floor and lighting runs have been adapted for play. Colours, ornament, planting and service areas are approximate.

Run `npm run dome:art` to redraw the two PNGs from vector paths. The game loads one size when you approach. The worker builds four exterior batches and three interior batches with the same buffers as the Royal Pavilion. A closed view in the auditorium skips the street and skyline for that render pass. Photo mode uses the actual camera position for this test. The passage and the street outside keep their full view distance.

Run `node tests/dome.mjs` to check atlas bounds, the model budget, the five plot replacements, roof levels and the route through the vestibule. With a local development server running, use `node tests/showtime.mjs http://127.0.0.1:4179/ desktop` or replace `desktop` with `safe` for mobile WebKit. This crosses both thresholds under power, checks the interaction and rain cover, leaves the district and returns.

## Performance

- The map and minimap share the district index. For a local view the map visits only intersecting districts. The phone version can read a compressed district’s building outlines without creating any 3D meshes. Run `node tests/city-grid.mjs` to check the index against the source footprints.
- Roads and land use whole-feature bounds since they can cross district lines. The atlas preserves survey order when choosing labels, then batches roads of matching width within each class for the two stroke passes.
- Power saver targets 30 fps. It samples seven directions for contact shading and leaves the extra highlight pass off. Balanced samples nine. High and Ultra use 12 and 16 respectively, add quarter-resolution bloom on HDR hardware and trace wet reflections on road pixels. Phones render directly to the canvas. The frame scheduler carries fractional time between display refreshes and drops missed frames after a stall. Run `node tests/frame-pacing.mjs` to check different refresh rates, parked cars, camera input, nearby players and tab changes.
- Footsteps and vehicles look up walls in 8 m squares within the camera’s 32 m grid. The lookup includes 5 m of clearance on each side for the bus. A push out of a wall resumes collision checks in the original full list. `node tests/contact-walls.mjs` checks the result against survey edges.
- Street details are assembled a few rows at a time. A group enters the scene only once its full set of meshes is ready. `node tests/instances.mjs` compares the packed transform and colour buffers against the Three.js setters.
- Each 192 m district owns 48 m cells for small objects. Only the closest cells are built. The renderer spreads the work over frames, with a wider boundary for unloading. Moving away disposes the instance buffers and unique surfaces. Shared geometry, materials and atlases remain available.
- While driving, new districts are built from the nearest outwards in small batches. The skyline stays visible until its replacement is ready. On phones, each district owns its collision walls across all build steps. Travel and initial spawn load the immediate surroundings together.
- A pedestrian beyond both the interaction and drawing distances still advances along their path. The animation and terrain checks resume before they come into view. Only the visible part of each crowd buffer is sent to the GPU.
- Desktop glazing and paint keep sampling the last complete reflection while the renderer draws a single face of the next cube each frame. The probe skips the window material during capture. Phones and safe mode use an analytic reflection with no new render target. The detailed Gardner Street row has a separate, bounded capture.
- Paving and kerb strips use the same terrain cuts as the street mesh. The central survey defines pavement polygons over continuous asphalt. The outer survey draws road ribbons over ground cover. New roads outside the centre need an explicit road surface.

### Keeping driving smooth

The radar starts painting a second tile before the current one runs out of margin. Street boards and their textures belong to their district. Distant shop signs carry their names until the logo sheet is needed, while map results and close views request the artwork immediately. The pier rides and Open Market stalls are assembled over the approach. A direct visit completes the build before play resumes.

On desktop the multisampled scene target handles edge smoothing for both the street and garage. The final canvas receives a single image. The shadow pass skips fixed groups whose entire bounding box misses the sunlight camera. Keep moving pieces out of `fixedScenery` so both the camera and shadow pass see their new positions.

### Changing a vehicle

The low-detail traffic models in `src/trafficShells.json` are generated from the same vehicles you can drive. The browser downloads this file in a separate, optional chunk. It opens each model on demand and can build it locally if the download fails. Paint can change independently of the shared shapes. Traffic physics, route progress and collisions continue independently of the visual model.

After changing bodywork, wheel shapes or trim, install the [test browser](../CONTRIBUTING.md#browser-checks) and run these commands from the repository root.

```sh
npm run traffic:pack
npm run test:vehicles
npm run test:trim
npm run test:finishes
```

Include the regenerated file in your PR. The geometry test checks the compiled shapes against the live builders, including paint, shadow size and trim. Positions are rounded to the nearest 1/2048 metre. The trim test renders the complete fleet in Chromium and WebKit, comparing individual materials to the grouped version. Each fixed trim vertex selects the original colour, roughness and metalness. Body paint, window tint, wheel finishes and textured plates remain independent.

## Reproducing the review

Follow the [browser setup](../CONTRIBUTING.md#browser-checks). Run this checkout on port 5173 and the baseline on 5180. Use a baseline with the same development hooks and destinations. Run these commands in the updated checkout.

```sh
node tests/shop-plan.mjs
node tests/city-stream.mjs http://127.0.0.1:5173/
node tests/venue-stream.mjs http://127.0.0.1:5173/
node tests/city-drive.mjs http://127.0.0.1:5173/
DRIVE=james-run DRIVE_MS=16000 node tests/city-drive.mjs http://127.0.0.1:5173/ laptop
DRIVE=coast-run DRIVE_MS=16000 node tests/city-drive.mjs http://127.0.0.1:5173/ laptop
DRIVE=pier-run DRIVE_MS=16000 node tests/city-drive.mjs http://127.0.0.1:5173/ eco phone safe
node tests/gardner-stream.mjs http://127.0.0.1:5173/
for profile in desktop phone safe
do
  node tests/city-views.mjs http://127.0.0.1:5180/ before "$profile"
  node tests/city-views.mjs http://127.0.0.1:5173/ after "$profile"
done
```

Open `/tests/city-review.html` on the updated development server. The images and frame samples live under the ignored `checks/city/` directory. The city captures include 27 desktop views and eight each in phone and safe modes. The viewer uses the same camera field of view for each pair. Vehicles, clouds, waves and pedestrians can vary between screenshots.

The default driving test holds the accelerator for 8.4 seconds. The laptop runs steer through checkpoints with a 1440 × 900 viewport at 2× device scale. Each run reports the 95th and 99th percentile intervals between displayed frames and checks that the renderer schedules at most one cube face per frame. Compare runs on the same machine and power setting with other game instances closed. The comparison viewer’s frame samples cover short settled views. They omit loading and travel between districts. WebKit emulation is useful for checking rendering and controls. Use physical phones to assess sustained heat, memory pressure and Safari reloads.

## Buildings and coastline

The central and outer datasets include 95,383 building footprints. The derived roof survey stores 90,429 height estimates, including 27,297 fitted ridges and 3,133 flat roofs. Storey counts and explicit mapped heights constrain the estimates. Returns from trees, adjacent buildings and roof equipment can affect measurements. Where the fit is weak, a building uses a height alone or its existing architectural rules. Dedicated models and continuous Regency terraces have their own dimensions.

The original footprint order is important. `src/roofSurvey.js` accounts for polygons replaced by hand-built geometry before district streaming starts. Run `node tests/roofs.mjs` after changing these files. `src/joinery.js` adds close detail such as bay windows, door panels, balusters and window bars. `src/landmarks.js` loads larger models around the camera. For a set of repeatable landmark views run `node tests/landmarks.mjs http://127.0.0.1:5173/ review desktop` or substitute `safe`.

The Undercliff Walk uses 1,011 sections at four-metre intervals. The game smooths the path, shapes the cliff face and adjusts the terrain where playable surfaces meet. The ramps, ride paths, access tunnels and skatepark contours are designed for driving. The real locations informed the buildings and rides. They are artistic reconstructions.

Reference material includes Historic England’s records for [the Grand](https://historicengland.org.uk/listing/the-list/list-entry/1381654), [Madeira Terrace](https://historicengland.org.uk/listing/the-list/list-entry/1381696) and [London Road railway viaduct](https://historicengland.org.uk/education/schools-resources/educational-images/london-road-railway-viaduct-brighton-brighton-and-hove-ioe01-02382-04), [Saltdean Lido’s history](https://www.saltdeanlido.co.uk/thehistory) and [Brighton Palace Pier’s ride listings](https://www.brightonpier.co.uk/explore/rides-and-attractions/).

### Jubilee Square, North Street and Market Street

[Start outside Jubilee Library](https://brightonracer.com/?start=library). The public entrance is under the smaller window on the left. Walk through it into the reading room, or cross the square to the pizzeria. The upper gallery is visible from the ground floor.

![Jubilee Square from the street in Brighton Racer](jubilee-square.jpg)

- At Jubilee Library, the [south front](https://commons.wikimedia.org/wiki/File:Jubilee_Library,_Brighton,_July_2025.jpg), [reading room](https://commons.wikimedia.org/wiki/File:Jubilee_Library,_Brighton,_interior_view.jpg) and [structural description](https://concretecentre.com/Case-Studies/Jubilee-Library%2C-Brighton.aspx) guided the nine glass bays, tiled wing and eight branching columns. The [architectural review](https://www.theguardian.com/artanddesign/2005/feb/28/architecture.regeneration) describes the ash and exposed concrete.
- The [PizzaExpress frontage](https://www.visitbrighton.com/blog/read/2023/03/pizza-express-b193) faces the square. The white line drawings are original. The other side draws on the [hotel elevations](https://www.bdonline.co.uk/rhwls-brighton-myhotel-is-the-hippy-on-the-square/3118823.article), [current hotel listing](https://numastays.com/locations/united-kingdom/brighton/north-laine/pavilon), [North Laine Café](https://www.northlainecafe.co.uk/) and [Rudy’s](https://www.rudyspizza.co.uk/location/brighton/).
- [Waterstones](https://brightonracer.com/?start=books) has entrances on both streets. The [planning application](https://docs.planning.org.uk/20250325/59/SSPPB5DMJ4100/v5i6ryrc1xll6m6i.pdf) and [corner photograph](https://www.geograph.org.uk/photo/4678601) show the former Burton building's black steel windows. The adjoining unit has a blank fascia following [LEON’s closure](https://leon.co/restaurants/brighton/).
- The [former Vokins frontage](https://www.geograph.org.uk/photo/4678562) includes [Moss](https://brilliantbrighton.com/brands/moss-bros/), [size?](https://brilliantbrighton.com/brands/size-2/) and [TK Maxx](https://brightonracer.com/?start=maxx). Each doorway follows the slope independently.
- [The Market Inn](https://brightonracer.com/?start=market-inn), [Inscriptions](https://brilliantbrighton.com/brands/inscriptions-2/) and [Knoops](https://brightonracer.com/?start=knoops) have their own entrances. See the [shop reference index](shop-sources.json) for the frontages.
- [Presuming Ed’s](https://brightonracer.com/?start=presuming) occupies two linked footprints. The [exterior photo](https://commons.wikimedia.org/?curid=171072655) shows the twin gables, black window boxes and painted lower floors. Enter under the right-hand sign. The bar, book corner and work desks draw on [interior views](https://restaurantsbrighton.co.uk/presuming-ed-brighton/). The prints are fictional. The vault is closed.

![Presuming Ed’s opposite Francis Street in Brighton Racer](presuming-eds.jpg)

These are small playable interpretations. Dimensions, furniture, interior layouts and secondary entrances are approximate. Only the ground-floor public areas are accessible. Artwork, lighting and lettering are generated locally, with no live image requests.

Press **E** or tap the interaction button when facing one of these entrances to step inside. The same control steps out when facing the street. The openings also work by walking through them.

Use `src/centre/plan.js` for the facade anchors, local axes, doors and arrival points. Keep the original street survey intact. Each shop should match a single street and name. Test the geometry with `node tests/centre.mjs`. With the development server running, try `node tests/centre-walk.mjs http://127.0.0.1:5173/ desktop` and repeat with `safe`. The browser test walks both ways through eleven doors, checks vehicle barriers and records the views under `checks/centre/`.

## Six featured shops

The ground-floor window bays are modelled in 3D. At these six locations the playable room loads separately when you enter. On foot, face the doorway and press **E**. Leave with **Esc** or the pause button. The interior details and window displays are interpretations.

- [Morley’s](https://brightonracer.com/?start=morleys) has a left entrance, red blade sign and green lower tiles. See the [street view](https://www.onthemarket.com/details/17798253/) and [counter](https://www.feedthelion.co.uk/morleys-chicken-kemptown-brighton/).
- [Prowler](https://brightonracer.com/?start=prowler) has the [blue frontage](https://commons.wikimedia.org/?curid=32176625) with the paw over the entrance.
- [The Black Dove](https://brightonracer.com/?start=black-dove) has [twin bays and a recessed door on the right](https://camra.org.uk/pubs/black-dove-brighton-127728).
- [Souvlaki Greekery](https://brightonracer.com/?start=souvlaki) puts the kitchen behind the pavement seating. The [Charles Street view](https://www.onthemarket.com/details/16308121/) shows the side mural and dormers.
- [McDonald’s](https://brightonracer.com/?start=mcdonalds) has [three upper windows beneath a 1933 date panel](https://commons.wikimedia.org/?curid=171195547).
- [Poundland](https://brightonracer.com/?start=poundland) recreates the [former frontage](https://www.rightmove.co.uk/properties/168544955) and [surviving Woolworths threshold](https://commons.wikimedia.org/?curid=171195548).

Drive straight towards the last two entrances to take your car inside. **F** lets you get out and back in. The car is returned facing outwards when you leave. The car openings have extra clearance for play.

Run `node tests/store-plan.mjs` for the geometry and `node tests/store-walk.mjs http://127.0.0.1:5173/ desktop` with Vite running. Repeat with `safe` to exercise the touch controls. The test drives into both buildings and visits all six on foot.

### St Peter’s Church and Valley Gardens

[Visit the square](https://brightonracer.com/?start=peters) or [see it at night](https://brightonracer.com/?start=peters&light=night). The three porches have walkable recesses. Their red doors are closed. There is no playable church interior.

![St Peter’s from the event square in Brighton Racer](st-peters.jpg)

The footprint follows [OpenStreetMap way 204390151](https://www.openstreetmap.org/way/204390151). Local positive Z faces the square. The approximate roof heights in `src/valley/plan.js` come from comparing the 2022 surface and terrain models in tile TQ3000. The hall, aisle roofs, nave and chancel are about 8, 11, 17 and 18 metres above ground. The scaffolding was present during that survey. The game uses an estimated 38.35 metres at the highest pinnacles.

The [Historic England listing](https://historicengland.org.uk/listing/the-list/list-entry/1380903) describes the windows, tower and extensions. The [restored tower](https://www.sussexhistoricchurchestrust.org.uk/post/scaffolding-finally-down-at-st-peter-s-brighton), [aerial view](https://www.stonespecialist.com/news/news-unwrapping-15-years-stone-restoration), [side view](https://www.geograph.org.uk/photo/1606823) and [landscape project photographs](https://untitledpractice.com/valley-gardens/) informed the model. The game draws the stonework, glass, clocks, doors and furniture from code. Their dimensions, finishes and placement are approximations. The reference photos are kept out of the build.

The approach loads the detailed model over a small silhouette. Each model uses its own buffers. The closer one frees both textures when the site leaves the active area. Run `node tests/peters.mjs` for the collision checks. To render the four walking views, run `node tests/landmarks.mjs http://127.0.0.1:5173/ review desktop peters peters-door peters-side peters-hall`, then repeat with `safe` for WebKit.

### Freshfield and the Kemp Town branch

[Loading Bay 1](https://brightonracer.com/?start=storage), the office entrance and the [second stunt landing](https://brightonracer.com/?start=jump-freshfield) occupy one streamed footprint. The route through the building, the second shutter, unit numbers and roof markings are game designs. The [branch photographs](https://www.storage-mart.com/en-gb/storage-units/brighton/unit-9-freshfield-industrial-est) informed the open loading bay, canopy, tiled office, green lift rail, carts and corrugated walls. See the [industrial estate aerial, page 3](https://www.hargreaves.co.uk/wp-content/uploads/2025/10/6B-Freshfield-Industrial-Estate-brochure.pdf) for the roof lights and the bank.

The [closed portal](https://brightonracer.com/?start=cutting) combines the stepped brickwork in [this archive photograph](https://www.mybrightonandhove.org.uk/places/placetrans-2/kemp-town-branch/kemp-town-railway) with the foliage and gates in [the more recent view](https://www.brightonandhovenews.org/2018/04/04/10-real-facts-about-the-kemp-town-railway-plagiarists-welcome/). Its orientation comes from the [old track alignment](https://www.openstreetmap.org/way/117345347). The [warehouse](https://www.openstreetmap.org/way/234077520) and the track follow slightly different axes. Keep their two local coordinate systems separate when editing the scene.

With the TQ3000 terrain tile in place, run `python3 ops/freshfield.py` to recreate the two-metre terrain correction. The yard floor is levelled and the cutting blended into the surrounding hills, which have steeper slopes in the game. Each visible triangle shares its height samples and diagonal with the suspension. The apron falls to the road over three metres.

Against a running dev server, run `node tests/freshfield.mjs http://127.0.0.1:4179/ desktop` and repeat with `safe`. These tests steer the car from the road through both bays, check the camera and rain cover, and record the gates and interior. The `centre-walk` and `roof-links` browser tests accept `storage` and `freshfield` respectively after the device argument.

### Brighton Station

[Start on Queen’s Road](https://brightonracer.com/?start=jump-vault) to jump onto the station or [walk into the concourse](https://brightonracer.com/?start=concourse). The station uses its own grid. The origin is at the forebuilding, positive x points towards Trafalgar Street and negative z follows the platforms inland.

[Historic England](https://historicengland.org.uk/listing/the-list/list-entry/1380797) describes two main spans of 21 bays, the shorter eastern aisle and the western screen wall. [Station photographs](https://www.chiark.greenend.org.uk/~owend/interests/rail/stnpages/brighton.html), the [heritage report](https://docs.planning.org.uk/20221208/59/RLOURBDMMVF00/pgfn103ecmmytdr6.pdf#page=16) and [the mapped outline](https://www.openstreetmap.org/way/40671061) informed the end screens, returning wings and track curve. Compare the surface and terrain rasters for TQ3000 and TQ3005. Glass often returns a point on the platform. The metal ridges give more reliable heights, about 22.6 m above the main platform. The measured rises are relative to the game’s existing platform level.

As you approach the station the game builds the roof trusses, concourse and platforms in batches. The flags, brick arches, leadwork, glass and track bed use five separate images. To redraw them, install Playwright Chromium and run `npm run station:art`. The full-size, phone and safe versions are checked in.

Run `node tests/station-stream.mjs http://127.0.0.1:4179/ desktop` against a dev server, then repeat with `phone` and `safe`. The test delays all five downloads, checks that the roof is solid and verifies that you can leave and return without a second set of requests.

The roof geometry and tyre contacts both use `src/trainShedPlan.js`. Each bay has three sections along its length so the glazing follows the curve. Run `node tests/train-shed.mjs` to compare the two at triangle centres and check the landing at different simulation rates on wet and dry surfaces. The Queen’s Road ramp, accessible glass and landing rules are fictional.

For the hall, compare the [National Rail plan](https://assets.nationalrail.co.uk/e8xgegruud3g/5e24U6arXVWXukWe9TaFnn/b31f6285a127e7af9ce08d4d1c5ddac3/Brighton_SME.pdf#page=1), [departure boards and coffee kiosk](https://commons.wikimedia.org/wiki/File:Train_departure_board_in_the_concourse_of_Brighton_railway_station_2026-05-16.jpg), [station clock](https://commons.wikimedia.org/wiki/File:Clock_in_Brighton_railway_station_concourse_2025-03-19.jpg), [piano](https://commons.wikimedia.org/wiki/File:Piano_in_Brighton_station_2023-06-19.jpg) and [Seven Cellars project](https://www.materialiseinteriors.com/seven-cellars). The clock faces use local time in Brighton. The departure times and destinations are scenery. Only the Hove service is playable. The concourse shops are individually modelled displays. Tenants, stock and distances are approximate, with extra space for the walking routes and gates.

### Marine Drive and Roedean

The clifftop A259 from the Marina to Saltdean uses a 3.94 km east–west elevation profile. `src/marinePlan.js` samples the Environment Agency ground model every 12 metres, with a smoothed crown and wider shoulders at the junctions. `src/terrainDetail.js` shares the new triangles between rendering and tyre contacts. `src/cliffPlan.js` keeps the top of the cliff clear of the road.

The five flights at [Ovingdean Gap](https://brightonracer.com/?start=gap) follow the centre line of OSM way 971109905. The landings and handrails share their coordinates with the step heights in `src/gapPlan.js`. The vertical survey gives the top and bottom levels. Individual riser heights, retaining walls, colours and furniture are interpretations of the [gap](https://www.geograph.org.uk/photo/4781429), [kiosk](https://www.geograph.org.uk/photo/4781433) and [café and menu](https://rozscott.com/the-undercliff-cafe-in-ovingdean-reopens-for-the-summer/). Run `node tests/gap.mjs` with Vite on port 4179 to walk both ways and order coffee.

[St Dunstan’s](https://brightonracer.com/?start=dunstans) is shown as the [former veterans’ centre](https://www.blindveterans.org.uk/news/celebrating-80-years-of-our-centre-of-wellbeing-in-brighton/), including the later glass wing. The [Beacon Hill](https://www.rottingdean-pc.gov.uk/beacon-hill) reserve includes the [smock mill](https://www.rottingdeanheritage.org.uk/the-windmill/), [Beacon Hub](https://beaconhubbrighton.org/about-us/) and a free-roaming flock. Run `python3 ops/downland.py` after downloading the EA elevation tiles to rebuild `src/downland.json`. This requires the roof survey dependencies and SciPy. Its 6,718 terrain points use a 4 × 3 m grid. The rally course and gameplay elements are fictional.

[Roedean](https://brightonracer.com/?start=roedean) uses the mapped footprint, laser survey peaks and an interpretation of [Historic England’s listing](https://historicengland.org.uk/listing/the-list/list-entry/1380831), [the school’s coastal views](https://roedean.co.uk/about/coastal-advantage/) and a [view from the west](https://www.geograph.org.uk/photo/4575033). The four wings, projecting clock bay, lantern towers, courtyards, cricket ground and sports terraces use local metre coordinates. The clock shows UK local time. Roof details, planting, gate furniture and materials are artistic approximations. Photographs are references only.

The field on the east side has conventional hockey markings in free roam. Car Football swaps in temporary goals and boards. `src/carball.js` runs a fixed 120 Hz simulation in pitch coordinates. `src/carPitch.js` draws it on the surveyed slope. `node tests/marine-drive.mjs` checks the road, courts and entrance steps. `node tests/carball.mjs` checks scoring, frame rates and collisions.

### Fire stations

The three halls follow mapped building outlines. The nine doors at [Preston Circus](https://brightonracer.com/?start=preston-fire) wrap around the corner between Beaconsfield Road and Viaduct Road. The [council survey](https://www.brighton-hove.gov.uk/sites/brighton-hove.gov.uk/files/LLHA%20Preston%20Circus%2C%20Brighton%20Fire%20Station%20v2%20180615.pdf#page=1) and [refurbishment photos](https://www.esfrs.org/exclusive-first-look-of-the-newly-refurbished-preston-circus-community-fire-station) informed the brickwork, stone surrounds and tower. The [Hove](https://brightonracer.com/?start=hove-fire) and [Roedean](https://brightonracer.com/?start=roedean-fire) models use the shutter and office layouts in [English Close](https://www.geograph.org.uk/photo/471943) and [Roedean Road](https://commons.wikimedia.org/wiki/File%3ARoedean_fire_station_-_geograph.org.uk_-_471953.jpg) street views.

The interiors, equipment, calls, routes and scoring are fictional. Each open door uses one coordinate frame for the model, collision opening, paved apron and vehicle start. Change it in `src/firePlan.js`. The route to each incident starts in `src/watchPlan.js` and joins the directed traffic data in `src/workRoutes.json`.

### Vehicle workshops

The original workshop models draw on views of [Marine Garage](https://marinegaragebrighton.com/), [Madeira Garage](https://www.fixter.co.uk/garage/madeira-garage-ltd) and [Kwik Fit in Portslade](https://www.kwik-fit.com/locate-a-centre/portslade-station-road). The Station Road and May Road units use the mapped rear and side boundaries. The May Road opening is widened on the eastern side to let the recovery truck through. The Ditchling Road unit is an approximation fitted to the gap behind the terrace. The equipment, service lanes and recovery calls are fictional.

### Road markings and parked cars

The game matches the [council’s parking restrictions](https://gis.brighton-hove.gov.uk/server/rest/services/Parking/MBTRO/FeatureServer) to the two sides of each rendered street. The two sides count separately in the 585 km of markings. There are 41,934 drawn sections, including taxi ranks, disabled bays, clearways, loading bays and single and double yellow lines. Some sections overlap. The markings are a visual approximation for the game and cannot be relied on for parking.

The public build uses the processed files in `src/`. To update the geometry, run `python3 ops/links.py` with the two Sussex extracts. The 14 extra links include the split slip roads at Marine Drive and Woollards Way at Falmer. Then run `python3 ops/kerb_inventory.py` to cache the council geometry and `python3 ops/kerbs.py` to rebuild `src/kerbs.json`. Regenerate the traffic routes before running `node tests/kerbs.mjs`. The compressed markings depend on road order across `brighton.json`, `districts.json` and `links.json`.

There are 12,138 possible parking positions off the through lanes and job routes on 940 streets. The game fills a subset near the player after local clearance checks. `src/distantCars.js` simplifies each vehicle mesh once and shares the lower detail version among distant vehicles. The near and far models use the same collision shape.

An additional 578 open parking surfaces contain 12,835 potential bays. The outlines and aisle geometry come from the Sussex OpenStreetMap extracts. Individual bays are used where mapped. The remaining rows are estimates based on aisle direction, building footprints, entry clearance and available space. Run `python3 ops/carparks.py` with osmium and Shapely 2.1 or later to rebuild `src/carparks.json`, then `node tests/carparks.mjs` to check the decoded corners. The optional intermediate cache lives in `data/brighton/parking/`. The car park and roadside candidates share a pool, with a separate limit on the number of cars parked off the street. The cones, flags and challenges belong to the game.

### Bridges and split levels

The 31 raised road sections and five covered links use OpenStreetMap ways and the Environment Agency laser survey. The scan only sees the highest surface. Lower roads use interpolated portal heights and approach gradients. Each wheel samples the nearest reachable level. The same section index gives the chase camera headroom and keeps street furniture out of the tunnels.

The marina car park uses [the mapped footprint](https://www.openstreetmap.org/way/234578346) with nine staggered levels fitted between the apron and roof. The [level 6 link](https://www.brightonboating.co.uk/contact-us/) leads to the shops. The ramps, clearance and 72 driveable parked cars are arranged for gameplay. The service link to the roof is open in the game. Use official directions for a real visit.

The [stair tower](https://commons.wikimedia.org/wiki/File:Stairwell,_Car_Park,_Brighton_Marina_-_geograph.org.uk_-_1117188.jpg), [viaduct](https://commons.wikimedia.org/wiki/File:Marina_Way_at_the_Brighton_Marina_-_geograph.org.uk_-_8203557.jpg) and [concrete underpass](https://www.geograph.org.uk/photo/4738735) informed the models. The game ships original geometry and generated materials.

To update `src/elevated.json`, run `python3 ops/flyovers.py` after the terrain and roof data steps below. The script uses the same local Sussex extracts and survey rasters. `node tests/levels.mjs` checks floor heights, headroom and the level 6 crossing without a browser.

### The Boulevard

The leisure buildings and service roads share the car park’s local coordinate system in `src/deckPlan.js`. `src/leisurePlan.js` holds the shortened OpenStreetMap outlines and a separate drive-through path. The two tight turns are widened for the playable vehicles. `src/boulevard.js` draws the streets and parking bays on the terrain mesh. Their parked cars can move in a collision.

The [visitor map](https://www.brightonmarina.co.uk/wp-content/uploads/2024/06/Brighton_WebMap_June24_V1-1.pdf) and photographs of [the cinema](https://www.geograph.org.uk/photo/1117177), [the club](https://www.geograph.org.uk/photo/5916244), [the drive-through](https://www.geograph.org.uk/photo/2586401) and [Hollywood Bowl](https://www.hollywoodbowl.co.uk/brighton) informed the architecture. These are original models. The [historic Pirates Cave course](https://hamandeggerfiles.blogspot.com/2011/05/brighton-marina-adventure-golf-minigolf.html) inspired the setting and hole count. The hole layouts and indoor floor plans are interpretations.

`src/putting.js` supplies the same outlines, obstacles and slope functions to both the physics and mesh builder. `src/tenpin.js` simulates one active rack. The remaining lanes share instance buffers. The two fixed game cameras have separate rendering layers so scenery beyond the play area does not consume draw calls. Exit and fast travel restore the main camera.

The west basin uses OpenStreetMap footprints, EA first-return heights in TQ3000 and [views of Sirius and Orion](https://www.tpsb.co.uk/developments/sirius-and-orion/). The upper floors, projecting balconies, cladding and vacant restaurant bays are modelled by hand. The two ramps to the square and the [West Breakwater](https://commons.wikimedia.org/wiki/File:Brighton_Marina_at_120m_from_Black_Rock.jpg) entrance are adapted for driving. The long ramp follows the coach park and the short one follows the seaward side of the pub. The car and walking surface share the same plan as the visible slabs in `src/quayPlan.js` and `src/bankPlan.js`.

### Beach sports

The six Brighton sand courts follow OpenStreetMap ways 794493585 to 794493590. The [architect's photographs](https://rhpartnership.co.uk/projects/yellowave-beach-sports-centre) and the [Beach Café](https://brighton.yellowave.co.uk/beach-cafe/) informed the sloping ends, timber cladding, decking and separate Beach House. [Yellowave Hove](https://hove.yellowave.co.uk/) is a separate build with arched windows and a low hipped roof. Its three courts are an approximate layout on the former green. The buildings, furnishings and signs are modelled locally, with no third-party photographs loaded by the game.

The court dimensions, playable surface, perimeter collision segments and stepped approaches share one plan. The visible ball and its contact shadow follow a fixed 120 Hz trajectory. The same logic drives a nearby pickup game when approaching on foot. The four player rigs share geometry and instance buffers.

### West Pier and the Channel

[Visit the West Pier](https://brightonracer.com/?start=west-pier). The model takes its position and heading from the pier outlines in `src/pier.json`. The [West Pier Trust history](https://www.westpier.co.uk/history/collapse-and-fire/) and [photos after Storm Austen](https://www.imjustbrighton.co.uk/brighton-news/west-pier-before-and-after-photos-brighton-storm-austen-what-is-left-23-october-2026) informed the curved pavilion, the gaps either side of it, the buckled western structure and the freestanding rows of piles. Individual spans, castings and heights are estimates. The photos serve as visual references only.

The structure in `src/westPierPlan.js` has three levels of detail. The game changes the number of beams in one instance buffer and keeps all 94 collision posts in place. The Channel circuit passes outside the surviving east deck. Run `node tests/west-pier.mjs` to check clearance, the saved course length, the different geometry budgets and the reflection camera.

The sea follows the local waterline and reads a strip of seabed heights to place breaking waves. The outer part of the grid stretches beyond the city draw distance. On High and Ultra desktop settings the two piers, the nearest moored seaplane and your watercraft can appear in a single reflected view. That pass shares a target with the marina and skips the town. Phones use the surface shading, foam and hull shadows without allocating a reflection target.

### Groynes and gulls

The [East Street](https://historicengland.org.uk/listing/the-list/list-entry/1389160) and [Albion](https://historicengland.org.uk/listing/the-list/list-entry/1381695) groynes use the mapped footprints, with the curved ends, projecting lower aprons and coping modelled in cross sections. The [Albion repair photographs](https://theflintwallcompany.co.uk/work.php?p=Albion-Groyne) show the masonry. At Medina Terrace a narrower promenade has handrails and a lifering cabinet based on [nearby Hove structures](https://www.geograph.org.uk/photo/6351611). The crossfalls, parapet profiles, heights and signs are approximate.

In `src/groynePlan.js` the same profiles place the surface under each wheel and foot, outline the paths on both maps and anchor the barriers. The 33 wooden defences in `src/seaDefencePlan.js` follow the mapped lines. Their posts and raking braces take cues from [the local timber construction](https://brightonbits.blogspot.com/2011/07/wooden-groynes.html). The eight groynes along the Undercliff use their own geometry.

The [herring gulls](https://www.rspb.org.uk/birds-and-wildlife/herring-gull) roost on the [timbers](https://www.geograph.org.uk/photo/8028450), on the beach and along the piers. Roosts use the same post heights and rail positions as the scenery. The two levels of detail share wing and head animation. Phone safe mode draws up to 24 gulls, including at most eight close models. The client simulates flight locally. The only additional network message is a rate-limited horn tap, addressed to players within 68 metres using their last accepted positions.

Run `node tests/coast-plan.mjs` for the geometry, reactions and landings and `node tests/doorway.mjs` for door clearance. With the Vite server running, use `node tests/promenade.mjs http://127.0.0.1:5173/ desktop` and `node tests/horn-controls.mjs http://127.0.0.1:5173/ desktop`. Substitute `safe` to test the phone controls in WebKit. The audio test measures six voices in offline buffers.

### Seafront, light and traffic

The [street materials](materials.md) cover masonry, pavements and asphalt. Central streets and the wider districts share the same texture scale. The lane wear texture follows the car, reusing a small fixed buffer. A separate contact shadow under each vehicle follows the wheel positions.

The Old Steine entrance follows the [listed aquarium](https://historicengland.org.uk/listing/the-list/list-entry/1381698), the [gable and gate](https://www.amsterdamhotelbrighton.com/brighton-attractions), [lower court](https://www.visitsealife.com/brighton/tickets-prices/more-ways-to-visit/venue-hire/) and [ticket arches](https://movie-locations.com/movies/q/Quadrophenia.php). Two flights on OpenStreetMap way 1159776082 drop around 4.55 m, with an intermediate landing. The simulated surface passes through the centres of the steps to keep the walking camera smooth. The upper storey depicts the [Harvester and sails in a historic view](https://www.geograph.org.uk/photo/3692165). Other decorations and interior details are interpretations. The doorways and centre tablet further along the arcade use [the Madeira Drive gym's branch photo](https://www.thegymgroup.com/find-a-gym/brighton-gyms/brighton-madeira-drive/).

The [two-way seafront cycle lane](https://www.geograph.org.uk/photo/7270562) uses OpenStreetMap ways 924768183, 937338210 and 924768174 in `src/seaCycle.json`. The [city's route description](https://www.brighton-hove.gov.uk/sites/default/files/2021-03/TRO-10-2021%20ETRO%20Madeira%20Drive.pdf#page=3) covers the main section. The model continues along its connecting paths. The width, paint spacing and post mechanics are estimates. Actors can knock over the 97 posts by the western end. Their motion runs locally at 120 Hz. The multiplayer room still receives ordinary vehicle poses.

The distant fairground batches lamps, cabins and riders by shape and material. Near the rides, each moving group returns to its own transform hierarchy. Simplified scenery index buffers share the originals' vertex attributes. Test the seafront using the development server.

```sh
for profile in desktop safe
do
  node tests/shore.mjs http://127.0.0.1:5173/ "$profile"
  node tests/aquarium.mjs http://127.0.0.1:5173/ "$profile"
  node tests/roadside-drive.mjs http://127.0.0.1:5173/ "$profile"
done
```

The seafront railway uses an OpenStreetMap track alignment, three [Volk’s stations](https://volksrailway.org.uk/stations/) and a moving train. The [i360](https://www.poma.net/en/work/i360/) shares its skyline with the streets and sea. The [Jubilee Clock Tower](https://historicengland.org.uk/listing/the-list/list-entry/1380624) displays local Brighton time.

Beyond the fully modelled blocks, `src/skyline.js` builds one indexed mesh per district. It uses the same mapped footprints, roof survey, storey counts and material tags, simplifying each roof to a flat silhouette. The shader adds windows and lights. Streaming starts with the nearest districts, drops the distant mesh when the detailed block arrives and disposes of geometry when it leaves range. `src/visibility.js` sets different ranges for the streets, water and i360 to keep the mobile view smaller.

The [marina plan](https://www.premiermarinas.com/media/grudvj4e/brighton-final-map-2025-low.pdf) and [yacht club photographs](https://bmyc.uk/page/ClubHouse) informed the two jetties, the terrace and the clubhouse’s curved roof. Berths follow the mapped pontoons. The individual boats are fictional. The game shares boat geometry between instances and varies detail with distance. The extra water reflection pass runs only on desktop close to the harbour. The game’s walkways, navigation lights and vehicle access are for play.

The lighting controls share uniforms between sky, fog, windows, headlights and water. Night lighting on the road uses a small moving texture, updated when the player changes area. Keep the mobile profiles’ texture and frame budgets in mind when adding lights.

### Race Hill and open ground

The fictional car events at Brighton Racecourse follow the grass course from the eastern start, across Wilson Avenue, to the winning post. The 2,848 m of modelled turf continues downhill across Manor Hill. The rails follow cross-sections through OpenStreetMap ways 32930024, 904437604 and 972013280. `python3 ops/racecourse.py` fits those sections, then samples the Environment Agency DTM on a four-metre grid. The renderer, suspension, turf shading and pedestrians share the triangulated surface.

The [racecourse plan](https://www.brighton-racecourse.co.uk/downloads/brighton-racecourse-map-web.pdf#page=1) and [hospitality photographs](https://www.brighton-racecourse.co.uk/downloads/Brighton%20Hosp26%20DIGITAL.pdf#page=12) informed the relative positions, windows, terraces and canopy. The transmitter is based on the [Whitehawk Hill tower](https://en.wikipedia.org/wiki/Whitehawk_Hill_transmitting_station). The elevations, furniture and spectator layout are approximations. The original photos remain outside the game.

`python3 ops/wilds.py` reads the local Sussex extracts and caches a filtered inventory in `data/brighton/open-space.json`. Refresh that cache when the source extracts change. The script excludes existing green space and parking when filling gaps. A verge beside Manor Hill is fitted to adjoining ways. In 51 mapped allotment areas the tool locates small sheds, glasshouses, fences and paths. The renderer infers the vegetable rows and fruit tree positions. The orchard above Whitehawk draws on the [Racehill Community Orchard project](https://brightonpermaculture.org.uk/our-projects/racehill-community-orchard/).

### Tree survey

The grove layer contains 147,674 tree positions. Of these, 21,633 come from [Brighton & Hove City Council’s highway, parks, housing and cemetery records](https://gis.brighton-hove.gov.uk/server/rest/services/City_Parks/CityParks_TreeRiskZones_Sep26/FeatureServer) and 25,517 come from the mapped inventory. The remaining 100,524 are estimates from foliage peaks in [Environment Agency first-return LiDAR](https://www.data.gov.uk/dataset/92534f24-0b92-4b28-9986-347cf6678b39/lidar-composite-first-return-digital-surface-model-fz_dsm-1m), checked against last returns, terrain, building and street masks. Dense crowns can hide smaller trees or yield multiple peaks. Tree condition and locations may have changed since each survey. See the [council’s data licence decision](https://democracy.brighton-hove.gov.uk/ieDecisionDetails.aspx?Id=1684) and the project credits.

`ops/canopy.py` gives surveyed stems priority and packs height, spread, form, trunk size, source and local coordinates into five bytes. `src/grove.js` decodes 192 m cells as they enter the streaming radius, shares mesh instances between trees and reserves physical obstructions for surveyed stems clear of the road. Vite removes superseded tree layers from the compiled street data. Review `tests/city-views.mjs` screenshots of Old Steine, Preston Park and the Level when changing canopy height, lighting or density.

### Aerial views

The five-blade helicopter has original geometry, cabin artwork and a fictional Brighton Air Rescue livery. References include the [regional fleet](https://aakss.org.uk/about-us/meet-your-fleet/), a [side view of an AW169](https://commons.wikimedia.org/wiki/File%3AG-KSST_AgustaWestland_AW169_Helicopter_%28Kent_Air_Ambulance%29.jpg) and the [Royal Sussex helipad](https://www.uhsussex.nhs.uk/news/life-saving-success-of-royal-sussex-county-hospital-helipad-prompts-update-to-planning/). The missions, lift connection and winch are gameplay inventions.

The flight camera uses the existing street scene. A height index for the current district and its neighbours covers the interiors of roof polygons, individual crowns and tall landmarks. Beyond the detailed streets, the same building outlines continue as lighter meshes. The painted ground includes coast, rail, green spaces, small paths and shadows projected along the daytime sun vector. Unmapped yards and grass colours are estimates.

To rebuild that layer run `python3 ops/land_cover.py` after preparing the Sussex extracts, rooflines and canopy below. It rasterises each 3,072 m square at one metre per pixel, downsamples it and uses Sharp to encode desktop and phone variants in `src/cover`. To work on just the heart of town add `2-2 3-2` after the script name. During flight `src/landCover.js` draws a window of those tiles into one GPU texture. Only compressed blobs stay in the local cache. Leaving the helicopter disposes of the texture.

### Optional survey rebuild

Normal builds use the checked-in data. To regenerate measurements, use Python 3.12 in a virtual environment, curl and the [source datasets and licences](../README.md#map-and-asset-credits). Put the two Geofabrik extracts at `data/brighton/east-sussex.osm.pbf` and `data/brighton/west-sussex.osm.pbf`. The downloader keeps each validated Environment Agency archive under `data/brighton/` and skips it on subsequent runs. Allow several gigabytes for the source data.

```sh
python3 -m pip install numpy shapely pyproj rasterio scipy osmium
python3 ops/survey_tiles.py
python3 ops/tree_inventory.py
python3 ops/canopy.py
node tests/canopy.mjs
python3 ops/rooflines.py
python3 ops/foreshore.py
node tests/roofs.mjs
node tests/physics.mjs
```

The geometry scripts replace `src/canopy.json`, `src/rooflines.json` and `src/foreshore.json`. Inspect each diff before committing. A newer map extract can change the geometry, even when the code is unchanged.

For the traffic and driving jobs, run `python3 ops/traffic.py` and `node tests/traffic.mjs`. The generator reads the same Sussex extracts and caches road attributes in the ignored data directory. Review `src/traffic.json` and `src/workRoutes.json` together, especially turns and one-way streets. Run `node tests/harbour.mjs` after changing deck levels, boats or gangways.
