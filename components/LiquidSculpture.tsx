"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { asset } from "@/data/portfolio";

export type MotionPoint = { x: number; y: number };

const vertexSource = `
precision highp float;
attribute vec2 aUv;
uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
varying vec3 vPosition;
varying vec3 vNormal;

vec3 surface(float u, float v) {
  float phase = uTime * 0.48;
  float ring = 0.94 + 0.20 * cos(3.0*u + phase*0.55) + 0.12 * sin(2.0*u - phase*0.4);
  float a = (0.36 + 0.085*sin(3.0*u + phase)) * cos(v);
  float b = (0.32 + 0.07*cos(2.0*u - phase)) * sin(v);
  float twist = 0.65*sin(2.0*u + phase*0.35) + 0.34*cos(3.0*u);
  float radial = a*cos(twist) - b*sin(twist);
  float lift = a*sin(twist) + b*cos(twist);
  float centerZ = 0.24*sin(2.0*u + phase*0.5) + 0.12*cos(3.0*u - phase*0.4);
  return vec3((ring+radial)*cos(u), (ring+radial)*sin(u), centerZ+lift);
}
vec3 rotateX(vec3 p, float a) { return vec3(p.x, cos(a)*p.y-sin(a)*p.z, sin(a)*p.y+cos(a)*p.z); }
vec3 rotateY(vec3 p, float a) { return vec3(cos(a)*p.x+sin(a)*p.z, p.y, -sin(a)*p.x+cos(a)*p.z); }
vec3 rotateZ(vec3 p, float a) { return vec3(cos(a)*p.x-sin(a)*p.y, sin(a)*p.x+cos(a)*p.y, p.z); }
vec3 orient(vec3 p) {
  p = rotateX(p, 0.48 + 0.20*sin(uTime*0.17) + uPointer.y*0.18);
  p = rotateY(p, -0.18 + 0.25*sin(uTime*0.20) + uPointer.x*0.22);
  return rotateZ(p, -0.32 + uTime*0.10);
}
void main() {
  float u = aUv.x * 6.2831853;
  float v = aUv.y * 6.2831853;
  vec3 p = surface(u,v);
  vec3 du = surface(u+0.001,v)-surface(u-0.001,v);
  vec3 dv = surface(u,v+0.001)-surface(u,v-0.001);
  vec3 n = normalize(cross(du,dv));
  vPosition = orient(p);
  vNormal = orient(n);
  float w = 4.65-vPosition.z;
  gl_Position = vec4(vPosition.x*2.95/uAspect, vPosition.y*2.30, 1.02*w-0.202, w);
}
`;

const fragmentSource = `
precision highp float;
varying vec3 vPosition;
varying vec3 vNormal;

// Analytic studio softboxes, reflected in the moving surface.
float boxLight(vec3 r, vec3 direction, vec2 size, float softness) {
  vec3 d = normalize(direction);
  vec3 right = normalize(cross(vec3(0.0,1.0,0.0),d));
  vec3 up = cross(d,right);
  float facing = dot(r,d);
  vec2 q = vec2(dot(r,right),dot(r,up)) / max(facing,0.08);
  vec2 edge = 1.0-smoothstep(size, size+vec2(softness), abs(q));
  return edge.x*edge.y*smoothstep(0.05,0.25,facing);
}
vec3 studio(vec3 r) {
  float sky = smoothstep(-0.75,0.85,r.y);
  vec3 c = mix(vec3(0.025,0.009,0.060),vec3(0.30,0.22,0.49),sky);
  // A dark studio horizon and broad overhead reflection give the metal contrast.
  float horizon = exp(-pow(abs(r.y+0.10)*5.5, 2.0));
  c *= 1.0-0.72*horizon;
  c += vec3(0.36,0.32,0.52)*pow(max(dot(r,normalize(vec3(-0.2,0.75,0.7))),0.0),3.0);
  float sweep = dot(r,normalize(vec3(0.8,0.35,-0.25)));
  c += vec3(0.26,0.19,0.47)*exp(-pow(abs(sweep-0.30)*8.0, 2.0));
  c += vec3(0.58,0.40,0.95)*pow(max(dot(r,normalize(vec3(-0.6,0.8,0.5))),0.0), 8.0);
  c += vec3(1.75,1.45,2.4)*boxLight(r,vec3(-0.7,0.8,1.0),vec2(0.20,0.65),0.09);
  c += vec3(0.85,0.56,1.8)*boxLight(r,vec3(0.9,0.3,0.4),vec2(0.10,0.75),0.055);
  c += vec3(0.55,0.85,0.80)*boxLight(r,vec3(-0.3,-0.6,-0.8),vec2(0.55,0.10),0.10);
  c += vec3(0.55,0.35,0.95)*boxLight(r,vec3(0.1,1.0,-0.4),vec2(0.9,0.16),0.12);
  return c;
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 view = normalize(vec3(0.0,0.0,4.65)-vPosition);
  if (!gl_FrontFacing) n = -n;
  float nv = clamp(dot(n,view),0.0,1.0);
  vec3 reflected = reflect(-view,n);
  float fresnel = 0.14 + 0.86*pow(1.0-nv,3.0);
  vec3 metal = studio(reflected);
  vec3 base = vec3(0.105,0.045,0.23)*(0.4+0.6*max(dot(n,normalize(vec3(-0.6,0.8,1.0))),0.0));
  vec3 color = metal*(1.12+0.28*fresnel) + base*(0.38-0.18*fresnel);
  color += vec3(0.20,0.11,0.38)*pow(1.0-nv,4.0);
  color = color/(vec3(1.0)+color);
  color = pow(color,vec3(0.4545));
  gl_FragColor = vec4(color,1.0);
}
`;

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  const shaders: WebGLShader[] = [];
  let program: WebGLProgram | null = null;
  let vertices: WebGLBuffer | null = null;
  let indices: WebGLBuffer | null = null;
  const dispose = () => {
    if (vertices) gl.deleteBuffer(vertices);
    if (indices) gl.deleteBuffer(indices);
    if (program) gl.deleteProgram(program);
    shaders.forEach(shader => gl.deleteShader(shader));
  };
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Shader unavailable");
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "Shader compilation failed");
    return shader;
  };
  try {
    program = gl.createProgram();
    if (!program) throw new Error("Program unavailable");
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Program link failed");
    gl.useProgram(program);
    const rows = 144, columns = 64;
    const uv: number[] = [], triangles: number[] = [];
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= columns; j++) uv.push(i / rows, j / columns);
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < columns; j++) {
        const a = i * (columns + 1) + j, b = a + columns + 1;
        triangles.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    vertices = gl.createBuffer();
    indices = gl.createBuffer();
    if (!vertices || !indices) throw new Error("Buffer unavailable");
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    const uvLocation = gl.getAttribLocation(program, "aUv");
    gl.enableVertexAttribArray(uvLocation);
    gl.vertexAttribPointer(uvLocation, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
    const time = gl.getUniformLocation(program, "uTime");
    const aspect = gl.getUniformLocation(program, "uAspect");
    const pointer = gl.getUniformLocation(program, "uPointer");
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);
    return {
      draw(seconds: number, point: MotionPoint) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(time, seconds);
        gl.uniform1f(aspect, canvas.width / canvas.height);
        gl.uniform2f(pointer, point.x, point.y);
        gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
      },
      dispose,
    };
  } catch {
    dispose();
    return null;
  }
}

export function LiquidSculpture({ pointer }: { pointer: RefObject<MotionPoint> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    let renderer: ReturnType<typeof createRenderer> = null;
    let visible = false, frame = 0, elapsed = 0, last = 0, lastDraw = 0;
    let contextLost = false, presented = false;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, coarse.matches ? 1.25 : 1.5);
      const width = Math.max(1, Math.round(rect.width * ratio));
      const height = Math.max(1, Math.round(rect.height * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      lastDraw = 0;
    };
    const tick = (now: number) => {
      frame = 0;
      if (!renderer || !visible || document.hidden || contextLost) return;
      if (last) elapsed += Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!coarse.matches || !lastDraw || now - lastDraw >= 32) {
        renderer.draw(reduced.matches ? 2 : elapsed + 2, reduced.matches ? { x: 0, y: 0 } : pointer.current);
        lastDraw = now;
        if (!presented) { presented = true; setReady(true); }
      }
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      stop();
      if (visible && !document.hidden && !contextLost) {
        if (!renderer) renderer = createRenderer(canvas);
        if (renderer) { resize(); frame = requestAnimationFrame(tick); }
      }
    };
    const lost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      stop();
      renderer = null;
      presented = false;
      setReady(false);
    };
    const restored = () => { contextLost = false; sync(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const resizeObserver = new ResizeObserver(sync);
    observer.observe(canvas);
    resizeObserver.observe(canvas);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    coarse.addEventListener("change", sync);
    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      coarse.removeEventListener("change", sync);
      renderer?.dispose();
    };
  }, [pointer]);

  return <div className="sculpture-stage">
    <img className={ready ? "sculpture-fallback is-hidden" : "sculpture-fallback"} src={asset("/liquid-sculpture.png")} alt="" width="760" height="520" fetchPriority="high"/>
    <canvas ref={canvasRef} className={ready ? "sculpture-canvas is-ready" : "sculpture-canvas"} width="760" height="520"/>
  </div>;
}
