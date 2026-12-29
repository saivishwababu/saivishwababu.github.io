"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { asset } from "@/data/portfolio";

export type MotionPoint = { x: number; y: number };
type Vec = [number, number, number];
type Point = { x: number; y: number; z: number };
type Plate = { points: Vec[]; tint: number };

// Thin, intersecting glass planes, arranged in a shared 3D coordinate system.
const plates: Plate[] = [
  { points: [[-.55,.08,-.85],[1.15,1.42,-.8],[1.15,-.53,-.8]], tint: .65 },
  { points: [[-1.82,.48,-.3],[-1.80,.22,-.3],[-.12,-.36,.1],[-.15,-.10,.1]], tint: .55 },
  { points: [[-.82,.62,.0],[.58,.04,.12],[-.48,-.36,.28]], tint: .9 },
  { points: [[-.48,-.32,.32],[1.78,-.91,.12],[1.62,-.48,.12],[.62,-.13,.28]], tint: .95 },
  { points: [[-1.46,-.42,.52],[-1.40,-.83,.52],[.46,-1.43,.68],[.34,-1.03,.68]], tint: .8 },
  { points: [[-.48,-.34,.52],[.57,.35,.32],[.49,-.62,.30]], tint: .7 },
];
const beads: Vec[] = [[-1.02,1.02,.15],[1.68,-.02,.45],[1.21,-1.20,.1],[-.78,-1.20,.15]];

function rotate([x,y,z]: Vec, ax: number, ay: number, az: number): Vec {
  const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
  const x1 = x*cy+z*sy, z1 = -x*sy+z*cy;
  const y1 = y*cx-z1*sx, z2 = y*sx+z1*cx;
  return [x1*Math.cos(az)-y1*Math.sin(az), x1*Math.sin(az)+y1*Math.cos(az), z2];
}

function render(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, pitch: number, yaw: number) {
  const scale = Math.min(width/4.55, height/3.35);
  const ax = pitch + .055*Math.sin(time*.48), ay = yaw + .09*Math.sin(time*.39);
  const az = .018*Math.sin(time*.31);
  const project = (v: Vec): Point => {
    const [x,y,z] = rotate(v,ax,ay,az);
    const perspective = 5.8/(5.8-z);
    return { x: width/2+x*scale*perspective, y: height*.48-y*scale*perspective, z };
  };
  ctx.clearRect(0,0,width,height);
  // A soft reflection underneath the suspended glass.
  ctx.save();
  ctx.translate(width*.51,height*.94);
  ctx.scale(1,.11);
  const floor = ctx.createRadialGradient(0,0,0,0,0,width*.37);
  floor.addColorStop(0,"rgba(190,143,255,.42)");
  floor.addColorStop(.24,"rgba(137,81,238,.20)");
  floor.addColorStop(1,"rgba(102,52,190,0)");
  ctx.fillStyle = floor;
  ctx.fillRect(-width*.4,-width*.4,width*.8,width*.8);
  ctx.restore();

  const path = (points: Point[]) => {
    ctx.beginPath();
    points.forEach((p,i) => i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y));
    ctx.closePath();
  };
  const orbit: Point[] = [];
  for (let i=0;i<=120;i++) {
    const t = i/120*Math.PI*2;
    orbit.push(project([2.02*Math.cos(t), .78*Math.cos(t)+.69*Math.sin(t), .78*Math.sin(t)]));
  }
  const drawOrbit = (front: boolean) => {
    ctx.save();
    ctx.beginPath();
    let drawing = false;
    for (let i=1;i<orbit.length;i++) {
      const a=orbit[i-1], b=orbit[i];
      if ((a.z+b.z >= 0) === front) {
        if (!drawing) ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y); drawing = true;
      } else drawing = false;
    }
    ctx.lineWidth = Math.max(1,scale*.009);
    ctx.strokeStyle = front ? "rgba(219,180,255,.94)" : "rgba(170,116,255,.65)";
    ctx.shadowColor = "#a85dff"; ctx.shadowBlur = scale*.09;
    ctx.stroke();
    ctx.restore();
  };
  drawOrbit(false);

  const faces = plates.map(p => {
    const points = p.points.map(project);
    return { ...p, points, depth: points.reduce((s,v)=>s+v.z,0)/points.length };
  }).sort((a,b)=>a.depth-b.depth);
  for (const face of faces) {
    const points = face.points;
    const minX = Math.min(...points.map(p=>p.x)), maxX = Math.max(...points.map(p=>p.x));
    const minY = Math.min(...points.map(p=>p.y)), maxY = Math.max(...points.map(p=>p.y));
    // The offset rim gives each sheet a visible, polished thickness.
    const back = points.map(p=>({x:p.x+scale*.018,y:p.y+scale*.026,z:p.z}));
    ctx.save();
    path(back);
    ctx.fillStyle = "rgba(128,87,217,.15)";
    ctx.strokeStyle = "rgba(167,125,255,.54)";
    ctx.lineWidth = Math.max(.7,scale*.006);
    ctx.fill(); ctx.stroke();
    for (let i=0;i<points.length;i++) {
      const j=(i+1)%points.length;
      path([points[i],points[j],back[j],back[i]]);
      ctx.fillStyle = "rgba(177,134,255,.32)";
      ctx.fill();
    }
    path(points);
    const glass = ctx.createLinearGradient(minX,maxY,maxX,minY);
    glass.addColorStop(0, "rgba(141,90,234,.09)");
    glass.addColorStop(.24, "rgba(151,105,242,.23)");
    glass.addColorStop(.43, "rgba(101,63,183,.12)");
    glass.addColorStop(.60, `rgba(178,135,255,${.24*face.tint})`);
    glass.addColorStop(.79, `rgba(218,190,255,${.46*face.tint})`);
    glass.addColorStop(1, "rgba(151,103,248,.15)");
    ctx.fillStyle = glass; ctx.fill();
    ctx.save();
    path(points); ctx.clip();
    const shine = ctx.createRadialGradient(maxX*.72+minX*.28,minY*.35+maxY*.65,0,
      maxX*.72+minX*.28,minY*.35+maxY*.65,Math.max(maxX-minX,maxY-minY)*.42);
    shine.addColorStop(0,`rgba(220,192,255,${.42*face.tint})`);
    shine.addColorStop(.25,"rgba(167,116,255,.17)");
    shine.addColorStop(1,"rgba(133,83,242,0)");
    ctx.fillStyle = shine;
    ctx.fillRect(minX,minY,maxX-minX,maxY-minY);
    const corner = points[points.length-2];
    const glint = ctx.createRadialGradient(corner.x,corner.y,0,corner.x,corner.y,scale*.46);
    glint.addColorStop(0, `rgba(232,212,255,${.65*face.tint})`);
    glint.addColorStop(.18, `rgba(181,137,255,${.35*face.tint})`);
    glint.addColorStop(1,"rgba(145,91,255,0)");
    ctx.fillStyle = glint;
    ctx.fillRect(minX,minY,maxX-minX,maxY-minY);
    ctx.restore();
    path(points);
    const rim = ctx.createLinearGradient(minX,minY,maxX,maxY);
    rim.addColorStop(0,"rgba(241,225,255,1)");
    rim.addColorStop(.28,"rgba(160,115,255,.45)");
    rim.addColorStop(.60,"rgba(204,166,255,.84)");
    rim.addColorStop(1,"rgba(137,87,242,.49)");
    ctx.strokeStyle = rim; ctx.lineWidth = Math.max(1,scale*.009);
    ctx.shadowColor = "#a274ff"; ctx.shadowBlur = scale*.045;
    ctx.stroke();
    ctx.restore();
  }
  drawOrbit(true);

  beads.forEach((v,i) => {
    const p = project([v[0],v[1]+.025*Math.sin(time*.6+i*1.7),v[2]]);
    const r = scale*(i===0 ? .10 : .065)*5.8/(5.8-p.z);
    const sphere = ctx.createRadialGradient(p.x-r*.36,p.y-r*.45,r*.04,p.x,p.y,r);
    sphere.addColorStop(0,"rgba(241,226,255,.95)");
    sphere.addColorStop(.16,"rgba(194,157,255,.70)");
    sphere.addColorStop(.4,"rgba(83,48,148,.33)");
    sphere.addColorStop(.78,"rgba(35,21,77,.46)");
    sphere.addColorStop(1,"rgba(187,143,255,.84)");
    ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2);
    ctx.fillStyle = sphere; ctx.fill();
    ctx.strokeStyle = "rgba(197,159,255,.55)"; ctx.lineWidth = .8; ctx.stroke();
  });
}

export function LiquidSculpture({ pointer }: { pointer: RefObject<MotionPoint> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready,setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    let width=0, height=0, frame=0, last=0, elapsed=0, lastDraw=0;
    let visible=true, dragging=false, presented=false;
    let pointerId=-1, startX=0, startY=0, startYaw=0, startPitch=0;
    let yaw=0, pitch=0, targetYaw=0, targetPitch=0;
    const stop = () => { if(frame) cancelAnimationFrame(frame); frame=last=lastDraw=0; };
    const draw = (now: number) => {
      frame=0;
      if (!visible || document.hidden) return;
      const dt=last ? Math.min((now-last)/1000,.05) : 1/60;
      last=now;
      if (!reduced.matches) elapsed += dt;
      const easing = 1-Math.exp(-dt*12);
      yaw += (targetYaw-yaw)*easing;
      pitch += (targetPitch-pitch)*easing;
      if (!coarse.matches || !lastDraw || now-lastDraw >= 32 || reduced.matches) {
        const p = reduced.matches ? {x:0,y:0} : pointer.current;
        render(ctx,width,height,elapsed,pitch+p.y*.12,yaw+p.x*.15);
        lastDraw=now;
        if (!presented) { presented=true; setReady(true); }
      }
      const settling = Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch) > .001;
      if (!reduced.matches || settling) frame=requestAnimationFrame(draw);
      else last=0;
    };
    const start = () => { if (!frame && visible && !document.hidden) frame=requestAnimationFrame(draw); };
    const resize = () => {
      const rect=canvas.getBoundingClientRect();
      width=Math.max(1,rect.width); height=Math.max(1,rect.height);
      const ratio=Math.min(window.devicePixelRatio || 1,coarse.matches ? 1.25 : 1.5);
      canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
      ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
      start();
    };
    const visibility = () => { stop(); if (!document.hidden) start(); };
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      visible=entry.isIntersecting;
      if (visible) start(); else stop();
    }) : null;
    const sizes = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      dragging=true; pointerId=e.pointerId; startX=e.clientX; startY=e.clientY;
      startYaw=targetYaw; startPitch=targetPitch;
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add("is-dragging");
    };
    const move = (e: PointerEvent) => {
      if (!dragging || e.pointerId!==pointerId) return;
      targetYaw=Math.max(-1.15,Math.min(1.15,startYaw+(e.clientX-startX)*.006));
      targetPitch=Math.max(-.8,Math.min(.8,startPitch+(e.clientY-startY)*.006));
      start();
    };
    const up = () => { dragging=false; pointerId=-1; canvas.classList.remove("is-dragging"); };
    const key = (e: KeyboardEvent) => {
      const changes: Record<string,[number,number]> = {
        ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15],Home:[0,0],
      };
      if (!changes[e.key]) return;
      e.preventDefault();
      if (e.key==="Home") targetYaw=targetPitch=0;
      else {
        targetYaw=Math.max(-1.15,Math.min(1.15,targetYaw+changes[e.key][0]));
        targetPitch=Math.max(-.8,Math.min(.8,targetPitch+changes[e.key][1]));
      }
      start();
    };
    observer?.observe(canvas); sizes?.observe(canvas); resize();
    canvas.addEventListener("pointerdown",down);
    canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerup",up);
    canvas.addEventListener("pointercancel",up);
    canvas.addEventListener("lostpointercapture",up);
    canvas.addEventListener("keydown",key);
    document.addEventListener("visibilitychange",visibility);
    reduced.addEventListener("change",visibility);
    window.addEventListener("resize",resize);
    return () => {
      stop(); observer?.disconnect(); sizes?.disconnect();
      canvas.removeEventListener("pointerdown",down); canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerup",up); canvas.removeEventListener("pointercancel",up);
      canvas.removeEventListener("lostpointercapture",up); canvas.removeEventListener("keydown",key);
      document.removeEventListener("visibilitychange",visibility);
      reduced.removeEventListener("change",visibility); window.removeEventListener("resize",resize);
    };
  },[pointer]);

  return <div className="sculpture-stage">
    <img className={ready ? "sculpture-fallback is-hidden" : "sculpture-fallback"} src={asset("/glass-sculpture.png")} alt="" width="760" height="520" fetchPriority="high"/>
    <canvas ref={canvasRef} className={ready ? "sculpture-canvas is-ready" : "sculpture-canvas"}
      width="760" height="520" tabIndex={0} role="group"
      aria-label="Interactive glass sculpture. Drag or use arrow keys to rotate. Press Home to reset."/>
  </div>;
}
