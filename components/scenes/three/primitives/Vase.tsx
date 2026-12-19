"use client";

import type { RefObject } from "react";
import type { PointerState } from "../registry";
import { ArtStage, type ArtLook } from "./ArtStage";
import type { Frame } from "./Beaten";
import type { Route } from "./route";
import { bindVase } from "./vaseArt";

export const VASE = {
  clay: "#CC6A33",
  glaze: "#15100C",
  red: "#7A2318",
  white: "#EFE0C4",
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
  float seg(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
  }
  // One cell of a running Greek key, in a unit square.
  float key(vec2 q) {
    float d = seg(q, vec2(0.0, 0.1), vec2(1.0, 0.1));
    d = min(d, seg(q, vec2(0.1, 0.1), vec2(0.1, 0.9)));
    d = min(d, seg(q, vec2(0.1, 0.9), vec2(0.9, 0.9)));
    d = min(d, seg(q, vec2(0.9, 0.9), vec2(0.9, 0.35)));
    d = min(d, seg(q, vec2(0.9, 0.35), vec2(0.4, 0.35)));
    d = min(d, seg(q, vec2(0.4, 0.35), vec2(0.4, 0.65)));
    d = min(d, seg(q, vec2(0.4, 0.65), vec2(0.65, 0.65)));
    return d;
  }

  void main() {
    vec2 p = vUv * uUnits + vec2(uPan, 0.0);
    vec4 a = textureLod(uArt, vUv, uLod);

    // The jar turns away at both sides; the lamp sits a little left of centre.
    float u = vUv.x;
    float turn = 0.74 + 0.32 * cos((u - uLamp.x * 0.84) * 2.4);
    float wheel = 0.9 + 0.08 * noise(vec2(p.x * 1.5, p.y * 70.0)) + 0.04 * noise(p * 9.0);
    vec3 clay = vec3(0.8, 0.42, 0.2) * turn * wheel;

    float streak = exp(-pow((u - uLamp.x * 0.72) * 7.5, 2.0));
    float brush = 0.75 + 0.25 * noise(vec2(p.x * 2.0, p.y * 24.0));
    vec3 glaze = vec3(0.07, 0.052, 0.042) * (0.8 + 0.4 * turn)
      + vec3(0.85, 0.72, 0.6) * streak * 0.2 * brush * uFine;

    // The frieze rises out of the clay and sinks back into it.
    float gate = uFade;
    float ink = smoothstep(0.35, 0.65, a.r) * gate;
    float red = smoothstep(0.35, 0.65, a.g) * gate;
    float white = smoothstep(0.35, 0.65, a.b) * gate;

    vec3 c = clay;
    c = mix(c, glaze, ink);
    c = mix(c, vec3(0.45, 0.12, 0.08) * (0.8 + 0.3 * turn), red);
    c = mix(c, vec3(0.94, 0.87, 0.73) * (0.86 + 0.16 * turn), white);

    // Below the groundline the jar is glazed black, with a clay key band under the frieze.
    float depth = (uFloor - vUv.y) * uUnits.y;
    float below = step(0.0, depth);
    c = mix(c, glaze, below);
    float band = step(0.012, depth) * (1.0 - step(0.058, depth));
    vec2 kq = vec2(fract(p.x / 0.046), (depth - 0.012) / 0.046);
    float k = 1.0 - smoothstep(0.07, 0.11, key(kq));
    c = mix(c, clay * 0.92, band * k);

    // Tongues hang from the shoulder of the jar at the top edge.
    float top = (1.0 - vUv.y) * uUnits.y;
    float collar = 1.0 - step(0.028, top);
    float tongue = step(length(vec2((fract(p.x / 0.03) - 0.5) * 0.03, (top - 0.03) * 0.55)), 0.012) * step(0.012, top) * (1.0 - step(0.044, top));
    c = mix(c, glaze, collar);
    c = mix(c, glaze, tongue);

    gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), 1.0);
    #include <colorspace_fragment>
  }`;

const LOOK: ArtLook = {
  fragment: FRAG,
  bloom: 0.12,
  threshold: 0.95,
  vignette: 0.22,
};

interface VaseProps {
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

/** Black figures on turned terracotta, like a prize jar, with added red and white and incised detail. */
export function VasePainting({ paint, ...rest }: VaseProps) {
  return (
    <ArtStage
      look={LOOK}
      paint={(g, t) => {
        bindVase(g);
        paint(t);
      }}
      {...rest}
    />
  );
}
