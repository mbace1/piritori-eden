# Cut a drawn person into the pieces of a talking face: body, head, eyelids and two open mouths.
#
#   uv run --no-project --with opencv-python-headless --with numpy python art-src/talk/bake.py [who ...]
#
# Reads faces.json (all numbers are pixels of the source drawing), writes art/v3/talk/<who>/*.webp and
# art/v3/talk/talk.json (every piece's box in the picture, 0 to 1). The drawings are the repository's own; what is
# added is the closed eyelid, the open mouth and, where a figure was drawn with its arms out, the arms hanging down.
# An offline tool: OpenCV runs in a throwaway environment and is not a dependency of the game.
import cv2, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
FACES = json.load(open(os.path.join(HERE, 'faces.json'))); OUT = os.path.join(REPO, 'art/v3/talk')
RIM, PAPER, INK = 6, (200, 223, 233), (24, 22, 26)     # paper edge in px, its colour and the ink's (BGR)
WHO = sys.argv[1:] or [w for w in FACES if w != '_']

def border_flood(can):                                        # what of `can` touches the border
    n, lab = cv2.connectedComponents(can.astype(np.uint8), connectivity=4)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); edge = edge[edge > 0]
    return np.isin(lab, edge) & can
def cut_out_figure(im, f):
    if 'rig' in f:                                            # already cut once: the published pieces hold the outline
        a = np.zeros(im.shape[:2], np.uint8); man = json.load(open(os.path.join(REPO, 'art/v3/manifest.json')))
        rig = next(x for x in man['assets'] if x['id'] == f"cutin-{f['rig'].replace('-v01', '')}-rig-v01")
        for m in rig['members']:
            if m['part'] not in ('torso', 'head'): continue
            p = cv2.imread(os.path.join(REPO, 'art/v3', m['file']), cv2.IMREAD_UNCHANGED)[..., 3]
            y, x = m['y'] + f['rig_at'][1], m['x'] + f['rig_at'][0]; a[y:y + p.shape[0], x:x + p.shape[1]] = np.maximum(a[y:y + p.shape[0], x:x + p.shape[1]], p)
        return a > 128
    if 'outline' in f: return poly(im.shape, f['outline'])    # cut from a whole room by hand
    b, g, r = [im[..., i].astype(int) for i in range(3)]; mag = np.minimum(r, b) - g; out = border_flood(mag > 38)
    if f.get('paper'):                                        # a pale paper edge round the figure goes too: the game cuts its own
        near = cv2.dilate(out.astype(np.uint8), np.ones((41, 41), np.uint8)) > 0
        out = border_flood(out | ((im.min(2) > 120) & near)); out = cv2.dilate(out.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((mag > 90).astype(np.uint8))
    for i in range(1, n):
        if st[i, 4] > 30: out |= lab == i
    fig = ~out; n, lab, st, _ = cv2.connectedComponentsWithStats(fig.astype(np.uint8)); fig = lab == 1 + np.argmax(st[1:, 4])
    return cv2.erode(fig.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
def big(im, box):                                             # the view, enlarged, with the ink kept sharp
    x0, y0, x1, y1 = box; up = cv2.resize(im[y0:y1, x0:x1], None, fx=K, fy=K, interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    up = up + 0.9 * (up - cv2.GaussianBlur(up, (0, 0), 2.4)); return np.clip(up, 0, 255).astype(np.uint8)
def ink_line(rgb, pts, w): cv2.polylines(rgb, [np.array(pts, np.int32)], False, INK, w, cv2.LINE_AA)
def poly(shape, pts):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255); return m > 0

index = json.load(open(os.path.join(OUT, 'talk.json'))) if os.path.exists(os.path.join(OUT, 'talk.json')) else {'faces': {}}
for who in WHO:
    f = FACES[who]; K = f.get('scale', 2.5); im = cv2.imread(os.path.join(REPO, f['source']))
    if f.get('grain'): im = cv2.fastNlMeansDenoisingColored(im, None, 9, 14, 5, 15)
    fig = cut_out_figure(im, f)
    for p in f.get('solid', []): fig |= poly(im.shape, p)
    for p in f.get('cut_out', []): fig &= ~poly(im.shape, p)
    view = f['view']; box = [0, view[1], im.shape[1], view[3]]; X = lambda x: (x - box[0]) * K; Y = lambda y: (y - box[1]) * K; at = lambda pts: [(X(x), Y(y)) for x, y in pts]
    rgb = big(im, box); H, W = rgb.shape[:2]
    alpha = cv2.resize(fig[box[1]:box[3], box[0]:box[2]].astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); alpha = cv2.GaussianBlur(alpha, (0, 0), f.get('smooth', 2.0)) > 0.5
    # what is left of the pink along the edge becomes ink
    edge = alpha & ~(cv2.erode(alpha.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0); b, g, r = [rgb[..., i].astype(int) for i in range(3)]
    pink = edge & (np.minimum(r, b) - g > 14); rgb[pink] = INK
    tint = (np.minimum(r, b) - g > 40) & alpha; rgb[tint & ~pink] = np.stack([np.minimum(g, 255)] * 3, -1)[tint & ~pink] // 2 + 30
    head = poly(rgb.shape, at(f['head'])) & alpha; body = alpha & ~head; n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.erode(body.astype(np.uint8), np.ones((7, 7), np.uint8)))
    body &= cv2.dilate((lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; body_rgb = rgb.copy(); over = np.zeros_like(alpha); over_rgb = np.zeros_like(rgb)
    if 'mirror' in f:                                         # somebody else's hand lies over one shoulder: the other shoulder stands in for it
        cx, edge_x = X(f['mirror'][0]), int(X(f['mirror'][1])); idx = np.clip((2 * cx - np.arange(W)).astype(int), 0, W - 1)
        low = np.arange(H)[:, None] > Y(262); left = np.arange(W)[None] < edge_x; body_rgb = np.where((low & left)[..., None], rgb[:, idx], body_rgb); body = np.where(low & left, (alpha & ~head)[:, idx], body)
    for i, (tx, ty, ax, ay) in enumerate(f.get('arms', [])):  # arms drawn out to the sides are lowered about the shoulder
        side = -1 if i == 0 else 1; T, A = (X(tx), Y(ty)), (X(ax), Y(ay)); xs, ys = np.arange(W)[None], np.arange(H)[:, None]
        seam = T[0] + (A[0] - T[0]) * np.clip((ys - T[1]) / (A[1] - T[1]), 0, 1); beyond = ((xs - seam) * side > 0) & (ys < A[1]) | ((xs - A[0]) * side > 5 * K) & (ys < A[1] + 40 * K) & (ys >= A[1])
        arm = body & beyond; body = body & ~beyond; r0, thin = 24 * K, .68; P = (T[0] + side * 5 * K, T[1] + r0 + 1)
        # thinner than it was drawn (a sleeve held out is all cloth), turned to hang, and laid over the body's side
        M = np.vstack([cv2.getRotationMatrix2D(P, side * -83, 1), [0, 0, 1]]) @ np.array([[1, 0, 0], [0, thin, T[1] * (1 - thin)], [0, 0, 1.0]]); M = M[:2]
        mask = (arm * 255).astype(np.uint8); turned = cv2.warpAffine(body_rgb, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); tm = cv2.warpAffine(mask, M, (W, H)) > 128
        cloth = np.median(body_rgb[cv2.erode(mask, np.ones((31, 31), np.uint8)) > 0], axis=0); c = (int(P[0]), int(P[1])); cap = np.zeros((H, W), np.uint8); cv2.circle(cap, c, int(r0), 255, -1, cv2.LINE_AA); cap = (cap > 128) & ((xs - P[0]) * side > -r0 * .5)
        put = cap & ~tm & ~(body & ((xs - P[0]) * side < 0)); over_rgb[put] = cloth; over |= put; over_rgb[tm] = turned[tm]; over |= tm
        ring = np.zeros((H, W), np.uint8); cv2.ellipse(ring, c, (int(r0) - 3, int(r0) - 3), 0, -90 if side > 0 else 180, 8 if side > 0 else 270, 255, 7, cv2.LINE_AA); over_rgb[ring > 128] = INK; over |= ring > 128
    body_rgb[over] = over_rgb[over]; body |= over
    if f.get('arms'): body = cv2.morphologyEx(cv2.copyMakeBorder(body.astype(np.uint8), 40, 40, 40, 40, cv2.BORDER_REPLICATE), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))[40:-40, 40:-40] > 0   # no spikes left of a sleeve
    # the neck behind the head: the lowest part of the face, darkened, so a turned head shows its own shadow
    ys, xs = np.where(head); shade = head & (np.arange(H)[:, None] > ys.max() - 46 * K / 2.5); fill = (shade | (head & (cv2.dilate(body.astype(np.uint8), np.ones((49, 49), np.uint8)) > 0))) & ~body; body_rgb[fill] = (rgb[fill] * 0.6).astype(np.uint8); body |= fill
    # one paper edge round the whole figure, shared out between the pieces
    whole = (body | head).astype(np.uint8); ell = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * RIM + 1, 2 * RIM + 1)); rim = (cv2.dilate(whole, ell) > 0) & ~(whole > 0)
    dh, db = [cv2.distanceTransform((~m).astype(np.uint8), cv2.DIST_L2, 5) for m in (head, body)]; head_rgb = rgb.copy(); head_rgb[rim] = PAPER; body_rgb[rim] = PAPER
    head_m, body_m = head | (rim & (dh <= db)), body | (rim & (dh > db))
    d = os.path.join(OUT, who); os.makedirs(d, exist_ok=True); pieces = {}
    vx, VW = int(view[0] * K), int((view[2] - view[0]) * K)
    def save(name, colour, a, q=84):
        a = a.copy(); a[:, :vx] = 0; a[:, vx + VW:] = 0; ys, xs = np.where(a > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        cv2.imwrite(os.path.join(d, name + '.webp'), np.dstack([colour, a])[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, q])
        pieces[name] = [round(float(v), 4) for v in ((x0 - vx) / VW, y0 / H, (x1 - x0) / VW, (y1 - y0) / H)]
    soft = lambda m: cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.0)
    save('body', body_rgb, soft(body_m)); save('head', head_rgb, soft(head_m))
    # eyelids: skin from above the eye, with the lash line where the eye closes
    for i, (x0, y0, x1, y1) in enumerate(f['eyes']):
        skin = np.median(np.concatenate([rgb[int(Y(y1)) + 2:int(Y(y1)) + 9, int(X(x0)):int(X(x1))].reshape(-1, 3)] * 2), axis=0) if f.get('skin') is None else np.array(f['skin'])
        near = rgb[int(Y(y0 - 4)):int(Y(y1 + 8)), int(X(x0 - 3)):int(X(x1 + 3))].reshape(-1, 3).astype(int); keep = near[(near.max(1) > 120) & (near[:, 2] - near[:, 0] > 14)]; skin = np.median(keep, axis=0) if len(keep) > 40 else skin
        lid = np.zeros((H, W), np.uint8); c = (int(X((x0 + x1) / 2)), int(Y((y0 + y1) / 2))); ax = (int((x1 - x0) * K / 2), int((y1 - y0) * K / 2)); cv2.ellipse(lid, c, ax, 0, 0, 360, 255, -1, cv2.LINE_AA)
        col = np.full_like(rgb, 0); col[:] = skin.astype(np.uint8); cv2.ellipse(col, (c[0], c[1] - int(ax[1] * .25)), (int(ax[0] * .92), int(ax[1] * .8)), 0, 20, 160, INK, 6, cv2.LINE_AA); save(f'lid{i}', col, cv2.GaussianBlur(lid, (0, 0), 1.2))
    # mouths: the drawn line is painted out, and an open one drawn along the same line
    mx, my, mw, deg = f['mouth']; c = np.array([X(mx), Y(my)]); w = mw * K; u = np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg))]); v = np.array([-u[1], u[0]])
    band = np.zeros((H, W), np.uint8); q = [c + u * w * .62 * a + v * w * b for a, b in ((-1, -.17), (1, -.17), (1, .34), (-1, .34))]; cv2.fillPoly(band, [np.array(q, np.int32)], 255)
    grey = rgb.max(2); med = cv2.medianBlur(grey, 31); dark = ((grey.astype(int) < med.astype(int) - 26) & (band > 0)).astype(np.uint8); dark = cv2.dilate(dark, np.ones((7, 7), np.uint8))
    clean = rgb if f.get('beard') else cv2.inpaint(rgb, dark, 9, cv2.INPAINT_TELEA)
    for name, wide, deep in (('mouth1', .74, .20), ('mouth2', .80, .42), ('mouth3', .44, .40)):
        ss = 3; top = [c + u * w * wide / 2 * a + v * w * (-.03 + .05 * a * a) for a in np.linspace(-1, 1, 25)]; low = [c + u * w * wide / 2 * a + v * w * (.02 + deep * (1 - abs(a) ** 2.4)) for a in np.linspace(1, -1, 25)]
        if name == 'mouth3': top = [c + v * w * .16 + u * w * wide / 2 * np.cos(t) + v * w * deep / 2 * np.sin(t) for t in np.linspace(np.pi, 2 * np.pi, 25)]; low = [c + v * w * .16 + u * w * wide / 2 * np.cos(t) + v * w * deep / 2 * np.sin(t) for t in np.linspace(0, np.pi, 25)]
        shape = np.array([p * ss for p in top + low], np.int32); layer = cv2.resize(clean, None, fx=ss, fy=ss, interpolation=cv2.INTER_LINEAR); hole = np.zeros(layer.shape[:2], np.uint8); cv2.fillPoly(hole, [shape], 255)
        layer[hole > 0] = (38, 30, 74); teeth = np.zeros_like(hole); drop = .10 if name != 'mouth3' else .07; cv2.fillPoly(teeth, [np.array([p * ss for p in top] + [(p + v * w * drop) * ss for p in top[::-1]], np.int32)], 255)
        if name != 'mouth3': layer[(teeth > 0) & (hole > 0)] = (206, 224, 232)
        tongue = np.zeros_like(hole); tc = (c + v * w * (deep * .95)) * ss; cv2.ellipse(tongue, (int(tc[0]), int(tc[1])), (int(w * wide * .30 * ss), int(w * deep * .34 * ss)), deg, 0, 360, 255, -1); layer[(tongue > 0) & (hole > 0) & (teeth == 0)] = (92, 84, 168)
        cv2.polylines(layer, [shape], True, INK, 4 * ss, cv2.LINE_AA); layer = cv2.resize(layer, (W, H), interpolation=cv2.INTER_AREA)
        patch = cv2.dilate((cv2.resize(hole, (W, H), interpolation=cv2.INTER_AREA) > 40).astype(np.uint8), np.ones((9, 9), np.uint8)); patch |= (dark if not f.get('beard') else 0 * dark); save(name, layer, cv2.GaussianBlur(patch * 255, (0, 0), 1.4))
    index['faces'][who] = {'size': [VW, H], 'neck': [round((X(f['neck'][0]) - vx) / VW, 4), round(Y(f['neck'][1]) / H, 4)],
        'eyes': [round((X(np.mean([e[i] for e in f['eyes'] for i in (0, 2)])) - vx) / VW, 4), round(Y(np.mean([e[i] for e in f['eyes'] for i in (1, 3)])) / H, 4)], 'source': f['source'], 'pieces': pieces}
    print(who, VW, H, sum(os.path.getsize(os.path.join(d, x)) for x in os.listdir(d)) // 1024, 'KB')
import hashlib
index['version'] = hashlib.sha256(b''.join(open(os.path.join(OUT, w, x), 'rb').read() for w in sorted(index['faces']) for x in sorted(os.listdir(os.path.join(OUT, w))))).hexdigest()[:8]
json.dump(index, open(os.path.join(OUT, 'talk.json'), 'w'), indent=1)
