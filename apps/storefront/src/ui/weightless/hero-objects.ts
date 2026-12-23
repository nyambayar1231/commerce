import type { ObjectKind } from "./kinds";

/** Where an object floats: its centre in percent of the hero, and its size in pixels. */
interface Place {
  x: number;
  y: number;
  size: number;
}

export interface FloatingObject {
  kind: ObjectKind;
  desktop: Place;
  /** `null` leaves the object out on phones. */
  phone: Place | null;
}

/** The home hero's objects, in per cent of their own area: beside the text, or under it on phones. */
export const HERO_OBJECTS: readonly FloatingObject[] = [
  { kind: "washer", desktop: { x: 74, y: 58, size: 220 }, phone: { x: 78, y: 52, size: 124 } },
  { kind: "kettle", desktop: { x: 38, y: 62, size: 170 }, phone: { x: 22, y: 56, size: 112 } },
  { kind: "toaster", desktop: { x: 48, y: 22, size: 130 }, phone: null },
  { kind: "mug", desktop: { x: 16, y: 78, size: 84 }, phone: { x: 50, y: 66, size: 62 } },
];
