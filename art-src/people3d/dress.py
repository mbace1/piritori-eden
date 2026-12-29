"""Puts a drawn person on a rigged body.

  uv run --no-project --with opencv-python-headless --with numpy python art-src/people3d/dress.py [name ...]

The drawing (front view, arms out) is the reference and the body is made to fit it: every slice of the body is as
wide as the drawing is there, the face sits where the face is drawn, and then the drawing itself is laid on from the
front. The back is made from the drawing's own edges: coat, hair, skin. Nothing is generated.

people.json says which drawing, which body and where the landmarks are; the result is a master in art/v3/cast3d that
web/tools/build-fight-people.mjs turns into a fight body like any other.
"""
import hashlib, json, os, struct, sys, zlib
import cv2, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); CAST = os.path.join(ROOT, 'art/v3/cast3d')
TYPES = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

# ── the body ──
def load(path):
    b = open(path, 'rb').read(); n, = struct.unpack_from('<I', b, 12); j = json.loads(b[20:20 + n]); data = b[28 + n:]
    def read(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(TYPES[a['componentType']]); w = WIDE[a['type']]
        at = v.get('byteOffset', 0) + a.get('byteOffset', 0); step = v.get('byteStride') or t.itemsize * w
        out = np.stack([np.frombuffer(data, t, w, at + k * step) for k in range(a['count'])]) if step != t.itemsize * w else np.frombuffer(data, t, w * a['count'], at).reshape(-1, w)
        if a.get('normalized'): out = out.astype('f8') / np.iinfo(t).max
        return out
    skin = j['skins'][0]; names = [j['nodes'][k]['name'] for k in skin['joints']]; parent = [-1] * len(names)
    for k, node in enumerate(skin['joints']):
        for c in j['nodes'][node].get('children', []):
            if c in skin['joints']: parent[skin['joints'].index(c)] = k
    p = next(m for m in j['meshes'] if 'JOINTS_0' in m['primitives'][0]['attributes'])['primitives'][0]; at = p['attributes']
    bind = np.linalg.inv(read(skin['inverseBindMatrices']).astype('f8').reshape(-1, 4, 4).transpose(0, 2, 1))
    return dict(P=read(at['POSITION']).astype('f8'), J=read(at['JOINTS_0']).astype(int), W=read(at['WEIGHTS_0']).astype('f8'), I=read(p['indices']).astype(int).reshape(-1, 3), names=names, parent=parent, bind=bind)

def weld(body):
    """One point where the file has several (it cuts them along the old texture)."""
    key = np.round(body['P'] * 20000).astype(int); _, first, to = np.unique(key, axis=0, return_index=True, return_inverse=True); to = to.ravel()
    I = to[body['I']]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
    body.update(P=body['P'][first], J=body['J'][first], W=body['W'][first], I=I)

def crown(body, other, neck):
    """This body with that one's head. Both necks go: dress() stands a plain one between them."""
    up = [k for k, n in enumerate(body['names']) if n in ('Head', 'head_end', 'headfront', 'neck')]; assert body['names'] == other['names']; out = {}
    size = lambda b: b['P'][:, 1].max() - b['P'][:, 1].min(); s = size(body) / size(other); lift = body['P'][:, 1].min() - other['P'][:, 1].min() * s
    other['P'] = other['P'] * s + [0, lift, 0]; other['bind'][:, :3, 3] = other['bind'][:, :3, 3] * s + [0, lift, 0]
    own = lambda b, which: sum(b['W'][:, k] * np.isin(b['J'][:, k], which) for k in range(b['J'].shape[1])) > .5
    a, b = own(body, up)[body['I']].sum(1) < 2, own(other, [k for k in up if neck or body['names'][k] != 'neck'])[other['I']].sum(1) >= 2; I = np.concatenate([body['I'][a], other['I'][b] + len(body['P'])]); used, I = np.unique(I, return_inverse=True)
    for k in 'PJW': out[k] = np.concatenate([body[k], other[k]])[used]
    bind = body['bind'].copy(); bind[up] = other['bind'][up]; return dict(body, **out, I=I.reshape(-1, 3), bind=bind, crowned=used >= len(body['P']))

PART = lambda n: 'head' if n in ('Head', 'head_end', 'headfront') else 'neck' if n == 'neck' else 'armL' if n in ('LeftArm', 'LeftForeArm', 'LeftHand') else 'armR' if n in ('RightArm', 'RightForeArm', 'RightHand') else \
    'legL' if n in ('LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase') else 'legR' if n in ('RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase') else 'torso'

def spans(at, across, bins, lo, hi, want=1):
    """How far a set of points reaches either way, slice by slice along `at`."""
    k = np.clip(((at - lo) / (hi - lo) * bins).astype(int), 0, bins - 1); a = np.full(bins, np.nan); b = np.full(bins, np.nan)
    for s in range(bins):
        q = across[k == s]
        if len(q) >= want: a[s], b[s] = q.min(), q.max()
    x = np.arange(bins); good = ~np.isnan(a)
    a, b = np.interp(x, x[good], a[good]), np.interp(x, x[good], b[good]); soft = np.ones(3) / 3
    pad = lambda q: np.convolve(np.pad(q, 1, mode='edge'), soft, 'valid')
    centre = lo + (np.arange(bins) + .5) * (hi - lo) / bins
    return centre, pad(a), pad(b)

# ── the drawing ──
def key(img, cut, tolerance):
    b, g, r = [img[..., k].astype(int) for k in range(3)]
    if cut.get('ground') == 'magenta': bg = (np.minimum(r, b) - g > 55)
    else:
        lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(int); near = (np.abs(lab - lab[4, 4]).max(axis=2) < tolerance).astype(np.uint8); mask = np.zeros((img.shape[0] + 2, img.shape[1] + 2), np.uint8)
        fill = near.copy() * 255
        for seed in [(2, 2), (img.shape[1] - 3, 2), (2, img.shape[0] - 3), (img.shape[1] - 3, img.shape[0] - 3)] + [tuple(s) for s in cut.get('holes', [])]:
            if fill[seed[1], seed[0]] == 255: cv2.floodFill(fill, mask, seed, 128)
        bg = fill == 128
    m = (~bg).astype(np.uint8)
    for poly in cut.get('drop', []): cv2.fillPoly(m, [np.array(poly, np.int32)], 0)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    m = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    # Holes inside the figure that are not ground (a white shirt) stay; the ground between the legs does not touch them.
    return m

def flood(img, keep):
    """Every pixel outside `keep` takes the nearest one inside, so nothing of the ground or the outline is ever seen."""
    _, lab = cv2.distanceTransformWithLabels((keep == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(keep); table = np.zeros((lab.max() + 1, 2), int); table[lab[ys, xs]] = np.stack([ys, xs], 1); src = table[lab]
    out = img[src[..., 0], src[..., 1]]; soft = cv2.GaussianBlur(out, (0, 0), 2.2); far = cv2.distanceTransform((keep == 0).astype(np.uint8), cv2.DIST_L2, 5)
    t = np.clip(far / 6, 0, 1)[..., None]; return (out * (1 - t) + soft * t).astype(np.uint8)

def sleeve(img, mask, a):
    """An arm for somebody drawn with their hands in their pockets: their own cloth and skin, laid out beside the drawing."""
    H, Wd = img.shape[:2]; at = lambda p: np.median(img[p[1] - 3:p[1] + 4, p[0] - 3:p[0] + 4].reshape(-1, 3), axis=0).tolist(); cloth, skin, ink = at(a['cloth']), at(a['skin']), (26, 24, 24); wide = max(Wd, a['tip'] + 30)
    pad = 260; big = np.full((H + pad, wide, 3), 128, np.uint8); big[:H, :Wd] = img; m = np.zeros((H + pad, wide), np.uint8); m[:H, :Wd] = mask; x0, w, t, y = a['shoulder'], a['wrist'], a['tip'], H + pad // 2; h0, h1 = a['thick']
    hand = np.array([[w - 12, y - h1 * .62], [w + 40, y - h1 * .66], [t - 24, y - h1 * .40], [t, y - h1 * .12], [t - 8, y + h1 * .22], [w + 70, y + h1 * .5], [w + 40, y + h1 * .72], [w - 12, y + h1 * .55]], np.int32); arm = np.array([[x0 - 50, y - h0], [x0 + 60, y - h0], [w - 60, y - h1 - 5], [w, y - h1], [w, y + h1], [w - 60, y + h1 + 6], [x0 + 90, y + h0 * 1.04], [x0 - 50, y + h0 * 1.15]], np.int32)
    for poly, c in ((hand, skin), (arm, cloth)): cv2.fillPoly(big, [poly], c); cv2.fillPoly(m, [poly], 1); cv2.polylines(big, [poly], True, ink, 5, cv2.LINE_AA)
    dark = [v * .78 for v in cloth]; cv2.fillPoly(big, [np.array([[x0 - 46, y + h0 * .55], [w - 4, y + h1 * .45], [w - 4, y + h1 - 4], [x0 + 90, y + h0], [x0 - 46, y + h0 * 1.1]], np.int32)], dark)
    for i in range(3): cv2.line(big, (t - 70, int(y - h1 * .28 + i * h1 * .26)), (t - 14, int(y - h1 * .24 + i * h1 * .2)), ink, 2, cv2.LINE_AA)
    fold = lambda pts: cv2.polylines(big, [np.array([[x0 + (w - x0) * a_, y + h1 * b_] for a_, b_ in pts], np.int32)], False, ink, 3, cv2.LINE_AA)
    fold([(.45, .95), (.47, .55), (.52, .25)]); fold([(.53, .98), (.54, .7), (.57, .5)]); fold([(.82, -.95), (.83, -.6), (.86, -.35)]); fold([(.02, 1.1), (.07, .6), (.10, .1)])
    cv2.line(big, (w - 34, y - int(h1)), (w - 34, y + int(h1)), ink, 3, cv2.LINE_AA)
    for i in range(6): cv2.line(big, (w - 30, int(y - h1 * .7 + i * h1 * .28)), (w - 6, int(y - h1 * .7 + i * h1 * .28)), [v * .6 for v in cloth], 2, cv2.LINE_AA)
    return big, m, {'side': 'L', 'joint': a['joint'], 'shoulder': x0, 'wrist': w, 'tip': t, 'y': [H + 4, H + pad - 4], 'lift': y - a['row']}

line = lambda table, v: np.interp(v, [a for a, _ in sorted(table)], [b for _, b in sorted(table)])

def tailor(back, name, lines, l, r, collar, armpit, hem):
    """The back of a coat, which no drawing shows: its seams run from armhole to armhole and to the hem, and it creases under the arms and over the belt.
    A pen presses in the middle of a line and lifts at its ends. `lines` says where: a level one is the yoke, an upright one the vent, more points a shape of its own."""
    H, W = back.shape[:2]; K = 3; rnd = np.random.default_rng(zlib.crc32(name.encode())); w = r - l; ink = np.zeros((H * K, W * K), np.uint8); faint = ink.copy(); shade = np.zeros((H, W), np.float32)
    def stroke(on, pts, wide, ends=(.25, .25), press=255):
        t = np.linspace(0, 1, 90); q = np.array(pts, 'f8'); u = np.linspace(0, 1, len(q)); n = len(q) - 1
        from math import comb
        x, y = (sum(comb(n, i) * t ** i * (1 - t) ** (n - i) * q[i, a] for i in range(n + 1)) for a in (0, 1)) if n < 4 else (np.interp(t, u, q[:, a]) for a in (0, 1))
        half = wide / 2 * np.interp(t, [0, .3, .7, 1], [ends[0], 1, 1, ends[1]])
        for i in range(len(t) - 1): cv2.line(on, (int(x[i] * K), int(y[i] * K)), (int(x[i + 1] * K), int(y[i + 1] * K)), int(press), max(1, int(round(half[i] * 2 * K))), cv2.LINE_AA)
    def soft(poly, much, blur):
        m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.array(poly, np.int32)], 1.0); np.maximum(shade, cv2.GaussianBlur(m, (0, 0), blur) * much, out=shade)
    level = [d for d in lines if len(d) == 2 and d[0][1] == d[1][1]]; up = [d for d in lines if len(d) == 2 and d[0][0] == d[1][0]]; mid = (l + r) / 2 if not up else up[0][0][0]
    for d in lines:
        if d not in level and d not in up: stroke(ink, d, 3, (.7, .7))
    for d in level:   # past both armholes, so that it ends in them and not on the cloth
        y = d[0][1]; stroke(ink, [(l - w * .10, y - 7), (mid, y + 13), (r + w * .10, y - 7)], 2.3, (1, 1)); soft([(l - 20, y - 5), (mid, y + 5), (r + 20, y - 5), (r + 20, y + 5), (mid, y + 19), (l - 20, y + 5)], .30, 3)
    for d in up:
        (x, y0), (_, y1) = d; top = level[0][0][1] + 8 if level else collar + 12; stroke(faint, [(x, top), (x + 1.5, (top + y0) / 2), (x, y0)], 1.5, (.8, 1), 150); stroke(ink, [(x, y0 - 6), (x + 2, (y0 + y1) / 2), (x - 1, y1 + 14)], 2.8, (.35, 1)); soft([(x, y0), (x + 13, y1 + 14), (x, y1 + 14)], .34, 3)
    long = up and hem - armpit > 1.1 * w
    heavy = rnd.integers(2)   # nobody stands evenly: one side takes the weight
    for j, (side, x0) in enumerate(((1, l), (-1, r))):   # where the sleeve pulls
        much = 1 if j == heavy else .62
        for i in range(3 if j == heavy else 2): y = armpit - 14 + i * w * (.13 if j == heavy else .19) + rnd.uniform(-6, 6); n = w * much * (.36 - .10 * i + rnd.uniform(-.05, .05)); stroke(ink, [(x0 - side * 4, y), (x0 + side * n * .5, y + n * .16), (x0 + side * n, y + n * (.45 + .22 * i + rnd.uniform(-.12, .12)))], 2.5 - .4 * i, (1, .15))
        soft([(x0 - side * 6, armpit - 20), (x0 + side * w * .27, armpit + w * .20), (x0 - side * 6, armpit + w * .34)], .26, 7); soft([(x0 - side * 8, armpit), (x0 + side * w * .07, armpit + 30), (x0 + side * w * .06, hem), (x0 - side * 8, hem)], .24, 6)
        belt = armpit + (hem - armpit) * (.46 if long else .74)   # and where it folds over the belt
        for i in range(1 if j == heavy else 2): y = belt + (j - heavy) ** 2 * w * .06 + i * w * .10 + rnd.uniform(-5, 5); n = w * rnd.uniform(.16, .34); stroke(ink, [(x0 - side * 4, y), (x0 + side * n * .5, y + (6 if i else 10)), (x0 + side * n, y - (2 if i else 5))], 2.2 - .4 * i, (1, .15))
        soft([(x0, belt - 6), (x0 + side * w * .28, belt + 4), (x0, belt + w * .10)], .20, 5)
    under = lambda m, much: cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255 * much
    out = back.astype(np.float32); inside = np.zeros((H, W), np.float32); inside[int(collar):int(hem)] = 1; out *= 1 - (shade * inside)[..., None]
    for m, much in ((faint, .8), (ink, .92)): a = under(m, much); out = out * (1 - a) + np.array([24, 22, 22], np.float32) * a
    return np.clip(out, 0, 255).astype(np.uint8)

def dress(name, who):
    img = cv2.imread(os.path.join(ROOT, who['drawing'])); H, Wd = img.shape[:2]
    trim, halo = who.get('trim', 5), who.get('halo', 0); mask = key(img, who.get('cut', {}), who.get('tolerance', 12))
    for spot in who.get('wipe', []): # a stripe that may not be there: each row takes the cloth beside it
        m = np.zeros((H, Wd), np.uint8); cv2.fillPoly(m, [np.array(spot['in'], np.int32)], 1)
        for y in np.nonzero(m.any(1))[0]: q = np.nonzero(m[y])[0]; side = img[y, q[-1] + 2:q[-1] + 16] if spot['from'] == 'right' else img[y, q[0] - 16:q[0] - 1]; img[y, q] = np.median(side, axis=0)
        soft_ = cv2.GaussianBlur(img, (0, 0), sigmaX=1, sigmaY=7); img[m > 0] = soft_[m > 0]
    if halo: mask = cv2.erode(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * halo + 1,) * 2))
    if who['arm'].get('cloth'): img, mask, armed = sleeve(img, mask, who['arm']); H, Wd = img.shape[:2]
    else: armed = who['arm']
    cx, bodyY, headY, arm = who['cx'], who['bodyY'], who['headY'], armed; hem, crotch, armpit = who['hem'], who['crotch'], who['armpit']
    body = load(os.path.join(CAST, who['body'] + '.glb')); weld(body); crowned = np.zeros(len(body['P']), bool)
    if who.get('headFrom'): other = load(os.path.join(CAST, who['headFrom'] + '.glb')); weld(other); body = crown(body, other, who.get('keepNeck')); crowned = body['crowned']
    P, names = body['P'].copy(), body['names']; low = P[:, 1].min(); tall = P[:, 1].max() - low; P[:, 1] = (P[:, 1] - low) / tall; P[:, 0] /= tall; P[:, 2] /= tall   # in body heights
    for q in who.get('press', []): near = (P[:, 0] > q['x'][0]) & (P[:, 0] < q['x'][1]) & (P[:, 1] > q['y'][0]) & (P[:, 1] < q['y'][1]) & (P[:, 2] > q['z']); P[near, 2] = q['z'] + (P[near, 2] - q['z']) * .12
    parts = ['head', 'neck', 'torso', 'armL', 'armR', 'legL', 'legR']; share = np.zeros((len(P), len(parts)))
    for k in range(body['J'].shape[1]): share[np.arange(len(P)), [parts.index(PART(names[q])) for q in body['J'][:, k]]] += body['W'][:, k]
    share /= share.sum(1, keepdims=True); main = share.argmax(1); px = 1 / (who['sole'] - who['top'])    # one pixel, in body heights
    joints = body['bind'][:, :3, 3].copy(); joints[:, 1] = (joints[:, 1] - low) / tall; joints[:, 0] /= tall; joints[:, 2] /= tall

    dice = np.random.default_rng(3); T3 = P[body['I']]; size = np.linalg.norm(np.cross(T3[:, 1] - T3[:, 0], T3[:, 2] - T3[:, 0]), axis=1); pick = dice.choice(len(T3), 90000, p=size / size.sum())
    u, v = dice.random((2, 90000)); over = u + v > 1; u[over], v[over] = 1 - u[over], 1 - v[over]; bary = np.stack([1 - u - v, u, v], 1); skinS = (T3[pick] * bary[..., None]).sum(1); shareS = (share[body['I'][pick]] * bary[..., None]).sum(1)
    ys = np.arange(H)
    def rows(lo, hi, y0, y1, mask=mask):
        """The drawing's own reach between two columns, row by row."""
        a, b = np.full(H, np.nan), np.full(H, np.nan)
        for y in range(int(max(0, y0)), int(min(H, y1)) + 1 if y1 < H else H):
            q = np.nonzero(mask[y, int(max(0, lo)):int(min(Wd, hi))])[0]
            if len(q) > 3: a[y], b[y] = q[0] + max(0, lo), q[-1] + max(0, lo)
        good = ~np.isnan(a); even = lambda q: cv2.GaussianBlur(q.reshape(1, -1), (0, 0), who.get('even', 4), borderType=cv2.BORDER_REPLICATE).ravel()
        return even(np.interp(ys, ys[good], a[good])), even(np.interp(ys, ys[good], b[good]))

    out = {}
    # torso: the coat's own width up to the armpits, and from there the same proportion
    split = max(hem, crotch); splitAt = line([(b, a) for a, b in bodyY], split); sel = (shareS[:, 2] + shareS[:, 5] + shareS[:, 6] > .5) & (skinS[:, 1] > splitAt); c, mL, mR = spans(skinS[sel, 1], skinS[sel, 0], 60, skinS[sel, 1].min(), skinS[sel, 1].max(), 2); meshPit = line([(b, a) for a, b in bodyY], armpit)
    dL, dR = rows(who.get('torsoL', 0), who.get('torsoR', Wd), armpit + 6, split - 2)
    def torso(q):
        y = line(bodyY, q[:, 1]); at = np.minimum(q[:, 1], meshPit - .01); a, b = np.interp(at, c, mL), np.interp(at, c, mR); row = np.clip(y, armpit + 8, split - 3).astype(int)
        t = np.clip((q[:, 0] - a) / (b - a), -.02 - .6 * (q[:, 1] > meshPit - .02), 1.02 + .6 * (q[:, 1] > meshPit - .02)); x = dL[row] + t * (dR[row] - dL[row]); k = (dR[row] - dL[row]) * px / (b - a)
        back_ = joints[names.index('Spine02'), 2]; return np.stack([x, y, (back_ + (q[:, 2] - back_) * np.clip(k, .8, 1.45) * who.get('depth', 1)) / px], 1)
    def leg(side):
        s = shareS[:, parts.index('leg' + side)] > .5; lc, lL, lR = spans(skinS[s, 1], skinS[s, 0], 50, skinS[s, 1].min(), skinS[s, 1].max(), 2); first = split + 6
        eL, eR = rows(who.get('legs', cx), who.get('legR', Wd), first, who['sole']) if side == 'L' else rows(who.get('legL', 0), who.get('legs', cx), first, who['sole'])
        def f(q):
            y = line(bodyY, q[:, 1]); a, b = np.interp(q[:, 1], lc, lL), np.interp(q[:, 1], lc, lR); row = np.clip(y, first, who['sole'] - 2).astype(int)
            t = np.clip((q[:, 0] - a) / np.maximum(b - a, 1e-4), -.03, 1.03); mid = np.arange(first + 10, who['ankle'] - 10); my = line([(b_, a_) for a_, b_ in bodyY], mid); kk = np.median((eR[mid] - eL[mid]) * px / np.maximum(np.interp(my, lc, lR) - np.interp(my, lc, lL), 1e-4)); k = np.where(row > who['ankle'], min(1.1, kk), kk)
            return np.stack([eL[row] + t * (eR[row] - eL[row]), y, q[:, 2] * np.clip(k, .7, 1.6) / px], 1)
        f.edge = (eL, eR); return f
    # the head: both sides and the line down the middle of the face
    sel = shareS[:, 0] > .6; hc, hL, hR = spans(skinS[sel, 1], skinS[sel, 0], 26, skinS[sel, 1].min(), skinS[sel, 1].max(), 2); hm = np.zeros((H, Wd), np.uint8); cv2.fillPoly(hm, [np.array(who['head'], np.int32)], 1); hm &= mask; gL, gR = rows(0, Wd, who['top'], who['headTo'], hm); face = who['face']; deep = who.get('headDeep', 1)
    noseZ = skinS[sel, 2].mean()
    def head(q):
        y = line(headY, q[:, 1]); a, b = np.interp(q[:, 1], hc, hL), np.interp(q[:, 1], hc, hR); row = np.clip(y, who['top'] + 2, who['headTo'] - 2).astype(int); mid = np.interp(y, [f[0] for f in face], [f[1] for f in face]); l, r = gL[row], gR[row]
        x = np.where(q[:, 0] < 0, mid + (l - mid) * np.clip(q[:, 0] / np.minimum(a, -1e-3), 0, 1.3), mid + (r - mid) * np.clip(q[:, 0] / np.maximum(b, 1e-3), 0, 1.3))
        k = np.median((gR - gL)[who['top'] + 20:who['headTo'] - 10]) * px / np.median(hR - hL); return np.stack([x, y, (noseZ + (q[:, 2] - noseZ) * k * deep) / px], 1)
    # the arm that is drawn whole serves for both
    s = 1 if arm['side'] == 'L' else -1; sh, wr, tip = arm['shoulder'], arm['wrist'], arm.get('tip') or arm['wrist'] + (1 if arm['wrist'] > cx else -1) * who.get('hand', 95); sign = 1 if wr > cx else -1
    cols = np.arange(Wd); aT, aB = np.full(Wd, np.nan), np.full(Wd, np.nan)
    for x in range(Wd):
        if min(sh, tip) <= x <= max(sh, tip):
            q = np.nonzero(mask[arm['y'][0]:arm['y'][1], x])[0]
            if len(q) > 3: aT[x], aB[x] = q[0] + arm['y'][0], q[-1] + arm['y'][0]
    good = ~np.isnan(aT); aT, aB = np.interp(cols, cols[good], aT[good]), np.interp(cols, cols[good], aB[good])
    def limb(side):
        flip = 1 if side == 'L' else -1; n = parts.index('arm' + side); s = shareS[:, n] > .5; u = skinS[:, 0] * flip; J = lambda b: joints[names.index(('Left' if side == 'L' else 'Right') + b), 0] * flip
        ac, lo, hi = spans(u[s], skinS[s, 1], 40, u[s].min(), u[s].max(), 2); table = [(J('Arm'), arm.get('joint', sh)), (J('Hand'), wr), (u[s].max(), tip)]; table = [(table[0][0] - .2, table[0][1] - sign * .2 / px)] + table
        zc, zl, zh = spans(u[s], skinS[s, 2], 40, u[s].min(), u[s].max(), 2)
        def f(q):
            v = q[:, 0] * flip; x = line(table, v); a, b = np.interp(v, ac, lo), np.interp(v, ac, hi); col = np.clip(x, min(sh, tip) + 2, max(sh, tip) - 2).astype(int).clip(0, Wd - 1); t = np.clip((q[:, 1] - a) / np.maximum(b - a, 1e-4), -.4, 1.4)
            y = aB[col] + t * (aT[col] - aB[col]); k = np.clip((aB[col] - aT[col]) * px / np.maximum(b - a, 1e-4), .75, 1.4); mid = (np.interp(v, zc, zl) + np.interp(v, zc, zh)) / 2
            real = np.stack([x, y, (mid + (q[:, 2] - mid) * k) / px], 1); placed = real.copy(); placed[:, 1] -= arm.get('lift', 0); placed[:, 0] = cx + (x - cx) * sign * flip; return placed, real
        return f
    fs = {'torso': torso, 'legL': leg('L'), 'legR': leg('R'), 'head': head}; arms = {n: limb(n[-1]) for n in ('armL', 'armR')}
    def warp(q, w, other):
        got = np.zeros((len(q), 3)); t, h = torso(q), head(q); up = np.clip((q[:, 1] - splitAt) / .02 + .5, 0, 1)[:, None]; neck = np.where(other[:, None], h, (t + h) / 2)
        for k, n in enumerate(parts): got += w[:, k:k + 1] * (t if n == 'torso' else h if n == 'head' else neck if n == 'neck' else arms[n](q)[0] if n in arms else fs[n](q) * (1 - up) + t * up)
        return got
    Q = warp(P, share, crowned); one = np.zeros((len(names), len(parts))); one[np.arange(len(names)), [parts.index(PART(n)) for n in names]] = 1; K = warp(joints, one, np.zeros(len(names), bool))
    metres = who['height'] * px; to = lambda v: np.stack([(v[:, 0] - cx) * metres, (who['sole'] - v[:, 1]) * metres, v[:, 2] * metres], 1); X, JX = to(Q), to(K)

    if who.get('headFrom'): # both necks went with the cut: a plain round one, painted like everything else
        chin, mid = max(q[1] for q in who['head']), np.median(gR - gL) / 2; rings = who.get('neck') or [[chin - 34, mid * .56], [chin + 4, mid * .60], [who['collar'] + 34, mid * .74], [who['collar'] + 74, mid * .82]]
        rings = [[chin - 95, mid * .42]] + rings; jn, jh = names.index('neck'), names.index('Head'); start = len(Q); seg = 20; ring = []; J2, W2, Q2 = [], [], []; spine = body['parent'][jn]
        for r, (row, half) in enumerate(rings):
            t = np.clip((row - K[jh, 1]) / max(1, K[jn, 1] - K[jh, 1] + 20), 0, 1); z = K[jh, 2] * (1 - t) + K[jn, 2] * t + who.get('neckZ', 6)
            for a in range(seg): w = 2 * np.pi * a / seg; Q2.append([np.interp(row, [f[0] for f in face], [f[1] for f in face]) + np.sin(w) * half, row + who.get('neckDip', 14) * np.cos(w) * (r > 0), z + np.cos(w) * half * .92]); J2.append([jn, spine, 0, 0]); u = min(1, r / (len(rings) - 1)) ; W2.append([1 - u, u, 0, 0])
        for r in range(len(rings) - 1):
            for a in range(seg): p0, p1, p2, p3 = [start + (r + dr) * seg + (a + da) % seg for dr, da in ((0, 0), (0, 1), (1, 0), (1, 1))]; ring += [[p0, p2, p1], [p1, p2, p3]]
        Q = np.concatenate([Q, Q2]); X = to(Q); body['I'] = np.concatenate([body['I'], ring]); n4 = body['J'].shape[1]; body['J'] = np.concatenate([body['J'], np.array(J2)[:, :n4]]); body['W'] = np.concatenate([body['W'], np.array(W2, float)[:, :n4]])
        extra = np.zeros((len(Q2), len(parts))); extra[:, 1] = 1; share = np.concatenate([share, extra]); P = np.concatenate([P, np.zeros((len(Q2), 3))])
        P[start:, 0] = 1e-3 * np.sign(Q[start:, 0] - cx)

    # which way each point faces, smoothed so that a fold does not count as a back
    I = body['I']; fn = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); N = np.zeros_like(X); [np.add.at(N, I[:, k], fn) for k in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; soft = N.copy()
    pairs = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); pairs = np.concatenate([pairs, pairs[:, ::-1]])
    for _ in range(who.get('smooth', 6)): add = soft.copy(); np.add.at(add, pairs[:, 0], soft[pairs[:, 1]]); soft = add / (np.linalg.norm(add, axis=1, keepdims=True) + 1e-12)

    # ── the picture: front, back, and the arm's two sides ──
    keep = cv2.erode(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * trim + 1,) * 2)); front = flood(img, keep); back = front.copy().astype(float); at = lambda p: np.median(img[p[1] - 3:p[1] + 4, p[0] - 3:p[0] + 4].reshape(-1, 3), axis=0)
    
    def tone(spec): # one pixel, or [row, pixel] pairs that run into each other
        if not isinstance(spec[0], list): return np.repeat(at(spec)[None], H, 0)
        c_ = np.array([at(p) for _, p in spec]); return np.stack([np.interp(ys, [r for r, _ in spec], c_[:, k]) for k in range(3)], 1)
    yy, xx = np.mgrid[0:H, 0:Wd]; rough = np.random.default_rng(7)
    b = who['back']; hair, skin = at(b['hair']), at(b['skin'])
    for y in range(int(armpit) - 10, int(hem)): # the coat runs round: what is at its sides meets in the middle
        l, r = dL[y], dR[y]; w = r - l; i0, i1 = int(l + w * b.get('side', .16)), int(r - w * b.get('side', .16)); ca, cb = back[y, max(0, i0 - 5):i0 + 1].mean(0), back[y, i1:i1 + 6].mean(0); t = np.linspace(0, 1, i1 - i0)[:, None]; back[y, i0:i1] = ca * (1 - t) + cb * t
    pit = int(armpit) - 10; l, r = int(dL[pit]), int(dR[pit]); plain = back[pit:pit + 50, l:r].mean(axis=(0, 1)); up = np.zeros((H, Wd), np.uint8); cv2.rectangle(up, (max(0, l - 30), who['collar']), (min(Wd - 1, r + 30), pit), 1, -1); back[up > 0] = plain
    if b.get('coat'): c0 = at(b['coat']); zone = np.zeros((H, Wd), bool); zone[who['collar']:int(hem), max(0, int(dL.min()) - 30):int(dR.max()) + 30] = True; back[zone] = c0
    zone = np.zeros((H, Wd), bool); xs = np.nonzero(hm.any(0))[0]; zone[:who['collar'], max(0, xs[0] - 40):xs[-1] + 40] = True; hatTo = b.get('hatTo', 0)
    back[zone & (yy >= hatTo) & (yy < b['hairTo'])] = hair; back[zone & (yy >= b['hairTo']) & (yy < b.get('collar', who['collar']))] = skin; cz = zone & (yy >= b.get('collar', who['collar'])); back[cz] = at(b['cloth']) if b.get('cloth') else plain
    if hatTo and b.get('hat'): back[zone & (yy < hatTo) & (yy > hatTo - 60)] = front[zone & (yy < hatTo) & (yy > hatTo - 60)]
    grain = cv2.GaussianBlur(rough.normal(0, 1, (H, Wd)), (0, 0), 1.1); streak = cv2.GaussianBlur(rough.normal(0, 1, (H, Wd)), (0, 0), sigmaX=1.6, sigmaY=9); back += (grain * 5)[..., None]; hz = zone & (yy >= hatTo) & (yy < b['hairTo']); back[hz] *= np.clip(1 + streak[hz] * b.get('strands', 1.6), .62, 1.25)[:, None]
    back = np.clip(cv2.GaussianBlur(back, (0, 0), .7), 0, 255).astype(np.uint8)
    if not arm.get('tip'): # no hand drawn: skin from the wrist on
        z = (xx > wr) if sign > 0 else (xx < wr); z &= (yy > arm['y'][0] - 20) & (yy < arm['y'][1] + 20); hand = skin + (grain * 4)[..., None]; front = np.where(z[..., None], hand, front).clip(0, 255).astype(np.uint8)

    # The sides are not drawn. Cloth: one even colour a row, the middle one of what the drawing has there.
    def even(rowsOf, y0, y1):
        col = np.zeros((H, 3)); got = []
        for y in range(H): q = rowsOf(min(max(y, y0), y1)); q = q[q.min(axis=1) >= 0] if len(q) else q; col[y] = np.median(q, axis=0) if len(q) else (got[-1] if got else 0); got.append(col[y])
        return cv2.GaussianBlur(cv2.medianBlur(col.astype(np.float32).reshape(H, 1, 3), 5), (1, 0) if False else (0, 0), sigmaX=.01, sigmaY=9)[:, 0]
    fl = front.astype(int); band = lambda a, b, y: fl[y, max(0, int(a)):max(1, int(b))]; w_ = who.get('band', [.05, .2]); LL, RR = fs['legL'].edge, fs['legR'].edge
    which = who.get('coatFrom', 'LR'); coat = even(lambda y: np.concatenate([band(dL[y] + (dR[y] - dL[y]) * w_[0], dL[y] + (dR[y] - dL[y]) * w_[1], y)][:'L' in which] + [band(dR[y] - (dR[y] - dL[y]) * w_[1], dR[y] - (dR[y] - dL[y]) * w_[0], y)][:'R' in which]), int(armpit), int(hem) - 6)
    if b.get('coat'): coat[:] = at(b['coat'])
    legs = even(lambda y: np.concatenate([band(e[0][y] + (e[1][y] - e[0][y]) * .15, e[1][y] - (e[1][y] - e[0][y]) * .15, y) for e in (LL, RR)]), int(split) + 6, who['ankle'])
    for y in range(int(armpit) - 10, int(hem) - (b.get('rib', 0))): l, r = int(dL[y]) - 6, int(dR[y]) + 6; back[y, max(0, l):r] = np.clip(coat[y] + (grain[y, max(0, l):r] * 4)[:, None], 0, 255)
    for d in b.get('straps', []): [cv2.polylines(back, [np.array(d['at'], np.int32)], False, c_, w2, cv2.LINE_AA) for c_, w2 in (((24, 22, 22), d['wide'] + 6), (at(d['from']).tolist(), d['wide']))]
    back = tailor(back, name, b.get('lines', []), l=float(np.median(dL[pit:pit + 60])), r=float(np.median(dR[pit:pit + 60])), collar=b.get('collar', who['collar']), armpit=float(armpit), hem=float(hem))
    for d in b.get('wipe', []):
        m = np.zeros((H, Wd), np.uint8); cv2.fillPoly(m, [np.array(d, np.int32)], 1); yy_, xx_ = np.nonzero(m); back[yy_, xx_] = np.clip((legs if d[0][1] > hem else coat)[yy_] + (grain[yy_, xx_] * 4)[:, None], 0, 255)

    S = 1024; k = (S - 8) / (who['sole'] - who['top'] + 24); atlas = np.zeros((S, S, 3), np.uint8); wide = 400
    def patch(src, x0, y0, w, h, ox, oy, turn=False):
        """Part of the drawing onto the sheet; an arm is laid on end."""
        M = np.array([[k, 0, ox - x0 * k], [0, k, oy - y0 * k]], 'f8') if not turn else np.array([[0, k, ox - y0 * k], [k, 0, oy - x0 * k]], 'f8'); got = cv2.warpAffine(src, M, (S, S), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        atlas[int(oy):int(oy + h), int(ox):int(ox + w)] = got[int(oy):int(oy + h), int(ox):int(ox + w)]; return M
    left = cx - wide / 2 / k; Mf = patch(front, left, who['top'] - 12, wide, S, 0, 0); Mb = patch(back, left, who['top'] - 12, wide, S, wide, 0); a0 = min(sh, tip) - 45; ay = np.median((aT + aB)[max(0, min(sh, tip)):max(sh, tip)]) / 2 - 56 / k; Ma = patch(front, a0, ay, 224, S, 800, 0, True)
    below = 1024 - 330; hz0, hz1 = Q[share[:, 0] > .5, 2].min(), Q[share[:, 0] > .5, 2].max(); hy0, hy1 = who['top'], who['headTo'] + 40; hw, hh = 200, 320
    ear, temple = b.get('ear', .42), b.get('temple', b['hairTo']); gy, gz = np.mgrid[0:hh, 0:hw]; ry = hy0 + (gy + .5) / hh * (hy1 - hy0); rz = (gz + .5) / hw; wob = cv2.GaussianBlur(rough.normal(0, 1, (hh, hw)), (0, 0), sigmaX=3, sigmaY=5) * .35
    sideH = np.zeros((hh, hw, 3)); sideH[:] = tone(b.get('cheek', b['skin']))[np.clip(ry[:, 0], 0, H - 1).astype(int)][:, None]; sideH[ry > max(q[1] for q in who['head']) + 4] = at(b['cloth']) if b.get('cloth') else plain; isHair = ((rz + wob * .5 < ear) & (ry < b['hairTo'])) | (ry + wob * 40 < temple); st = np.clip(1 + cv2.GaussianBlur(rough.normal(0, 1, (hh, hw)), (0, 0), sigmaX=1.4, sigmaY=8) * b.get('strands', 1.5), .62, 1.25); sideH[isHair] = hair * st[isHair][:, None]
    if hatTo: hat = ry < hatTo; hatC = even(lambda y: band(gL[y] + 8, gR[y] - 8, y), who['top'] + 6, hatTo - 4); sideH[hat] = hatC[ry[hat].astype(int)]
    sideH += (cv2.resize(grain[:hh, :hw], (hw, hh)) * 4)[..., None]; atlas[below:below + hh, 812:812 + hw] = np.clip(sideH, 0, 255); rowsAt = np.clip((np.arange(S) / S * H).astype(int), 0, H - 1)
    # Two thin columns hold the cloth's own colour a row, along the sheet's edge.
    atlas[:, 1008:1016] = np.clip(coat[rowsAt][:, None], 0, 255); atlas[:, 1016:1024] = np.clip(legs[rowsAt][:, None], 0, 255)
    sideT = np.abs(soft[I, 0].mean(1)) > who.get('side', .80); far = (Q[I, 2].mean(1) - hz0) / (hz1 - hz0); hs = who.get('sideHead', [.55, .72]); sideHead = (np.abs(soft[I, 0].mean(1)) > hs[0]) & (far < hs[1]); headT = share[I, 0].mean(1) > .5; neckT = share[I, 1].mean(1) > .5
    isArm = share[:, 3] + share[:, 4] > .5; triArm = isArm[I].sum(1) >= 2; triBack = soft[I, 2].sum(1) < 0
    corners = []; index = {}; tris = []; uv = []; real = {n: arms[n](P)[1] for n in arms}
    for t, tri in enumerate(I):
        row = []
        for v in tri:
            chart = 2 if triArm[t] else (3 if sideHead[t] else int(triBack[t])) if headT[t] else (int(triBack[t]) if neckT[t] or Q[tri, 1].mean() > who['ankle'] else 5 if Q[tri, 1].mean() > hem else 4) if sideT[t] else int(triBack[t]); q = (v, chart)
            if q not in index:
                index[q] = len(corners); corners.append(v); 
                if chart > 2:
                    uv.append([(812 + np.clip((Q[v, 2] - hz0) / (hz1 - hz0), .01, .99) * hw) / S, (below + np.clip((Q[v, 1] - hy0) / (hy1 - hy0), .01, .99) * hh) / S] if chart == 3 else [(1012 if chart == 4 else 1020) / S, Q[v, 1] / H]); row.append(index[q]); continue
                M = (Mf, Mb, Ma)[chart]; d = Q[v] if chart < 2 else real['armL' if share[v, 3] >= share[v, 4] else 'armR'][v]; uv.append([(M[0] @ [d[0], d[1], 1]) / S, (M[1] @ [d[0], d[1], 1]) / S])
            row.append(index[q])
        tris.append(row)
    corners = np.array(corners); uv = np.clip(np.array(uv), .001, .999); write(name, who, body, X[corners], N[corners], uv, body['J'][corners], body['W'][corners], np.array(tris), JX, atlas)
    if os.environ.get('LOOK'): cv2.imwrite(os.path.join(os.environ['LOOK'], name + '-atlas.png'), atlas)
    print(f"{name}: {len(tris)} triangles, {len(corners)} points on {who['body']}")

def write(name, who, body, P, N, UV, J, W, I, JX, atlas):
    chunks, views, accs = [], [], []; at = 0
    def view(raw, target=None):
        nonlocal at; pad = -at % 4; chunks.append(b'\0' * pad + raw); views.append({'buffer': 0, 'byteOffset': at + pad, 'byteLength': len(raw), **({'target': target} if target else {})}); at += pad + len(raw); return len(views) - 1
    def acc(a, ct, typ, target=None, **more): accs.append({'bufferView': view(a.tobytes(), target), 'componentType': ct, 'count': len(a), 'type': typ, **more}); return len(accs) - 1
    P = P.astype('<f4'); W = W / W.sum(1, keepdims=True)
    at_ = {'POSITION': acc(P, 5126, 'VEC3', 34962, min=P.min(0).tolist(), max=P.max(0).tolist()), 'NORMAL': acc(N.astype('<f4'), 5126, 'VEC3', 34962), 'TEXCOORD_0': acc(UV.astype('<f4'), 5126, 'VEC2', 34962), 'JOINTS_0': acc(J.astype('u1'), 5121, 'VEC4', 34962), 'WEIGHTS_0': acc(W.astype('<f4'), 5126, 'VEC4', 34962)}
    ind = acc(I.astype('<u2').reshape(-1, 1) if len(P) < 65536 else I.astype('<u4').reshape(-1, 1), 5123 if len(P) < 65536 else 5125, 'SCALAR', 34963)
    bind = body['bind'].copy(); R = bind[:, :3, :3]; R /= np.linalg.norm(R, axis=1, keepdims=True); bind[:, :3, :3] = R; bind[:, :3, 3] = JX
    ibm = acc(np.linalg.inv(bind).transpose(0, 2, 1).reshape(-1, 16).astype('<f4'), 5126, 'MAT4')
    ok, jpg = cv2.imencode('.jpg', atlas, [cv2.IMWRITE_JPEG_QUALITY, 93]); image = view(jpg.tobytes()); nodes = []
    for k, n in enumerate(body['names']):
        p = body['parent'][k]; m = np.linalg.inv(bind[p]) @ bind[k] if p >= 0 else bind[k]; kids = [i for i, q in enumerate(body['parent']) if q == k]; nodes.append({'name': n, 'matrix': m.T.reshape(-1).tolist(), **({'children': kids} if kids else {})})
    nodes.append({'name': name, 'mesh': 0, 'skin': 0}); root = body['parent'].index(-1)
    g = {'asset': {'version': '2.0', 'generator': 'piritori art-src/people3d/dress.py', 'extras': {'drawing': who['drawing'], 'body': who['body']}}, 'scene': 0, 'scenes': [{'nodes': [root, len(nodes) - 1]}], 'nodes': nodes, 'skins': [{'joints': list(range(len(body['names']))), 'skeleton': root, 'inverseBindMatrices': ibm}],
         'meshes': [{'name': name, 'primitives': [{'attributes': at_, 'indices': ind, 'material': 0}]}], 'materials': [{'name': name, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .92}}], 'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'images': [{'mimeType': 'image/jpeg', 'bufferView': image}], 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': at}]}
    raw = b''.join(chunks); raw += b'\0' * (-len(raw) % 4); g['buffers'][0]['byteLength'] = len(raw); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(os.path.join(os.environ.get('OUT', CAST), f"{who['file']}.glb"), 'wb').write(struct.pack('<III', 0x46546c67, 2, 28 + len(js) + len(raw)) + struct.pack('<II', len(js), 0x4e4f534a) + js + struct.pack('<II', len(raw), 0x004e4942) + raw)

def register(people):
    """One row a body in the art register, in place. Nobody has approved these: they are on trial."""
    import re
    path = os.path.join(ROOT, 'art/v3/manifest.json'); text = open(path, newline='').read()
    for name, who in people.items():
        raw = open(os.path.join(CAST, who['file'] + '.glb'), 'rb').read(); parts = who['body'] + (f" with the head of {who['headFrom']}" if who.get('headFrom') else '')
        row = {'id': 'cast3d-' + who['file'], 'kind': 'mesh-3d', 'file': f"cast3d/{who['file']}.glb", 'source': who['drawing'], 'source_version': 'v01', 'approval_status': 'semi-approved', 'production_status': 'playable-test-only', 'review_status': 'not-owner-approved', 'layer': 'unit-3d', 'era': '2003', 'role': 'fight-master', 'person': name, 'format': 'glb', 'bone_count': 24, 'baked_text': False, 'baked_ui': False,
               'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw), 'note': f"The ink drawing laid on a body shaped to it, by art-src/people3d/dress.py. Built on {parts}. On trial."}
        block = re.sub('^', '    ', json.dumps(row, indent=2, ensure_ascii=False), flags=re.M); mine = re.compile(r'    \{\n      "id": "' + re.escape(row['id']) + r'",[\s\S]*?\n    \}')
        text = mine.sub(lambda _: block, text) if mine.search(text) else re.sub(r'\n    \}\n  \]\n\}\n$', lambda _: '\n    },\n' + block + '\n  ]\n}\n', text)
    json.loads(text); open(path, 'w', newline='').write(text)

if __name__ == '__main__':
    people = json.load(open(os.path.join(HERE, 'people.json'))); some = {n: p for n, p in people.items() if n[0] != '_' and (len(sys.argv) < 2 or n in sys.argv[1:])}
    for n, p in some.items(): dress(n, p)
    if not os.environ.get('OUT'): register(some)
