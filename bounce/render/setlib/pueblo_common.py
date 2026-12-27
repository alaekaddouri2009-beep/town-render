"""pueblo_common: pueblo Roblox NORMAL (sin gigantes) pa' Cuentos Blox 27 dic.
Plaza con casas de colores a escala de personaje, puestos de mercado, arboles,
farolas y fondo de casas; el heroe (balanza de plaza / torre-campana) va en
pueblo_balanza.py / pueblo_campana.py, a escala normal de plaza.
Escenario libre: x -12..12, y -6..6 (actores en y~0.5 mirando a +y)."""
import math
import proplib
from sets import mat, plane

ROOFS = ("#e11d2e", "#2563eb", "#facc15", "#f472b6", "#22c55e", "#f97316")
WALLS = ("#fff7e0", "#ffe4e6", "#dbeafe", "#fef3c7", "#dcfce7", "#ffedd5")


def house(k, x, y, w=10.0, d=8.0, h=7.5, roof="#e11d2e", wall="#fff7e0", yaw=0):
    # cuerpo + tejado piramide + puerta + ventanas brillantes (frente +y)
    k.box((w, d, h), (x, y, h / 2), wall, rot=(0, 0, yaw), bevel=0.12)
    k.cyl(w * 0.72, h * 0.42, (x, y, h + h * 0.21), roof, r2=0.2, sides=4,
          rot=(0, 0, 45 + yaw))
    fy = y + d / 2
    k.box((1.8, 0.25, 3.2), (x, fy + 0.1, 1.6), "#7c4a21", bevel=0.05)
    for dx in (-w * 0.3, w * 0.3):
        for z in (2.6, h - 1.6):
            k.box((1.7, 0.22, 1.7), (x + dx, fy + 0.1, z), "#fde68a",
                  emit=0.55, bevel=0.04)
            k.box((1.9, 0.18, 0.25), (x + dx, fy + 0.12, z), "#ffffff", bevel=0.02)


def tree(k, x, y, s=1.0):
    k.cyl(0.55 * s, 3.4 * s, (x, y, 1.7 * s), "#7c4a21")
    k.sphere(2.6 * s, (x, y, 5.2 * s), "#22c55e")
    k.sphere(1.9 * s, (x + 1.4 * s, y, 4.2 * s), "#16a34a")
    k.sphere(1.7 * s, (x - 1.4 * s, y, 4.4 * s), "#4ade80")
    for dx, dz in ((-1.2, 5.6), (1.0, 6.0), (0.2, 4.6)):
        k.sphere(0.34 * s, (x + dx * s, y + 1.9 * s, dz * s), "#e11d2e")


def lamp(k, x, y):
    k.cyl(0.22, 6.4, (x, y, 3.2), "#334155")
    k.sphere(0.75, (x, y, 6.9), "#fef08a", emit=0.8)
    k.cyl(1.0, 0.5, (x, y, 7.7), "#1e293b", r2=0.25)


def stall(k, x, y, awn="#e11d2e"):
    k.box((6.4, 3.2, 2.2), (x, y, 1.1), "#b45309", bevel=0.08)
    for dx in (-2.9, 2.9):
        k.cyl(0.18, 5.2, (x + dx, y + 1.3, 2.6), "#7c4a21")
        k.cyl(0.18, 5.2, (x + dx, y - 1.3, 2.6), "#7c4a21")
    for i in range(5):  # toldo a rayas
        k.box((1.45, 4.4, 0.28), (x - 2.9 + i * 1.45, y, 5.5),
              awn if i % 2 == 0 else "#ffffff", rot=(14, 0, 0), bevel=0.04)
    for i, c in enumerate(("#f97316", "#e11d2e", "#facc15", "#22c55e")):
        k.sphere(0.55, (x - 2.2 + i * 1.45, y + 1.2, 2.6), c)
        k.sphere(0.5, (x - 1.5 + i * 1.45, y + 0.4, 2.55), c)


def build_town(k, rng, hero_gap=0):
    # suelo: plaza de piedra + hierba alrededor
    plane("pb_grass", -160, -160, 160, 160, -0.08, mat("pb_grass", "#4ade80", 0.9))
    plane("pb_plaza", -34, -30, 34, 22, 0.0, mat("pb_plaza", "#e7d8b8", 0.85))
    plane("pb_calle", -34, 3.2, 34, 8.5, 0.02, mat("pb_calle", "#c9b896", 0.85))
    # fila trasera de casas (deja hueco central si el heroe es la torre)
    xs = [-30, -18.5, 18.5, 30] if hero_gap else [-30, -18.5, -7, 7, 18.5, 30]
    for i, x in enumerate(xs):
        house(k, x, -24, w=10.5, d=8, h=7.5 + (i % 3) * 1.1,
              roof=ROOFS[i % len(ROOFS)], wall=WALLS[i % len(WALLS)])
    # segunda fila lejana, mas alta, pa' que el fondo llene el frame
    for i, x in enumerate((-36, -22, -8, 8, 22, 36)):
        house(k, x, -40, w=12, d=9, h=10 + (i % 2) * 2,
              roof=ROOFS[(i + 3) % len(ROOFS)], wall=WALLS[(i + 2) % len(WALLS)])
    # casas laterales
    house(k, -27, -9, w=10, d=8, h=8, roof="#2563eb", wall="#dbeafe")
    house(k, 27, -9, w=10, d=8, h=8.6, roof="#f472b6", wall="#ffe4e6")
    # puestos de mercado a los lados del escenario
    stall(k, -16.5, -3.5, "#e11d2e")
    stall(k, 16.5, -3.5, "#2563eb")
    # arboles y farolas
    for x, y, s in ((-13, -13, 1.1), (13, -13, 1.0), (-22, -16, 1.25),
                    (22, -16, 1.15), (-11, 6.5, 0.9), (11, 6.5, 0.9)):
        tree(k, x, y, s)
    for x in (-9.5, 9.5):
        lamp(k, x, -6.5)
    # fuente baja detras del escenario (no tapa actores)
    k.cyl(3.4, 1.0, (0, -17.5, 0.5), "#cbd5e1", r2=3.0)
    k.cyl(2.9, 0.35, (0, -17.5, 1.05), "#38bdf8", emit=0.25)
    k.cyl(0.45, 2.6, (0, -17.5, 1.8), "#94a3b8")
    k.sphere(0.8, (0, -17.5, 3.5), "#38bdf8", emit=0.3)
    # banderines de fiesta cruzando la plaza (color arriba, sin tapar caras)
    for y0, z0 in ((-16, 12.5), (-21, 14.0)):
        for i in range(13):
            x = -24 + i * 4
            z = z0 - 1.6 * (1 - (x / 24) ** 2)
            k.box((1.5, 0.12, 1.9), (x, y0, z), ROOFS[i % len(ROOFS)],
                  rot=(0, 0, (i % 3 - 1) * 8), bevel=0.03)
