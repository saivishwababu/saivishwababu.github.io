"use client";

import { useEffect, useRef } from "react";
import type { MotionPoint } from "@/components/LiquidSculpture";

export function useHeroParallax() {
  const heroRef = useRef<HTMLElement>(null);
  const pointer = useRef<MotionPoint>({ x: 0, y: 0 });

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const target = { x: 0, y: 0, glowX: 0, glowY: 0, opacity: 0 };
    const position = { ...target };
    const velocity = { x: 0, y: 0, glowX: 0, glowY: 0, opacity: 0 };
    let frame = 0, last = 0;
    const enabled = () => fine.matches && !reduced.matches;
    const paint = () => {
      hero.style.setProperty("--parallax-x", position.x.toFixed(3));
      hero.style.setProperty("--parallax-y", position.y.toFixed(3));
      hero.style.setProperty("--glow-x", position.glowX.toFixed(1) + "px");
      hero.style.setProperty("--glow-y", position.glowY.toFixed(1) + "px");
      hero.style.setProperty("--glow-opacity", position.opacity.toFixed(3));
      pointer.current.x = position.x;
      pointer.current.y = position.y;
    };
    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.032) : 1 / 60;
      last = now;
      let moving = false;
      for (const key of ["x", "y", "glowX", "glowY", "opacity"] as const) {
        // Damped spring, with a tighter threshold for normalized coordinates.
        velocity[key] += ((target[key] - position[key]) * 105 - velocity[key] * 19) * dt;
        position[key] += velocity[key] * dt;
        const epsilon = key === "glowX" || key === "glowY" ? 0.08 : 0.001;
        if (Math.abs(target[key] - position[key]) > epsilon || Math.abs(velocity[key]) > epsilon) moving = true;
        else { position[key] = target[key]; velocity[key] = 0; }
      }
      paint();
      if (moving) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const move = (event: PointerEvent) => {
      if (!enabled() || event.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      target.glowX = event.clientX - rect.left;
      target.glowY = event.clientY - rect.top;
      target.x = Math.max(-1, Math.min(1, (target.glowX / rect.width - 0.5) * 2));
      target.y = Math.max(-1, Math.min(1, (target.glowY / rect.height - 0.5) * 2));
      target.opacity = 1;
      start();
    };
    const leave = () => {
      if (!enabled()) return;
      target.x = target.y = target.opacity = 0;
      start();
    };
    const reset = () => {
      if (enabled()) return;
      cancelAnimationFrame(frame);
      frame = last = 0;
      for (const key of ["x", "y", "glowX", "glowY", "opacity"] as const) {
        target[key] = position[key] = velocity[key] = 0;
      }
      paint();
    };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("pointercancel", leave);
    fine.addEventListener("change", reset);
    reduced.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("pointercancel", leave);
      fine.removeEventListener("change", reset);
      reduced.removeEventListener("change", reset);
      for (const property of ["--parallax-x", "--parallax-y", "--glow-x", "--glow-y", "--glow-opacity"]) hero.style.removeProperty(property);
      pointer.current = { x: 0, y: 0 };
    };
  }, []);

  return { heroRef, pointer };
}
