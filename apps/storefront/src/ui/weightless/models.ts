import {
  BoxGeometry,
  type BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ObjectKind } from "./kinds";

// The household objects, drawn in code (no model files to download or license). Each one is about
// two units tall and centred on its origin. The home page's scene uses them live; the pictures in
// `objects/*.webp` are the same models rendered once by `scripts/render-objects.mjs`.

type Triple = [number, number, number];

const WHITE = 0xf6f4ef;
const INK = 0x1a1715;
const VIOLET = 0x6c47f5;
const LILAC = 0xb9a5ff;
const PINK = 0xff4bc1;
const YELLOW = 0xfabd01;

const enamel = (color: number) =>
  new MeshStandardMaterial({ color, roughness: 0.22, metalness: 0.05, side: DoubleSide });
const rubber = () => new MeshStandardMaterial({ color: INK, roughness: 0.55, metalness: 0.1 });
const steel = () => new MeshStandardMaterial({ color: 0xd7dde2, roughness: 0.16, metalness: 0.95 });
const glow = (color: number) =>
  new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, roughness: 0.4 });
const glass = (color = 0x2a3550) =>
  new MeshStandardMaterial({ color, roughness: 0.05, metalness: 0.6 });

function part(
  geometry: BufferGeometry,
  material: MeshStandardMaterial,
  position: Triple = [0, 0, 0],
  rotation: Triple = [0, 0, 0],
): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  return mesh;
}

const lathe = (points: [number, number][]) =>
  new LatheGeometry(
    points.map(([x, y]) => new Vector2(x, y)),
    56,
  );
const cylinder = (top: number, bottom: number, height: number) =>
  new CylinderGeometry(top, bottom, height, 48);
const box = (w: number, h: number, d: number, r = 0.14) => new RoundedBoxGeometry(w, h, d, 5, r);
const tube = (points: Triple[], radius: number) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 48, radius, 14);
const ring = (radius: number, thickness: number, arc = Math.PI * 2) =>
  new TorusGeometry(radius, thickness, 16, 56, arc);
const FRONT: Triple = [Math.PI / 2, 0, 0];

function group(...parts: (Mesh | Group)[]): Group {
  const g = new Group();
  g.add(...parts);
  return g;
}

/** The name of a part that turns on its own axis in the live scene (the fan's blades). */
export const SPINNING_PART = "spinning";

const BUILDERS: Record<ObjectKind, () => Group> = {
  kettle: () =>
    group(
      part(
        lathe([
          [0, -0.8],
          [0.78, -0.8],
          [0.84, -0.68],
          [0.78, -0.1],
          [0.6, 0.45],
          [0.5, 0.58],
          [0, 0.62],
        ]),
        enamel(VIOLET),
      ),
      part(cylinder(0.86, 0.9, 0.16), rubber(), [0, -0.9, 0]),
      part(cylinder(0.46, 0.5, 0.08), steel(), [0, 0.62, 0]),
      part(new SphereGeometry(0.13, 24, 16), rubber(), [0, 0.76, 0]),
      part(cylinder(0.1, 0.21, 0.62), enamel(VIOLET), [-0.82, 0.22, 0], [0, 0, 0.75]),
      part(
        tube(
          [
            [0.5, 0.46, 0],
            [1.02, 0.5, 0],
            [1.16, 0, 0],
            [0.96, -0.5, 0],
            [0.78, -0.52, 0],
          ],
          0.09,
        ),
        rubber(),
      ),
    ),
  toaster: () =>
    group(
      part(box(2, 1.25, 1.05, 0.36), enamel(LILAC)),
      part(box(1.4, 0.06, 0.16, 0.02), rubber(), [0, 0.61, 0.2]),
      part(box(1.4, 0.06, 0.16, 0.02), rubber(), [0, 0.61, -0.2]),
      part(box(1.16, 0.8, 0.13, 0.06), enamel(0xd98b3d), [0, 0.72, 0.2]),
      part(box(1.16, 0.8, 0.13, 0.06), enamel(0xd98b3d), [0, 0.64, -0.2]),
      part(box(0.14, 0.12, 0.34, 0.05), rubber(), [1.06, 0.2, 0]),
      part(cylinder(0.17, 0.17, 0.1), steel(), [0.62, -0.2, 0.54], FRONT),
      part(box(1.7, 0.12, 0.85, 0.05), rubber(), [0, -0.66, 0]),
    ),
  pan: () =>
    group(
      part(
        lathe([
          [0, -0.34],
          [0.86, -0.34],
          [1, -0.2],
          [1.02, 0.34],
          [0.96, 0.34],
          [0.92, -0.16],
          [0, -0.22],
        ]),
        enamel(YELLOW),
      ),
      part(
        lathe([
          [1.05, 0.34],
          [0.98, 0.42],
          [0.5, 0.58],
          [0, 0.62],
        ]),
        enamel(YELLOW),
      ),
      part(new SphereGeometry(0.16, 24, 16), steel(), [0, 0.76, 0]),
      part(ring(0.22, 0.07, Math.PI), rubber(), [1.02, 0.14, 0], [Math.PI / 2, 0, -Math.PI / 2]),
      part(ring(0.22, 0.07, Math.PI), rubber(), [-1.02, 0.14, 0], [Math.PI / 2, 0, Math.PI / 2]),
    ),
  washer: () =>
    group(
      part(box(1.6, 1.95, 1.4, 0.16), enamel(WHITE)),
      part(ring(0.56, 0.1), steel(), [0, -0.14, 0.71]),
      part(cylinder(0.52, 0.52, 0.08), glass(VIOLET), [0, -0.14, 0.71], FRONT),
      part(box(1.36, 0.24, 0.06, 0.03), rubber(), [0, 0.74, 0.7]),
      part(cylinder(0.11, 0.11, 0.1), enamel(PINK), [0.48, 0.74, 0.74], FRONT),
      part(box(0.42, 0.07, 0.04, 0.02), glow(0xc6f36b), [-0.36, 0.74, 0.74]),
    ),
  vacuum: () =>
    group(
      part(new CapsuleGeometry(0.4, 0.55, 12, 32), enamel(VIOLET), [0, 0.42, 0]),
      part(cylinder(0.33, 0.33, 0.5), glass(), [0, 0.42, 0.24], [0.25, 0, 0]),
      part(ring(0.3, 0.08, Math.PI * 1.1), rubber(), [0.32, 0.92, 0], [0, 0, -1.1]),
      part(cylinder(0.08, 0.08, 1.1), steel(), [0, -0.5, 0]),
      part(box(1.15, 0.2, 0.42, 0.09), rubber(), [0, -1.06, 0.1]),
      part(box(0.9, 0.05, 0.05, 0.02), enamel(PINK), [0, -1.04, 0.32]),
    ),
  lamp: () =>
    group(
      part(cylinder(0.62, 0.68, 0.14), rubber(), [0, -0.98, 0]),
      part(
        tube(
          [
            [0, -0.95, 0],
            [0, -0.2, 0],
            [0.02, 0.35, 0],
          ],
          0.06,
        ),
        steel(),
      ),
      part(
        lathe([
          [0.9, 0.08],
          [0.42, 0.88],
          [0.24, 0.95],
          [0, 0.95],
        ]),
        enamel(WHITE),
      ),
      part(new SphereGeometry(0.3, 32, 24), glow(0xfff0b8), [0, 0.28, 0]),
    ),
  mug: () =>
    group(
      part(
        lathe([
          [0, -0.75],
          [0.6, -0.75],
          [0.7, -0.62],
          [0.74, 0.75],
          [0.66, 0.75],
          [0.62, -0.55],
          [0, -0.6],
        ]),
        enamel(WHITE),
      ),
      part(cylinder(0.65, 0.65, 0.04), enamel(0x5b2d17), [0, 0.52, 0]),
      part(ring(0.36, 0.1, Math.PI), enamel(WHITE), [0.7, 0, 0], [0, 0, -Math.PI / 2]),
      part(cylinder(0.735, 0.72, 0.26), enamel(VIOLET), [0, -0.12, 0]),
    ),
  bowl: () =>
    group(
      part(
        lathe([
          [0, -0.45],
          [0.42, -0.45],
          [0.48, -0.34],
          [0.86, 0],
          [1.06, 0.5],
          [1, 0.5],
          [0.8, 0.06],
          [0, -0.26],
        ]),
        enamel(LILAC),
      ),
      part(cylinder(0.46, 0.4, 0.12), enamel(WHITE), [0, -0.48, 0]),
    ),
  fan: () => {
    const blades = [0, 1, 2, 3].map((i) =>
      part(
        new SphereGeometry(0.34, 24, 16).scale(1, 0.52, 0.12),
        enamel(VIOLET),
        [Math.cos((i * Math.PI) / 2) * 0.36, Math.sin((i * Math.PI) / 2) * 0.36, 0],
        [0.35, 0, (i * Math.PI) / 2],
      ),
    );
    const spinning = group(...blades);
    spinning.name = SPINNING_PART;
    spinning.position.set(0, 0.34, 0.02);
    return group(
      part(ring(0.8, 0.05), steel(), [0, 0.34, 0.16]),
      part(ring(0.8, 0.05), steel(), [0, 0.34, -0.16]),
      part(ring(0.52, 0.02), steel(), [0, 0.34, 0.2]),
      spinning,
      part(new SphereGeometry(0.17, 24, 16), enamel(PINK), [0, 0.34, 0.12]),
      part(cylinder(0.08, 0.08, 0.6), steel(), [0, -0.68, -0.05]),
      part(cylinder(0.5, 0.58, 0.13), rubber(), [0, -1, 0]),
    );
  },
  microwave: () =>
    group(
      part(box(2.2, 1.25, 1.2, 0.14), enamel(WHITE)),
      part(box(1.4, 0.92, 0.06, 0.05), glass(0x1b2238), [-0.26, 0, 0.6]),
      part(box(0.07, 0.8, 0.09, 0.03), steel(), [0.52, 0, 0.66]),
      part(box(0.32, 0.16, 0.04, 0.02), glow(0xc6f36b), [0.82, 0.36, 0.6]),
      part(cylinder(0.14, 0.14, 0.12), rubber(), [0.82, 0.02, 0.62], FRONT),
      part(cylinder(0.14, 0.14, 0.12), enamel(PINK), [0.82, -0.34, 0.62], FRONT),
    ),
  fridge: () =>
    group(
      part(box(1.15, 2.2, 1.05, 0.2), enamel(LILAC)),
      part(box(1.17, 0.03, 1.02, 0.01), rubber(), [0, 0.36, 0.03]),
      part(box(0.08, 0.36, 0.1, 0.04), steel(), [-0.4, 0.68, 0.56]),
      part(box(0.08, 0.66, 0.1, 0.04), steel(), [-0.4, -0.16, 0.56]),
    ),
  cooker: () =>
    group(
      part(
        lathe([
          [0, -0.75],
          [0.78, -0.75],
          [0.94, -0.55],
          [0.98, 0.2],
          [0.9, 0.5],
          [0.55, 0.72],
          [0, 0.78],
        ]),
        enamel(WHITE),
      ),
      part(ring(0.975, 0.03), rubber(), [0, 0.2, 0], FRONT),
      part(box(0.6, 0.46, 0.16, 0.08), rubber(), [0, -0.24, 0.92]),
      part(box(0.36, 0.13, 0.05, 0.02), glow(0xc6f36b), [0, -0.15, 1]),
      part(cylinder(0.06, 0.06, 0.06), enamel(PINK), [0, -0.35, 1], FRONT),
      part(
        tube(
          [
            [-0.92, 0.3, 0],
            [-0.6, 0.98, 0],
            [0.6, 0.98, 0],
            [0.92, 0.3, 0],
          ],
          0.07,
        ),
        steel(),
      ),
    ),
  clock: () =>
    group(
      part(cylinder(0.95, 0.95, 0.26), enamel(YELLOW), [0, 0, 0], FRONT),
      part(cylinder(0.8, 0.8, 0.03), enamel(WHITE), [0, 0, 0.13], FRONT),
      part(box(0.09, 0.5, 0.04, 0.02), rubber(), [0, 0.2, 0.17]),
      part(box(0.07, 0.62, 0.04, 0.02), rubber(), [0.24, -0.16, 0.17], [0, 0, 0.98]),
      part(cylinder(0.08, 0.08, 0.08), enamel(PINK), [0, 0, 0.18], FRONT),
    ),
  box: () =>
    group(
      part(new BoxGeometry(1.6, 1.3, 1.4), enamel(WHITE)),
      part(new BoxGeometry(0.3, 1.31, 1.41), enamel(PINK)),
      part(new BoxGeometry(0.42, 0.3, 0.02), enamel(INK), [0.5, -0.34, 0.71]),
      part(new ConeGeometry(0.1, 0.16, 3), enamel(INK), [-0.5, -0.3, 0.72]),
    ),
};

/** A fresh copy of one object's model. */
export function buildModel(kind: ObjectKind): Group {
  return BUILDERS[kind]();
}
