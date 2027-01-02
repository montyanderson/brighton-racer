# Improving a shopfront

![Jewellers on Meeting House Lane in Brighton Racer](meeting-house-lane.jpg)

Run `npm run survey:shops` from the repository root. It creates `checks/shop-frontages.csv` and `checks/shop-gaps.csv` locally. Open either file in a spreadsheet and filter by street. Rebuild the reports after editing the survey. You can work offline.

The survey includes named premises with a physical frontage, including venues and public buildings. Fixtures and shared directory signs are excluded. The audit tracks three kinds of evidence.

- **Photo** means a local view informed the branch's paint, typography or layout. Fitted dimensions and concealed details remain estimates. A photo can predate a change of tenant.
- **Mark** records available sign artwork. A branch may use lettering on the fascia and a mark on its projecting sign. A missing mark can be appropriate for a hand-lettered shop.
- **Lettering** records a business's own sign, icon or wordmark as a guide to typography and colour. The game draws the lettering and motifs. These studies leave the branch layout, window sizes and door position alone.

The gaps report includes every address missing either a photo or a mark. Filter for empty `photo`, `mark` and `study` fields to find premises without any of the three. Check `brandSource` before adding new lettering. Two physical frontages can share one address key.

The audit only counts evidence recorded in these tables. Some independent models already have additional artwork. Check the location in the game before changing it.

## Contributing a reference

1. Find the premises in the report. Check the street, number and neighbours in a clear public exterior view. Verify the actual branch when a chain has multiple shops.
2. Add its source URL to [shop-sources.json](shop-sources.json). Use the same key in [shopSurvey.json](../src/shopSurvey.json). The key joins street, unit number and tenant with vertical bars. This prevents a new tenant inheriting the old fascia.
3. Describe the exterior with a row like `["2e3949","f1e6d8","172534","o","c2","+596474","FLINT OWL BAKERY"]`. Omit the final fields if absent.

| Field | Values |
| --- | --- |
| Board, lettering, frame | Six hexadecimal digits per colour. An empty frame colour uses the board. |
| Lettering | Sans faces use `u` for bold capitals, `h` for heavy, `t` for spaced, `l` for lowercase, `n` for regular, `m` for bold and `b` for rounded. Serif faces use `s` for capitals, `o` for spaced, `f` for mixed, `g` for italic and `w` for script. |
| Layout | `l`, `c` or `r` locates the door as seen from the pavement. Use `-` if hidden. The digit gives the pane count per display, constrained by physical width. |
| Detail | Optional `brass`, `border`, `slats`, `band` or `bulbs`. Use `+` and a cloth colour for an awning or `/` and a colour for stripes. |
| Lettering override | Optional text as it appears on site. A vertical bar separates a secondary line. |

Where the only reference is business artwork, add the key to [lettering-sources.json](lettering-sources.json) with the public page and one of `Wordmark`, `Sign` or `Icon`. The matching [shopLettering.json](../src/shopLettering.json) row gives the background and ink colours, type, exact lettering and an optional hand-drawn motif. For instance `["f9fcf4","598427","n","Coldean Pharmacy","leaf"]` requests a green leaf beside the name. Additional lettering styles are condensed (`d`), slanted (`p`) and mixed-case bold serif (`v`). When a branch photo becomes available, move that key to the photo survey and remove both lettering entries.

Check both the close and distant views. Archival images, privately supplied photos and personal contact information do not belong in the repository. Reference photos guide the model and stay out of the game bundle. The [additional mark credits](mark-sources.json) link to files labelled public domain on Wikimedia Commons. The sign sheets use scaled artwork and light variants of monochrome lettering. Trademarks remain with their respective owners. Only add artwork you can share.

## Adding a logo

Run `npm run survey:shops` and filter `checks/shop-logos.csv` by street or business. This report includes the street, directories, both market levels, the shopping centre and standalone landmarks. Count physical frontages separately from indoor and directory listings. The same shop may appear in multiple places. `checks/shop-logo-gaps.csv` lists the rows that need dedicated artwork, including those with an operator emblem.

Use the exact address key from the game. Two businesses with the same name may have different signs. Check the name, unit and street against a local source before sharing artwork across branches. If you can only confirm a parent company, choose `Operator`. A verified sign can still be on an estimated building, as the photo and logo surveys are independent.

| Artwork | What players see |
| --- | --- |
| `Wordmark` | The shop's lettering, including any symbol in the original design. |
| `Symbol` | A business emblem beside the shop name. |
| `Fascia` | Lettering or an emblem studied from a visible sign. Simplified shapes and colours can differ from the original. |
| `Operator` | The parent organisation's mark beside the local name. |

Existing city and seafront sheets appear in the audit as `Commons` and `Local`. Some hand-built destinations have their own artwork. Unmatched shops retain their name while a sign is being researched.

### Checking the fit in the street

Start on [St James’s Street in the rain](https://brightonracer.com/?start=speed-james&light=sunset&rain=1). Just uphill, look for CH Barbers at 35 and Dream City at 94, on opposite sides. Walk past each shop and look back. Both faces of a projecting sign should read left to right. The fascia artwork should stay inside the frame as the close layer appears. Check the door, its number and the window divisions against the branch reference. Street numbers come from the unit field and are omitted when only a name is available.

Look for small, contrasting details on crests and emblems. The badge at The Grosvenor Bar on Western Street uses two inks. Marking it as a single ink would paint over the lettering. `tests/sign-sheets.mjs` checks this example in the browser.

### Packing a contribution

Prepare a transparent PNG of the sign with a close crop. Put the PNG and a JSON array in the ignored `checks/` folder. This template shows the fields for an emblem. Replace the example data and URLs with your own verified references.

```json
[
  {
    "keys": ["Street|Unit|Name"],
    "file": "checks/shop.png",
    "board": "153332",
    "ink": "fff9e9",
    "icon": true,
    "kind": "Symbol",
    "source": "https://example.org/brand",
    "branches": {
      "Street|Unit|Name": "https://example.org/locations/brighton"
    }
  }
]
```

- Set `icon` to true for a symbol or operator and false for a wordmark. For a fascia, use true if the artwork needs the shop name beside it.
- Omit `ink` for full colour. Set it for single-colour shapes that can be repainted for contrast. Use the original plaque colour for `board`.
- Use a permanent, public HTTPS page for the artwork. Optional `branches` link the individual units when the original artwork and the address come from different places. Keep tracking parameters and personal information out.
- Choose a new batch name of up to 15 lowercase letters and digits, beginning with a letter. Reusing a name rebuilds its **entire batch**. To update one existing assignment in a new batch, add `"replaces": {"Street|Unit|Name": "currentpage-00"}` using that key's actual page ID from [the catalogue](../src/shopIdentities.json).

```sh
node ops/sign-atlas.mjs mybatch checks/shop.json
node tests/identities.mjs
node tests/sign-cache.mjs
npm run survey:shops
```

Commit the generated pairs in [src/signs](../src/signs/), the catalogue and [the source list](identity-sources.json). Keep research photos, working files and the raw downloads out of Git. Group neighbours together in the input so a street needs fewer page requests. Each sheet is at most 1,024 pixels square on desktop and 512 on phones. The client keeps up to five decoded pages on desktop, three on mobile and two in safe mode. The painted canvases can outlive the source page. No third-party site is contacted to display a sign.

## Testing

Run `node tests/signs.mjs` and `node tests/shop-plan.mjs`. With the development server running, use `node tests/city-stream.mjs http://127.0.0.1:5173/` to test desktop, phone and safe mode.

Run `node tests/sign-sheets.mjs http://127.0.0.1:5173/ desktop` for visual inspection and repeat with `safe`. Look in `checks/signs/` for contact sheets. The test paints every named street, market and directory sign and checks the backing store after disposal.

Each district owns a sign sheet. A much smaller area around the player gets sharper lettering. The travel test checks that old sheets and materials are disposed and their canvas backing stores released. Please keep the mobile sheet limit at 1,024 pixels per side when editing [the packing logic](../src/signPlan.js).
