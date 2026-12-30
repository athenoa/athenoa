"""Prepares the architect's sketches of /donate/ to be drawn on the page (Maria, 30 December 2026: "can we also animate them
being sketched now?"). For every picture in src/assets/academy/sketch-N-*.jpg it writes
  src/assets/academy/paper-N.jpg   the same page before anything is drawn on it
  public/academy/sketch-N.json     the pencil lines, traced, in the order they are drawn: {w, h, lines: [[x, y, dx, dy, ...], ...]}
src/components/donate/Vision.astro draws them. After changing a picture, run: python3 scripts/academy-sketches/trace.py
(needs numpy and opencv-python)"""
import glob, json, os, random, re
import cv2
import numpy as np

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
# the drawn page inside the picture, where the picture also shows the desk around it
PAGE = {'1': (132, 54, 1152, 778)}


def thin(img):
    """Zhang-Suen thinning: strokes down to one pixel."""
    a = (img > 0).astype(np.uint8)
    while True:
        gone = 0
        for step in (0, 1):
            p = np.pad(a, 1)
            n = [p[:-2, 1:-1], p[:-2, 2:], p[1:-1, 2:], p[2:, 2:], p[2:, 1:-1], p[2:, :-2], p[1:-1, :-2], p[:-2, :-2]]
            count = sum(x.astype(np.int16) for x in n)
            turns = sum(((n[i] == 0) & (n[(i + 1) % 8] == 1)).astype(np.int16) for i in range(8))
            if step == 0:
                c = (n[0] * n[2] * n[4] == 0) & (n[2] * n[4] * n[6] == 0)
            else:
                c = (n[0] * n[2] * n[6] == 0) & (n[0] * n[4] * n[6] == 0)
            drop = (a == 1) & (count >= 2) & (count <= 6) & (turns == 1) & c
            gone += int(drop.sum())
            a[drop] = 0
        if not gone:
            return a


def walk(skel, shortest):
    """Follows the thinned pixels into lines, going straight on where lines cross."""
    left = {(int(x), int(y)) for y, x in zip(*np.nonzero(skel))}
    around = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
    near = lambda p: [(p[0] + dx, p[1] + dy) for dx, dy in around if (p[0] + dx, p[1] + dy) in left]
    ends = [p for p in left if len(near(p)) == 1]
    lines = []

    def follow(p):
        line = [p]
        left.discard(p)
        while True:
            options = near(line[-1])
            if not options:
                return line
            back = line[max(0, len(line) - 7)]
            ux, uy = line[-1][0] - back[0], line[-1][1] - back[1]
            size = (ux * ux + uy * uy) ** 0.5 or 1
            best = max(options, key=lambda q: ((q[0] - line[-1][0]) * ux + (q[1] - line[-1][1]) * uy) / (size * ((q[0] - line[-1][0]) ** 2 + (q[1] - line[-1][1]) ** 2) ** 0.5))
            if len(line) > 6 and (best[0] - line[-1][0]) * ux + (best[1] - line[-1][1]) * uy < 0:
                return line
            line.append(best)
            left.discard(best)

    for p in ends + sorted(left):
        if p in left:
            line = follow(p)
            if len(line) >= shortest:
                lines.append(line)
    return lines


for path in sorted(glob.glob(os.path.join(root, 'src/assets/academy/sketch-*.jpg'))):
    n = re.search(r'sketch-(\d)', path).group(1)
    img = cv2.imread(path)
    h, w = img.shape[:2]
    x0, y0, x1, y1 = PAGE.get(n, (0, 0, w, h))

    # the empty page: a smooth sheet of paper, fitted to the places the pencil left bare
    part = img[y0:y1, x0:x1]
    small = cv2.resize(part, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA).astype(np.float64)
    sy, sx = np.mgrid[0:small.shape[0], 0:small.shape[1]]
    curve = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], -1)
    basis = curve(sx / small.shape[1], sy / small.shape[0]).reshape(-1, 6)
    light = small.mean(-1).ravel()
    bare = light > np.percentile(light, 70)
    for _ in range(12):
        fit = np.linalg.lstsq(basis[bare], light[bare], rcond=None)[0]
        bare = np.abs(light - basis @ fit) < 6
    fit = np.linalg.lstsq(basis[bare], small.reshape(-1, 3)[bare], rcond=None)[0]
    fy, fx = np.mgrid[0:y1 - y0, 0:x1 - x0]
    smooth = (curve(fx / (x1 - x0), fy / (y1 - y0)).reshape(-1, 6) @ fit).reshape(y1 - y0, x1 - x0, 3)
    grain = np.random.default_rng(7).normal(0, 1.6, smooth.shape[:2])[..., None]
    empty = np.clip(smooth.astype(np.float32) + grain, 0, 255)
    paper = img.astype(np.float32).copy()
    mask = np.zeros((h, w), np.float32)
    mask[y0:y1, x0:x1] = 1
    if n in PAGE:
        inner = np.zeros((h, w), np.float32)
        inner[y0 + 14:y1 - 14, x0 + 14:x1 - 14] = 1
        mask = cv2.GaussianBlur(inner, (0, 0), 5) * mask
    whole = paper.copy()
    whole[y0:y1, x0:x1] = empty
    paper = paper * (1 - mask[..., None]) + whole * mask[..., None]
    cv2.imwrite(os.path.join(root, f'src/assets/academy/paper-{n}.jpg'), paper.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 82])

    # the lines: what is darker than its surroundings
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    dark = cv2.GaussianBlur(gray, (0, 0), 5) - cv2.GaussianBlur(gray, (0, 0), 0.8)
    ink = (dark > 9).astype(np.uint8)
    ink[mask < 0.5] = 0
    lines = walk(thin(ink), 14)

    # drawn as an architect would: the long lines first, then the rest from the middle outwards
    rng = random.Random(int(n))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2

    def when(line):
        m = line[len(line) // 2]
        away = (((m[0] - cx) / (x1 - x0)) ** 2 + ((m[1] - cy) / (y1 - y0)) ** 2) ** 0.5
        return (away * 0.5 if len(line) > 80 else 0.3 + away) + rng.random() * 0.25

    lines.sort(key=when)
    out = []
    for line in lines:
        pts = cv2.approxPolyDP(np.array(line, np.int32).reshape(-1, 1, 2), 1.3, False).reshape(-1, 2)
        if rng.random() < 0.5:
            pts = pts[::-1]
        flat = [int(pts[0][0]), int(pts[0][1])]
        for a, b in zip(pts, pts[1:]):
            flat += [int(b[0] - a[0]), int(b[1] - a[1])]
        out.append(flat)
    dest = os.path.join(root, f'public/academy/sketch-{n}.json')
    json.dump({'w': w, 'h': h, 'lines': out}, open(dest, 'w'), separators=(',', ':'))
    print(n, f'{w}x{h}', len(out), 'lines', os.path.getsize(dest) // 1024, 'KB')
