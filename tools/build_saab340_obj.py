#!/usr/bin/env python3
"""Generate the project's original, low-poly Saab 340B OBJ airframe."""

from math import cos, pi, sin
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1] / "assets" / "models"
obj = ["# Original SkyDeck Saab 340B exterior model; coordinates are metres.", "mtllib saab340.mtl"]
vertex_count = 0


def mesh(name, material, vertices, faces):
    global vertex_count
    obj.extend((f"o {name}", f"usemtl {material}"))
    for x, y, z in vertices:
        obj.append(f"v {x:.4f} {y:.4f} {z:.4f}")
    for face in faces:
        obj.append("f " + " ".join(str(vertex_count + i + 1) for i in face))
    vertex_count += len(vertices)


def fuselage(name, material, sections, center_x=0.0, sides=12):
    vertices = []
    for z, rx, ry, center_y in sections:
        for i in range(sides):
            angle = 2 * pi * i / sides
            vertices.append((center_x + rx * cos(angle), center_y + ry * sin(angle), z))
    faces = []
    for ring in range(len(sections) - 1):
        for i in range(sides):
            a = ring * sides + i
            b = ring * sides + (i + 1) % sides
            faces.append((a, a + sides, b + sides, b))
    for i in range(1, sides - 1):
        faces.append((0, i, i + 1))
        end = (len(sections) - 1) * sides
        faces.append((end, end + i + 1, end + i))
    mesh(name, material, vertices, faces)


def panel(name, material, stations, side=1):
    vertices = []
    faces = []
    for span, y, leading, chord, thickness in stations:
        x = span * side
        vertices.extend(
            (
                (x, y + thickness / 2, leading),
                (x, y + thickness / 2, leading + chord),
                (x, y - thickness / 2, leading),
                (x, y - thickness / 2, leading + chord),
            )
        )
    for i in range(len(stations) - 1):
        a, b = i * 4, (i + 1) * 4
        faces.extend(
            (
                (a, a + 1, b + 1, b),
                (a + 2, b + 2, b + 3, a + 3),
                (a, b, b + 2, a + 2),
                (a + 1, a + 3, b + 3, b + 1),
            )
        )
    faces.extend(((0, 2, 3, 1), (len(vertices) - 4, len(vertices) - 3, len(vertices) - 1, len(vertices) - 2)))
    if side < 0:
        faces = [tuple(reversed(face)) for face in faces]
    mesh(name, material, vertices, faces)


def vertical_tail():
    stations = ((2.65, -7.5, 2.8, 0.18), (4.25, -9.0, 2.1, 0.14), (7.0, -10.0, 0.9, 0.1))
    vertices = []
    faces = []
    for y, leading, chord, thickness in stations:
        vertices.extend(
            (
                (-thickness / 2, y, leading),
                (-thickness / 2, y, leading + chord),
                (thickness / 2, y, leading),
                (thickness / 2, y, leading + chord),
            )
        )
    for i in range(len(stations) - 1):
        a, b = i * 4, (i + 1) * 4
        faces.extend(((a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)))
    faces.extend(((0, 2, 3, 1), (len(vertices) - 4, len(vertices) - 3, len(vertices) - 1, len(vertices) - 2)))
    mesh("vstab_saab340", "paint", vertices, faces)


fuselage(
    "fuselage_saab340",
    "paint",
    (
        (10.2, 0.06, 0.08, 2.35),
        (9.6, 0.5, 0.48, 2.35),
        (8.0, 0.93, 0.83, 2.35),
        (5.0, 1.24, 1.12, 2.35),
        (0.0, 1.38, 1.27, 2.35),
        (-5.0, 1.31, 1.22, 2.35),
        (-7.7, 1.05, 0.98, 2.52),
        (-9.5, 0.57, 0.55, 2.76),
        (-10.35, 0.08, 0.12, 2.9),
    ),
)
panel("wing_right", "white", ((1.2, 2.6, 2.0, 3.7, 0.32), (6.8, 2.75, 1.05, 2.9, 0.28), (10.7, 3.0, -0.2, 1.55, 0.2)))
panel("wing_left", "white", ((1.2, 2.6, 2.0, 3.7, 0.32), (6.8, 2.75, 1.05, 2.9, 0.28), (10.7, 3.0, -0.2, 1.55, 0.2)), -1)
panel("horizontal_tail_right", "white", ((0.35, 5.05, -8.0, 2.8, 0.2), (4.5, 5.25, -9.5, 1.7, 0.14)))
panel("horizontal_tail_left", "white", ((0.35, 5.05, -8.0, 2.8, 0.2), (4.5, 5.25, -9.5, 1.7, 0.14)), -1)
vertical_tail()

for side, label in ((-1, "left"), (1, "right")):
    engine_x = side * 6.5
    fuselage(
        f"engnose_{label}",
        "white",
        ((3.5, 0.12, 0.12, 1.9), (3.0, 0.57, 0.52, 1.9), (1.7, 0.7, 0.64, 1.9), (-1.6, 0.67, 0.61, 1.9), (-2.35, 0.45, 0.42, 1.9), (-2.7, 0.18, 0.18, 1.9)),
        center_x=engine_x,
    )
    # A thin four-blade propeller disk sits ahead of each nacelle, normal to the nose axis.
    prop_vertices = []
    prop_faces = []
    for blade in range(4):
        angle = blade * pi / 2 + 0.16
        ux, uy = cos(angle), sin(angle)
        tx, ty = -uy, ux
        for radius, width in ((0.22, 0.1), (1.52, 0.17), (1.62, 0.07)):
            for across in (-1, 1):
                prop_vertices.append(
                    (
                        engine_x + ux * radius + tx * width * across,
                        1.9 + uy * radius + ty * width * across,
                        4.3 + (0.035 if across > 0 else -0.035),
                    )
                )
        base = blade * 6
        prop_faces.extend(((base, base + 2, base + 3, base + 1), (base + 2, base + 4, base + 5, base + 3)))
    mesh(f"propeller_{label}", "propeller", prop_vertices, prop_faces)

# Cabin windows follow both fuselage sides; the cockpit windshield is a separate dark panel.
window_vertices = []
window_faces = []
for z in [7.05 - i * 0.82 for i in range(18)]:
    for side in (-1, 1):
        x = side * 1.285
        start = len(window_vertices)
        window_vertices.extend(((x, 2.5, z - 0.15), (x, 2.82, z - 0.15), (x, 2.82, z + 0.15), (x, 2.5, z + 0.15)))
        window_faces.append((start, start + 1, start + 2, start + 3))
mesh("cabin_windows", "glass", window_vertices, window_faces)
mesh(
    "cockpit_glazing",
    "glass",
    ((-0.58, 2.72, 9.47), (0.0, 2.86, 9.73), (0.58, 2.72, 9.47), (-0.56, 2.28, 9.55), (0.56, 2.28, 9.55)),
    ((0, 1, 4, 3), (1, 2, 4)),
)

(ROOT / "saab340.obj").write_text("\n".join(obj) + "\n", encoding="ascii")
(ROOT / "saab340.mtl").write_text(
    """# Materials for the original SkyDeck Saab 340B OBJ.
newmtl paint
Ka 0.72 0.73 0.75
Kd 0.88 0.90 0.93
Ks 0.38 0.40 0.43
Ns 48

newmtl white
Ka 0.72 0.73 0.75
Kd 0.86 0.88 0.91
Ks 0.32 0.34 0.36
Ns 40

newmtl glass
Ka 0.02 0.04 0.06
Kd 0.025 0.09 0.14
Ks 0.82 0.90 0.96
Ns 120
d 0.92

newmtl propeller
Ka 0.08 0.09 0.10
Kd 0.12 0.13 0.15
Ks 0.34 0.36 0.38
Ns 48
""",
    encoding="ascii",
)
