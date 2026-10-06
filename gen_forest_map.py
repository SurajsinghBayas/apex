"""Build forest.tmj: a brand-new camp layout on the office's 34x22 grid.

Kept verbatim (geometry + gids): CEO/ranger block (x0..8,y0..7), kitchen
block (x24..33,y12..21), desk STAMP pattern, monitor gids, spawn-point names,
cafe seats, coffee tiles, zone names. Everything else is new: open glade,
campfire clearing, three desk groves, notice board, trails, tree clusters.

Forest tileset (firstgid 2449): 0 grass, 1 tuft, 2 flowers, 3 dark grass,
4 dirt, 5 dirt pebbles, 6 pine, 7 oak, 8 birch, 9 hedge, 10 mushroom,
11 clover, 12 firestones, 13 fire, 14 log seat, 15 berry bush.
"""
import json
import hashlib

SRC = 'src/renderer/src/assets/maps/office.tmj'
DST = 'src/renderer/src/assets/maps/forest.tmj'
W, H = 34, 22
F = 2449
N = W * H

om = json.load(open(SRC))
OL = {l['name']: l for l in om['layers']}


def hpick(options, x, y, salt):
    h = hashlib.md5(f'{x},{y},{salt}'.encode()).hexdigest()
    return options[int(h, 16) % len(options)]


floor = [0] * N
walls = [0] * N
fbb = [0] * N
fba = [0] * N
coll = [0] * N

TREES = [6, 7, 8, 6, 7, 9, 6, 7, 15]


def set_tree(x, y):
    walls[y * W + x] = F + hpick(TREES, x, y, 't')
    coll[y * W + x] = 1


def copy_region(x0, y0, x1, y1):
    for lname, arr in (('furniture-below', fbb), ('furniture-above', fba), ('collision', coll)):
        src = OL[lname]['data']
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                arr[y * W + x] = src[y * W + x]


# --- copied regions: ranger station + kitchen --------------------------------
copy_region(0, 0, 8, 7)
copy_region(24, 12, 33, 21)

# --- strip office wall decor from the ranger block (clock/window/calendar) ----
# They hung on walls that no longer exist; the potted plant (452/468) stays —
# it belongs in a forest, and the god water errand fxs on it.
for (x, y) in [(1, 1), (2, 1), (3, 1), (1, 2), (2, 2), (3, 2)]:
    fba[y * W + x] = 0
# (The de-bool clearing step below unblocks these automatically.)

# --- border ring of trees (trailhead gap tiles stay grass, still blocked) ----
for x in range(W):
    for y in (0, 21):
        if (x, y) in {(15, 21), (16, 21), (17, 21)}:
            coll[y * W + x] = 1
            continue
        set_tree(x, y)
for y in range(H):
    for x in (0, 33):
        if OL['collision']['data'][y * W + x]:
            set_tree(x, y)

# --- desks: monitor top-left (mx,my) -> spawn name ---------------------------
DESKS = {
    (2, 10): 'pc-1', (6, 10): 'pc-2', (10, 10): 'pc-3',
    (2, 14): 'pc-4', (6, 14): 'pc-5', (10, 14): 'pc-6',
    (13, 11): 'desk-agent-organizer', (17, 11): 'desk-team-lead',
    (14, 15): 'desk-backend-engineer', (18, 15): 'desk-product-manager',
    (21, 2): 'desk-data-engineer', (25, 2): 'desk-project-manager',
    (29, 2): 'desk-market-researcher', (25, 6): 'desk-chief-architect',
    (29, 6): 'desk-ui-ux-expert',
}
desk_foot = set()


def place_desk(mx, my):
    for (x, y), g in {(mx - 1, my + 1): 2, (mx, my + 1): 3, (mx + 1, my + 1): 4,
                      (mx + 3, my + 1): 2, (mx, my + 2): 289, (mx, my + 3): 305}.items():
        fbb[y * W + x] = g
    for (x, y), g in {(mx, my): 365, (mx + 1, my): 366, (mx, my + 1): 381, (mx + 1, my + 1): 382,
                      (mx - 1, my + 2): 18, (mx, my + 2): 19, (mx + 1, my + 2): 20, (mx + 3, my + 2): 18}.items():
        fba[y * W + x] = g
    blk = {(mx - 1, my), (mx, my), (mx + 1, my), (mx - 1, my + 1), (mx, my + 1),
           (mx + 1, my + 1), (mx + 3, my + 1), (mx - 1, my + 2), (mx + 1, my + 2), (mx + 3, my + 2)}
    for (x, y) in blk:
        assert not (0 <= x < W and 0 <= y < H and coll[y * W + x] and (x, y) not in desk_foot), \
            f'desk {(mx, my)} overlaps blocked {(x, y)}'
    for (x, y) in blk:
        coll[y * W + x] = 1
        desk_foot.add((x, y))
    return blk


for (mx, my) in DESKS:
    place_desk(mx, my)

# --- campfire: stone ring + fire + log seats ----------------------------------
for (x, y) in [(15, 3), (16, 3), (17, 3), (15, 4), (17, 4), (15, 5), (16, 5), (17, 5)]:
    walls[y * W + x] = F + 12
    coll[y * W + x] = 1
walls[4 * W + 16] = F + 13
coll[4 * W + 16] = 1
for (x, y) in [(14, 4), (19, 4), (16, 6)]:
    fbb[y * W + x] = F + 14
    coll[y * W + x] = 1

# --- notice board: clock/calendar decor copied from office x1..4,y2..3 -------
BOARD = set()
for dx in range(4):
    for dy in range(2):
        for lname, arr in (('furniture-below', fbb), ('furniture-above', fba)):
            g = OL[lname]['data'][(2 + dy) * W + (1 + dx)]
            arr[(10 + dy) * W + (25 + dx)] = g
            if g:
                BOARD.add((25 + dx, 10 + dy))
for (x, y) in BOARD:
    coll[y * W + x] = 1

# --- dirt trail ----------------------------------------------------------------
TRAIL = [(16, 20), (16, 19), (16, 18), (16, 17), (16, 16), (16, 15), (16, 14),
         (16, 13), (16, 12), (16, 11), (16, 10), (16, 9), (16, 8),
         (15, 8), (14, 8), (13, 8), (12, 8), (11, 9), (10, 10),
         (17, 8), (18, 8), (19, 9), (20, 10), (21, 11),
         (22, 9), (23, 9), (24, 9), (25, 9),
         (24, 12), (25, 13), (26, 14),
         (12, 8), (8, 7), (5, 7)]
trail = set(TRAIL)

# --- tree clusters --------------------------------------------------------------
CLUSTERS = [(10, 5), (11, 6), (23, 4), (24, 5), (12, 16), (12, 17), (20, 17),
            (23, 8), (31, 8), (11, 2), (22, 13), (7, 18), (4, 16), (9, 19)]
for (x, y) in CLUSTERS:
    assert not coll[y * W + x] and (x, y) not in trail and (x, y) not in desk_foot, f'cluster {(x, y)} blocked'
    set_tree(x, y)

# --- spawn points ------------------------------------------------------------------
newspawns = {}
for (mx, my), name in DESKS.items():
    newspawns[name] = (mx, my + 2)  # chair tile
newspawns.update({'desk-ceo': (3, 4), 'warroom-seat': (20, 6), 'entrance': (16, 20)})
for o in OL['spawn-points']['objects']:
    if o['name'].startswith('cafe-'):
        newspawns[o['name']] = (round(o['x'] / 16), round(o['y'] / 16))

# --- meadow singles (never on trail, desks, fire, board, spawns, errands) -----
CLEAR = {(x, y) for y in range(1, 9) for x in range(12, 22)}
CLEAR |= BOARD | {(15, 3), (16, 3), (17, 3), (15, 4), (16, 4), (17, 4),
                  (15, 5), (16, 5), (17, 5), (14, 4), (19, 4), (16, 6)}
CLEAR |= set(newspawns.values())
CLEAR |= {(6, 4), (2, 3), (13, 2), (19, 2), (24, 11), (31, 10),
          (29, 20), (30, 20), (31, 16), (18, 20), (29, 16), (26, 20), (28, 20)}
CLEAR |= {(26, 10), (28, 10), (11, 6)}
for y in range(1, H - 1):
    for x in range(1, W - 1):
        if (x, y) in trail or (x, y) in desk_foot or (x, y) in CLEAR or coll[y * W + x]:
            continue
        if hpick(list(range(20)), x, y, 'm') == 0:
            set_tree(x, y)

# --- clear copied room-outline collision that has no visual --------------------
# The ranger copy brings the old room's wall-line collision; without the office
# wall tiles those would be invisible walls. Keep collision only where real
# furniture stands. Same for every desk's monitor-side tile (mx-1,my), which
# sat inside office walls but stands free in the meadow.
for y in range(0, 8):
    for x in range(0, 9):
        if fbb[y * W + x] == 0 and fba[y * W + x] == 0:
            coll[y * W + x] = 0
for (mx, my) in DESKS:
    if fbb[my * W + (mx - 1)] == 0 and fba[my * W + (mx - 1)] == 0:
        coll[my * W + (mx - 1)] = 0
        desk_foot.discard((mx - 1, my))

# --- hedge row along the cookhouse west edge (visible divider, gate at y15) ----
for y in range(12, 21):
    if y == 15:
        continue
    if fbb[y * W + 24] == 0 and fba[y * W + 24] == 0 and coll[y * W + 24]:
        walls[y * W + 24] = F + 9

# --- trailhead gate bushes (blocked edge tiles get a visual) ---------------------
for (x, y) in [(14, 21), (18, 21)]:
    walls[y * W + x] = F + 15

# --- floor paint -----------------------------------------------------------------
CLEAR_RECT = {(x, y) for y in range(1, 9) for x in range(12, 22)}
for i in range(N):
    x, y = i % W, i // W
    if coll[i]:
        floor[i] = F + 3
    elif (x, y) in trail:
        floor[i] = F + hpick([4, 4, 5], x, y, 'p')
    elif (x, y) in CLEAR_RECT:
        # flower meadow around the fire circle
        floor[i] = F + hpick([2, 2, 2, 11, 11, 1, 10, 0, 0, 0], x, y, 'm')
    else:
        floor[i] = F + ({0: 10, 1: 11, 2: 2, 3: 1}.get(hpick(list(range(30)), x, y, 'g'), 0))

# --- spawn objects ---------------------------------------------------------------
spawn_objs = []
for o in OL['spawn-points']['objects']:
    assert o['name'] in newspawns, f'spawn {o["name"]} has no new home!'
    tx, ty = newspawns[o['name']]
    spawn_objs.append({**o, 'x': tx * 16 + 8, 'y': ty * 16 + 8})

# --- zones ---------------------------------------------------------------------------
zones = []
for o in OL['zones']['objects']:
    if o['name'] == 'boardroom':
        zones.append({**o, 'x': 12 * 16, 'y': 1 * 16, 'width': 10 * 16, 'height': 7 * 16})
    else:
        zones.append(o)

# --- asserts ---------------------------------------------------------------------------
is_open = lambda x, y: coll[y * W + x] == 0  # noqa: E731
for name, (tx, ty) in newspawns.items():
    assert is_open(tx, ty), f'spawn {name} blocked at {(tx, ty)}'
for sx, sy in [(6, 4), (2, 3), (13, 2), (19, 2), (24, 11), (31, 10),
               (29, 20), (30, 20), (31, 16), (18, 20)]:
    assert is_open(sx, sy), f'errand stand {(sx, sy)} blocked'

# --- emit -------------------------------------------------------------------------------
out = dict(om)
out['layers'] = []
for l in om['layers']:
    if l['name'] == 'floor':
        out['layers'].append({**l, 'data': floor})
    elif l['name'] == 'walls':
        out['layers'].append({**l, 'data': walls})
    elif l['name'] == 'furniture-below':
        out['layers'].append({**l, 'data': fbb})
    elif l['name'] == 'furniture-above':
        out['layers'].append({**l, 'data': fba})
    elif l['name'] == 'collision':
        out['layers'].append({**l, 'data': coll})
    elif l['name'] == 'spawn-points':
        out['layers'].append({**l, 'objects': spawn_objs})
    elif l['name'] == 'zones':
        out['layers'].append({**l, 'objects': zones})
    else:
        out['layers'].append(l)
out['tilesets'] = list(om['tilesets']) + [{
    'columns': 8, 'firstgid': F, 'image': '../tilesets/forest-tileset.png',
    'imageheight': 32, 'imagewidth': 128, 'margin': 0, 'name': 'forest-tileset',
    'spacing': 0, 'tilecount': 16, 'tileheight': 16, 'tilewidth': 16,
}]
json.dump(out, open('src/renderer/src/assets/maps/forest.tmj', 'w'), separators=(',', ':'))
print('wrote forest.tmj: desks', len(DESKS), '| spawns', len(spawn_objs))
