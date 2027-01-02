# From the i360 to the beach courts

![The Flour Pot terrace below the King’s Road railings in Brighton Racer](kings-road-arches.jpg)

[Start among the columns](https://brightonracer.com/?start=golden-spiral). Head east towards Palace Pier. The numbers over the cream doors increase as you walk. You can step inside five of the businesses and look back out at the sea.

| Where | What to try |
| --- | --- |
| [Kings Road Arches](https://brightonracer.com/?start=west-arches) | Walk through the open doors at 74, 76, 87, 93 and 104. |
| [Metropole ramp](https://brightonracer.com/?start=metropole-ramp) | Drive down to the lower promenade. Turn around to climb back to road level. |
| [Brighton Beach Court](https://brightonracer.com/?start=beach-court) | Walk onto the painted surface and press E. |
| [Sand court](https://brightonracer.com/?start=pier-volley) | Play volleyball below the twin stairs and the shell balcony of the Old Pump Room. |

## Beach basketball

![Brighton Beach Court in the game at sunset](beach-court.jpg)

[Play ten shots](https://brightonracer.com/?start=beach-hoops) or open **M → Play → Games**. Each spot has a different angle and wind. Aim a little into the wind with **A** and **D**. Choose a direct shot or press **C** to go off the glass. Hold **Space** to build power and release in the green. On a phone use the aim slider, shot selector and hold button. **R** restarts and **E** leaves the court.

The ball advances at 360 physics steps per second. Gravity, wind and drag affect the flight. The ball can catch the rim, bounce off the backboard or miss entirely. Only downward crossings inside the ring score. You can score 26 points in a perfect round. The browser keeps your best locally.

## Survey and interpretation

- The [West Pier Trust’s account](https://www.westpier.co.uk/news/golden-spiral-story-west-pier-twenty-four-columns/) describes the 24 columns. OpenStreetMap ways 878415983–878416006 give their individual positions. The row towards the sea, benches and staircase use the adjacent survey features.
- [Council plans for the arches](https://democracy.brighton-hove.gov.uk/mgconvert2pdf.aspx?id=78185) inform the 33 bays. Way 96648782 supplies the retaining line. The rise from promenade to roadway uses the Environment Agency TQ3000 bare-earth and first-return heights. The road, shop floors and entrances share the same local coordinates in `src/piazzaPlan.js`.
- Business references include [The West Tap](https://www.thewesttap.beer/), [Rampion](https://www.rampionoffshore.com/visitor-centre/how-to-find-us/), [The Flour Pot](https://theflourpot.co.uk/pages/locations), [Salt Shed](https://www.salt-shed.co.uk/west-pier-beach-bar) and the [West Pier Centre](https://www.westpier.co.uk/). Doorways and displays are fitted to the game. The shop interiors, staff and stock are interpretations.
- The kiosks draw on this [V360 photograph](https://commons.wikimedia.org/wiki/File:V360_vegan_caf%C3%A9,_Brighton_2023-08-26.jpg), [Café de la Mer](https://cafedelamerbrighto.wixsite.com/website), a [historic view of the Pump Room](https://www.geograph.org.uk/photo/242106) and its [business listing](https://ratings.food.gov.uk/business/207129/the-pump-room). Tenancies and signs can change.
- The [Hoopsfix Foundation](https://hoopsfixfoundation.org/projects/brighton-beach-court/) documents the real court and [its renovation](https://hoopsfixfoundation.org/news/brighton-beach-court-launched-following-completed-renovation/). The court colours reference Sam Sure’s design. The game uses an original illustration drawn in `src/beachPaint.js`. The court and neighbouring sand pitch follow ways 96648776 and 96648767.

Source photography is used for observation. The game ships geometry and artwork. See [data credits](../README.md#map-and-asset-credits) for licensing.

## Checks

Run `node tests/hoops.mjs` to exercise shot accuracy at six frame rates. With the local development server running, pass its URL to `node tests/arches.mjs http://127.0.0.1:4179/` or `node tests/beach-hoops.mjs http://127.0.0.1:4179/`. Append `safe` for mobile WebKit. The basketball test also accepts `portrait`.
