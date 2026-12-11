"""Set TrimBox/BleedBox on a print-shop PDF.
Args: pdf, offset_mm (page edge -> trim), bleed_mm. Trim size is A4 (210 x 297 mm),
measured from the top-left corner, which is how the page is laid out."""
import sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
path, off, bleed = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
k = 72 / 25.4
TW, TH = 210 * k, 297 * k
r = PdfReader(path); w = PdfWriter()
for p in r.pages:
    top = float(p.mediabox[3])
    x0, y1 = off * k, top - off * k           # trim top-left
    p.trimbox = RectangleObject([x0, y1 - TH, x0 + TW, y1])
    b = bleed * k
    p.bleedbox = RectangleObject([x0 - b, y1 - TH - b, x0 + TW + b, y1 + b])
    w.add_page(p)
with open(path, 'wb') as fh:
    w.write(fh)
