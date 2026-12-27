"""pueblo_balanza: pueblo normal + balanza de plaza a escala normal (Cuentos Blox sin gigantes).
Frame 0: balanza legible detras de los protagonistas, platillo de oro vs platillo vacio."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import proplib
from pueblo_common import build_town


def build(rng, lk):
    k = proplib.Kit("pueblo_balanza")
    build_town(k, rng)
    gold, dark = "#f5b301", "#92400e"
    # balanza de plaza (normal): pedestal, pilar, brazo inclinado, platillos
    y = -13.5
    k.cyl(3.2, 1.2, (0, y, 0.6), "#cbd5e1", r2=2.6)
    k.cyl(0.85, 9.5, (0, y, 5.9), gold, r2=0.6, rough=0.3, emit=0.12)
    k.sphere(1.15, (0, y, 11.3), gold, rough=0.25, emit=0.25)
    k.box((0.4, 0.4, 3.6), (0, y + 0.9, 9.6), "#e11d2e", rot=(0, 20, 0))  # fiel
    k.box((17, 0.7, 0.7), (0, y, 10.6), gold, rot=(0, 7, 0), rough=0.3)
    for sx, pan_z, rich in ((-1, 6.9, True), (1, 5.3, False)):
        px = sx * 6.3
        top_z = 10.6 - sx * 1.15
        for dx, dy in ((-2.4, 0), (2.4, 0), (0, -2.4), (0, 2.4)):
            length = top_z - (pan_z + 0.6)
            k.cyl(0.09, length, (px + dx / 2, y + dy / 2, (top_z + pan_z + 0.6) / 2),
                  dark, rot=(dy * 5, -dx * 5, 0))
        k.cyl(3.4, 0.8, (px, y, pan_z), gold if rich else "#b45309",
              r2=2.5, rough=0.3, emit=0.18 if rich else 0)
        if rich:  # monedas de oro amontonadas
            for i in range(9):
                k.cyl(0.85, 0.3, (px + rng.uniform(-1.8, 1.8),
                                  y + rng.uniform(-1.8, 1.8), pan_z + 0.7 + i * 0.16),
                      gold, rough=0.25, emit=0.3)
        else:  # platillo pobre: un pan y una manzana
            k.sphere(0.8, (px - 0.7, y, pan_z + 0.8), "#d97706", scale=(1.3, 1, 0.75))
            k.sphere(0.55, (px + 1.0, y + 0.5, pan_z + 0.85), "#e11d2e")
