"""ascensor_blox: cabina ascensor Roblox + portal, Cuentos Blox 27dic. Frame0 legible."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import proplib
from sets import mat, plane

def build(rng, lk):
    k = proplib.Kit("ascensor_blox")
    plane("asc_floor", -60, -40, 60, 40, -0.05, mat("asc_floor", "#334155", 0.85))
    plane("asc_tile", -20, -12, 20, 14, 0.0, mat("asc_tile", "#e2e8f0", 0.6))
    # cabina abierta fondo y=-9: paredes laterales, fondo espejo, techo luz
    k.box((17, 0.6, 13), (0, -9, 6.5), "#94a3b8", bevel=0.1)          # fondo
    k.box((13, 0.3, 9), (0, -8.6, 6.2), "#bae6fd", emit=0.35, bevel=0.08)  # espejo
    for x in (-8.5, 8.5):
        k.box((0.6, 12, 13), (x, -3, 6.5), "#64748b", bevel=0.1)
        k.box((0.3, 10, 2.2), (x*0.96, -3, 11.2), "#facc15", emit=0.5)
    k.box((17.6, 12.6, 0.6), (0, -3, 13.2), "#475569", bevel=0.1)     # techo
    k.box((10, 6, 0.25), (0, -3, 12.85), "#fef9c3", emit=1.2)         # luz techo
    # puertas abiertas a los lados (frente cabina y=3)
    for x in (-6.2, 6.2):
        k.box((4.6, 0.45, 11), (x, 3.0, 5.5), "#cbd5e1", bevel=0.08)
        k.box((0.5, 0.55, 8), (x - (2.0 if x<0 else -2.0), 3.0, 5.0), "#f59e0b", emit=0.4)
    k.box((17.6, 0.6, 2.2), (0, 3.0, 12.1), "#475569", bevel=0.08)    # dintel
    # indicador piso flecha + numero luminoso (cajas)
    k.box((4.4, 0.35, 1.5), (0, 3.35, 12.1), "#111827", bevel=0.05)
    for i, c in enumerate(("#ef4444","#f59e0b","#22c55e")):
        k.sphere(0.42, (-1.3 + i*1.3, 3.6, 12.1), c, emit=0.9)
    # panel botones derecha con botones colores
    k.box((1.7, 0.35, 5.2), (7.9, 1.2, 5.6), "#1e293b", bevel=0.06)
    cols=("#ef4444","#f59e0b","#facc15","#22c55e","#38bdf8","#a78bfa")
    for i,c in enumerate(cols):
        k.cyl(0.34, 0.22, (7.55 + (i%2)*0.7, 1.45, 7.4 - (i//2)*1.25), c, rot=(90,0,0), emit=0.7)
    # pasamanos fondo y laterales
    k.cyl(0.16, 14, (0, -8.0, 4.6), "#f59e0b", rot=(0,90,0), rough=0.3)
    for x in (-7.8, 7.8):
        k.cyl(0.16, 10, (x, -3, 4.6), "#f59e0b", rot=(90,0,0), rough=0.3)
    # portal fuera: plantas, buzon, caja tesoro, alfombra
    k.box((13, 5.5, 0.12), (0, 7.5, 0.06), "#dc2626", bevel=0.03)
    for x in (-11.5, 11.5):
        k.cyl(1.15, 1.6, (x, 5.5, 0.8), "#b45309", r2=0.85)
        k.sphere(1.7, (x, 5.5, 3.1), "#22c55e")
        k.sphere(1.2, (x+0.8, 5.5, 4.2), "#16a34a")
    k.box((3.2, 1.0, 4.4), (-12.5, -2, 2.2), "#2563eb", bevel=0.08)   # buzones
    for dz in (1.2, 2.4, 3.6):
        k.box((2.6, 0.2, 0.28), (-12.5, -1.4, dz), "#facc15", emit=0.4)
    k.box((2.6, 2.0, 1.7), (5.6, 6.8, 0.85), "#b45309", bevel=0.08)    # caja
    k.box((2.8, 2.2, 0.35), (5.6, 6.8, 1.85), "#92400e", bevel=0.05)
    k.sphere(0.45, (5.6, 5.7, 1.2), "#facc15", emit=0.7)
