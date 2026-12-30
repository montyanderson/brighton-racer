# Freeplay

The game starts on St James’s Street. Press **M** or tap the map and choose **Play**. Every activity is optional. A link with a `start` parameter opens directly at that activity.

| Start | What to try |
| --- | --- |
| [Madeira quarter mile](https://brightonracer.com/?start=speed-trial) | Hold W and Shift to take on a single rival. Follow the gates through the bend. |
| [Stadium Cup](https://brightonracer.com/?start=stadium-cup) | Race three rivals around the Falmer pitch for three laps. Lift off before each turn. |
| [Surf Cup](https://brightonracer.com/?start=surf-cup) | Steer around the sea gates and beat three other cars back to the start. |
| [Dodgems](https://brightonracer.com/?start=dodgems) | Press E to board. Steer with WASD. Score points for hits, with a bonus for faster impacts. |
| [Marine Drive](https://brightonracer.com/?start=jump) | Hold W and Shift together. Aim for the chevrons and stay straight over the crest. |
| [Saltdean](https://brightonracer.com/?start=cliff-jump) | Drive straight off the cliff. Once afloat, steer back to the beach or press R to recover. |
| [Brighton Beach](https://brightonracer.com/?start=sea) | Follow the waves, circle the pier, then reverse onto the shingle. |
| [The Level](https://brightonracer.com/?start=skate) | Try the bowls at low speed before jumping the banks. |
| [Palace Pier](https://brightonracer.com/?start=pier-drive) | Drive to the gates. Stop and press E to board a ride. Switch views with C or drag to look around. E gets you off. |
| [Falmer](https://brightonracer.com/?start=amex) | Line up with the tunnel and drive across the pitch to the opposite stand. |
| [Clifftop sprint](https://brightonracer.com/?start=cliff-run) | Accelerate to start the clock. Pass the yellow gates in order. Press R to restart or E to quit. |

During timed events, local traffic clears the route. Freeplay traffic resumes when the run ends. Other online players can still drive through.

The garage opens with **G**. Pick a model, edit the paint and trim, then choose **Drive** or **Save look**. Closing without applying discards the preview. The last vehicle, individual finishes, longest jump, bumper car score, race wins and best course times live in this browser. Multiplayer sends the selected vehicle and its applied finish to the room. Computer rivals, traffic and police are simulated independently on each device.

Patrols respond to taking someone else’s vehicle, striking a pedestrian or driving hard into another car under power. The HUD shows the reason. Break line of sight and stay away until the timer expires. A nearby patrol can arrest a driver it holds at a standstill for three seconds. A moving driver can break out.

## Working on the simulation

- `src/chassis.js` samples four tyre contacts on the same surface as the road, skateparks and jump meshes. It tracks pitch, bank, twist, vertical speed, suspension and landings. Keep the visual geometry and the driving profiles in agreement.
- `src/contacts.js` resolves oriented vehicle bodies, including translation, spin, height separation and class-dependent mass. `src/motoring.js` steers traffic and returns displaced vehicles to their lanes. `src/pursuit.js` handles reports, dispatch, pursuit, escape and arrest.
- `src/jumps.js` describes the 19 two-way ramps. The positions are fixed so online players can line up for the same jump. `src/trials.js` builds eight time trials. `src/rivals.js` defines the three optional races and drives the opposition. `src/fairground.js` animates the 13 boardable pier rides and attaches the cameras to their seats.
- Keep `src/car.js` model numbers consistent between the garage, traffic and multiplayer. The Worker validates every incoming pose. Changes to the wire format also need local two-player checks.

## Browser tests

Start the development server with `npm run dev -- --port 4179 --strictPort`. Follow the [browser setup](../CONTRIBUTING.md#browser-checks). These tests use the development-only simulation hooks.

```sh
node tests/gameplay.mjs
node tests/gameplay.mjs http://127.0.0.1:4179/ safe
node tests/competition.mjs
node tests/competition.mjs http://127.0.0.1:4179/ safe
node tests/routes.mjs
node tests/timed.mjs
node tests/fleet.mjs
node tests/fleet.mjs http://127.0.0.1:4179/ wide
node tests/fleet.mjs http://127.0.0.1:4179/ safe
```

The gameplay test drives on land and water, boards each ride, changes camera and checks pursuit triggers. The competition test steers through all three events using the player controls and checks rival finishes in separate runs. The route test accelerates from the jump starts, crosses the stadium and leaves the cliff. It also moves the car across checkpoint triggers to verify scoring. The timed test steers the full length of all eight courses and checks each saved time. The fleet test checks preview isolation, renderer resource counts, selection and persistence across reloads.
