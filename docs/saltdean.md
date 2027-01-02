# Saltdean collection

[![Krait RS on Madeira Drive](krait.jpg)](https://brightonracer.com/?start=speed-madeira&car=krait)

Open **G → Browse → New** or choose a car in the table to take it to Madeira Drive. In the garage, use **Air brake** or **Pop-ups** to try the mechanism before you drive. These previews leave your car on the street untouched.

## Drive

- Hold **W** or the forward arrow in the **Morrow GT**, **Ray 09**, **Krait RS** or **Caldera Eight**. At about 64 mph the rear wing lifts into the airflow. Brake with **S** or the back arrow above 40 mph to see it rotate upright. The wing also rises under braking if you haven't reached cruising speed.
- Use **I** or the main beam switch in the **Solent S4**, **Fenn 1600**, **Sable V12** or **Lark Club 4**. The lamps rise automatically in rain and at dusk. Tap the camera button twice from chase view to see the covers lift from behind the wheel. Try the [Solent in the rain](https://brightonracer.com/?start=james&car=solent&light=night&rain=1).
- The [Fenn](https://brightonracer.com/?start=james&car=fenn) has a folding fabric top too. Use **O** or the roof button below 18 mph.

## Compare

Use **Road test → Compare with** to pick a second car. Choose **100 mph** when both can reach it without boost. The garage defaults to 60 mph and drops to 20 mph when one vehicle needs a lower target. The collection can also be sorted by these figures.

| Car | Top mph | Boost mph | 0–60 s | 0–100 s | 100–0 m | Turn radius m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Solent S4](https://brightonracer.com/?start=speed-madeira&car=solent) | 128 | 169 | 2.35 | 4.58 | 52.5 | 4.87 |
| [Fenn 1600](https://brightonracer.com/?start=speed-madeira&car=fenn) | 110 | 144 | 3.17 | 7.23 | 54.3 | 4.12 |
| [Sable V12](https://brightonracer.com/?start=speed-madeira&car=sable) | 131 | 173 | 2.19 | 4.17 | 55.8 | 6.28 |
| [Lark Club 4](https://brightonracer.com/?start=speed-madeira&car=lark) | 124 | 161 | 1.96 | 3.93 | 42.0 | 4.31 |
| [Morrow GT](https://brightonracer.com/?start=speed-madeira&car=morrow) | 152 | 201 | 1.55 | 2.97 | 36.6 | 4.54 |
| [Ray 09](https://brightonracer.com/?start=speed-madeira&car=ray) | 145 | 192 | 1.58 | 3.16 | 38.4 | 4.95 |
| [Krait RS](https://brightonracer.com/?start=speed-madeira&car=krait) | 163 | 216 | 1.35 | 2.55 | 34.8 | 4.47 |
| [Caldera Eight](https://brightonracer.com/?start=speed-madeira&car=caldera) | 133 | 175 | 2.00 | 3.96 | 44.6 | 5.59 |

These are results from the game on level, dry tarmac at 120 simulation steps per second. The turning circle uses a constant 20 mph. Only the boost column uses boost. Compare the Sable's long stopping distance with the short Krait stop or try the two tightest turns in the Fenn and Lark.

## How the parts work

The wing moves in two stages. A pair of sliding rams lifts it clear of the engine cover. Then the flap pivots. The game calculates extra tyre load and pressure drag from airspeed squared, deployment and rear damage. The wing retracts at a lower speed so it stays steady near the cruising threshold. A Krait stopping from 100 mph on a dry road takes about 34.8 metres with the wing in service and 40.5 metres with its controller disabled in the test harness.

Moving panels keep the same coordinates as the rest of the body for paint, dirt and denting. Their hinge transforms also move the cockpit view. Only the target wing position travels over the room socket. Each browser animates the two actuators locally. The pop-ups follow the shared beam switch and each player's local weather and light.

## Checks

- `node tests/air-brakes.mjs` compares enabled, damaged and disabled wings at 30, 60 and 120 Hz. It also checks low-speed behaviour, release and lateral grip.
- `npm run garage:stats` rebuilds the measurements. `node tests/road-tests.mjs` checks the saved figures against both 60 Hz and 120 Hz runs.
- With the local development server on port 4179, run `node tests/aero-driving.mjs http://127.0.0.1:4179/ desktop` and repeat with `safe`. These muted browser checks exercise a roof, both headlights, the driver's view, vehicle comparisons and a full brake application on Madeira Drive.
