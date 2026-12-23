"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useGravity } from "./gravity";
import { HERO_OBJECTS } from "./hero-objects";
import { ObjectSprite } from "./object-sprite";
import type { WeightlessScene } from "./scene";

/** The model fills 86 % of its picture's frame (`scripts/render-objects.mjs`). */
const PICTURE_FILL = 0.86;

/**
 * The hero's floating objects. Pictures show at once; when the page has loaded and the browser is
 * idle, the 3D scene is downloaded and takes their place. With data saving on, or without WebGL,
 * the pictures simply stay. The objects have their own area, so they never cover the text. Decoration for sighted visitors: nothing here is needed to shop.
 */
export function HeroScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<WeightlessScene | null>(null);
  const [live, setLive] = useState(false);
  const gravity = useGravity();
  const latestGravity = useRef(gravity);

  useEffect(() => {
    latestGravity.current = gravity;
    scene.current?.setGravity(gravity);
  }, [gravity]);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (connection?.saveData) return;
    let cancelled = false;
    const start = async () => {
      try {
        const { startScene } = await import("./scene");
        if (cancelled || canvas.current === null) return;
        scene.current = startScene(canvas.current, HERO_OBJECTS, latestGravity.current);
        setLive(true);
      } catch {
        // No WebGL or the download failed: the pictures stay.
      }
    };
    const whenIdle = () => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 2000 });
      else setTimeout(start, 200);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", whenIdle);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-44 md:top-0 md:left-[45%] md:h-auto"
    >
      <div className={cn("absolute inset-0", live && "invisible")}>
        {HERO_OBJECTS.map(({ kind, desktop, phone }) => (
          <div key={kind}>
            {[phone, desktop].map((place, index) =>
              place === null ? null : (
                <div
                  key={index === 0 ? "phone" : "desktop"}
                  className={cn(
                    "absolute -translate-1/2",
                    index === 0 ? "md:hidden" : "hidden md:block",
                  )}
                  style={{
                    left: `${place.x}%`,
                    top: `${place.y}%`,
                    width: place.size / PICTURE_FILL,
                  }}
                >
                  <ObjectSprite kind={kind} eager={index === 0} className="h-auto w-full" />
                </div>
              ),
            )}
          </div>
        ))}
      </div>
      <canvas
        ref={canvas}
        className={cn(
          "absolute inset-0 size-full touch-pan-y transition-opacity duration-300",
          live ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
