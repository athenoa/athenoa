"""The Winter Solstice landscape under the card of the solstice email (Maria, 16 December 2026: "create a custom
footer illustration inspired by the banner with a deer and a moon and whatever the iliostasio is symbolising").

The longest night giving way to the light: a crescent moon and the stars still out, the sun reborn over the snowy
mountains, and a stag on the snow between firs, a gold star over its antlers as in the banner. Drawn in the language
of the other email landscapes (navy ink on paper, gold for the lights, the sky left open), with the portal's helpers
(athenoa-portal/tools/footer-scenes.py).

Run:  python3 src/assets/illustrations/footer-solstice.py
Writes footer-solstice.svg here and public/email/solstice-full.png (1600 wide) and solstice-mobile.png (nearly the
whole width at 800, for phones and small tablets), through headless Chrome, with the paper's grain added after.
"""
import importlib.util
import math
import os
import random
import subprocess
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
spec = importlib.util.spec_from_file_location('fs', os.path.expanduser('~/projects/athenoa-portal/tools/footer-scenes.py'))
fs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fs)
f, pt, catmull, path, circle, jit, interp, sparkle, sun, crescent, ridge = (
    fs.f, fs.pt, fs.catmull, fs.path, fs.circle, fs.jit, fs.interp, fs.sparkle, fs.sun, fs.crescent, fs.ridge)

W, H = 1600, 400
NAVY, DEEP, GOLD = '#0b1c8c', '#071260', '#cda04f'
PAPER, LIGHT = '#eee6cf', '#ddd3b8'
fs.PAPER, fs.LIGHT = PAPER, LIGHT  # ridge() fills with these
SNOW = 334  # the snowfield's far edge, under the mountains
GROUND = 362  # where the stag and the near firs stand
BAND = 372  # the navy band at the foot, as under the other landscapes
SUN = (1046, 276, 34)
MOON = (468, 78, 21)


def fir(rng, x, base, h, w, tiers=6, tint=False, sw='2'):
    """A snow-laden fir: tiers of boughs from a sharp top, each bough arching out and drooping at its tip."""
    trunk = max(h * 0.07, 4)
    yb = base - trunk
    th = (h - trunk) / tiers
    tiers_ = []
    for i in range(1, tiers + 1):
        t = i / tiers
        y = yb - (h - trunk) * (1 - t) * 0.98
        half = w / 2 * (0.2 + 0.8 * t) * rng.uniform(0.94, 1.05)
        tiers_.append((y, half, half * (0.42 if i > 1 else 0), y - th * 0.55))
    j = lambda v: v + rng.uniform(-0.6, 0.6)
    top = (x + rng.uniform(-0.8, 0.8), base - h)
    d = f'M{pt(top)}'
    # left side, top to bottom
    prev = top
    for y, half, inner, yi in tiers_:
        if inner:
            d += f'Q{f(x - inner * 0.6)} {f((prev[1] + yi) / 2 - 1)} {f(j(x - inner))} {f(yi)}'
        tip = (j(x - half), y + 2)
        d += f'Q{f(x - half * 0.7)} {f(yi + (y - yi) * 0.1)} {pt(tip)}'
        prev = tip
    d += f'Q{f(x - w * 0.2)} {f(yb + 1)} {f(x - w * 0.1)} {f(yb + 1)}L{f(x + w * 0.1)} {f(yb + 1)}'
    # right side, bottom to top
    rs = list(reversed(tiers_))
    for k, (y, half, inner, yi) in enumerate(rs):
        tip = (j(x + half), y + 2)
        if k == 0:
            d += f'Q{f(x + w * 0.2)} {f(yb + 1)} {pt(tip)}'
        else:
            d += f'Q{f(x + rs[k - 1][2] * 0.6)} {f((rs[k - 1][3] + y) / 2 + 1)} {pt(tip)}'
        if inner:
            d += f'Q{f(x + half * 0.7)} {f(yi + (y - yi) * 0.1)} {f(j(x + inner))} {f(yi)}'
        else:
            d += f'Q{f(x + half * 0.7)} {f(yi + (y - yi) * 0.1)} {pt(top)}'
    d += 'Z'
    out = path(f'M{pt((x - 2.4, base + 1))}L{pt((x - 2, yb))}M{pt((x + 2.4, base + 1))}L{pt((x + 2, yb))}', stroke_width='1.8')
    out += path(d, fill=LIGHT if tint else PAPER, stroke_width=sw)
    if not tint:
        snow = ''
        for y, half, inner, yi in tiers_[1:]:
            a = half * 0.62
            snow += catmull([(x - a, y - 4), (x, y - 8.5), (x + a, y - 4)])
        out += path(snow, stroke_width='1.5')
    return out


def stag(X, Y, s=1.0):
    """A red deer stag in profile, facing the sunrise (to the right); X, Y: his rump's foot on the ground.
    Returns the drawing and where the star over his antlers goes."""
    def P(pts):
        return [(X + x * s, Y + y * s) for x, y in pts]

    body = P([(1, -93), (14, -97.5), (34, -96), (54, -93.5), (78, -97.5), (100, -106), (110, -116), (120, -130), (128, -142),
              (134, -148), (142, -150), (151, -147), (162, -140), (170, -134), (174, -129), (171, -124), (163, -122),
              (152, -123), (144, -125), (140, -118), (137, -108), (133, -96), (129, -82), (125, -69), (120, -60),
              (117, -50), (117, -38), (116, -22), (117, -8), (119, -1), (111, 0), (110.5, -8), (109.5, -22),
              (108.5, -36), (106, -48), (103, -57), (92, -58), (72, -56), (52, -57), (38, -61),
              (35, -50), (30, -38), (26, -28), (25, -16), (25.5, -6), (27, -0.5), (19, 0), (18.5, -6),
              (18, -18), (14, -30), (8, -44), (2, -62), (-2, -76), (-2.5, -86)])
    far_front = P([(100, -62), (102, -44), (101, -24), (101, -8), (103, -1), (95, 0), (94.5, -8), (94, -24), (94, -42), (92, -58)])
    far_hind = P([(44, -62), (45, -48), (40, -34), (38, -20), (38.5, -6), (40, -0.5), (32, 0), (31.5, -6), (31, -20), (30, -34), (36, -56)])
    ear = P([(134, -146), (127, -154), (116, -160), (120, -151), (129, -143)])
    tail = P([(-1, -90), (-6, -86), (-6, -77), (-1, -80)])
    near_beam = P([(137, -150), (132, -167), (128, -184), (128, -200), (133, -214), (141, -223)])
    far_beam = P([(145, -150), (149, -167), (154, -183), (161, -197), (169, -207)])
    near_tines = [P([(136, -157), (146, -161), (154, -168)]), P([(131, -173), (140, -178), (147, -187)]),
                  P([(128, -194), (136, -199), (141, -207)]), P([(131, -207), (123, -215), (118, -224)])]
    far_tines = [P([(148, -161), (158, -163), (165, -168)]), P([(153, -181), (162, -184), (168, -191)])]
    out = path(catmull(far_hind, True), fill=LIGHT) + path(catmull(far_front, True), fill=LIGHT)
    out += path(catmull(far_beam), stroke_width=f(3.4 * s))
    for t in far_tines:
        out += path(catmull(t), stroke_width=f(2.5 * s))
    out += path(catmull(tail, True), fill=PAPER, stroke_width='1.8')
    out += path(catmull(body, True), fill=PAPER, stroke_width=f(2.4 * s))
    out += path(catmull(ear, True), fill=PAPER, stroke_width='2')
    out += path(catmull(near_beam), stroke_width=f(3.6 * s))
    for t in near_tines:
        out += path(catmull(t), stroke_width=f(2.7 * s))
    # inside: the shoulder, the haunch, his winter mane under the throat, the eye and the nose
    inner = (catmull(P([(104, -100), (109, -86), (108, -72)])) + catmull(P([(28, -90), (38, -78), (37, -63)])))
    mane = ''.join(catmull(P(seg)) for seg in [[(141, -116), (136, -110)], [(138, -104), (133, -98)], [(134, -92), (129, -86)]])
    out += path(inner, stroke_width='1.7') + path(mane, stroke_width='1.6')
    out += circle((X + 155 * s, Y - 141 * s), 2.3 * s, fill=NAVY, stroke='none')
    out += circle((X + 171 * s, Y - 131 * s), 1.7 * s, fill=NAVY, stroke='none')
    return out, (X + 146 * s, Y - 244 * s)


def rays_star(x, y, s):
    """The star over the antlers, as in the banner: a gold sparkle with a ring of short rays."""
    d = ''
    for i in range(12):
        a = i / 12 * 2 * math.pi + 0.13
        r0, r1 = s * 1.25, s * (1.75 if i % 2 == 0 else 1.5)
        d += f'M{pt((x + r0 * math.cos(a), y + r0 * math.sin(a)))}L{pt((x + r1 * math.cos(a), y + r1 * math.sin(a)))}'
    return path(sparkle(x, y, s), fill=GOLD, stroke=GOLD) + path(d, stroke=GOLD, stroke_width='1.8')


def scene():
    rng = random.Random(1221)
    b = []
    # the night's last stars, and the moon
    for x, y in [(70, 44), (190, 92), (262, 30), (352, 120), (600, 34), (690, 110), (880, 38), (1180, 52), (1268, 128),
                 (1352, 36), (1452, 96), (1548, 40), (980, 126), (140, 160), (1500, 170)]:
        b.append(circle((x, y), rng.choice([1.9, 2.1, 2.3]), fill=NAVY, stroke='none'))
    for x, y, s in [(312, 66, 9), (760, 56, 8), (1110, 96, 10), (1400, 70, 9), (40, 118, 8)]:
        b.append(path(sparkle(x, y, s), stroke_width='1.8'))
    mx, my, mr = MOON
    b.append(path(crescent(mx, my, mr, (-1, 0.35), k=0.34), fill=GOLD, stroke=GOLD, stroke_width='1.4'))
    # the sun reborn, rising between the mountains
    sx, sy, sr = SUN
    b.append(sun(sx, sy, sr, rng, n_rays=15, long=24, short=15).replace('data-gold=""', f'stroke="{GOLD}"', 2)
             .replace(f'<path stroke="{GOLD}" d="M{f(sx + math.sqrt(sr * sr - 64))}', f'<path fill="{GOLD}" stroke="{GOLD}" d="M{f(sx + math.sqrt(sr * sr - 64))}', 1))
    # the mountains, far and tinted, then nearer, with snow lines under the crests
    far = [(-40, 240), (90, 214), (190, 236), (300, 196), (420, 232), (520, 256), (640, 226), (760, 250), (880, 238),
           (960, 262), (1010, 282), (1080, 288), (1150, 252), (1260, 214), (1360, 236), (1470, 204), (1640, 236)]
    b.append(ridge(rng, far, -40, 1640, tint=True, lines=[(240, 360, 14), (1220, 1320, 14), (1420, 1520, 13)], floor=SNOW + 4))
    near = [(-40, 290), (120, 270), (260, 286), (400, 300), (560, 304), (700, 298), (860, 306), (980, 312), (1046, 310),
            (1110, 312), (1240, 298), (1380, 282), (1500, 290), (1640, 276)]
    b.append(ridge(rng, near, -40, 1640, lines=[(60, 200, 10), (1300, 1460, 10)], floor=SNOW + 4))
    # the snowfield
    b.append(path(f'M-40 {SNOW}H1640V{H + 4}H-40Z', fill=PAPER, stroke='none'))
    # far firs along the foot of the mountains
    for x, hh in [(150, 44), (178, 34), (230, 52), (1260, 48), (1290, 36), (1330, 56), (1360, 40), (1430, 46)]:
        b.append(fir(rng, x, SNOW + 2, hh, hh * 0.5, tiers=4, tint=True, sw='1.8'))
    # drifts on the snow
    for x0, x1, y in [(40, 220, 346), (430, 560, 344), (930, 1110, 348), (1180, 1300, 352), (300, 420, 356)]:
        b.append(path(catmull([(x0, y), ((x0 + x1) / 2, y - 2.5), (x1, y + 0.5)]), stroke_width='1.7'))
    # the near firs, a stand on each side
    for x, hh, ww in [(28, 170, 74), (96, 214, 92), (178, 150, 66), (246, 118, 52), (330, 92, 42),
                      (1292, 104, 48), (1372, 150, 66), (1452, 206, 88), (1530, 168, 72), (1600, 196, 82),
                      # and one at each edge of a phone's view, where his tracks begin and beyond the sun
                      (414, 104, 48), (1190, 126, 56)]:
        b.append(fir(rng, x, GROUND + rng.uniform(-2, 3), hh, ww))
    # his tracks across the snow, from the trees: the two halves of each cloven print
    for i, x in enumerate(range(436, 700, 24)):
        y = GROUND - 3 + (i % 2) * 5 + rng.uniform(-0.6, 0.6)
        for dy in (-2.1, 2.1):
            b.append(f'<ellipse cx="{f(x)}" cy="{f(y + dy)}" rx="2.9" ry="1.9" fill="{NAVY}" stroke="none" opacity="0.55"/>')
    # the stag, and the star over his antlers
    deer, star = stag(696, GROUND, 1.12)
    b.append(deer)
    b.append(rays_star(*star, 10))
    # the navy band at the foot, with a glint of snow on it
    band = catmull([(-40, BAND + 2), (300, BAND - 1), (700, BAND + 1.5), (1100, BAND - 1), (1640, BAND + 1)])
    b.append(path(band + f'L1640 {H + 4}L-40 {H + 4}Z', fill=NAVY, stroke='none'))
    glint = ''
    for x0, x1, y in [(120, 260, 384), (520, 640, 390), (900, 1060, 386), (1320, 1440, 391)]:
        glint += catmull([(x0, y), ((x0 + x1) / 2, y - 1.5), (x1, y)])
    b.append(path(glint, stroke=PAPER, stroke_width='1.6', opacity='0.55'))
    body = ''.join(b).replace('stroke="currentColor"', f'stroke="{NAVY}"')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" fill="none" '
            f'stroke="{NAVY}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{body}</svg>\n')


def render(svg_text, out_png):
    """Headless Chrome draws the SVG on a clear background; the paper then gets its grain, as the other landscapes."""
    import numpy as np
    from PIL import Image, ImageFilter
    chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    with tempfile.TemporaryDirectory() as tmp:
        page = os.path.join(tmp, 'scene.html')
        raw = os.path.join(tmp, 'raw.png')
        with open(page, 'w') as fh:
            fh.write(f'<!doctype html><html><body style="margin:0;background:transparent">{svg_text}</body></html>')
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        f'--window-size={W},{H}', '--default-background-color=00000000', f'--screenshot={raw}',
                        f'file://{page}'], check=True, capture_output=True)
        im = np.array(Image.open(raw).convert('RGBA')).astype(float)
    rng = np.random.default_rng(7)
    noise = Image.fromarray((rng.normal(128, 40, (H, W))).clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.6))
    n = (np.array(noise).astype(float) - 128) / 128 * 9
    light = im[..., :3].sum(-1) > 560
    im[..., :3][light] += n[light][:, None] * np.array([1, 1, 0.6])
    # a palette of 96 colours keeps the file light (the grain would otherwise make it heavy)
    full = Image.fromarray(im.clip(0, 255).astype('uint8')).quantize(96, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    full.save(out_png, optimize=True)
    return full


if __name__ == '__main__':
    text = scene()
    with open(os.path.join(HERE, 'footer-solstice.svg'), 'w') as fh:
        fh.write(text)
    email = os.path.join(REPO, 'public', 'email')
    full = render(text, os.path.join(email, 'solstice-full.png'))
    # a phone or a small tablet: nearly the whole landscape, scaled down, not just its middle (Maria, 16 December 2026:
    # "it is kinda full also in table and mobile not super cropped and only the deer is visible")
    from PIL import Image
    wide = full.convert('RGBA').crop((120, 0, 1480, H))
    small = wide.resize((800, round(H * 800 / 1360)), Image.Resampling.LANCZOS)
    small.quantize(96, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(email, 'solstice-mobile.png'), optimize=True)
