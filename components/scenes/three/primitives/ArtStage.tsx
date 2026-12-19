"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  ShaderMaterial,
  type IUniform,
} from "three";
import type { PointerState } from "../registry";
import { fitFrame, type Frame } from "./Beaten";
import { setUniform, touch } from "./mutate";
import { along, type Route } from "./route";
import { SceneEffects } from "./SceneEffects";
import { smoothstep, STILL, useSceneTime } from "./Timeline";

/** Logical drawing space shared by the painted worlds: 1600 wide, feet on FLOOR. */
export const ART_FLOOR = 600;
const ART_WIDTH = 1600;
const DEFAULT_FRAME: Frame = [0, 130, ART_WIDTH, ART_FLOOR - 130];
const SAFE_WIDE = [0.1, 0.62] as const;
const SAFE_MOBILE = [0.08, 0.5] as const;
const PHONE_FLOOR = 0.52;
const PHONE_REACH = 300;
const PAINT_STEP = 1 / 30;
const BASE_HEIGHT = 576;

export interface ArtLook {
  fragment: string;
  /** Extra uniforms the fragment reads, beyond the shared ones. */
  uniforms?: Record<string, IUniform>;
  bloom?: number;
  threshold?: number;
  vignette?: number;
}

export interface ArtStageProps {
  look: ArtLook;
  /** Paints time `t` into the channel canvas in logical units. */
  paint: (g: CanvasRenderingContext2D, t: number) => void;
  period: number;
  mobile: boolean;
  effects: boolean;
  /** Stops the loop here and stays, for the hero. */
  hold?: number;
  frame?: Frame;
  safe?: readonly [number, number];
  /** CSS pixels kept clear below the ground line for the hero's title block. */
  reserve?: number;
  /** How far the scene has moved to the left, in logical units. */
  pan?: (t: number) => number;
  /** On phones, a closer view that travels along the scene. */
  route?: Route;
  pointer?: RefObject<PointerState>;
  /** Per-frame hook for a look's own uniforms. */
  onFrame?: (material: ShaderMaterial, t: number, fade: number) => void;
}

/**
 * A painted world: the scene is drawn as flat channels on a canvas each frame,
 * and the look's fragment shader turns those channels into its material.
 * Shared uniforms: uArt, uUnits, uFade, uLod, uFloor, uPan, uTime, uLamp, uEdge, uFine.
 */
export function ArtStage({
  look,
  paint,
  period,
  mobile,
  effects,
  hold,
  frame = DEFAULT_FRAME,
  safe = mobile ? SAFE_MOBILE : SAFE_WIDE,
  reserve,
  pan,
  route,
  pointer,
  onFrame,
}: ArtStageProps) {
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const limit = mobile ? 1024 : 1600;
  const ratio = Math.min(limit / Math.max(size.width * dpr, 1), 1) * dpr;
  const width = Math.max(2, Math.round(size.width * ratio));
  const height = Math.max(2, Math.round(size.height * ratio));

  const art = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { alpha: false })!;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.generateMipmaps = true;
    return { ctx, texture };
  }, [width, height]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 1.0, 1.0);
          }`,
        fragmentShader: look.fragment,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uArt: { value: art.texture },
          uUnits: { value: [1, 1] },
          uLamp: { value: [0.5, 0.8] },
          uEdge: { value: [0.001, 0.002] },
          uFade: { value: 0 },
          uLod: { value: 0 },
          uFloor: { value: 0.4 },
          uPan: { value: 0 },
          uTime: { value: 0 },
          uFine: { value: 1 },
          ...look.uniforms,
        },
      }),
    [art, look],
  );

  const floorAt = reserve
    ? Math.max(0.3, 1 - reserve / Math.max(size.height, 1))
    : safe[1];
  const top = safe[0];
  const closeScale = ((PHONE_FLOOR - top) * height) / PHONE_REACH;
  const travel =
    mobile && route !== undefined ? ART_WIDTH - width / closeScale : 0;
  const close = travel > 0;
  const fit = useMemo(
    () =>
      close
        ? {
            scale: closeScale,
            x: 0,
            y: PHONE_FLOOR * height - ART_FLOOR * closeScale,
          }
        : fitFrame(width, height, frame, [top, floorAt]),
    [close, closeScale, width, height, frame, top, floorAt],
  );

  useEffect(
    () => () => {
      art.texture.dispose();
      material.dispose();
    },
    [art, material],
  );

  const painted = useRef(-1);
  const lamp = useRef(0);

  useSceneTime((t) => {
    const p = hold === undefined ? t % period : Math.min(t, hold);
    const fade =
      hold === undefined
        ? smoothstep(0, 1.6, p) * (1 - smoothstep(period - 1.8, period, p))
        : smoothstep(0, 1.2, t);
    lamp.current += ((pointer?.current?.x ?? 0) * 0.12 - lamp.current) * 0.06;

    const unit = 900 * fit.scale;
    const moved = close && route ? along(route, p) * travel : pan ? pan(p) : 0;
    setUniform(material, "uFade", fade);
    setUniform(material, "uTime", t);
    setUniform(material, "uLod", Math.log2(height / BASE_HEIGHT));
    setUniform(
      material,
      "uFloor",
      1 - (fit.y + ART_FLOOR * fit.scale) / height,
    );
    setUniform(material, "uPan", moved / 900);
    setUniform(material, "uFine", smoothstep(0.5, 1.2, unit / 900));
    setPair(material, "uUnits", width / unit, height / unit);
    setPair(material, "uLamp", 0.5 + lamp.current, 0.8);
    setPair(
      material,
      "uEdge",
      (2 * fit.scale) / width,
      (2 * fit.scale) / height,
    );
    onFrame?.(material, p, fade);

    if (!STILL && painted.current >= 0 && t - painted.current < PAINT_STEP)
      return;
    painted.current = t;
    const g = art.ctx;
    clearArt(g, width, height);
    g.setTransform(
      fit.scale,
      0,
      0,
      fit.scale,
      fit.x - moved * fit.scale,
      fit.y,
    );
    paint(g, p);
    touch(art.texture);
  });

  return (
    <>
      <mesh material={material} frustumCulled={false} renderOrder={-10}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      {effects && (
        <SceneEffects
          bloom={look.bloom ?? 0.2}
          threshold={look.threshold ?? 0.9}
          vignette={look.vignette ?? 0.3}
        />
      )}
    </>
  );
}

function clearArt(g: CanvasRenderingContext2D, width: number, height: number) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  g.fillStyle = "#000";
  g.fillRect(0, 0, width, height);
}

function setPair(material: ShaderMaterial, name: string, x: number, y: number) {
  const value = material.uniforms[name].value as number[];
  value[0] = x;
  value[1] = y;
}
