import numpy as np, sys
from PIL import Image, ImageFilter
POSTER = '/root/.claude/uploads/20300309-5b7c-5a3d-8556-58fdf3795221/a0a20281-image.jpg'
PRES = '/root/.claude/uploads/20300309-5b7c-5a3d-8556-58fdf3795221/0c1c8371-image.png'
OUT = '/home/user/sabelo/lanyard-passes/assets/poster-plate-hires.jpg'
orig = np.asarray(Image.open(POSTER).convert('RGB')).astype(np.float32)
H, W, _ = orig.shape

def box1(x, r, ax):
    p = np.pad(x, [(r + 1, r) if i == ax else (0, 0) for i in range(2)], mode='edge')
    c = np.cumsum(p, axis=ax); n = x.shape[ax]
    return (np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax) - np.take(c, np.arange(0, n), axis=ax)) / (2 * r + 1)

# ---- clean plate: remove old title, presenter line, middle text/icons, date box, 21+
m = np.zeros((H, W), bool)
for (x0, y0, x1, y1) in [(196, 40, 462, 112), (150, 126, 604, 322), (145, 335, 582, 580), (265, 598, 455, 655), (335, 662, 386, 706)]:
    m[y0:y1, x0:x1] = True
hard = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
av = np.stack([box1(box1(orig[..., c], 4, 0), 1, 1) for c in range(3)], -1)
fill = orig.copy()
def pick(win):
    l = win.mean(1); return win[l >= l.max() - 10].mean(0)
for y in range(H):
    row = hard[y]; x = 0
    while x < W:
        if row[x]:
            s0 = x
            while x < W and row[x]: x += 1
            L = pick(av[y, max(s0 - 16, 0):max(s0 - 1, 1)]); R = pick(av[y, min(x + 1, W - 1):min(x + 16, W)])
            tt = np.linspace(0, 1, x - s0)[:, None]; fill[y, s0:x] = L * (1 - tt) + R * tt
        else: x += 1
fill = np.stack([box1(box1(box1(fill[..., c], 10, 0), 10, 0), 2, 1) for c in range(3)], -1)
mf = np.asarray(Image.fromarray((hard * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
clean = orig * (1 - np.clip(mf * 1.3, 0, 1)) + fill * np.clip(mf * 1.3, 0, 1)

# ---- pieces
def load_piece(i):
    a = Image.open(f'tin/im-{2*i:03d}.png').convert('RGB'); a.putalpha(Image.open(f'tin/im-{2*i+1:03d}.png').convert('L'))
    return a.crop(a.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox())
pieces = {'SouLful': load_piece(0), 'RnB': load_piece(1), 'Gathering': load_piece(2), 'Groove': load_piece(3), '&': load_piece(4)}
pres = Image.open(PRES).convert('RGB')
pa = np.asarray(pres).astype(np.float32); dark = (pa.min(2) < 200); dark[:, :640] = False
ys, xs = np.where(dark); pres = pres.crop((xs.min() - 6, ys.min() - 6, xs.max() + 7, ys.max() + 7))
# rough boxes (x0,y0,x1,y1) in poster px, incl. shadow
guess = {'RnB': (214, 138, 318, 190), 'SouLful': (386, 140, 500, 184), 'Groove': (152, 194, 276, 254), '&': (286, 150, 392, 252), 'Gathering': (396, 194, 592, 268), 'pres': (250, 60, 458, 102)}

def comp(piece, w, bgpatch, mode):
    h = round(piece.size[1] * w / piece.size[0])
    p = np.asarray(piece.resize((w, h), Image.LANCZOS)).astype(np.float32)
    if mode == 'alpha':
        a = p[..., 3:] / 255; return bgpatch[:h, :w] * (1 - a) + p[..., :3] * a, h
    return bgpatch[:h, :w] * p / 255, h

def match(name, piece, mode):
    gx0, gy0, gx1, gy1 = guess[name]; gw = gx1 - gx0
    best = (1e18,)
    for stage in (0, 1):
        if stage == 0: widths = range(int(gw * .8), int(gw * 1.2), 3); offs = range(-14, 15, 3); base = (gx0, gy0)
        else:
            _, bw, bx, by = best; widths = range(bw - 3, bw + 4); offs = range(-3, 4); base = (bx, by)
        for w in widths:
            for dy in offs:
                for dx in offs:
                    x, y = base[0] + dx, base[1] + dy
                    h = round(piece.size[1] * w / piece.size[0])
                    if x < 0 or y < 0 or x + w > W or y + h > H: continue
                    c, h = comp(piece, w, clean[y:y + h + 1, x:x + w + 1], mode) if False else (None, h)
                    break
                break
            break
        # vectorised inner loop per width
        for w in widths:
            h = round(piece.size[1] * w / piece.size[0])
            p = np.asarray(piece.resize((w, h), Image.LANCZOS)).astype(np.float32)
            for dy in offs:
                for dx in offs:
                    x, y = base[0] + dx, base[1] + dy
                    if x < 0 or y < 0 or x + w > W or y + h > H: continue
                    bg = clean[y:y + h, x:x + w]
                    c = bg * (1 - p[..., 3:] / 255) + p[..., :3] * (p[..., 3:] / 255) if mode == 'alpha' else bg * p / 255
                    e = ((c - orig[y:y + h, x:x + w]) ** 2).mean()
                    if e < best[0]: best = (e, w, x, y)
    print(name, 'err %.1f' % best[0], 'w', best[1], 'at', best[2], best[3])
    return best

res = {n: match(n, p, 'alpha') for n, p in pieces.items()}
res['pres'] = match('pres', pres, 'mult')

# ---- high-res assembly at 600 dpi (A6 = 2480 x 3508)
cx0, cw = 42, 636
TW, TH = 2480, 3508; sx = TW / cw; sy = TH / H
big = Image.fromarray(np.clip(clean, 0, 255).astype(np.uint8)).crop((cx0, 0, cx0 + cw, H)).resize((TW, TH), Image.LANCZOS)
rng = np.random.default_rng(1)
bigA = np.asarray(big).astype(np.float32) + rng.normal(0, 1.0, (TH, TW, 3))
def place(piece, e_w_x_y, mode):
    _, w, x, y = e_w_x_y
    W2 = round(w * sx); H2 = round(piece.size[1] * W2 / piece.size[0])
    X, Y = round((x - cx0) * sx), round(y * sy)
    p = np.asarray(piece.resize((W2, H2), Image.LANCZOS)).astype(np.float32)
    reg = bigA[Y:Y + H2, X:X + W2]
    if mode == 'alpha':
        a = p[..., 3:] / 255; bigA[Y:Y + H2, X:X + W2] = reg * (1 - a) + p[..., :3] * a
    else:
        bigA[Y:Y + H2, X:X + W2] = reg * p / 255
for n in ['Groove', 'Gathering', 'RnB', 'SouLful', '&']:
    place(pieces[n], res[n], 'alpha')
place(pres, res['pres'], 'mult')
Image.fromarray(np.clip(bigA, 0, 255).astype(np.uint8)).save(OUT, quality=96, subsampling=0, dpi=(600, 600))
print('saved', OUT)
