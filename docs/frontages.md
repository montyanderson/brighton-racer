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

## Testing

Run `node tests/signs.mjs` and `node tests/shop-plan.mjs`. With the development server running, use `node tests/city-stream.mjs http://127.0.0.1:5173/` to test desktop, phone and safe mode.

Run `node tests/sign-sheets.mjs http://127.0.0.1:5173/ desktop` for visual inspection and repeat with `safe`. Look in `checks/signs/` for contact sheets. The test paints every referenced fascia and checks the backing store after disposal.

Each district owns a sign sheet. A much smaller area around the player gets sharper lettering. The travel test checks that old sheets and materials are disposed and their canvas backing stores released. Please keep the mobile sheet limit at 1,024 pixels per side when editing [the packing logic](../src/signPlan.js).
