"""Makes the empty page each of the architect's sketches of /donate/ is painted onto (src/components/donate/Sketch.astro):
src/assets/academy/paper-N.jpg from src/assets/academy/sketch-N-*.jpg. After changing a picture, run:
python3 scripts/academy-sketches/paper.py (needs numpy and opencv-python)"""
import glob, os, re
import cv2
import numpy as np

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
# the drawn page inside the picture, where the picture also shows the desk around it
PAGE = {'1': (132, 54, 1152, 778)}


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
