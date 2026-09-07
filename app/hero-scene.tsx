"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroController, HeroQuality } from "./hero/world";

/** Only this controller is in the initial bundle. Three and the scene load on demand. */
export default function HeroScene() {
  const mount = useRef<HTMLDivElement>(null);
  const controller = useRef<HeroController | null>(null);
  const [quality, setQuality] = useState<HeroQuality>("low");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = mount.current;
    const hero = host?.closest<HTMLElement>(".hero");
    if (!host || !hero) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(pointer: coarse)").matches || innerWidth < 800;
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const limited = (device.deviceMemory ?? 8) <= 2 || device.connection?.saveData;
    const enter = () => { hero.dataset.entered = "true"; };
    if (limited || (mobile && (device.hardwareConcurrency ?? 4) <= 4)) { enter(); return; }
    const fail = () => {
      controller.current?.dispose();
      controller.current = null;
      delete hero.dataset.scene;
      setReady(false);
      enter();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timer = setTimeout(async () => {
        try {
          const { createHero } = await import("./hero/world");
          if (cancelled) return;
          const initial: HeroQuality = !mobile && !reduced.matches && (device.hardwareConcurrency ?? 4) >= 8 ? "high" : "low";
          controller.current = createHero(host, {
            quality: initial, mobile, reducedMotion: reduced.matches,
            onReady: () => { hero.dataset.scene = "ready"; enter(); setReady(true); },
            onQuality: setQuality,
            onFailure: fail,
          });
          setQuality(initial);
        } catch { if (!cancelled) fail(); }
      }, 80);
    }, { threshold: 0.01 });
    observer.observe(host);
    const motionChange = () => controller.current?.setReducedMotion(reduced.matches);
    reduced.addEventListener("change", motionChange);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer.disconnect();
      reduced.removeEventListener("change", motionChange);
      controller.current?.dispose();
      controller.current = null;
      delete hero.dataset.scene;
    };
  }, []);

  const changeQuality = (next: HeroQuality) => {
    controller.current?.setQuality(next, true);
    setQuality(next);
  };

  return <>
    <div ref={mount} className="hero-webgl" aria-hidden="true" />
    {ready && <div className="hero-quality" role="group" aria-label="Scene quality">
      <span>SCENE</span>
      {(["low", "high"] as const).map(value => <button key={value} type="button" aria-pressed={quality === value} onClick={() => changeQuality(value)}>{value}</button>)}
    </div>}
  </>;
}
