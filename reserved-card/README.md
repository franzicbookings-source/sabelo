# Reserved cards – RnB & Soulful Groove Gathering (fold A4)

A tent card with the SB butterfly logo. One A4 sheet makes one card: it folds in half across
the middle, and the top half is printed upside down so the card reads correctly from both sides.

| # | Design | Look |
|---|--------|------|
| 1 | Beach Day | bright daytime beach: sky, palms, turquoise sea, sand, umbrella; navy lettering |
| 2 | Sunset Soul | dusk over the sea: indigo-to-coral sky, palm silhouettes, setting sun; cream lettering |
| 3 | Coastal Classic | ivory card, teal palm leaves, layered turquoise waves; deep-teal lettering, coral script |

## Which file to print
- `print/…-A4.pdf` – exactly A4. Print this yourself, or at a shop that prints straight onto A4 card without trimming.
- `print-shop/…-A4-3mm-bleed.pdf` – for a print shop that trims. It has 3 mm bleed, crop marks, fold marks
  and the trim/bleed boxes set. The finished size is still A4 (210 × 297 mm).

## Printing and folding
1. Print at **100% / Actual size**. Don't use "Fit to page", or the fold won't sit in the middle.
2. Use 250–300 gsm card. Matte or silk both work.
3. **Score the fold before folding**, along the centre line between the small dashed marks at the sides.
   Heavy card with full-colour ink (especially design 2) can crack along the crease if it isn't scored.
4. Fold so the printed sides face out. Both faces then stand upright.
5. The artwork runs to the edge of the paper. Most home printers can't print right to the edge
   and leave a thin white border. A print shop, or the bleed file, gives clean edges.

## Editing
- Change the wording in the `COPY` block at the top of `card.html`.
- Run `node render.cjs` to rebuild all PDFs and previews (needs Playwright with Chromium, and python3 with pypdf).
- Open a design in a browser with `card.html?v=1`, `?v=2` or `?v=3`. Add `&bleed=3` for the print-shop layout.
