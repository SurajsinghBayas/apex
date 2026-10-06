"""Generate forest-tileset.png: 16px pixel tiles, 8 cols x 2 rows (128x32)."""
from PIL import Image
import random

T = 16
img = Image.new('RGB', (8 * T, 2 * T))
px = img.load()
random.seed(42)

GRASS = (93, 162, 74)
GRASS_D = (76, 138, 62)
GRASS_L = (116, 184, 92)
DIRT = (138, 107, 72)
DIRT_D = (117, 89, 59)
TRUNK = (107, 74, 47)
PINE = (46, 107, 52)
PINE_L = (66, 133, 70)
OAK = (62, 142, 65)
OAK_L = (94, 170, 90)
OAK_D = (48, 118, 52)
BIRCH_T = (232, 228, 216)
LEAF_L = (140, 200, 110)
HEDGE = (47, 122, 56)
HEDGE_L = (70, 148, 76)


def tile(i):
    return (i % 8) * T, (i // 8) * T


def fill(i, c):
    x0, y0 = tile(i)
    for y in range(T):
        for x in range(T):
            px[x0 + x, y0 + y] = c


def noise(i, base, dark, light, n=26):
    x0, y0 = tile(i)
    fill(i, base)
    for _ in range(n):
        x, y = random.randrange(T), random.randrange(T)
        px[x0 + x, y0 + y] = random.choice([dark, light])


def rect(i, x, y, w, h, c):
    x0, y0 = tile(i)
    for dy in range(h):
        for dx in range(w):
            px[x0 + x + dx, y0 + y + dy] = c


# 0 grass, 1 tuft, 2 flowers, 3 dark patch
noise(0, GRASS, GRASS_D, GRASS_L)
noise(1, GRASS, GRASS_D, GRASS_L)
x0, y0 = tile(1)
for gx, gh in [(3, 4), (7, 5), (11, 4)]:
    for dy in range(gh):
        px[x0 + gx, y0 + 12 - dy] = GRASS_D
    px[x0 + gx, y0 + 11 - gh] = GRASS_L
noise(2, GRASS, GRASS_D, GRASS_L, 18)
x0, y0 = tile(2)
for fx, fy, c in [(4, 5, (255, 255, 255)), (10, 8, (250, 220, 90)), (7, 11, (245, 150, 180))]:
    px[x0 + fx, y0 + fy] = c
    px[x0 + fx, y0 + fy + 1] = GRASS_D
noise(3, GRASS_D, (62, 112, 50), GRASS, 30)
# 4 dirt, 5 dirt pebbles
noise(4, DIRT, DIRT_D, (150, 122, 86), 30)
noise(5, DIRT, DIRT_D, (150, 122, 86), 22)
x0, y0 = tile(5)
for sx, sy in [(3, 4), (11, 9), (7, 12)]:
    px[x0 + sx, y0 + sy] = (170, 160, 150)
# 6 pine
noise(6, GRASS, GRASS_D, GRASS_L, 14)
rect(6, 7, 11, 2, 5, TRUNK)
for y, w in [(2, 4), (4, 6), (6, 8), (8, 10)]:
    rect(6, 8 - w // 2, y, w, 2, PINE)
rect(6, 5, 2, 4, 2, PINE_L)
# 7 oak
noise(7, GRASS, GRASS_D, GRASS_L, 14)
rect(7, 7, 10, 2, 6, TRUNK)
for (x, y, w, h, c) in [(4, 3, 8, 3, OAK), (3, 5, 10, 3, OAK), (5, 8, 6, 3, OAK),
                        (4, 3, 4, 2, OAK_L), (9, 8, 2, 3, OAK_D)]:
    rect(7, x, y, w, h, c)
# 8 birch
noise(8, GRASS, GRASS_D, GRASS_L, 14)
rect(8, 7, 6, 2, 10, BIRCH_T)
rect(8, 7, 8, 2, 1, (60, 50, 40))
rect(8, 7, 12, 2, 1, (60, 50, 40))
for (x, y, w, h) in [(4, 1, 8, 3), (3, 3, 10, 3)]:
    rect(8, x, y, w, h, LEAF_L)
rect(8, 4, 1, 8, 2, LEAF_L)
# 9 hedge
fill(9, HEDGE)
x0, y0 = tile(9)
for _ in range(40):
    x, y = random.randrange(T), random.randrange(T)
    px[x0 + x, y0 + y] = random.choice([HEDGE_L, (38, 100, 46)])
# 10 mushroom grass
noise(10, GRASS, GRASS_D, GRASS_L, 16)
rect(10, 7, 11, 2, 3, (235, 230, 220))
rect(10, 5, 6, 6, 3, (200, 60, 60))
px[tile(10)[0] + 6, tile(10)[1] + 5] = (255, 255, 255)
px[tile(10)[0] + 8, tile(10)[1] + 6] = (255, 255, 255)
# 11 clover
noise(11, GRASS, GRASS_D, GRASS_L, 16)
x0, y0 = tile(11)
for cx, cy in [(5, 7), (9, 7), (7, 5), (7, 9)]:
    px[x0 + cx, y0 + cy] = (52, 140, 70)
    px[x0 + cx, y0 + cy + 1] = (52, 140, 70)
# 12 campfire stone ring
noise(12, DIRT, DIRT_D, (150, 122, 86), 20)
for sx, sy in [(2, 2), (5, 1), (8, 1), (11, 2), (13, 5), (13, 8), (12, 11),
               (9, 13), (6, 13), (3, 11), (2, 8), (2, 5)]:
    rect(12, sx, sy, 2, 2, (150, 148, 145))
    px[tile(12)[0] + sx, tile(12)[1] + sy] = (200, 198, 195)
# 13 campfire burning
noise(13, (60, 50, 40), (45, 38, 30), (80, 66, 50), 24)
rect(13, 3, 11, 10, 2, (90, 60, 35))
rect(13, 4, 9, 8, 2, (70, 45, 28))
for (fx, fy, fw, fh, c) in [(6, 4, 4, 8, (230, 90, 30)), (7, 2, 2, 8, (250, 200, 80)),
                            (5, 6, 6, 4, (240, 140, 40))]:
    rect(13, fx, fy, fw, fh, c)
# 14 fallen log seat
noise(14, GRASS, GRASS_D, GRASS_L, 14)
rect(14, 1, 6, 14, 5, (122, 88, 58))
rect(14, 1, 6, 14, 1, (150, 114, 76))
rect(14, 1, 10, 14, 1, (90, 62, 40))
px[tile(14)[0] + 1, tile(14)[1] + 8] = (210, 190, 150)
px[tile(14)[0] + 14, tile(14)[1] + 8] = (210, 190, 150)
# 15 berry bush
noise(15, GRASS, GRASS_D, GRASS_L, 14)
for (bx, by, w, h) in [(3, 4, 10, 7), (5, 2, 6, 3)]:
    rect(15, bx, by, w, h, HEDGE)
rect(15, 3, 4, 4, 2, HEDGE_L)
for bx, by in [(5, 6), (9, 5), (7, 9), (11, 8)]:
    px[tile(15)[0] + bx, tile(15)[1] + by] = (200, 60, 70)

img.save('src/renderer/src/assets/tilesets/forest-tileset.png')
print('wrote forest-tileset.png', img.size)
