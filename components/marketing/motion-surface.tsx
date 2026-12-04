"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./motion-surface.module.css";

export function MotionSurface({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const generated: Array<{ element: HTMLElement; delay: string }> = [];
    for (const group of container.querySelectorAll<HTMLElement>("[data-reveal-group]")) {
      let index = 0;
      for (const child of group.children) {
        if (!(child instanceof HTMLElement) || child.hasAttribute("data-reveal")) continue;
        generated.push({ element: child, delay: child.style.getPropertyValue("--reveal-delay") });
        child.dataset.reveal = "";
        child.style.setProperty("--reveal-delay", Math.min(index++ * 65, 260) + "ms");
      }
    }
    const reveals = Array.from(container.querySelectorAll<HTMLElement>("[data-reveal]"));
    const shown = new Set<HTMLElement>();
    const header = container.querySelector<HTMLElement>("[data-site-header]");
    const navigation = Array.from(container.querySelectorAll<HTMLAnchorElement>("[data-nav-section]")).map(link => ({ link, section: document.getElementById(link.dataset.navSection!) }));
    const scenes = Array.from(container.querySelectorAll<HTMLElement>("[data-motion-scene]")).map(element => ({ element, position: 0, visible: false }));
    let observer: IntersectionObserver | undefined;
    let scrollFrame = 0;
    let stopTilt: Array<() => void> = [];

    function updateScroll() {
      scrollFrame = 0;
      const height = window.innerHeight;
      let current = "";
      for (const item of navigation) if (item.section && item.section.getBoundingClientRect().top <= height * .36) current = item.link.dataset.navSection!;
      if (!reduced.matches) {
        for (const item of scenes) {
          const rect = item.element.getBoundingClientRect();
          item.visible = rect.bottom > 0 && rect.top < height;
          if (item.visible) item.position = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - height / 2) / ((height + rect.height) / 2)));
        }
      }
      if (header) { if (window.scrollY > 16) header.dataset.scrolled = "true"; else delete header.dataset.scrolled; }
      for (const item of navigation) {
        if (item.link.dataset.navSection === current) item.link.setAttribute("aria-current", "location");
        else item.link.removeAttribute("aria-current");
      }
      if (!reduced.matches) for (const item of scenes) {
        if (!item.visible) continue;
        item.element.style.setProperty("--scene-drift", (-item.position * 24).toFixed(2) + "px");
        item.element.style.setProperty("--product-drift", (item.position * 10).toFixed(2) + "px");
        if (item.element.dataset.motionScene === "hero") {
          const entrance = Math.max(0, item.position);
          item.element.style.setProperty("--entry-tilt", (entrance * 3).toFixed(2) + "deg");
          item.element.style.setProperty("--demo-scale", (1 - entrance * .018).toFixed(4));
        }
      }
    }
    function scheduleScroll() { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }

    function attachTilt() {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      for (const element of container!.querySelectorAll<HTMLElement>("[data-tilt]")) {
        let targetX = 0, targetY = 0, x = 0, y = 0, vx = 0, vy = 0, frame = 0, previous = 0;
        function tick(now: number) {
          const dt = previous ? Math.min((now - previous) / 1000, .032) : 1 / 60;
          previous = now;
          vx += ((targetX - x) * 170 - vx * 25) * dt;
          vy += ((targetY - y) * 170 - vy * 25) * dt;
          x += vx * dt; y += vy * dt;
          element.style.setProperty("--tilt-x", x.toFixed(3) + "deg");
          element.style.setProperty("--tilt-y", y.toFixed(3) + "deg");
          if (Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(vx) + Math.abs(vy) > .012) frame = requestAnimationFrame(tick);
          else { frame = 0; previous = 0; element.style.willChange = ""; }
        }
        function start() { if (!frame) { element.style.willChange = "transform"; frame = requestAnimationFrame(tick); } }
        function move(event: PointerEvent) {
          const rect = element.getBoundingClientRect();
          targetX = Math.max(-2, Math.min(2, ((event.clientX - rect.left) / rect.width - .5) * 4));
          targetY = Math.max(-1.25, Math.min(1.25, -((event.clientY - rect.top) / rect.height - .5) * 2.5));
          start();
        }
        function leave() { targetX = 0; targetY = 0; start(); }
        element.addEventListener("pointermove", move);
        element.addEventListener("pointerleave", leave);
        stopTilt.push(() => { cancelAnimationFrame(frame); element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", leave); element.style.removeProperty("--tilt-x"); element.style.removeProperty("--tilt-y"); element.style.willChange = ""; });
      }
    }

    function configureMotion() {
      observer?.disconnect();
      for (const cleanup of stopTilt) cleanup();
      stopTilt = [];
      if (reduced.matches) {
        for (const element of reveals) { element.dataset.motionState = "focused"; shown.add(element); }
        for (const item of scenes) for (const property of ["--scene-drift", "--product-drift", "--entry-tilt", "--demo-scale"]) item.element.style.removeProperty(property);
      } else {
        if ("IntersectionObserver" in window) {
          observer = new IntersectionObserver(entries => {
            for (const entry of entries) if (entry.isIntersecting) {
              const element = entry.target as HTMLElement;
              element.dataset.motionState = "shown"; shown.add(element); observer?.unobserve(element);
            }
          }, { threshold: .12, rootMargin: "0px 0px -24px 0px" });
          for (const element of reveals) {
            const rect = element.getBoundingClientRect();
            if (shown.has(element) || !rect.width || !rect.height || rect.top <= window.innerHeight * .92) {
              element.dataset.motionState = "focused"; shown.add(element);
            } else { element.dataset.motionState = "waiting"; observer.observe(element); }
          }
        }
        attachTilt();
      }
      scheduleScroll();
    }
    function revealFocused(event: FocusEvent) {
      const element = (event.target as HTMLElement).closest<HTMLElement>("[data-reveal]");
      if (element) { element.dataset.motionState = "focused"; shown.add(element); observer?.unobserve(element); }
    }
    configureMotion();
    container.addEventListener("focusin", revealFocused);
    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", scheduleScroll);
    reduced.addEventListener("change", configureMotion);
    return () => {
      observer?.disconnect(); cancelAnimationFrame(scrollFrame);
      for (const cleanup of stopTilt) cleanup();
      container.removeEventListener("focusin", revealFocused);
      window.removeEventListener("scroll", scheduleScroll); window.removeEventListener("resize", scheduleScroll);
      reduced.removeEventListener("change", configureMotion);
      for (const element of reveals) delete element.dataset.motionState;
      for (const item of generated) { delete item.element.dataset.reveal; if (item.delay) item.element.style.setProperty("--reveal-delay", item.delay); else item.element.style.removeProperty("--reveal-delay"); }
      for (const item of navigation) item.link.removeAttribute("aria-current");
      if (header) delete header.dataset.scrolled;
      for (const item of scenes) for (const property of ["--scene-drift", "--product-drift", "--entry-tilt", "--demo-scale"]) item.element.style.removeProperty(property);
    };
  }, []);
  return <div className={styles.surface} ref={root}>{children}</div>;
}
