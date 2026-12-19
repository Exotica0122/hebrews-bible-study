"use client";

import type { RefObject } from "react";
import type { PointerState } from "../registry";
import { ArtStage, type ArtLook } from "./ArtStage";
import type { Frame } from "./Beaten";
import type { Route } from "./route";
import { bindTheatre } from "./theatreArt";

export const THEATRE = {
  screen: "#F2C677",
  amber: "#D98A2E",
  leather: "#1E0E06",
  dye: "#9A3418",
  stage: "#1A0E07",
};

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uArt;
  uniform vec2 uUnits, uLamp, uEdge;
  uniform float uFade, uLod, uFloor, uPan, uTime, uFine;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  void main() {
    vec2 p = vUv * uUnits + vec2(uPan, 0.0);
    float aspect = uUnits.x / uUnits.y;

    // One oil lamp behind the cloth; it flickers a little and is lit as the scene fades in.
    float flicker = 0.95 + 0.03 * sin(uTime * 9.0) + 0.02 * sin(uTime * 23.0 + 1.3);
    vec2 d = (vUv - vec2(uLamp.x, 0.66)) * vec2(aspect, 1.0);
    float pool = exp(-dot(d, d) * 1.1);
    float glow = textureLod(uArt, vUv, uLod + 4.0).b;
    float near = textureLod(uArt, vUv, uLod + 1.5).b;
    float lamp = (0.22 + 0.62 * pool + 0.8 * glow + 0.3 * near) * flicker * uFade;

    float weave = 0.93 + 0.07 * (sin(p.x * 1500.0) * sin(p.y * 1500.0)) * uFine + 0.05 * noise(p * 40.0);
    vec3 screen = mix(vec3(0.5, 0.16, 0.03), vec3(1.0, 0.74, 0.36), clamp(lamp, 0.0, 1.0)) * (0.35 + lamp) * weave;
    screen += vec3(1.0, 0.66, 0.3) * smoothstep(0.55, 0.95, near) * 0.28 * uFade;

    // Puppets press against the cloth, so their edges stay soft only by a hair.
    vec4 a = textureLod(uArt, vUv, uLod + 0.35);
    float hide = smoothstep(0.3, 0.7, a.r);
    float dyed = smoothstep(0.3, 0.7, a.g);
    vec3 c = screen;
    c = mix(c, screen * vec3(0.78, 0.26, 0.09) * 0.75, dyed);
    c = mix(c, vec3(0.05, 0.022, 0.01) * (0.5 + 0.5 * uFade) + screen * 0.04, hide);

    // The wooden stage below the screen carries the pale type.
    float depth = (uFloor - vUv.y) * uUnits.y;
    float below = step(0.0, depth);
    float grain = 0.8 + 0.2 * noise(vec2(p.x * 3.0, p.y * 90.0)) + 0.06 * sin(p.y * 300.0 + noise(p * 6.0) * 4.0);
    vec3 wood = vec3(0.07, 0.04, 0.024) * grain;
    float lip = (1.0 - smoothstep(0.004, 0.014, depth)) * below;
    c = mix(c, wood, below);
    c += vec3(0.45, 0.22, 0.08) * lip * uFade * (0.4 + 0.6 * pool);

    float top = (1.0 - vUv.y) * uUnits.y;
    c = mix(c, wood * 1.1, 1.0 - step(0.024, top));

    gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), 1.0);
    #include <colorspace_fragment>
  }`;

const LOOK: ArtLook = {
  fragment: FRAG,
  bloom: 0.32,
  threshold: 0.86,
  vignette: 0.36,
};

interface TheatreProps {
  paint: (t: number) => void;
  period: number;
  mobile: boolean;
  effects: boolean;
  hold?: number;
  frame?: Frame;
  safe?: readonly [number, number];
  reserve?: number;
  pan?: (t: number) => number;
  route?: Route;
  pointer?: RefObject<PointerState>;
}

/** Leather puppets against a cloth screen lit from behind by one lamp. */
export function ShadowPlay({ paint, ...rest }: TheatreProps) {
  return (
    <ArtStage
      look={LOOK}
      paint={(g, t) => {
        bindTheatre(g);
        paint(t);
      }}
      {...rest}
    />
  );
}
