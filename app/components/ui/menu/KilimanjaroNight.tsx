"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* ── Palette (override tokens inside overlay scope only) ──────────────────────── */
const C = {
  indigo:   "#10182B",
  mist:     "#7FA6B8",
  snow:     "#F7FAFC",
  teal:     "#2E6E6A",
  gold:     "#D9C08A",
  grassRoot:"#2E6E6A", // alpine teal / cool green
  grassMid: "#7FA6B8", // mist blue
  grassTip: "#F7FAFC", // snow / pale silver
};

/* ── Types ─────────────────────────────────────────────────── */
export type KilimanjaroQuality = "high" | "low";
export interface KilimanjaroController {
  setQuality: (q: KilimanjaroQuality, manual?: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  triggerGust: (side: -1 | 1) => void;
  dispose: () => void;
}

/* ── Procedural Mountain Shape Generator ───────────────────── */
// Kilimanjaro's broad, flattened volcanic summit (Kibo peak) with flank shoulders.
const getKilimanjaroHeight = (x: number) => {
  const kibo = 12.0 * Math.exp(-Math.pow(x / 22.0, 4.0));
  const shoulders = 4.0 * Math.exp(-Math.pow((x - 28.0) / 15.0, 2.0)) + 3.0 * Math.exp(-Math.pow((x + 32.0) / 20.0, 2.0));
  const noise = Math.sin(x * 0.15) * 0.4 + Math.sin(x * 0.04) * 0.8;
  return kibo + shoulders + noise + 2.0;
};

const getRidgeY = (i: number, x: number) => {
  if (i === 0) return getKilimanjaroHeight(x);
  if (i === 1) {
    return 6.0 + 4.5 * Math.sin(x * 0.05) + 1.8 * Math.cos(x * 0.12) + Math.sin(x * 0.3) * 0.4;
  } else if (i === 2) {
    return 3.0 + 3.2 * Math.sin(x * 0.07 + 2.0) + 1.5 * Math.sin(x * 0.18) + Math.cos(x * 0.03) * 1.0;
  } else {
    return 0.5 + 2.0 * Math.sin(x * 0.12 - 1.5) + 0.8 * Math.cos(x * 0.25) + Math.sin(x * 0.05) * 1.5;
  }
};

/* ── GLSL Shaders ──────────────────────────────────────────── */
const starVertex = /* glsl */ `
  attribute float aSize;
  uniform float uTime;
  uniform float uMotion;
  varying float vTwinkle;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float h1 = hash(position.x + position.y + position.z);
    float h2 = hash(position.y - position.x * 2.0);
    
    float speed = 0.8 + h1 * 1.4;
    float phase = h2 * 6.283;
    float twinkle = sin(uTime * speed + phase);
    
    if (uMotion < 0.5) {
      twinkle = 0.0;
    }
    vTwinkle = twinkle;
    
    gl_PointSize = aSize * (220.0 / -mv.z) * (0.4 + 0.6 * (twinkle * 0.5 + 0.5));
    gl_Position = projectionMatrix * mv;
  }
`;

const starFragment = /* glsl */ `
  uniform vec3 uStarColor;
  varying float vTwinkle;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    
    float alpha = smoothstep(0.5, 0.1, d) * (0.4 + 0.6 * (vTwinkle * 0.5 + 0.5));
    gl_FragColor = vec4(uStarColor, alpha);
  }
`;

const grassVertex = /* glsl */ `
  attribute vec4 aRoot;  // x, z, angle, heightVar
  attribute vec4 aShape; // phase, width, height, variation
  
  uniform float uTime;
  uniform float uMotion;
  uniform float uGustStrength;
  uniform float uGustX;
  
  varying float vH;
  varying float vVar;
  
  void main() {
    float aRootX = aRoot.x;
    float aRootZ = aRoot.y;
    float aAngle = aRoot.z;
    float aHeightVar = aRoot.w;
    
    float aPhase = aShape.x;
    float aWidth = aShape.y;
    float aHeight = aShape.z;
    float aVariation = aShape.w;
    
    float h = position.y + 0.5; // normalized height from 0.0 to 1.0
    
    float slow = sin(uTime * 1.8 + aRootX * 0.15 + aRootZ * 0.12 + aPhase);
    float flutter = sin(uTime * 4.2 + aPhase * 10.0) * 0.12;
    
    // Traveling gust spike from uGustX
    float distFromGust = abs(aRootX - uGustX);
    float gustFactor = exp(-distFromGust * distFromGust * 0.005) * uGustStrength;
    
    // Strong night breeze gusts
    float windX = (0.22 + slow * 0.18 + gustFactor * 2.5) * uMotion;
    float windZ = (0.05 + flutter * 0.12) * uMotion;
    
    float widthScale = aWidth * (1.0 - h * h);
    vec2 perp = vec2(-sin(aAngle), cos(aAngle));
    
    vec3 p = vec3(aRootX, 0.0, aRootZ);
    p.xz += perp * position.x * widthScale;
    p.y += h * aHeight * aHeightVar;
    
    p.x += windX * h * h * aHeight * 0.4;
    p.z += windZ * h * h * aHeight * 0.4;
    p.y -= (windX * windX) * h * h * aHeight * 0.08;
    
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vH = h;
    vVar = aVariation;
    gl_Position = projectionMatrix * mv;
  }
`;

const grassFragment = /* glsl */ `
  uniform vec3 uRootColor;
  uniform vec3 uMidColor;
  uniform vec3 uTipColor;
  varying float vH;
  varying float vVar;
  
  void main() {
    vec3 color = mix(uRootColor, uMidColor, smoothstep(0.0, 0.4, vH));
    color = mix(color, uTipColor, smoothstep(0.4, 1.0, vH));
    color *= (0.85 + 0.15 * vVar);
    
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ── Custom Procedural Geometry Creators ───────────────────── */
function makeGrassGeometry(
  count: number, width: number, depth: number, maxHeight: number
) {
  const roots = new Float32Array(count * 4);   // x, z, angle, heightVar
  const shapes = new Float32Array(count * 4);  // phase, width, height, variation
  for (let i = 0; i < count; i++) {
    const ix = i * 4;
    roots[ix]     = (Math.random() - 0.5) * width; // x
    roots[ix + 1] = (Math.random() - 0.5) * depth; // z
    roots[ix + 2] = Math.random() * Math.PI * 2;   // facing angle
    roots[ix + 3] = 0.5 + Math.random() * 0.5;     // height scale (0.5 to 1.0)
    
    shapes[ix]     = Math.random() * Math.PI * 2;  // swing phase
    shapes[ix + 1] = 0.08 + Math.random() * 0.12;  // width
    shapes[ix + 2] = maxHeight * (0.8 + Math.random() * 0.4); // height
    shapes[ix + 3] = Math.random();                // random variation
  }
  const geo = new THREE.InstancedBufferGeometry();
  const blade = new THREE.PlaneGeometry(1, 1, 1, 4);
  geo.index = blade.index;
  geo.attributes.position = blade.attributes.position;
  
  geo.setAttribute("aRoot", new THREE.InstancedBufferAttribute(roots, 4));
  geo.setAttribute("aShape", new THREE.InstancedBufferAttribute(shapes, 4));
  return geo;
}

const makeMistTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  
  ctx.clearRect(0, 0, 512, 128);
  
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.2, "rgba(255,255,255,0.45)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.85)");
  grad.addColorStop(0.8, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);
  
  const vGrad = ctx.createLinearGradient(0, 0, 0, 128);
  vGrad.addColorStop(0, "rgba(255,255,255,0)");
  vGrad.addColorStop(0.3, "rgba(255,255,255,1)");
  vGrad.addColorStop(0.7, "rgba(255,255,255,1)");
  vGrad.addColorStop(1, "rgba(255,255,255,0)");
  
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 512, 128);
  
  return new THREE.CanvasTexture(canvas);
};

/* ── WebGL Mini-Scene Creator ──────────────────────────────── */
export function createKilimanjaro(
  host: HTMLElement,
  opts: { quality: KilimanjaroQuality; mobile: boolean; reducedMotion: boolean }
): KilimanjaroController {
  const resources = new Set<{ dispose: () => void }>();
  const own = <T extends { dispose: () => void }>(r: T) => { resources.add(r); return r; };
  let renderer: THREE.WebGLRenderer | undefined;
  let frame = 0, disposed = false;
  const listeners: (() => void)[] = [];
  
  // Lexical scoping fix: Declare shootingStar at top of parent function block
  let shootingStar: THREE.Line | null = null;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    listeners.forEach(r => r());
    
    if (shootingStar) {
      shootingStar.geometry.dispose();
      (shootingStar.material as THREE.Material).dispose();
    }
    
    resources.forEach(r => r.dispose());
    renderer?.dispose();
    renderer?.domElement.remove();
  };

  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    const gl = renderer;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.55;
    
    gl.domElement.style.position = "absolute";
    gl.domElement.style.inset = "0";
    gl.domElement.style.width = "100%";
    gl.domElement.style.height = "100%";
    gl.domElement.style.pointerEvents = "none";
    host.appendChild(gl.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(C.indigo);
    scene.fog = new THREE.FogExp2(C.mist, 0.016);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    camera.position.set(0, 5, 18);
    camera.lookAt(0, 2, -20);

    /* ── Sky / Stars ───────────────────────────────────────── */
    const STAR_COUNT = opts.mobile ? 200 : 600;
    const starGeo = own(new THREE.BufferGeometry());
    const starPos = new Float32Array(STAR_COUNT * 3);
    const starSize = new Float32Array(STAR_COUNT);
    for (let i = 0; i < STAR_COUNT; i++) {
      starPos[i * 3]     = (Math.random() - 0.5) * 160;
      starPos[i * 3 + 1] = Math.random() * 50 + 5;
      starPos[i * 3 + 2] = -Math.random() * 110 - 10;
      starSize[i]        = 0.6 + Math.random() * 1.4;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(starSize, 1));
    
    const starMat = own(new THREE.ShaderMaterial({
      vertexShader: starVertex,
      fragmentShader: starFragment,
      uniforms: {
        uTime: { value: 0 },
        uMotion: { value: opts.reducedMotion ? 0 : 1 },
        uStarColor: { value: new THREE.Color(C.snow) }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    /* ── Moon ──────────────────────────────────────────────── */
    // Moon disc in the upper-left background
    const moonGeo = own(new THREE.SphereGeometry(1.2, 24, 24));
    const moonMat = own(new THREE.MeshBasicMaterial({ color: C.snow }));
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(-15, 10, -50);
    scene.add(moon);

    // Moon halo sprite (radial gradient)
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = 128; haloCanvas.height = 128;
    const hCtx = haloCanvas.getContext("2d")!;
    const grad = hCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(247, 250, 252, 0.75)");
    grad.addColorStop(0.3, "rgba(247, 250, 252, 0.25)");
    grad.addColorStop(1, "rgba(247, 250, 252, 0.0)");
    hCtx.fillStyle = grad;
    hCtx.fillRect(0, 0, 128, 128);
    
    const haloTex = own(new THREE.CanvasTexture(haloCanvas));
    const haloMat = own(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false }));
    const halo = new THREE.Sprite(haloMat);
    halo.position.copy(moon.position);
    halo.scale.set(12, 12, 1);
    scene.add(halo);

    /* ── Shooting Star ─────────────────────────────────────── */
    let shootingTimer = 0;
    const SHOOT_INTERVAL = 14;

    function spawnShootingStar() {
      if (opts.reducedMotion) return;
      if (shootingStar) {
        scene.remove(shootingStar);
        shootingStar.geometry.dispose();
        (shootingStar.material as THREE.Material).dispose();
      }
      
      const pts: THREE.Vector3[] = [];
      const sx = (Math.random() - 0.5) * 40 - 10;
      const sy = 12 + Math.random() * 6;
      const sz = -45 - Math.random() * 20;
      
      for (let i = 0; i < 15; i++) {
        const t = i / 15;
        pts.push(new THREE.Vector3(
          sx + t * 5.0,
          sy - t * 3.5,
          sz + t * 2.0
        ));
      }
      
      const sg = new THREE.BufferGeometry().setFromPoints(pts);
      const sm = new THREE.LineBasicMaterial({
        color: C.gold,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      shootingStar = new THREE.Line(sg, sm);
      scene.add(shootingStar);
    }

    /* ── Mountains (4 Parallax Ridge Layers) ───────────────── */
    const ridges: THREE.Mesh[] = [];
    const ridgeData: Array<{ z: number; color: string; yOffset: number }> = [
      { z: -70,  color: "#182236", yOffset: -5.0 },  // Farthest (Kilimanjaro silhouette)
      { z: -55,  color: "#121A2A", yOffset: -6.0 },
      { z: -35,  color: "#0D131F", yOffset: -7.0 },
      { z: -15,  color: "#080B14", yOffset: -8.0 },  // Nearest (darkest)
    ];

    let snowCap: THREE.Mesh | null = null;

    ridgeData.forEach((r, i) => {
      const shape = new THREE.Shape();
      const w = 150;
      
      shape.moveTo(-w / 2, -20);
      for (let x = -w / 2; x <= w / 2; x += 1.5) {
        shape.lineTo(x, getRidgeY(i, x));
      }
      shape.lineTo(w / 2, -20);
      shape.closePath();
      
      const geo = own(new THREE.ShapeGeometry(shape));
      const mat = own(new THREE.MeshBasicMaterial({ color: r.color, side: THREE.DoubleSide }));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, r.yOffset, r.z);
      scene.add(mesh);
      ridges.push(mesh);

      // Create snow cap specifically on Ridge 0 (Kilimanjaro Summit)
      if (i === 0) {
        const snowShape = new THREE.Shape();
        snowShape.moveTo(-16, getRidgeY(0, -16) - 2.5);
        for (let x = -16; x <= 16; x += 0.5) {
          const bottomY = getRidgeY(0, x) - 2.0 - Math.sin(x * 1.2) * 0.5 - Math.cos(x * 2.5) * 0.2;
          snowShape.lineTo(x, bottomY);
        }
        snowShape.lineTo(16, getRidgeY(0, 16));
        for (let x = 16; x >= -16; x -= 0.5) {
          snowShape.lineTo(x, getRidgeY(0, x));
        }
        snowShape.closePath();

        const snowGeo = own(new THREE.ShapeGeometry(snowShape));
        const snowMat = own(new THREE.MeshBasicMaterial({
          color: C.snow,
          transparent: true,
          opacity: 0.75,
          side: THREE.DoubleSide,
        }));
        snowCap = new THREE.Mesh(snowGeo, snowMat);
        snowCap.position.set(0, r.yOffset, r.z + 0.1); // slightly in front to avoid z-fighting
        scene.add(snowCap);
      }
    });

    /* ── Mist Cloud Planes (Horizontal slow seamless drift) ── */
    const mistTex = own(makeMistTexture());
    const mistGeo = own(new THREE.PlaneGeometry(120, 20));
    
    const mistMat1 = own(new THREE.MeshBasicMaterial({
      map: mistTex,
      color: C.mist,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }));
    const mist1 = new THREE.Mesh(mistGeo, mistMat1);
    mist1.position.set(0, -2.5, -30); // between ridge layers 2 and 3
    scene.add(mist1);

    const mistMat2 = own(new THREE.MeshBasicMaterial({
      map: mistTex,
      color: C.mist,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }));
    const mist2 = new THREE.Mesh(mistGeo, mistMat2);
    mist2.position.set(20, -3.5, -33);
    scene.add(mist2);

    /* ── Foreground Grass Band (Connective tissue) ─────────── */
    const GRASS_W = 100, GRASS_D = 18, GRASS_H = 4.0;
    const GRASS_COUNT = opts.mobile ? 800 : 3200;
    const grassGeo = own(makeGrassGeometry(GRASS_COUNT, GRASS_W, GRASS_D, GRASS_H));
    const grassMat = own(new THREE.ShaderMaterial({
      vertexShader: grassVertex,
      fragmentShader: grassFragment,
      uniforms: {
        uTime: { value: 0 },
        uMotion: { value: opts.reducedMotion ? 0 : 1 },
        uRootColor: { value: new THREE.Color(C.grassRoot) },
        uMidColor:  { value: new THREE.Color(C.grassMid) },
        uTipColor:  { value: new THREE.Color(C.grassTip) },
        uGustStrength: { value: 0 },
        uGustX: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    }));
    
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.frustumCulled = false;
    grass.position.set(0, -GRASS_H * 0.3 - 5.5, 10);
    scene.add(grass);

    /* ── Interactive Pointer / Parallax State ──────────────── */
    const pointer = new THREE.Vector2(0, 0);
    const target = new THREE.Vector2(0, 0);

    const onPointer = (e: PointerEvent) => {
      if (opts.mobile || opts.reducedMotion || e.pointerType === "touch") return;
      target.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1)
      );
    };

    const leave = () => {
      target.set(0, 0);
    };

    /* ── Handle Resize ─────────────────────────────────────── */
    let w = host.clientWidth, h = host.clientHeight;
    const resize = () => {
      w = host.clientWidth; h = host.clientHeight;
      if (w === 0 || h === 0) return;
      gl.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    /* ── Quality Setter ────────────────────────────────────── */
    let quality = opts.quality;
    const setQuality = (next: KilimanjaroQuality) => {
      quality = next;
      const high = next === "high";
      stars.visible = high;
      moon.visible = high;
      halo.visible = high;
      ridges.forEach(m => { m.visible = high; });
      if (snowCap) snowCap.visible = high;
      mist1.visible = high;
      mist2.visible = high;
      grass.visible = high;
      
      if (high) {
        gl.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      } else {
        gl.setPixelRatio(Math.min(devicePixelRatio, 1.0));
      }
      resize();
    };

    /* ── Animation / Render Loop ───────────────────────────── */
    const clock = new THREE.Clock();
    let elapsed = 0;
    let visible = true;
    
    // Gust tracking
    let gustActive = false;
    let gustDir = 0;
    let gustX = 0;
    let gustStrength = 0;

    function render() {
      frame = 0;
      if (disposed || !visible || document.hidden) return;
      try {
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!opts.reducedMotion) elapsed += dt;
        
        // Damped pointer lerp
        const damp = 1.0 - Math.exp(-dt * 4.0);
        pointer.x += (target.x - pointer.x) * damp;
        pointer.y += (target.y - pointer.y) * damp;

        // Camera positioning with menu internal scroll vertical drift
        camera.position.set(pointer.x * 0.4, 5.0 + pointer.y * 0.3 + menuScrollY * 0.02, 18);
        camera.lookAt(pointer.x * 1.2, 2.0 + menuScrollY * 0.02, -20);

        // Ridge horizontal/vertical opposite shift (pointer parallax)
        ridges.forEach((m, idx) => {
          const depth = (idx + 1) * 0.25; // 0.25 to 1.0
          m.position.x = -pointer.x * 12.0 * depth * 0.08;
          m.position.y = ridgeData[idx].yOffset - pointer.y * 2.5 * depth * 0.08;
        });
        if (snowCap) {
          snowCap.position.x = ridges[0].position.x;
          snowCap.position.y = ridges[0].position.y;
        }

        // Mist sliding loop
        mist1.position.x = Math.sin(elapsed * 0.06) * 12.0;
        mist2.position.x = -Math.sin(elapsed * 0.05 + 1.2) * 15.0;

        // Shooting star
        if (!opts.reducedMotion) {
          shootingTimer += dt;
          if (shootingTimer > SHOOT_INTERVAL) {
            shootingTimer = 0;
            spawnShootingStar();
          }
          if (shootingStar) {
            shootingStar.position.x += dt * 32.0;
            shootingStar.position.y -= dt * 22.0;
            const mat = shootingStar.material as THREE.LineBasicMaterial;
            mat.opacity -= dt * 1.2;
            if (mat.opacity <= 0) {
              scene.remove(shootingStar);
              shootingStar = null;
            }
          }
        }

        // Star twinkling
        starMat.uniforms.uTime.value = elapsed;
        starMat.uniforms.uMotion.value = opts.reducedMotion ? 0 : 1;

        // Animate traveling gust spike across the grass
        if (gustActive) {
          gustX += gustDir * dt * 95.0;
          gustStrength -= dt * 2.2;
          if (gustStrength <= 0 || Math.abs(gustX) > 70) {
            gustActive = false;
            gustStrength = 0;
          }
        }
        
        const gs = grassMat.uniforms;
        gs.uTime.value = elapsed;
        gs.uMotion.value = opts.reducedMotion ? 0 : 1;
        gs.uGustX.value = gustX;
        gs.uGustStrength.value = gustStrength;

        // Moon halo pulse
        halo.material.opacity = 0.65 + Math.sin(elapsed * 0.35) * 0.12;

        gl.render(scene, camera);
        schedule();
      } catch {
        dispose();
      }
    }

    function schedule() {
      if (!frame && !disposed && visible && !document.hidden) {
        frame = requestAnimationFrame(render);
      }
    }

    /* ── Menu Internal Scroll Handling ─────────────────────── */
    const menuEl = host.closest(".menu") || host.parentElement;
    let menuScrollY = 0;
    const onScroll = () => {
      if (menuEl) {
        menuScrollY = menuEl.scrollTop;
      }
    };

    if (menuEl) {
      menuEl.addEventListener("scroll", onScroll, { passive: true });
    }
    
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerleave", leave);
    
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        schedule();
      }
    });
    
    gl.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      dispose();
    });

    listeners.push(
      () => menuEl?.removeEventListener("scroll", onScroll),
      () => window.removeEventListener("pointermove", onPointer),
      () => window.removeEventListener("pointerleave", leave),
      () => document.removeEventListener("visibilitychange", () => {}),
      () => gl.domElement.removeEventListener("webglcontextlost", () => {}),
    );

    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) schedule();
    });
    obs.observe(host);
    listeners.push(() => obs.disconnect());

    const resObs = new ResizeObserver(resize);
    resObs.observe(host);
    listeners.push(() => resObs.disconnect());

    setQuality(quality);
    schedule();

    return {
      setQuality,
      setReducedMotion: (v) => {
        opts.reducedMotion = v;
        pointer.set(0, 0);
        target.set(0, 0);
        schedule();
      },
      triggerGust: (side) => {
        gustActive = true;
        gustDir = -side; // originating from link's side -> travels across
        gustX = side * 45;
        gustStrength = 2.8;
      },
      dispose,
    };
  } catch (e) {
    dispose();
    throw e;
  }
}

/* ── Low-Quality Illustration Subcomponent ─────────────────── */
function KilimanjaroLowIllustration() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#10182B" }}>
      {/* CSS Stars */}
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `
          radial-gradient(1px 1px at 15% 20%, #F7FAFC, transparent),
          radial-gradient(1.5px 1.5px at 35% 15%, #F7FAFC, transparent),
          radial-gradient(1px 1px at 55% 25%, #F7FAFC, transparent),
          radial-gradient(2px 2px at 75% 10%, #F7FAFC, transparent),
          radial-gradient(1.5px 1.5px at 90% 30%, #F7FAFC, transparent),
          radial-gradient(1px 1px at 25% 45%, #F7FAFC, transparent),
          radial-gradient(1.5px 1.5px at 48% 40%, #F7FAFC, transparent),
          radial-gradient(1px 1px at 68% 50%, #F7FAFC, transparent),
          radial-gradient(2px 2px at 82% 42%, #F7FAFC, transparent)
        `,
        backgroundSize: "cover",
        opacity: 0.65,
      }} />

      {/* Moon Disc */}
      <div style={{
        position: "absolute",
        left: "12%",
        top: "14%",
        width: "36px",
        height: "36px",
        background: "#F7FAFC",
        borderRadius: "50%",
        boxShadow: "0 0 25px 8px rgba(247, 250, 252, 0.22)",
      }} />

      {/* Mountains & Grass SVG */}
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: "75%",
        }}
      >
        {/* Ridge 0: Farthest Kilimanjaro Silhouette */}
        <path
          d="M 0 600 L 0 350 Q 250 350 400 240 Q 500 150 550 150 Q 600 150 700 240 Q 800 350 1000 350 L 1000 600 Z"
          fill="#182236"
          opacity="0.9"
        />
        {/* Snow cap */}
        <path
          d="M 465 190 Q 500 150 550 150 Q 600 150 635 190 Q 610 210 595 200 Q 580 220 550 205 Q 520 220 505 200 Q 490 210 465 190 Z"
          fill="#F7FAFC"
          opacity="0.8"
        />

        {/* Ridge 1: Medium hills */}
        <path
          d="M 0 600 L 0 390 Q 200 280 380 340 Q 600 410 750 310 Q 900 250 1000 320 L 1000 600 Z"
          fill="#121A2A"
        />

        {/* Ridge 2: Closer hills */}
        <path
          d="M 0 600 L 0 440 Q 150 380 300 410 Q 500 460 680 390 Q 850 340 1000 400 L 1000 600 Z"
          fill="#0D131F"
        />

        {/* Ridge 3: Nearest hills */}
        <path
          d="M 0 600 L 0 500 Q 250 440 500 480 Q 750 520 1000 460 L 1000 600 Z"
          fill="#080B14"
        />

        {/* CSS-Animated Low Grass Silhouette */}
        <g className="low-grass-blade">
          <path
            d="M 0 600 Q 50 540 100 550 Q 150 560 200 540 Q 250 550 300 535 Q 350 545 400 530 Q 450 540 500 535 Q 550 545 600 528 Q 650 538 700 532 Q 750 542 800 525 Q 850 535 900 530 Q 950 540 1000 520 L 1000 600 L 0 600 Z"
            fill="url(#grassGrad)"
          />
        </g>

        <defs>
          <linearGradient id="grassGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#2E6E6A" />
            <stop offset="50%" stopColor="#7FA6B8" />
            <stop offset="100%" stopColor="#F7FAFC" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/* ── React Wrapper Component ───────────────────────────────── */
export default function KilimanjaroNight({
  open,
  onControllerReady,
}: {
  open: boolean;
  onControllerReady?: (ctrl: KilimanjaroController) => void;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const ctrlRef = useRef<KilimanjaroController | null>(null);
  const [quality, setQuality] = useState<KilimanjaroQuality>("low");
  const [shouldRender, setShouldRender] = useState(false);

  // Mount only while menuOpen (+ close transition), unmount after wipe-out
  useEffect(() => {
    if (open) {
      setShouldRender(true);
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 500); // matches the .5s opacity fadeout transition
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!shouldRender) return;

    const host = mountRef.current;
    if (!host) return;

    let cancelled = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    const fail = () => {
      ctrlRef.current?.dispose();
      ctrlRef.current = null;
      setQuality("low");
    };

    const init = async () => {
      try {
        const { createKilimanjaro } = await import("./KilimanjaroNight");
        if (cancelled) return;
        
        const initialQuality: KilimanjaroQuality = (!mobile && !reduced) ? "high" : "low";
        setQuality(initialQuality);

        if (initialQuality === "high") {
          const ctrl = createKilimanjaro(host, {
            quality: "high",
            mobile,
            reducedMotion: reduced,
          });
          ctrlRef.current = ctrl;
          onControllerReady?.(ctrl);
        }
      } catch {
        if (!cancelled) fail();
      }
    };

    init();

    return () => {
      cancelled = true;
      ctrlRef.current?.dispose();
      ctrlRef.current = null;
    };
  }, [shouldRender]);

  // Expose no-op controller if in low quality mode to prevent parent reference exceptions
  useEffect(() => {
    if (shouldRender && quality === "low") {
      onControllerReady?.({
        setQuality: () => {},
        setReducedMotion: () => {},
        triggerGust: () => {},
        dispose: () => {},
      });
    }
  }, [shouldRender, quality]);

  // Preload assets during idle time after first paint
  useEffect(() => {
    const idle = window.requestIdleCallback?.(() => {
      if ("three" in window) return;
      import("three").catch(() => {});
    }, { timeout: 3000 });
    return () => window.cancelIdleCallback?.(idle);
  }, []);

  if (!shouldRender) return null;

  return (
    <div
      className="kilimanjaro-night-container"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 1,
        pointerEvents: "none",
        opacity: open ? 1 : 0,
        transition: "opacity .5s ease",
        overflow: "hidden",
      }}
    >
      {/* Scope-specific CSS overrides inside overlay scope */}
      <style>{`
        .menu {
          --ink: #10182B !important;
          --forest: #10182B !important;
          --moss: #2E6E6A !important;
          --sage: #7FA6B8 !important;
          --sand: #D9C08A !important;
          --ivory: #F7FAFC !important;
          --line: rgba(127, 166, 184, 0.2) !important;
          background-color: #10182B !important;
          color: #F7FAFC !important;
        }
        .menu p {
          color: #7FA6B8 !important;
        }
        .menu a {
          color: #F7FAFC !important;
        }
        .menu a:hover {
          color: #D9C08A !important;
        }
        .menu > p, .menu > a {
          position: relative !important;
          z-index: 10 !important;
        }
        @keyframes lowGrassSway {
          0%, 100% { transform: skewX(-4deg) translateY(0); }
          50% { transform: skewX(4deg) translateY(-2px); }
        }
        .low-grass-blade {
          transform-origin: bottom center;
          animation: lowGrassSway 5s ease-in-out infinite;
        }
      `}</style>

      {quality === "high" ? (
        <div ref={mountRef} style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }} />
      ) : (
        <KilimanjaroLowIllustration />
      )}
    </div>
  );
}
