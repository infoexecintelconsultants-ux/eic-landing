'use client';

import { useEffect, useRef, useState } from 'react';

// Three folds of dotted cloth, each hiding what is behind it: a blurred slope in front, the sharp middle, a
// blurred ridge at the back. Heights of each fold's ridge at x = 0, .05 ... 1; the picture is 1 x 1, y down.
const RIDGES = [
  [1.45, 1.38, 1.31, 1.24, 1.17, 1.11, 1.05, 1.005, .955, .91, .865, .825, .79, .757, .725, .69, .65, .612, .575, .537, .5],
  [.98, .92, .85, .79, .725, .65, .575, .52, .49, .497, .54, .587, .635, .675, .69, .6, .49, .41, .325, .24, .165],
  [.85, .8, .75, .7, .66, .62, .58, .535, .475, .42, .39, .37, .35, .32, .265, .175, .09, .048, .045, .075, .12],
];
const RIBS = 100, ROWS = 67;

const shared = `
precision highp float;
attribute vec2 a;
uniform float ridges[63];
uniform float fold, time, dpr;
uniform vec2 view, box, corner; // px: the canvas, the picture, the picture's top left
uniform vec3 pointer;

float knot(float k) { return ridges[int(fold * 21.0 + clamp(k, 0.0, 20.0))]; }

float ridge(float x) {
  float inside = clamp(x, 0.0, 1.0);
  float k = min(floor(inside * 20.0), 19.0), f = inside * 20.0 - k;
  float p0 = knot(k - 1.0), p1 = knot(k), p2 = knot(k + 1.0), p3 = knot(k + 2.0);
  float y = 0.5 * (2.0 * p1 + (p2 - p0) * f + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f * f + (3.0 * p1 - p0 - 3.0 * p2 + p3) * f * f * f);
  y += (x - inside) * (x > 1.0 ? knot(20.0) - knot(19.0) : knot(1.0) - knot(0.0)) * 20.0;
  return y + 0.013 * (sin(x * 7.0 + time * 0.5 + fold * 2.0) * 0.6 + sin(x * 13.0 - time * 0.34 + fold) * 0.4);
}

float lifted(vec2 p) {
  vec2 d = (p - pointer.xy) * vec2(1.0, box.y / box.x);
  return pointer.z * exp(-dot(d, d) / 0.014);
}

vec4 place(vec2 p) {
  vec2 px = (corner + p * box) / view;
  return vec4(px.x * 2.0 - 1.0, 1.0 - px.y * 2.0, 0.0, 1.0);
}`;

// the cloth: solid below its ridge, with an edge as soft as its distance from the focus
const clothVertex = `${shared}
varying vec2 at; // x, and the depth below the ridge
void main() {
  float x = mix(-0.15, 1.05, a.x);
  float top = ridge(x);
  top -= 0.09 * lifted(vec2(x, top));
  float y = mix(top - 0.09, 1.7, a.y);
  at = vec2(x, y - top);
  gl_Position = place(vec2(x, y));
}`;

const clothFragment = `
precision highp float;
uniform float fold;
uniform vec3 teal, deep, dots;
varying vec2 at;
void main() {
  float x = at.x, d = at.y, edge, glow;
  vec3 cloth, rim;
  if (fold < 0.5) {
    edge = 0.02;
    cloth = mix(mix(deep, teal, 0.42), deep, smoothstep(0.0, 0.32, d));
    glow = exp(-pow((d - 0.008) / 0.03, 2.0)) * smoothstep(0.3, 0.46, x) * 0.36;
    rim = mix(teal, dots, 0.7);
  } else if (fold < 1.5) {
    edge = mix(0.05, 0.006, smoothstep(0.05, 0.36, x));
    float flank = 1.0 - smoothstep(0.08, 0.42, x);
    cloth = mix(mix(deep, teal, 0.75), deep * 0.86, smoothstep(0.0, mix(0.2, 0.42, flank), d));
    glow = exp(-pow((d - 0.005) / 0.016, 2.0)) * smoothstep(0.38, 0.6, x) * (0.3 + 0.36 * exp(-pow((x - 0.63) / 0.08, 2.0)));
    rim = mix(teal, dots, 0.85);
  } else {
    edge = 0.034;
    cloth = mix(mix(deep, teal, 0.42), mix(deep, teal, 0.24), smoothstep(0.0, 0.2, d));
    cloth = mix(cloth, teal, 0.5 * smoothstep(0.12, 0.36, d) * smoothstep(0.85, 0.6, x));
    glow = exp(-pow((d - 0.006) / 0.02, 2.0)) * smoothstep(0.34, 0.6, x) * mix(0.42, 0.1, smoothstep(0.68, 0.86, x));
    rim = mix(teal, dots, 0.32);
  }
  float a = smoothstep(-edge, edge, d) * smoothstep(fold > 1.5 ? 0.28 : -0.02, fold > 1.5 ? 0.52 : 0.2, x);
  gl_FragColor = vec4(cloth * a + rim * glow, min(1.0, a + glow * 0.5));
}`;

// the dots: ribs run from the ridge towards the viewer, fanning out as they come nearer
const dotVertex = `${shared}
varying float alpha, soft;
void main() {
  float x = mix(-0.1, 1.08, a.x), q = a.y; // q: 0 on the ridge, 1 nearest the viewer
  float top = ridge(x);
  float fan = fold < 0.5 ? 0.5 : fold < 1.5 ? 0.72 : 0.3;
  float foot = fold < 0.5 ? top + 0.5 : fold < 1.5 ? 1.27 - 0.46 * x : 0.84;
  vec2 p = vec2(0.58 + (x - 0.58) * (1.0 + fan * pow(q, 2.3)), mix(top, foot, 1.0 - cos(q * 1.5708)));
  p.y += 0.014 * q * sin(q * 8.0 - time * 0.8 + x * 9.0);
  p.x += 0.006 * q * sin(q * 11.0 + x * 23.0 + time * 0.3);
  float lift = lifted(p);
  p.y -= 0.09 * lift;

  float seed = fract(sin(dot(a, vec2(127.1, 311.7))) * 43758.5);
  float blur;
  if (fold < 0.5) {
    blur = 0.62;
    alpha = 1.5 * exp(-q * 6.5) * seed * seed * smoothstep(0.3, 0.44, x) * mix(1.0, 0.35, smoothstep(0.55, 0.95, x));
  } else if (fold < 1.5) {
    blur = 0.3 * exp(-q * 14.0)
      + 0.75 * smoothstep(0.84, 1.0, p.x) * smoothstep(0.12, 0.45, q)
      + 0.5 * (1.0 - smoothstep(0.0, 0.2, p.x))
      + 0.3 * smoothstep(0.72, 1.0, q);
    alpha = (0.55 + 0.45 * seed) * smoothstep(0.02, 0.36, p.x) * mix(1.0, 0.6, smoothstep(0.88, 1.0, p.x));
    alpha *= 1.0 - mod(floor(q * 66.0 + 0.5), 2.0); // half the rows, so the dots stand apart
    alpha *= 1.0 - 0.45 * exp(-q * 16.0) * (1.0 - smoothstep(0.2, 0.42, x)); // the left edge melts into haze
  } else {
    blur = 0.75 - 0.35 * smoothstep(0.5, 0.9, q);
    alpha = 1.5 * smoothstep(0.5, 0.95, q) * smoothstep(0.5, 0.64, x) * (1.0 - smoothstep(0.73, 0.84, x));
  }
  blur = clamp(blur, 0.0, 1.0) * (1.0 - 0.7 * lift);

  float size = box.x * (0.0027 + 0.0014 * q) * (0.9 + 0.2 * seed) * (1.0 + 0.5 * lift);
  float spread = size + box.x * 0.0105 * blur;
  alpha = min(1.0, alpha * pow(size / spread, 1.15) * 1.1 + lift * 0.2 * step(0.5, fold) * step(fold, 1.5));
  soft = blur;
  gl_Position = place(p);
  gl_PointSize = max(1.6, spread * 1.25) * dpr;
}`;

const dotFragment = `
precision highp float;
uniform vec3 dots, teal;
varying float alpha, soft;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = alpha * (1.0 - smoothstep(mix(0.5, 0.0, soft), 1.0, d));
  gl_FragColor = vec4(mix(dots, mix(teal, dots, 0.6), soft) * a, a * 0.4);
}`;

function build(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  return program;
}

function points(gl: WebGLRenderingContext, values: number[]) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
  return { buffer, count: values.length / 2 };
}

/** A colour from CSS as red, green and blue; a 1px canvas reads whatever form it is written in. */
function rgb(color: string) {
  const c = document.createElement('canvas').getContext('2d')!;
  c.fillStyle = color;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255] as const;
}

/** The navy hero's dotted folds: a slow drift that swells under the cursor. Still for reduced motion. */
export default function Wave() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const hero = el?.closest('section');
    const gl = el?.getContext('webgl');
    // shortcut: without WebGL the hero keeps its glow and no dots; a lost context is not rebuilt
    if (!el || !hero || !gl) return;

    const cloth = build(gl, clothVertex, clothFragment), dots = build(gl, dotVertex, dotFragment);
    const strip = points(gl, Array.from({ length: 161 }, (_, i) => [i / 160, 0, i / 160, 1]).flat());
    const grid = points(gl, Array.from({ length: RIBS * ROWS }, (_, i) => [(i % RIBS) / (RIBS - 1), Math.floor(i / RIBS) / (ROWS - 1)]).flat());
    gl.enableVertexAttribArray(0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const css = getComputedStyle(el);
    for (const program of [cloth, dots]) {
      gl.useProgram(program);
      gl.uniform1fv(gl.getUniformLocation(program, 'ridges'), RIDGES.flat());
      for (const name of ['dots', 'teal', 'deep']) gl.uniform3f(gl.getUniformLocation(program, name), ...rgb(css.getPropertyValue(`--wave-${name}`)));
    }

    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, strength: 0 };
    const target = { x: 0, y: 0, strength: 0 };
    let frame = 0, last = 0, visible = true;
    let dpr = 1, view = [1, 1], box = [1, 1], corner = [0, 0];

    const draw = () => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const fold of [2, 1, 0]) { // back to front
        for (const [program, shape, mode] of [[cloth, strip, gl.TRIANGLE_STRIP], [dots, grid, gl.POINTS]] as const) {
          const at = (name: string) => gl.getUniformLocation(program, name);
          gl.useProgram(program);
          gl.uniform1f(at('fold'), fold);
          gl.uniform1f(at('time'), time.current);
          gl.uniform1f(at('dpr'), dpr);
          gl.uniform2f(at('view'), view[0], view[1]);
          gl.uniform2f(at('box'), box[0], box[1]);
          gl.uniform2f(at('corner'), corner[0], corner[1]);
          gl.uniform3f(at('pointer'), pointer.x, pointer.y, pointer.strength);
          gl.bindBuffer(gl.ARRAY_BUFFER, shape.buffer);
          gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
          gl.drawArrays(mode, 0, shape.count);
        }
      }
    };

    // the picture stands on the strip of stages, against the right edge
    const fit = () => {
      const { width, height, top } = el.getBoundingClientRect();
      const floor = (hero.querySelector('.hero__stagebar')?.getBoundingClientRect().top ?? top + height) - top;
      dpr = Math.min(devicePixelRatio, 2);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      const wide = matchMedia('(min-width: 1024px)').matches ? width * 0.64 : width; // beside the words, or under them
      const tall = Math.min(floor * 0.8, wide * 0.62);
      view = [width, height];
      box = [wide, tall];
      corner = [width - wide, floor - tall];
      gl.viewport(0, 0, el.width, el.height);
      draw();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const passed = now - last;
      if (passed < 32) return; // about 30 frames a second is plenty for a slow drift
      last = now;
      time.current += Math.min(passed, 64) / 1000;
      pointer.x += (target.x - pointer.x) * 0.18;
      pointer.y += (target.y - pointer.y) * 0.18;
      pointer.strength += (target.strength - pointer.strength) * 0.1;
      draw();
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && !paused && !calm.matches) frame = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const bounds = el.getBoundingClientRect();
      target.x = (e.clientX - bounds.left - corner[0]) / box[0];
      target.y = (e.clientY - bounds.top - corner[1]) / box[1];
      if (!target.strength) Object.assign(pointer, { x: target.x, y: target.y });
      target.strength = 1;
    };
    const leave = () => { target.strength = 0; };

    const sizes = new ResizeObserver(fit);
    sizes.observe(el);
    const sight = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
    sight.observe(el);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    calm.addEventListener('change', run);
    run();

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      calm.removeEventListener('change', run);
      gl.deleteBuffer(strip.buffer);
      gl.deleteBuffer(grid.buffer);
      gl.deleteProgram(cloth);
      gl.deleteProgram(dots);
    };
  }, [paused]);

  return (
    <>
      <canvas ref={canvas} className="hero__wave" aria-hidden="true" />
      {/* moving for more than five seconds, so it can be stopped */}
      <button type="button" className="hero__pause" onClick={() => setPaused(!paused)} aria-label={`${paused ? 'Play' : 'Pause'} background animation`}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          <path d={paused ? 'M3 2l9 5-9 5z' : 'M3 2h3v10H3zM8 2h3v10H8z'} />
        </svg>
      </button>
    </>
  );
}
