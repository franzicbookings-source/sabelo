import sys, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(np.float32)
H, W, _ = a.shape
lum = a.mean(2)
sat = a.max(2) - a.min(2)
# content to erase: text, icons, date box, 21+ (keep the hummingbirds, red butterfly, shells, sand, title)
m = np.zeros((H, W), bool)
for (x0, y0, x1, y1) in [(196, 40, 452, 112), (180, 280, 545, 322), (145, 335, 582, 580), (265, 598, 455, 655), (335, 662, 386, 706)]:
    m[y0:y1, x0:x1] = True
mi = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(4))
mf = np.asarray(mi).astype(np.float32) / 255
keep = (mf < 0.02).astype(np.float32)
def box1(x, r, ax):
    p = np.pad(x, [(r + 1, r) if i == ax else (0, 0) for i in range(2)], mode='edge')
    c = np.cumsum(p, axis=ax)
    n = x.shape[ax]
    hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax)
    lo = np.take(c, np.arange(0, n), axis=ax)
    return (hi - lo) / (2 * r + 1)
def blur(x, r):
    for _ in range(3):
        x = box1(box1(x, r, 0), r, 1)
    return x
hard = m.copy()
hard = np.asarray(Image.fromarray((hard * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
av = np.stack([box1(box1(a[..., c], 4, 0), 1, 1) for c in range(3)], -1)
fill = a.copy()
for y in range(H):
    row = hard[y]
    if not row.any(): continue
    x = 0
    while x < W:
        if row[x]:
            s0 = x
            while x < W and row[x]: x += 1
            e0 = x
            def pick(win):
                l = win.mean(1); return win[l >= l.max() - 10].mean(0)
            L = pick(av[y, max(s0 - 16, 0):max(s0 - 1, 1)])
            R = pick(av[y, min(e0 + 1, W - 1):min(e0 + 16, W)])
            tt = np.linspace(0, 1, e0 - s0)[:, None]
            fill[y, s0:e0] = L * (1 - tt) + R * tt
        else:
            x += 1
fill = np.stack([box1(box1(box1(fill[..., c], 10, 0), 10, 0), 2, 1) for c in range(3)], -1)
rng = np.random.default_rng(3)
fill += rng.normal(0, 1.2, fill.shape)
mf = np.asarray(Image.fromarray((hard * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
alpha = np.clip(mf * 1.3, 0, 1)[..., None]
outa = a * (1 - alpha) + fill * alpha
img = Image.fromarray(np.clip(outa, 0, 255).astype(np.uint8))
# crop to A6 proportion and upscale for print
cw = round(H * 105 / 148.5); cx0 = (W - cw) // 2
img = img.crop((cx0, 0, cx0 + cw, H))
img = img.resize((cw * 5 // 2, H * 5 // 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
img.save(out, quality=95)
print(cx0, cw, img.size)
