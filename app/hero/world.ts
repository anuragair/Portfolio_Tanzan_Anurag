import * as THREE from "three";
import { cloudFragment, cloudVertex, grassFragment, grassVertex, starFragment, starVertex } from "./shaders";

export type HeroQuality = "high" | "low";
export interface HeroController {
  setQuality: (quality: HeroQuality, manual?: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  triggerGust: (side: -1 | 1) => void;
  dispose: () => void;
}
interface Options {
  quality: HeroQuality;
  theme?: "day" | "night";
  reducedMotion: boolean;
  onReady: () => void;
  onQuality: (quality: HeroQuality) => void;
  onFailure: () => void;
}

// Shared by the CPU terrain and grass roots so blades never float above the ground.
const heightAt = (x: number, z: number) => Math.sin(x * .075 + z * .045) * .52 + Math.cos(z * .085) * .28 + Math.sin(x * .2 - z * .11) * .09;
const clamp = THREE.MathUtils.clamp;

// Deterministic 2D gradient noise keeps the mountain silhouette procedural without
// adding a noise dependency to the initial bundle.
const hash2 = (x: number, y: number, seed: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
};
const perlin2 = (x: number, y: number, seed: number) => {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const fade = (value: number) => value * value * value * (value * (value * 6 - 15) + 10);
  const gradient = (ix: number, iy: number, dx: number, dy: number) => {
    const angle = hash2(ix, iy, seed) * Math.PI * 2;
    return Math.cos(angle) * dx + Math.sin(angle) * dy;
  };
  const sx = fade(fx), sy = fade(fy);
  const nx0 = THREE.MathUtils.lerp(gradient(x0, y0, fx, fy), gradient(x0 + 1, y0, fx - 1, fy), sx);
  const nx1 = THREE.MathUtils.lerp(gradient(x0, y0 + 1, fx, fy - 1), gradient(x0 + 1, y0 + 1, fx - 1, fy - 1), sx);
  return THREE.MathUtils.lerp(nx0, nx1, sy) * 1.7;
};
const mountainNoise = (x: number, y: number, seed: number) => perlin2(x, y, seed) * .62 + perlin2(x * 2.1, y * 2.1, seed + 11) * .25 + perlin2(x * 4.2, y * 4.2, seed + 23) * .13;

export function createHero(host: HTMLDivElement, options: Options): HeroController {
  const isNight = options.theme === "night";
  const hero = host.closest<HTMLElement>(".hero") || host.closest<HTMLElement>(".menu") || host;
  const resources = new Set<{ dispose: () => void }>();
  const own = <T extends { dispose: () => void }>(resource: T): T => { resources.add(resource); return resource; };
  let renderer: THREE.WebGLRenderer | undefined;
  let frame = 0, disposed = false;
  const listeners: Array<() => void> = [];
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    listeners.forEach(remove => remove());
    resources.forEach(resource => resource.dispose());
    renderer?.dispose();
    renderer?.domElement.remove();
  };

  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    const gl = renderer;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = isNight ? .34 : .42;
    host.appendChild(gl.domElement);
    const scene = new THREE.Scene();
    const haze = new THREE.Color(isNight ? "#354b61" : "#9b786f");
    scene.fog = new THREE.Fog(haze, 30, 185);
    const camera = new THREE.PerspectiveCamera(46, 1, .1, 600);
    camera.position.set(0, 3.1, 13);
    camera.lookAt(0, 4.3, -45);

    const sunDirection = new THREE.Vector3(.34, .042, -1).normalize();
    const skyUniforms = {
      uHorizon: { value: new THREE.Color(isNight ? "#6e7891" : "#e2a06f") },
      uMid: { value: new THREE.Color(isNight ? "#334d68" : "#456b69") },
      uZenith: { value: new THREE.Color(isNight ? "#111a35" : "#202b4b") },
      uSunDirection: { value: sunDirection.clone() },
      uSunColor: { value: new THREE.Color(isNight ? "#b9c5e2" : "#ffd08b") },
    };
    const skyMaterial = own(new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vSkyDirection;
        void main() {
          vSkyDirection = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uHorizon;
        uniform vec3 uMid;
        uniform vec3 uZenith;
        uniform vec3 uSunDirection;
        uniform vec3 uSunColor;
        varying vec3 vSkyDirection;
        void main() {
          vec3 direction = normalize(vSkyDirection);
          float height = clamp(direction.y * .5 + .5, 0.0, 1.0);
          vec3 color = mix(uHorizon, uMid, smoothstep(.02, .42, height));
          color = mix(color, uZenith, smoothstep(.38, .94, height));
          float sun = pow(max(dot(direction, normalize(uSunDirection)), 0.0), 48.0);
          color += uSunColor * sun * .22;
          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    }));
    const sky = new THREE.Mesh(own(new THREE.SphereGeometry(450, 32, 16)), skyMaterial);
    sky.renderOrder = -10;
    scene.add(sky);

    const light = new THREE.DirectionalLight(isNight ? "#c9d8f2" : "#ffc27d", isNight ? 0.22 : 1.15);
    light.position.copy(sunDirection).multiplyScalar(60);

    const hemiLight = new THREE.HemisphereLight(
      isNight ? "#314f67" : "#b7a07d",
      isNight ? "#10182B" : "#283525",
      isNight ? .8 : .82
    );
    scene.add(light, hemiLight);

    const rayMaterial = own(new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: isNight ? .08 : .18 }, uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vRayUv;
        void main() {
          vRayUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform float uTime;
        varying vec2 vRayUv;
        void main() {
          vec2 p = vRayUv - .5;
          float distanceFromSun = length(p * vec2(1.0, .72));
          float angle = atan(p.y, p.x);
          float rays = pow(max(cos(angle * 9.0 + sin(uTime * .08) * .12), 0.0), 24.0);
          float veil = (1.0 - smoothstep(.04, .74, distanceFromSun)) * (1.0 - smoothstep(.02, .56, abs(p.x)));
          float alpha = rays * veil * uOpacity;
          if (alpha < .002) discard;
          gl_FragColor = vec4(1.0, .63, .32, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    }));
    const sunRays = new THREE.Mesh(own(new THREE.PlaneGeometry(72, 48)), rayMaterial);
    sunRays.renderOrder = -5;
    scene.add(sunRays);

    const makeTerrain = (segments: number) => {
      const geometry = own(new THREE.PlaneGeometry(160, 130, segments, Math.round(segments * .8)));
      geometry.rotateX(-Math.PI / 2); geometry.translate(0, -.035, -40);
      const position = geometry.attributes.position;
      const colors = new Float32Array(position.count * 3);
      const soil = new THREE.Color();
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), z = position.getZ(i);
        position.setY(i, heightAt(x, z) - .035);
        const mix = (Math.sin(x * .19) * Math.cos(z * .15) + 1) * .5;
        if (isNight) {
          soil.set("#182236").lerp(new THREE.Color("#121A2A"), mix * .5);
        } else {
          soil.set("#454b2e").lerp(new THREE.Color("#8c7950"), mix * .5);
        }
        soil.toArray(colors, i * 3);
      }
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      return geometry;
    };
    const terrain = new THREE.Mesh(makeTerrain(72), own(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
    scene.add(terrain);

    const mountainConfigs = [
      { z: -122, depth: 42, base: -.4, height: 19, seed: 7, color: isNight ? "#28344c" : "#89918a" },
      { z: -94, depth: 36, base: -.7, height: 14, seed: 19, color: isNight ? "#1d2940" : "#687966" },
      { z: -68, depth: 30, base: -.9, height: 9, seed: 31, color: isNight ? "#151f34" : "#4d604d" },
    ];
    const mountainRanges = mountainConfigs.map(config => {
      const materialColor = new THREE.Color(config.color);
      const makeRange = (segments: number) => {
        const geometry = own(new THREE.PlaneGeometry(210, config.depth, segments, Math.max(10, Math.round(segments * .22))));
        geometry.rotateX(-Math.PI / 2);
        const position = geometry.attributes.position;
        const colors = new Float32Array(position.count * 3);
        const vertexColor = new THREE.Color();
        for (let i = 0; i < position.count; i++) {
          const x = position.getX(i), localZ = position.getZ(i);
          const edge = Math.pow(clamp(1 - Math.abs(x) / 112, 0, 1), .55);
          const ridge = clamp(.52 + mountainNoise(x * .032 + config.seed, localZ * .07, config.seed), 0, 1);
          const spires = Math.max(0, mountainNoise(x * .075 + config.seed * 2, localZ * .12, config.seed + 4));
          const depthLift = 1 - Math.abs(localZ) / config.depth * .28;
          const y = config.base + config.height * edge * depthLift * (.18 + ridge * .58 + spires * .2);
          position.setY(i, y);
          const lit = clamp((y - config.base) / config.height, 0, 1);
          vertexColor.copy(materialColor).lerp(new THREE.Color(isNight ? "#75839a" : "#c0b79e"), lit * .22 + (1 - edge) * .13);
          vertexColor.toArray(colors, i * 3);
        }
        geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        geometry.computeVertexNormals();
        return geometry;
      };
      const mesh = new THREE.Mesh(makeRange(options.quality === "high" ? 84 : 48), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: true }));
      mesh.position.z = config.z;
      mesh.userData.makeRange = makeRange;
      scene.add(mesh);
      return mesh;
    });

    // Night Sky Elements
    let stars: THREE.Points | undefined;
    let moon: THREE.Mesh | undefined;
    let halo: THREE.Sprite | undefined;
    let shootingStar: THREE.Line | null = null;
    let shootingTimer = 0;

    if (isNight) {
      const STAR_COUNT = 600;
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
          uMotion: { value: options.reducedMotion ? 0 : 1 },
          uStarColor: { value: new THREE.Color("#F7FAFC") }
        },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

      const moonGeo = own(new THREE.SphereGeometry(1.2, 24, 24));
      const moonMat = own(new THREE.MeshBasicMaterial({ color: "#F7FAFC" }));
      moon = new THREE.Mesh(moonGeo, moonMat);
      moon.position.set(-15, 10, -50);
      scene.add(moon);

      const haloCanvas = document.createElement("canvas");
      haloCanvas.width = 128; haloCanvas.height = 128;
      const hCtx = haloCanvas.getContext("2d")!;
      const grad = hCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(247, 250, 252, 0.75)");
      grad.addColorStop(0.3, "rgba(247, 250, 252, 0.25)");
      grad.addColorStop(1, "rgba(247, 250, 252, 0.0)");
      hCtx.fillStyle = grad; hCtx.fillRect(0, 0, 128, 128);

      const haloTex = own(new THREE.CanvasTexture(haloCanvas));
      const haloMat = own(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false }));
      halo = new THREE.Sprite(haloMat);
      halo.position.copy(moon.position);
      halo.scale.set(12, 12, 1);
      scene.add(halo);
    }

    // One 1K locally generated silhouette texture shared by six trees, no asset downloads.
    const atlas = document.createElement("canvas"); atlas.width = 1024; atlas.height = 512;
    const ctx = atlas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.fillStyle = "#203224"; ctx.strokeStyle = "#203224";
    const trunk = new Path2D("M505 512 C492 420 521 343 508 270 L474 215 L484 207 L522 244 L558 188 L570 194 L539 264 C530 351 521 419 536 512 Z"); ctx.fill(trunk);
    // Branches are visible underneath a finely broken, umbrella-shaped canopy.
    ctx.lineCap = "round";
    for (let i=0;i<17;i++) {
      const x=165+i*43, y=165+Math.sin(i*1.7)*24;
      ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(516,280);ctx.quadraticCurveTo(440+(x-440)*.5,215,x,y);ctx.stroke();
    }
    let seed = 937;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i=0;i<780;i++) {
      const x=105+random()*810;
      const envelope=Math.sqrt(Math.max(0,1-Math.pow((x-510)/420,2)));
      const y=185-envelope*90+random()*envelope*96;
      ctx.beginPath();ctx.ellipse(x,y,5+random()*24,3+random()*9,random()*.4,0,Math.PI*2);ctx.fill();
    }
    const treeTexture = own(new THREE.CanvasTexture(atlas)); treeTexture.colorSpace=THREE.SRGBColorSpace;
    const treeMaterial = own(new THREE.MeshLambertMaterial({ map: treeTexture, alphaTest: .45, side: THREE.DoubleSide }));
    const treeGeometry = own(new THREE.PlaneGeometry(1,1));
    [[-22,-35,12], [17,-26,15], [31,-52,10], [-8,-58,8], [-37,-65,13], [4,-72,7]].forEach(([x,z,width])=>{
      const tree=new THREE.Mesh(treeGeometry,treeMaterial);
      tree.scale.set(width,width*.5,1);tree.position.set(x,heightAt(x,z)+width*.25,z);scene.add(tree);
    });

    const grassUniforms = {
      uTime: { value: 0 }, uMotion: { value: options.reducedMotion ? 0 : 1 },
      uPointer: { value: new THREE.Vector3(0,0,0) }, uInfluence: { value: 0 },
      uGustX: { value: 0 }, uGustStrength: { value: 0 },
      uRootColor: { value: new THREE.Color(isNight ? "#2E6E6A" : "#1f3526") },
      uMidColor: { value: new THREE.Color(isNight ? "#7FA6B8" : "#707c42") },
      uTipColor: { value: new THREE.Color(isNight ? "#F7FAFC" : "#d1b778") },
      uFogColor: { value: haze },
    };
    const grassMaterial = own(new THREE.ShaderMaterial({ uniforms: grassUniforms, vertexShader: grassVertex, fragmentShader: grassFragment, side: THREE.DoubleSide }));
    // Eight spatial tiles permit real frustum culling: at most eight grass draw calls.
    const grassTiles: THREE.InstancedBufferGeometry[] = [];
    const capacity = 12500;
    for (let tile = 0; tile < 8; tile++) {
      const geometry = own(new THREE.InstancedBufferGeometry());
      geometry.setAttribute("position", new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.34,.4,0,.34,.4,0,-.16,.78,0,.16,.78,0,0,1,0],3));
      geometry.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]);
      const roots=new Float32Array(capacity*4), shapes=new Float32Array(capacity*4);
      const x0=(tile%4-2)*24, z0=Math.floor(tile/4)*34-57;
      for(let i=0;i<capacity;i++) {
        const x=x0+random()*24, z=z0+random()*34;
        roots.set([x,heightAt(x,z),z,.45+random()*.85],i*4);
        shapes.set([random()*Math.PI*2,.026+random()*.045,random(),(random()-.5)*.55],i*4);
      }
      geometry.setAttribute("aRoot",new THREE.InstancedBufferAttribute(roots,4));
      geometry.setAttribute("aShape",new THREE.InstancedBufferAttribute(shapes,4));
      geometry.boundingBox=new THREE.Box3(new THREE.Vector3(x0-2,-1,z0-2),new THREE.Vector3(x0+26,3,z0+36));
      geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new THREE.Sphere());
      grassTiles.push(geometry);scene.add(new THREE.Mesh(geometry,grassMaterial));
    }

    const cloudUniforms={
      uTime:{value:0},
      uDetail:{value:1},
      uCloudDark:{value: new THREE.Color(isNight ? "#10182B" : "#857a5e")},
      uCloudLight:{value: new THREE.Color(isNight ? "#7FA6B8" : "#f0c987")}
    };
    const cloudMaterial=own(new THREE.ShaderMaterial({uniforms:cloudUniforms,vertexShader:cloudVertex,fragmentShader:cloudFragment,transparent:true,depthWrite:false}));
    const cloudGeometry=own(new THREE.PlaneGeometry(85,18));
    const clouds=[new THREE.Mesh(cloudGeometry,cloudMaterial),new THREE.Mesh(cloudGeometry,cloudMaterial)];
    clouds[0].position.set(-30,24,-130);clouds[1].position.set(40,19,-125);scene.add(...clouds);

    let quality=options.quality, reduced=options.reducedMotion, manual=false;
    let visible=false, previous=0, elapsed=0, slowTime=0, warmup=0, lowResolution=false;
    let rect=hero.getBoundingClientRect(), heroHeight=rect.height, heroTop=rect.top+scrollY;
    const target=new THREE.Vector2(), pointer=new THREE.Vector2(), origin=new THREE.Vector2(), raycaster=new THREE.Raycaster();
    const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-.35), hit=new THREE.Vector3();
    let hover=false, progress=0;

    let gustActive = false;
    let gustDir = 0;
    let gustX = 0;
    let gustStrength = 0;
    const resize=()=>{
      rect=hero.getBoundingClientRect();heroHeight=rect.height;heroTop=rect.top+scrollY;
      const cap=quality==="high" ? 2 : 1;
      gl.setPixelRatio(Math.min(devicePixelRatio,lowResolution ? .7 : cap));
      gl.setSize(host.clientWidth,host.clientHeight,false);
      camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();
      schedule();
    };
    const setQuality=(next:HeroQuality, fromUser=false)=>{
      quality=next;manual=fromUser || manual;slowTime=0;warmup=0;lowResolution=false;
      const count=next==="high" ? 12500 : 4000;
      grassTiles.forEach(tile=>{tile.instanceCount=count});
      clouds[1].visible=next==="high";cloudUniforms.uDetail.value=next==="high" ? 1 : 0;
      const old=terrain.geometry; terrain.geometry=makeTerrain(next==="high" ? 100 : 40);old.dispose();resources.delete(old);
      mountainRanges.forEach(mountain => {
        const oldMountain = mountain.geometry;
        const makeRange = mountain.userData.makeRange as (segments: number) => THREE.PlaneGeometry;
        mountain.geometry = makeRange(next === "high" ? 84 : 48);
        oldMountain.dispose(); resources.delete(oldMountain);
      });
      host.dataset.quality=next;host.dataset.blades=String(count*8);
      if (isNight) {
        if (stars) stars.visible = next === "high";
        if (moon) moon.visible = next === "high";
        if (halo) halo.visible = next === "high";
      }
      options.onQuality(next);resize();
    };
    function schedule() { if(!frame && !disposed && visible && !document.hidden) frame=requestAnimationFrame(render); }
    const onScroll=()=>{
      if (isNight) {
        progress = hero.scrollTop / heroHeight; // internal scroll if it's a menu
      } else {
        progress=clamp((scrollY-heroTop)/heroHeight,0,1);
      }
      schedule()
    };
    const onPointer=(event:PointerEvent)=>{
      if(reduced)return;
      target.set(clamp((event.clientX-rect.left)/rect.width*2-1,-1,1),clamp(1-(event.clientY-(heroTop-scrollY))/heroHeight*2,-1,1));
      hover=true;schedule();
    };
    const leave=()=>{hover=false;target.set(0,0)};
    const visibility=()=>{previous=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else schedule()};
    const lost=(event:Event)=>{event.preventDefault();dispose();options.onFailure()};
    hero.addEventListener("pointermove",onPointer,{passive:true});hero.addEventListener("pointerleave",leave);
    window.addEventListener("scroll",onScroll,{passive:true});document.addEventListener("visibilitychange",visibility);
    gl.domElement.addEventListener("webglcontextlost",lost);
    listeners.push(()=>hero.removeEventListener("pointermove",onPointer),()=>hero.removeEventListener("pointerleave",leave),()=>window.removeEventListener("scroll",onScroll),()=>document.removeEventListener("visibilitychange",visibility),()=>gl.domElement.removeEventListener("webglcontextlost",lost));
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;previous=0;if(!visible){cancelAnimationFrame(frame);frame=0}else schedule()});observer.observe(hero);listeners.push(()=>observer.disconnect());
    const sizes=new ResizeObserver(resize);sizes.observe(host);listeners.push(()=>sizes.disconnect());
    let first=true;
    gl.debug.onShaderError=()=>{queueMicrotask(()=>{if(!disposed){dispose();options.onFailure()}})};
    function render(now:number) {
      frame=0;if(disposed||!visible||document.hidden)return;
      try {
        const raw=previous ? (now-previous)/1000 : 1/60;
        const dt=Math.min(raw,.05);previous=now;
        if(!reduced)elapsed+=dt;
        const damping=1-Math.exp(-dt*3.5);
        pointer.lerp(reduced ? origin : target,damping);
        const p=reduced ? 0 : progress;
        camera.position.set(pointer.x*.65,3.1+pointer.y*.16+p*.5,13-p*3.3);
        camera.lookAt(pointer.x*1.2,4.3+pointer.y*.1+p*1.6,-45);
        const azimuth=.33+pointer.x*.087, elevation=.042+pointer.y*.008;
        sunDirection.set(Math.sin(azimuth),elevation,-Math.cos(azimuth)).normalize();
        skyUniforms.uSunDirection.value.copy(sunDirection);
        sunRays.position.copy(sunDirection).multiplyScalar(104);
        sunRays.lookAt(camera.position);
        rayMaterial.uniforms.uTime.value = elapsed;
        light.position.copy(sunDirection).multiplyScalar(60);
        grassUniforms.uTime.value=elapsed;grassUniforms.uMotion.value=reduced ? 0 : 1;
        cloudUniforms.uTime.value=elapsed;

        if (gustActive) {
          gustX += gustDir * dt * 95.0;
          gustStrength -= dt * 2.2;
          if (gustStrength <= 0 || Math.abs(gustX) > 70) {
            gustActive = false; gustStrength = 0;
          }
        }
        grassUniforms.uGustX.value = gustX;
        grassUniforms.uGustStrength.value = gustStrength;

        if (isNight && stars) {
          (stars.material as THREE.ShaderMaterial).uniforms.uTime.value = elapsed;
          (stars.material as THREE.ShaderMaterial).uniforms.uMotion.value = reduced ? 0 : 1;
          if (halo) halo.material.opacity = 0.65 + Math.sin(elapsed * 0.35) * 0.12;

          if (!reduced) {
            shootingTimer += dt;
            if (shootingTimer > 14) {
              shootingTimer = 0;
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
                pts.push(new THREE.Vector3(sx + t * 5.0, sy - t * 3.5, sz + t * 2.0));
              }
              shootingStar = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({
                color: "#D9C08A", transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
              }));
              scene.add(shootingStar);
            }
            if (shootingStar) {
              shootingStar.position.x += dt * 32.0;
              shootingStar.position.y -= dt * 22.0;
              const mat = shootingStar.material as THREE.LineBasicMaterial;
              mat.opacity -= dt * 1.2;
              if (mat.opacity <= 0) { scene.remove(shootingStar); shootingStar = null; }
            }
          }
        }
        if(hover&&!reduced) {
          raycaster.setFromCamera(pointer,camera);
          const intersection=raycaster.ray.intersectPlane(groundPlane,hit);
          if(intersection && hit.distanceTo(camera.position)<70) {
            grassUniforms.uPointer.value.lerp(hit,1-Math.exp(-dt*9));
            grassUniforms.uInfluence.value=THREE.MathUtils.lerp(grassUniforms.uInfluence.value,1,damping);
          } else grassUniforms.uInfluence.value*=1-damping;
        } else grassUniforms.uInfluence.value*=1-damping;
        gl.render(scene,camera);
        if(first){first=false;options.onReady()}
        // Sustained frame pressure reduces cost. Ignore startup and offscreen intervals.
        warmup+=dt;
        if(!manual&&!reduced&&warmup>3) {
          slowTime=raw>.028 ? slowTime+dt : Math.max(0,slowTime-dt*.5);
          if(slowTime>2.5) {
            if(quality==="high")setQuality("low");
            else if(!lowResolution){lowResolution=true;slowTime=0;resize()}
            else if(raw>.05){dispose();options.onFailure();return}
          }
        }
        if(!reduced)schedule();
      } catch { dispose();options.onFailure(); }
    }
    setQuality(quality);onScroll();
    return {
      setQuality,
      setReducedMotion:(value)=>{reduced=value;pointer.set(0,0);target.set(0,0);hover=false;schedule()},
      triggerGust: (side) => {
        gustActive = true;
        gustDir = -side;
        gustX = side * 45;
        gustStrength = 2.8;
        schedule();
      },
      dispose
    };
  } catch(error) { dispose();throw error; }
}
