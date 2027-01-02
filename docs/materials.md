# Street and beach materials

Brighton Racer uses seven [CC0 scans from Poly Haven](https://polyhaven.com/license). The linked pages credit the photographers and artists and provide the originals.

| In the game | Source | Coverage per tile |
| --- | --- | --- |
| Stock brick and mortar | [Brick Wall 006](https://polyhaven.com/a/brick_wall_006) | 3 m |
| Rendered walls | [White Stucco 02](https://polyhaven.com/a/white_stucco_02) | 2.45 m |
| Concrete flags | [Concrete Pavement](https://polyhaven.com/a/concrete_pavement) | 2.43 m |
| Tarmac | [Asphalt 04](https://polyhaven.com/a/asphalt_04) | 4 m |
| Beach shingle | [Clean Pebbles](https://polyhaven.com/a/clean_pebbles) | 2.42 m |
| Rounded flint on East Street and Albion | [Large Pebbles](https://polyhaven.com/a/large_pebbles) | 2.357 m |
| Timber groynes | [Wood Planks Grey](https://polyhaven.com/a/wood_planks_grey) | 1 m × 2.33 m |

The textures in `src/textures/streets` are ready to use. The game fetches them from the same origin as the rest of the build. No external texture service or account is needed to play.

To regenerate them, run `node ops/street-materials.mjs --fetch` once. It saves the 1K diffuse, OpenGL normal and packed AO, roughness and metalness originals, plus both pebble displacement maps, in the ignored `references/surfaces` folder. Run the same command without the flag for an offline rebuild from those files.

The compiler keeps the fine colour variation and ambient occlusion in the diffuse map. This lets a single brick texture take the surveyed colour of each facade. Desktop builds read two tangent-space normal components from red and green and roughness variation from blue. Phone builds fetch only the small diffuse texture for each material. All variants share the same metre scale.

The beach and flint use the blue channel for pebble height. The timber has separate grain directions for planks and uprights, with iron bolts, darker wet wood and algae around the waterline. At close range on desktop, that height offsets the shingle under the camera. The tide line follows the two main wave trains, leaving darker, shinier stones behind the foam.

Run `node ops/wave-grain.mjs` to rebuild `src/textures/channel/waves.png` locally. This 256 px tile stores slope, height and foam in its four channels. The sea shader combines it at several angles and speeds. The large waves use the same directions, periods and amplitudes as the buoyancy model in `src/surface.js`.
