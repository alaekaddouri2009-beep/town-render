"""pueblo_campana: pueblo normal + torre con campana a escala normal (Cuentos Blox sin gigantes).
Frame 0: torre-campana legible detras de los protagonistas, campana dorada en el arco."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import proplib
from pueblo_common import build_town, house


def build(rng, lk):
    k = proplib.Kit("pueblo_campana")
    build_town(k, rng, hero_gap=1)
    gold, dark = "#f5b301", "#92400e"
    # iglesia/torre normal en el centro trasero
    y = -20.0
    k.box((11, 9, 15), (0, y, 7.5), "#fff7e0", bevel=0.15)
    k.box((12, 10, 1.0), (0, y, 15.4), "#e11d2e", bevel=0.08)
    k.cyl(7.6, 5.5, (0, y, 18.6), "#2563eb", r2=0.3, sides=4, rot=(0, 0, 45))
    k.box((0.5, 0.5, 3.4), (0, y, 22.8), gold, emit=0.2)          # cruz
    k.box((2.0, 0.5, 0.5), (0, y, 23.4), gold, emit=0.2)
    fy = y + 4.5
    # arco de la campana (hueco oscuro + campana dorada visible)
    k.box((5.6, 0.4, 6.4), (0, fy + 0.15, 11.2), "#1e293b", bevel=0.1)
    k.cyl(0.3, 5.4, (0, fy + 0.7, 13.6), dark, rot=(0, 90, 0))    # viga
    k.cyl(1.9, 2.2, (0, fy + 0.7, 12.0), gold, r2=1.15, rough=0.28, emit=0.22)
    k.torus(1.95, 0.34, (0, fy + 0.7, 10.9), dark, rough=0.35)    # labio
    k.sphere(0.62, (0, fy + 0.7, 10.15), dark)                    # badajo
    k.cyl(0.09, 7.5, (1.9, fy + 0.8, 6.6), "#7c4a21")             # cuerda
    # reloj + puerta + ventanas
    k.cyl(1.7, 0.35, (0, fy + 0.25, 7.6), "#ffffff", rot=(90, 0, 0))
    k.box((0.22, 0.25, 1.3), (0, fy + 0.5, 7.95), "#111111")
    k.box((0.95, 0.25, 0.22), (0.4, fy + 0.5, 7.6), "#111111")
    k.box((3.0, 0.35, 4.6), (0, fy + 0.15, 2.3), "#7c4a21", bevel=0.06)
    for dx in (-3.6, 3.6):
        k.box((1.8, 0.3, 3.4), (dx, fy + 0.15, 4.6), "#fde68a", emit=0.55, bevel=0.05)
    # casas bajas pegadas a la torre
    house(k, -10.5, -21, w=8.5, d=8, h=6.5, roof="#facc15", wall="#fef3c7")
    house(k, 10.5, -21, w=8.5, d=8, h=6.5, roof="#22c55e", wall="#dcfce7")
