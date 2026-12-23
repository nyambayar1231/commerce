import {
  Box3,
  CanvasTexture,
  Euler,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import type { FloatingObject } from "./hero-objects";
import { lightScene } from "./lighting";
import { buildModel, SPINNING_PART } from "./models";

// The live scene: every object is a circle in a small 2D physics world (pixels, y up, origin in the
// middle of the canvas) that carries a 3D model. No physics library: a few bodies need a spring, a
// floor, walls and circle-to-circle bounces.

const GRAVITY = 2600;
const MAX_SPEED = 2400;
const FOV = 24;
/** The pose of the pictures in `objects/`, so the live model replaces its picture unnoticed. */
const POSE = new Euler(0.38, -0.55, 0.16);
const STANDING = new Euler(0.14, -0.42, 0);

interface Body {
  model: Group;
  spinning: Object3D | undefined;
  shadow: Mesh<PlaneGeometry, MeshBasicMaterial>;
  object: FloatingObject;
  size: number;
  radius: number;
  halfHeight: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: Vector3;
  phase: number;
}

export interface WeightlessScene {
  setGravity: (on: boolean) => void;
  dispose: () => void;
}

function shadowTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context !== null) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(24,18,37,0.6)");
    gradient.addColorStop(1, "rgba(24,18,37,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(canvas);
}

/** Starts the scene on `canvas`. Throws when the browser has no WebGL; the pictures then stay. */
export function startScene(
  canvas: HTMLCanvasElement,
  objects: readonly FloatingObject[],
  initialGravity: boolean,
): WeightlessScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const scene = new Scene();
  lightScene(renderer, scene);
  const camera = new PerspectiveCamera(FOV, 1, 1, 20000);
  const texture = shadowTexture();

  let gravity = initialGravity;
  let width = 1;
  let height = 1;
  let held: { body: Body; x: number; y: number; pointer: number } | null = null;

  const bodies: Body[] = objects.map((object, index) => {
    const inner = buildModel(object.kind);
    const spinning = inner.getObjectByName(SPINNING_PART);
    inner.rotation.copy(POSE);
    const posed = new Box3().setFromObject(inner).getSize(new Vector3());
    inner.rotation.copy(STANDING);
    const standing = new Box3().setFromObject(inner);
    const standingSize = standing.getSize(new Vector3());
    inner.rotation.set(0, 0, 0);
    inner.position.sub(new Box3().setFromObject(inner).getCenter(new Vector3()));
    const model = new Group();
    model.add(inner);
    model.quaternion.setFromEuler(POSE);
    scene.add(model);
    const shadow = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    );
    scene.add(shadow);
    const longest = Math.max(posed.x, posed.y);
    return {
      model,
      spinning,
      shadow,
      object,
      size: 1,
      // Fractions of the size; `resize` turns them into pixels.
      radius: (Math.min(posed.x, posed.y) / longest + 1) / 4.2,
      halfHeight: standingSize.y / longest / 2,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      turn: new Vector3(),
      phase: index * 1.7,
      longest,
    } as Body & { longest: number };
  });

  const home = (body: Body) => {
    const place = width < 768 ? body.object.phone : body.object.desktop;
    return place === null
      ? null
      : {
          x: (place.x / 100 - 0.5) * width,
          y: (0.5 - place.y / 100) * height,
          size: place.size,
        };
  };

  let placed = false;
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    width = box.width;
    height = box.height;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = height / 2 / Math.tan(MathUtils.degToRad(FOV / 2));
    camera.updateProjectionMatrix();
    for (const body of bodies) {
      const place = home(body);
      body.model.visible = body.shadow.visible = place !== null;
      if (place === null) continue;
      body.size = place.size;
      const { longest } = body as Body & { longest: number };
      body.model.scale.setScalar(place.size / longest);
      if (!placed) {
        body.x = place.x;
        body.y = gravity ? -height / 2 + body.halfHeight * body.size : place.y;
      }
    }
    placed = true;
  };

  const target = new Quaternion();
  const error = new Quaternion();
  const euler = new Euler();
  const step = (dt: number, time: number) => {
    const active = bodies.filter((body) => body.model.visible);
    for (const body of active) {
      const place = home(body);
      if (place === null) continue;
      const radius = body.radius * body.size;
      if (held?.body === body) {
        body.vx = MathUtils.clamp((held.x - body.x) * 18, -MAX_SPEED, MAX_SPEED);
        body.vy = MathUtils.clamp((held.y - body.y) * 18, -MAX_SPEED, MAX_SPEED);
        body.turn.x -= body.vy * dt * 0.02;
        body.turn.y += body.vx * dt * 0.02;
      } else if (gravity) {
        body.vy -= GRAVITY * dt;
      } else {
        body.vx += ((place.x - body.x) * 1.6 + Math.sin(time * 0.5 + body.phase) * 14) * dt;
        body.vy += ((place.y - body.y) * 1.6 + Math.cos(time * 0.6 + body.phase) * 18) * dt;
        const drag = Math.exp(-0.7 * dt);
        body.vx *= drag;
        body.vy *= drag;
      }
      body.x += body.vx * dt;
      body.y += body.vy * dt;

      const wall = width / 2 - radius - (gravity ? width * 0.03 : 0);
      if (Math.abs(body.x) > wall) {
        body.x = Math.sign(body.x) * wall;
        body.vx *= -0.6;
        body.turn.z += body.vy * 0.002;
      }
      const floor = -height / 2 + (gravity ? body.halfHeight * body.size : body.size * 0.52);
      if (body.y < floor) {
        body.y = floor;
        if (body.vy < -120)
          body.turn.z += MathUtils.clamp(body.vx * 0.006 + body.vy * 0.0008, -3, 3);
        body.vy = Math.abs(body.vy) < 90 ? 0 : -body.vy * 0.42;
        if (gravity) body.vx *= Math.exp(-6 * dt);
      }
      const ceiling = height / 2 - body.size * 0.52;
      if (body.y > ceiling) {
        body.y = ceiling;
        body.vy *= -0.6;
      }

      // Turn towards the pose: loosely while floating, firmly once gravity is on.
      if (gravity) target.setFromEuler(STANDING);
      else {
        euler.set(
          POSE.x + Math.sin(time * 0.42 + body.phase) * 0.28,
          POSE.y + Math.sin(time * 0.31 + body.phase * 2) * 0.55,
          POSE.z + Math.cos(time * 0.37 + body.phase) * 0.22,
        );
        target.setFromEuler(euler);
      }
      error.copy(body.model.quaternion).invert().premultiply(target);
      if (error.w < 0) error.set(-error.x, -error.y, -error.z, -error.w);
      const stiffness = gravity ? 60 : 3;
      body.turn.x += error.x * 2 * stiffness * dt;
      body.turn.y += error.y * 2 * stiffness * dt;
      body.turn.z += error.z * 2 * stiffness * dt;
      body.turn.multiplyScalar(Math.exp(-(gravity ? 8 : 1.4) * dt));
      const angle = body.turn.length() * dt;
      if (angle > 0) {
        error.setFromAxisAngle(body.turn.clone().normalize(), angle);
        body.model.quaternion.premultiply(error).normalize();
      }
      if (body.spinning !== undefined) body.spinning.rotation.z += dt * (gravity ? 0 : 5);
    }

    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i] as Body;
        const b = active[j] as Body;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 1;
        const overlap = (a.radius * a.size + b.radius * b.size) * 0.94 - distance;
        if (overlap <= 0) continue;
        const nx = dx / distance;
        const ny = dy / distance;
        a.x -= (nx * overlap) / 2;
        a.y -= (ny * overlap) / 2;
        b.x += (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;
        const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (closing >= 0) continue;
        const push = closing * (gravity ? 0.6 : 0.85);
        a.vx += push * nx;
        a.vy += push * ny;
        b.vx -= push * nx;
        b.vy -= push * ny;
        a.turn.z -= push * 0.002;
        b.turn.z += push * 0.002;
      }
    }
  };

  const draw = () => {
    for (const body of bodies) {
      body.model.position.set(body.x, body.y, 0);
      const lift = body.y + height / 2 - body.halfHeight * body.size;
      const near = gravity ? MathUtils.clamp(1 - lift / 320, 0, 1) : 0;
      body.shadow.position.set(body.x, -height / 2 + 6, -body.size / 2);
      body.shadow.scale.set(body.size * 1.15, 20, 1);
      body.shadow.material.opacity = near;
    }
    renderer.render(scene, camera);
  };

  let frame = 0;
  let last = 0;
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    step(dt / 2, now / 1000);
    step(dt / 2, now / 1000);
    draw();
    frame = requestAnimationFrame(loop);
  };
  let onScreen = true;
  const run = () => {
    const shouldRun = onScreen && !document.hidden;
    if (shouldRun && frame === 0) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    } else if (!shouldRun && frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const point = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left - width / 2, y: height / 2 - (event.clientY - box.top) };
  };
  const under = (x: number, y: number) =>
    bodies.find(
      (body) => body.model.visible && Math.hypot(body.x - x, body.y - y) < body.size * 0.5,
    );
  const onDown = (event: PointerEvent) => {
    const at = point(event);
    const body = under(at.x, at.y);
    if (body === undefined) return;
    held = { body, ...at, pointer: event.pointerId };
    // A tap alone already sets the object spinning.
    body.turn.y += 7;
    body.turn.x += 2;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const onMove = (event: PointerEvent) => {
    const at = point(event);
    if (held !== null && held.pointer === event.pointerId) {
      held.x = at.x;
      held.y = at.y;
    } else if (event.pointerType === "mouse") {
      canvas.style.cursor = under(at.x, at.y) === undefined ? "" : "grab";
    }
  };
  const onUp = () => {
    held = null;
    canvas.style.cursor = "";
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  document.addEventListener("visibilitychange", run);
  const sizes = new ResizeObserver(() => {
    resize();
    draw();
  });
  sizes.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    run();
  });
  visibility.observe(canvas);
  resize();
  draw();
  run();

  return {
    setGravity(on) {
      gravity = on;
      for (const body of bodies) {
        if (on) {
          body.turn.z += Math.sin(body.phase * 5) * 4;
        } else {
          // Let go of the floor with a small, uneven push.
          body.vy += 220 + (body.phase % 2) * 160;
          body.turn.y += 2;
        }
      }
    },
    dispose() {
      if (frame !== 0) cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", run);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      scene.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose();
          for (const material of [node.material].flat()) material.dispose();
        }
      });
      scene.environment?.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
