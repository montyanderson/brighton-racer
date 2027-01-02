# Brighton street characters

[![A pedestrian with a striped umbrella outside Pearls in the rain](gardner-rain.jpg)](https://brightonracer.com/?start=gardner&rain=1)

Start on [Gardner Street](https://brightonracer.com/?start=gardner). Open the map and switch the weather between clear and rainy. Some people put away their phones, some carry umbrellas and others keep walking with shopping or coffee. The Open Market and station platforms have shelter. Press **P** to inspect a face or a planted foot with the scene frozen.

## Building a new outfit

1. Add a street cut to `src/pedestrians/wardrobe.js` before the uniform profiles. Add a corresponding distant silhouette in `stream.js`. A person's palette, build, facial proportions and accessories come from a local seed. Keep the simulation's random sequence independent of camera distance.
2. Build the outfit around the rest joints in `pattern.js` and `rig.js`. Dimensions are in metres. Negative Z faces forwards. Use `form` for cross-sections, `panel` for thin fabric, `cord` for trim and `oval` for rounded details. Keep the same joint centres for each level of detail. Bend the cloth using a second joint near the elbows and knees.
3. Inspect the seams from behind and in profile. Check a full walking cycle, the transition to running, head turns, wet weather and a turn on a hill. The lighting on St James’s Street is useful for checking shaded faces. For changes to aprons or staff poses, try both a narrow shop and the Open Market.
4. Run the checks below. A street character has a different rendering path from the chalkstripe driver, sports teams and some seating or event props.

## Drawing a crowd

The simulation owns route clocks and collision state. A street character keeps a root transform, a palette and an animation clock. The renderer evaluates one visible person at a time using a shared joint tree. In `motion.js`, a foot travels backwards relative to the body while planted. Its height follows the local slope. The lower of the two leg reach limits determines how far the hips can rise. The camera can turn in photo mode without advancing the walk.

`stream.js` packs a pose into a 64-texel row. The first 39 texels store 13 affine transforms with the rest offsets removed. The next holds facial animation and proportions. The final 24 contain the palette. Each instance selects its row, and each vertex carries two joint indices, a blend weight and a swatch. Colour and shadow passes read the same pose. Geometry uses local half-float positions and signed byte normals. World translations retain full float precision.

Street meshes are prepared before driving. The renderer reuses packed shapes in each interior, with separate instance lists. A room owns its GPU buffers and materials. Call `dispose()` when leaving. A reload must never be necessary to release them.

## Checks

Run the geometry, slope, camera cut, memory growth and disposal checks with `node tests/pedestrians.mjs`. They also run in `npm test`.

With Playwright installed, start `npm run dev` and replace the port below with the one printed by Vite. The browser checks mute game audio.

```sh
node tests/pavement.mjs http://127.0.0.1:5173/ desktop
node tests/pavement.mjs http://127.0.0.1:5173/ safe
```

These visit Pearls four times, inspect the Open Market and count the shoppers on both floors of Churchill Square. The safe profile runs WebKit with iPhone screen dimensions. Test on a physical phone when assessing operating system memory limits.
