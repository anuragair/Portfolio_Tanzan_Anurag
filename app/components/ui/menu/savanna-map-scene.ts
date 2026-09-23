import * as THREE from "three";
import { grassFragment, grassVertex } from "../../../hero/shaders";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { SAVANNA_MODEL_URL, SAVANNA_MODEL_VIEW } from "./savanna-model-config";

type Section = "home" | "about" | "work" | "expertise" | "experience" | "contact";
type Controller = { focus: (section: Section) => void; setQuality: (quality: "low" | "high") => void; dispose: () => void };
const spots: Record<Section, [number, number]> = { home: [-25, 16], about: [-13, 4], work: [0, -6], expertise: [17, 8], experience: [28, -4], contact: [38, -22] };
const heightAt = (x: number, z: number) => Math.sin(x * .075 + z * .045) * .52 + Math.cos(z * .085) * .28 + Math.sin(x * .2 - z * .11) * .09;
type Palette = Record<"soil" | "wall" | "wood" | "roof" | "stone" | "ivory" | "glow" | "grass", THREE.Material>;
type Landmark = THREE.Group & { userData: { section?: Section; pulse?: (time: number, active: boolean) => void } };
type ModelRuntime = {
  rig: THREE.Group;
  visual: THREE.Group;
  shadow: THREE.Mesh;
  proxy: THREE.Mesh;
  center: THREE.Vector3;
  radius: number;
  materials: THREE.Material[];
  fade: number;
  simplified: THREE.Object3D[];
};

const MODEL_GRADE = ["#40533d", "#758267", "#a6a988", "#e4dcc3"].map(color => new THREE.Color(color));

function gradeModelMaterial(source: THREE.Material) {
  const sourceColor = (source as THREE.Material & { color?: THREE.Color }).color;
  const luminance = sourceColor ? sourceColor.r * .2126 + sourceColor.g * .7152 + sourceColor.b * .0722 : .5;
  const color = MODEL_GRADE[luminance < .2 ? 0 : luminance < .42 ? 1 : luminance < .72 ? 2 : 3].clone();
  return new THREE.MeshStandardMaterial({ color, roughness: .9, metalness: 0, envMap: null });
}

function simplifyModel(runtime: ModelRuntime, high: boolean) {
  runtime.simplified.forEach(mesh => { mesh.visible = high; });
}

function disposeDetachedModel(root: THREE.Object3D) {
  const textures = new Set<THREE.Texture>(); const materials = new Set<THREE.Material>();
  root.traverse(object => {
    const mesh = object as THREE.Mesh; if (mesh.geometry) mesh.geometry.dispose();
    const list = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    list.forEach(material => { materials.add(material); const record = material as THREE.Material & Record<string, unknown>; Object.values(record).forEach(value => { if (value instanceof THREE.Texture) textures.add(value); }); });
  });
  materials.forEach(material => material.dispose()); textures.forEach(texture => texture.dispose());
}

type ModelLoadError = Error & { status?: number; url?: string };

function modelError(message: string, status: number, url: string, cause?: unknown): ModelLoadError {
  const error = new Error(message) as ModelLoadError;
  error.status = status;
  error.url = url;
  if (cause) error.cause = cause;
  return error;
}

function groundHeight(ground: THREE.Mesh, x: number, z: number) {
  const raycaster = new THREE.Raycaster(); raycaster.set(new THREE.Vector3(x, 100, z), new THREE.Vector3(0, -1, 0));
  return raycaster.intersectObject(ground, false)[0]?.point.y ?? heightAt(x, z);
}

function createWaterholeRuntime(ground: THREE.Mesh, high: boolean): ModelRuntime {
  const rig = new THREE.Group(); const visual = new THREE.Group(); rig.userData.savannaTheme = true; rig.add(visual);
  const waterMaterial = new THREE.MeshStandardMaterial({ color: "#758267", roughness: .28, metalness: 0, transparent: true, opacity: .88, envMap: null }); waterMaterial.userData = { savannaTheme: true, modelBaseTransparent: true, modelBaseDepthWrite: true }; const water = new THREE.Mesh(new THREE.CircleGeometry(4.5, high ? 48 : 24), waterMaterial); water.rotation.x = -Math.PI / 2; water.userData.savannaTheme = true; visual.add(water);
  const reflection = new THREE.Mesh(new THREE.CircleGeometry(3.9, high ? 32 : 18), new THREE.MeshBasicMaterial({ color: "#e4dcc3", transparent: true, opacity: .14, depthWrite: false })); reflection.rotation.x = -Math.PI / 2; reflection.scale.set(1, .34, 1); reflection.position.y = .018; visual.add(reflection);
  const reedMaterial = new THREE.MeshStandardMaterial({ color: "#40533d", roughness: .9, metalness: 0, envMap: null }); reedMaterial.userData = { savannaTheme: true, modelBaseTransparent: false, modelBaseDepthWrite: true };
  const reedCount = high ? 18 : 10;
  for (let i = 0; i < reedCount; i++) { const angle = i / reedCount * Math.PI * 2; const reed = new THREE.Mesh(new THREE.CylinderGeometry(.035, .06, .7 + (i % 3) * .12, 5), reedMaterial); reed.position.set(Math.cos(angle) * 4.75, .35, Math.sin(angle) * 4.75); reed.rotation.z = (i % 2 ? .12 : -.12); visual.add(reed); }
  const shadowMaterial = new THREE.MeshBasicMaterial({ color: "#26382b", transparent: true, opacity: .2, depthWrite: false, blending: THREE.MultiplyBlending }); const shadow = new THREE.Mesh(new THREE.CircleGeometry(4.9, high ? 40 : 22), shadowMaterial); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1.45, .62, 1); shadow.position.y = .025; rig.add(shadow);
  const proxy = new THREE.Mesh(new THREE.SphereGeometry(4.9, 12, 8), new THREE.MeshBasicMaterial({ color: "#d7b778", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); proxy.position.y = .35; rig.add(proxy);
  rig.position.set(SAVANNA_MODEL_VIEW.anchor.x, groundHeight(ground, SAVANNA_MODEL_VIEW.anchor.x, SAVANNA_MODEL_VIEW.anchor.z) + .06, SAVANNA_MODEL_VIEW.anchor.z);
  const center = new THREE.Vector3(rig.position.x, rig.position.y + .35, rig.position.z);
  return { rig, visual, shadow, proxy, center, radius: 4.9, materials: [waterMaterial, reedMaterial], fade: 0, simplified: [] };
}

async function loadSavannaModel(renderer: THREE.WebGLRenderer, ground: THREE.Mesh, high: boolean, disposed: () => boolean): Promise<ModelRuntime | null> {
  let status = 0;
  const head = await fetch(SAVANNA_MODEL_URL, { method: "HEAD", cache: "no-store" });
  status = head.status;
  if (!head.ok) throw modelError(`Model request failed with HTTP ${head.status}`, status, SAVANNA_MODEL_URL);
  const [{ GLTFLoader }, { DRACOLoader }, { KTX2Loader }, meshopt, { mergeGeometries }] = await Promise.all([
    import("three/addons/loaders/GLTFLoader.js"), import("three/addons/loaders/DRACOLoader.js"), import("three/addons/loaders/KTX2Loader.js"), import("three/addons/libs/meshopt_decoder.module.js"),
    import("three/addons/utils/BufferGeometryUtils.js"),
  ]);
  const loader = new GLTFLoader(); const draco = new DRACOLoader(); const ktx2 = new KTX2Loader();
  const extension = SAVANNA_MODEL_URL.split(/[?#]/)[0].split(".").pop()?.toLowerCase();
  if (extension === "glb" || extension === "gltf") {
    draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    loader.setDRACOLoader(draco);
    loader.setMeshoptDecoder(meshopt.MeshoptDecoder);
  }
  ktx2.setTranscoderPath("https://unpkg.com/three@0.185.1/examples/jsm/libs/basis/"); ktx2.detectSupport(renderer); loader.setKTX2Loader(ktx2);
  const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => loader.load(SAVANNA_MODEL_URL, value => resolve(value), undefined, error => reject(modelError(error instanceof Error ? error.message : String(error), status, SAVANNA_MODEL_URL, error))));
  if (disposed()) { disposeDetachedModel(gltf.scene); draco.dispose(); ktx2.dispose(); return null; }

  const source = gltf.scene; source.updateMatrixWorld(true); const records: Array<{ geometry: THREE.BufferGeometry; material: THREE.Material; size: number; bounds: THREE.Vector3 }> = []; const materialCache = new Map<THREE.Material, THREE.Material>();
  source.traverse(object => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const groups = mesh.geometry.groups.length ? mesh.geometry.groups : [{ start: 0, count: mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count, materialIndex: 0 }];
    groups.forEach(group => {
      const sourceMaterial = list[group.materialIndex ?? 0] ?? list[0];
      if (!sourceMaterial) return;
      let material = materialCache.get(sourceMaterial);
      if (!material) {
        material = gradeModelMaterial(sourceMaterial);
        const record = material as THREE.Material & { opacity: number; transparent: boolean; depthWrite: boolean; userData: Record<string, unknown> };
        record.userData = { ...(record.userData || {}), savannaTheme: true, modelBaseTransparent: material.transparent, modelBaseDepthWrite: material.depthWrite };
        record.transparent = true; record.depthWrite = false; record.opacity = 0; record.userData.modelBaseTransparent = false; record.userData.modelBaseDepthWrite = true;
        materialCache.set(sourceMaterial, material);
      }
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      if (mesh.geometry.groups.length) { geometry.clearGroups(); geometry.addGroup(group.start, group.count, 0); }
      geometry.computeBoundingBox(); geometry.computeBoundingSphere();
      const bounds = geometry.boundingBox?.getSize(new THREE.Vector3()) ?? new THREE.Vector3();
      const longest = Math.max(bounds.x, bounds.y, bounds.z); if (Math.min(bounds.x, bounds.y, bounds.z) < longest * .025 && longest > .3) { geometry.dispose(); return; }
      records.push({ geometry, material, size: bounds.length(), bounds });
    });
  });
  if (!records.length) { draco.dispose(); ktx2.dispose(); throw modelError("GLTF contains no renderable meshes", status, SAVANNA_MODEL_URL); }
  const mainRecord = records.reduce((largest, record) => record.size > largest.size ? record : largest); const radial = Math.max(mainRecord.bounds.x, mainRecord.bounds.z); const domeLike = radial > 0 && Math.abs(mainRecord.bounds.x - mainRecord.bounds.z) / radial < .35 && mainRecord.bounds.y / radial < 1.35;
  if (domeLike) { records.forEach(record => record.geometry.dispose()); materialCache.forEach(material => material.dispose()); disposeDetachedModel(source); draco.dispose(); ktx2.dispose(); return createWaterholeRuntime(ground, high); }
  const largest = records.reduce((value, record) => Math.max(value, record.size), 0); const primaryRecords = records.filter(record => record.size >= largest * .075); const secondaryRecords = records.filter(record => record.size < largest * .075); const optimized = new THREE.Group(); const simplified: THREE.Object3D[] = [];
  const addBatches = (batchRecords: Array<{ geometry: THREE.BufferGeometry; material: THREE.Material; size: number; bounds: THREE.Vector3 }>, isSecondary: boolean) => { const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>(); batchRecords.forEach(record => { const geometries = byMaterial.get(record.material) || []; geometries.push(record.geometry); byMaterial.set(record.material, geometries); }); byMaterial.forEach((geometries, material) => { const merged = geometries.length > 1 ? mergeGeometries(geometries, false) : geometries[0]; if (merged) { merged.computeBoundingSphere(); const batch = new THREE.Mesh(merged, material); batch.frustumCulled = true; optimized.add(batch); if (isSecondary) simplified.push(batch); geometries.forEach(geometry => { if (geometry !== merged) geometry.dispose(); }); } else { geometries.forEach(geometry => { const batch = new THREE.Mesh(geometry, material); batch.frustumCulled = true; optimized.add(batch); if (isSecondary) simplified.push(batch); }); } }); };
  addBatches(primaryRecords, false); addBatches(secondaryRecords, true); disposeDetachedModel(source);
  optimized.updateMatrixWorld(true); const optimizedBox = new THREE.Box3().setFromObject(optimized); const optimizedCenter = optimizedBox.getCenter(new THREE.Vector3()); const optimizedSize = optimizedBox.getSize(new THREE.Vector3()); if (optimizedSize.y < Math.min(optimizedSize.x, optimizedSize.z) * .42 && optimizedSize.z > optimizedSize.x * .7) optimized.rotation.x = -Math.PI / 2; optimized.updateMatrixWorld(true); const correctedBox = new THREE.Box3().setFromObject(optimized); const correctedCenter = correctedBox.getCenter(new THREE.Vector3()); const correctedSize = correctedBox.getSize(new THREE.Vector3()); const sourceMax = Math.max(correctedSize.x, correctedSize.y, correctedSize.z) || 1; optimized.position.sub(correctedCenter); optimized.scale.setScalar(SAVANNA_MODEL_VIEW.targetSize / sourceMax); optimized.updateMatrixWorld(true);
  const normalizedBox = new THREE.Box3().setFromObject(optimized); const normalizedSize = normalizedBox.getSize(new THREE.Vector3()); optimized.position.y -= normalizedBox.min.y;
  const raycaster = new THREE.Raycaster(); const rayOrigin = new THREE.Vector3(SAVANNA_MODEL_VIEW.anchor.x, 100, SAVANNA_MODEL_VIEW.anchor.z); raycaster.set(rayOrigin, new THREE.Vector3(0, -1, 0)); const groundHit = raycaster.intersectObject(ground, false)[0];
  const rig = new THREE.Group(); const visual = new THREE.Group(); rig.userData.savannaTheme = true; rig.add(visual); visual.add(optimized);
  rig.position.set(SAVANNA_MODEL_VIEW.anchor.x, (groundHit?.point.y ?? heightAt(SAVANNA_MODEL_VIEW.anchor.x, SAVANNA_MODEL_VIEW.anchor.z)) + .06, SAVANNA_MODEL_VIEW.anchor.z);
  const shadowMaterial = new THREE.MeshBasicMaterial({ color: "#26382b", transparent: true, opacity: 0, depthWrite: false, blending: THREE.MultiplyBlending }); const shadow = new THREE.Mesh(new THREE.CircleGeometry(Math.max(normalizedSize.x, normalizedSize.z) * .43, 28), shadowMaterial); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1.6, .72, 1); shadow.position.y = .025; shadow.userData.savannaTheme = true; rig.add(shadow);
  const proxy = new THREE.Mesh(new THREE.SphereGeometry(Math.max(normalizedSize.x, normalizedSize.y, normalizedSize.z) * .55, 12, 8), new THREE.MeshBasicMaterial({ color: "#d7b778", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); proxy.userData.savannaTheme = true; proxy.position.y = normalizedSize.y * .48; rig.add(proxy);
  const materials = Array.from(materialCache.values());
  const center = new THREE.Vector3(rig.position.x, rig.position.y + normalizedSize.y * .5, rig.position.z);
  draco.dispose(); ktx2.dispose();
  return { rig, visual, shadow, proxy, center, radius: Math.max(normalizedSize.x, normalizedSize.y, normalizedSize.z) * .5, materials, fade: 0, simplified };
}

function gradientMap() {
  const canvas = document.createElement("canvas"); canvas.width = 4; canvas.height = 1; const context = canvas.getContext("2d")!;
  const gradient = context.createLinearGradient(0, 0, 4, 0); gradient.addColorStop(0, "#26382b"); gradient.addColorStop(.42, "#687052"); gradient.addColorStop(.76, "#b6a27a"); gradient.addColorStop(1, "#f0eee5"); context.fillStyle = gradient; context.fillRect(0, 0, 4, 1);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.magFilter = THREE.NearestFilter; texture.minFilter = THREE.NearestFilter; return texture;
}

function softSmokeMap() {
  const canvas = document.createElement("canvas"); canvas.width = 64; canvas.height = 64; const context = canvas.getContext("2d")!; const gradient = context.createRadialGradient(32, 32, 2, 32, 32, 32); gradient.addColorStop(0, "rgba(247,238,214,.42)"); gradient.addColorStop(.45, "rgba(226,211,179,.18)"); gradient.addColorStop(1, "rgba(226,211,179,0)"); context.fillStyle = gradient; context.fillRect(0, 0, 64, 64); const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

function mat(color: string, transparent = false, toonMap?: THREE.Texture) {
  const material = new THREE.MeshToonMaterial({ color, gradientMap: toonMap, transparent, opacity: transparent ? .78 : 1 });
  if (color === "#d7b778") { material.emissive.set("#d7b778"); material.emissiveIntensity = .45; }
  return material;
}

function roughen(geometry: THREE.BufferGeometry, amount: number, seed: number) {
  const position = geometry.attributes.position; for (let i = 0; i < position.count; i++) { const x = position.getX(i), y = position.getY(i), z = position.getZ(i); const n = Math.sin(x * 4.7 + z * 2.3 + seed * 1.7) * Math.cos(y * 3.3 + seed); position.setXYZ(i, x + n * amount, y + n * amount * .45, z + Math.sin(y * 4 + seed) * amount); } position.needsUpdate = true; geometry.computeVertexNormals(); return geometry;
}
function mesh(group: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number] = [0, 0, 0], rotation?: [number, number, number]) { const item = new THREE.Mesh(geometry, material); item.position.set(...position); if (rotation) item.rotation.set(...rotation); group.add(item); return item; }
function shadow(group: THREE.Group, materials: Palette) { const item = mesh(group, new THREE.CircleGeometry(3.4, 18), materials.soil, [0, .035, 0], [-Math.PI / 2, 0, 0]); item.scale.set(1.15, .58, 1); (item.material as THREE.MeshToonMaterial).opacity = .24; item.receiveShadow = true; }
function fence(group: THREE.Group, materials: Palette, radius: number, count: number) { for (let i = 0; i < count; i++) { const angle = i / count * Math.PI * 2; mesh(group, new THREE.CylinderGeometry(.055, .075, 1.1, 5), materials.wood, [Math.cos(angle) * radius, .55, Math.sin(angle) * radius]); } mesh(group, new THREE.TorusGeometry(radius, .035, 4, count), materials.wood, [0, .45, 0], [Math.PI / 2, 0, 0]); }

function createLandmark(section: Section, materials: Palette, high: boolean, toonMap: THREE.Texture, smokeMap: THREE.Texture): Landmark {
  const group = new THREE.Group() as Landmark; group.userData.section = section; group.userData.pulse = () => undefined; shadow(group, materials);
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, pos: [number, number, number] = [0, 0, 0], rot?: [number, number, number]) => mesh(group, high ? roughen(geometry, geometry instanceof THREE.ConeGeometry ? .075 : .025, group.id) : geometry, material, pos, rot);
  const box = (size: [number, number, number], material: THREE.Material, pos: [number, number, number], rot?: [number, number, number]) => add(new THREE.BoxGeometry(...size), material, pos, rot);
  if (section === "home") {
    add(new THREE.CylinderGeometry(1.8, 2, 2.1, high ? 12 : 8), materials.wall, [0, 1.05, 0]); add(new THREE.ConeGeometry(2.35, 1.45, high ? 12 : 7), materials.roof, [0, 2.82, 0]); box([.48, .92, .08], materials.wood, [0, .55, 1.9]); box([.66, .08, .12], materials.wood, [0, 1.06, 1.94]); fence(group, materials, 3.1, high ? 12 : 8);
    for (let i = 0; i < (high ? 10 : 5); i++) { const angle = i / (high ? 10 : 5) * Math.PI * 2; add(new THREE.ConeGeometry(.08, .5 + (i % 2) * .18, 5), materials.roof, [Math.cos(angle) * 2.18, 2.35, Math.sin(angle) * 2.18], [0, angle, 0]); }
    for (let i = 0; i < (high ? 3 : 1); i++) add(new THREE.CylinderGeometry(.22, .28, .35, 8), materials.wall, [-2.5 + i * .34, .22, 1.15]);
    for (let i = 0; i < (high ? 4 : 2); i++) box([.16, .16, .7], materials.wood, [2.4 + i * .18, .28, .85], [0, i * .25, .2]);
    const smoke = new THREE.Group(); for (let i = 0; i < (high ? 5 : 2); i++) { const smokeMaterial = new THREE.SpriteMaterial({ map: smokeMap, color: "#e9dcc0", transparent: true, opacity: .2 - i * .025, depthWrite: false, blending: THREE.NormalBlending }); const puff = new THREE.Sprite(smokeMaterial); puff.position.set(.2 + i * .13, 3.65 + i * .33, .1); puff.scale.setScalar(.72 + i * .1); smoke.add(puff); } group.add(smoke); group.userData.pulse = (time, active) => { smoke.children.forEach((child, index) => { child.position.x = .2 + index * .13 + Math.sin(time * .45 + index) * .09; child.position.y = 3.65 + index * .33 + Math.sin(time * .7 + index) * .12; child.scale.setScalar(.72 + index * .1 + Math.sin(time * 1.4 + index) * (active ? .08 : .03)); }); };
  } else if (section === "about") {
    const count = high ? 9 : 5; for (let i = 0; i < count; i++) { const angle = i / count * Math.PI * 2; add(new THREE.DodecahedronGeometry(.28, 0), materials.stone, [Math.cos(angle) * 1.05, .25, Math.sin(angle) * 1.05]); }
    add(new THREE.CylinderGeometry(.12, .16, 1.5, 6), materials.wood, [0, .72, 0]); const glow = add(new THREE.ConeGeometry(.26, .35, 6), materials.glow, [0, 1.58, 0]); box([1.3, .24, .25], materials.wood, [-1.35, .3, 0], [0, .1, -.12]); box([1.3, .24, .25], materials.wood, [1.35, .3, .2], [0, -.1, .12]); group.userData.pulse = (time, active) => { glow.scale.setScalar(1 + Math.sin(time * 7) * (active ? .2 : .08)); };
  } else if (section === "work") {
    box([3.4, 2, 2.2], materials.wall, [0, 1, 0]); add(new THREE.ConeGeometry(2.6, .8, 4), materials.roof, [0, 2.4, 0], [0, Math.PI / 4, 0]); box([.65, 1.05, .08], materials.wood, [0, .55, 1.13]); box([.7, .55, .65], materials.wood, [-2, .3, .4]); box([.65, .5, .6], materials.wood, [2, .25, -.2]); box([.08, .7, .08], materials.wood, [3, .35, .2], [0, 0, .5]);
    if (high) { add(new THREE.CylinderGeometry(.06, .06, 1.7, 5), materials.wood, [-2.8, 1, .2], [0, 0, Math.PI / 2]); for (let i = 0; i < 3; i++) box([.06, .34, .06], materials.wood, [-2.55 + i * .25, 1.1, .7], [0, i * .2, .2]); } group.userData.pulse = (time, active) => { group.rotation.y = Math.sin(time * .8) * (active ? .035 : .01); };
  } else if (section === "expertise") {
    for (let i = 0; i < (high ? 6 : 3); i++) add(new THREE.DodecahedronGeometry(.8 - i * .07, 0), materials.stone, [Math.sin(i * 2.1) * 1.2, .6 + i * .52, Math.cos(i * 1.7) * .8]);
    const trunk = add(new THREE.CylinderGeometry(.1, .17, 3.2, 6), materials.wood, [2, 1.6, -.4], [0, 0, -.08]); for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(1.15 - i * .12, 7, 5), materials.grass, [1.7 + i * .35, 3 + (i % 2) * .3, -.45]); group.userData.pulse = (time, active) => { trunk.rotation.z = Math.sin(time * .9) * (active ? .055 : .018); };
  } else if (section === "experience") {
    for (let i = 0; i < (high ? 5 : 3); i++) add(new THREE.DodecahedronGeometry(.38 + i * .1, 0), materials.stone, [Math.sin(i) * .7, .35 + i * .55, Math.cos(i) * .35]); box([.12, 2.2, .12], materials.wood, [1.6, 1.1, 0]); box([.8, .34, .08], materials.wood, [1.85, 1.65, 0]); box([.65, .3, .08], materials.wood, [1.82, 1.15, 0]); for (let i = 0; i < 4; i++) add(new THREE.DodecahedronGeometry(.12, 0), materials.soil, [-2 + i * .8, .12, .8 - i * .45]); group.userData.pulse = (time, active) => { group.rotation.y = time * (active ? .25 : .05); };
  } else {
    add(new THREE.ConeGeometry(2.4, 2.4, 4), materials.wall, [0, 1.2, 0], [0, Math.PI / 4, 0]); add(new THREE.CylinderGeometry(.045, .045, 3, 5), materials.wood, [-1.6, 1.5, 0], [0, 0, .32]); add(new THREE.CylinderGeometry(.045, .045, 3, 5), materials.wood, [1.6, 1.5, 0], [0, 0, -.32]); const glow = add(new THREE.CylinderGeometry(.16, .16, .38, 8), materials.glow, [1.9, 1.2, .2]); box([.12, 1.5, .12], materials.wood, [2.65, .75, .4]); box([.65, .42, .3], materials.wall, [2.65, 1.55, .4]); group.userData.pulse = (time, active) => { glow.scale.setScalar(1 + Math.sin(time * 5) * (active ? .12 : .05)); };
  }
  group.scale.setScalar(high ? 1.38 : 1.18);
  return group;
}

function addTrailDetails(scene: THREE.Scene, curve: THREE.CatmullRomCurve3, materials: Palette, high: boolean, resources: Array<{ dispose: () => void }>) {
  const points = curve.getPoints(high ? 34 : 18); const pebbleGeometry = new THREE.IcosahedronGeometry(.11, 0); const pebbleMaterial = materials.stone; const pebbles = new THREE.InstancedMesh(pebbleGeometry, pebbleMaterial, points.length * (high ? 2 : 1)); const matrix = new THREE.Matrix4();
  points.forEach((point, index) => { const side = index % 2 ? -1 : 1; matrix.compose(new THREE.Vector3(point.x + side * (.55 + (index % 3) * .12), point.y + .1, point.z + .35), new THREE.Quaternion(), new THREE.Vector3(.6, .35, .45)); pebbles.setMatrixAt(index, matrix); if (high && index + points.length < pebbles.count) { matrix.compose(new THREE.Vector3(point.x - side * .35, point.y + .08, point.z - .25), new THREE.Quaternion(), new THREE.Vector3(.45, .25, .35)); pebbles.setMatrixAt(index + points.length, matrix); } }); pebbles.instanceMatrix.needsUpdate = true; scene.add(pebbles); resources.push(pebbleGeometry);
  const footprintGeometry = new THREE.CapsuleGeometry(.045, .16, 3, 5); const footprintMaterial = materials.soil; const footprints = new THREE.InstancedMesh(footprintGeometry, footprintMaterial, high ? 26 : 10); for (let i = 0; i < footprints.count; i++) { const point = curve.getPointAt((i + 1) / (footprints.count + 1)); matrix.compose(new THREE.Vector3(point.x + (i % 2 ? .18 : -.18), point.y + .08, point.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i % 2 ? .4 : -.4, 0)), new THREE.Vector3(.8, .25, 1)); footprints.setMatrixAt(i, matrix); } footprints.instanceMatrix.needsUpdate = true; scene.add(footprints); resources.push(footprintGeometry);
}

function addInstancedFill(scene: THREE.Scene, materials: Palette, high: boolean, random: () => number, resources: Array<{ dispose: () => void }>) {
  const count = high ? 54 : 22; const geometry = new THREE.IcosahedronGeometry(.22, 0); const rocks = new THREE.InstancedMesh(geometry, materials.stone, count); resources.push(geometry); const matrix = new THREE.Matrix4();
  const clearOfPins = (x: number, z: number) => !Object.values(spots).some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.8);
  for (let i = 0; i < count; i++) { let x = 0, z = 0; for (let tries = 0; tries < 12; tries++) { x = (random() - .5) * 90; z = random() * 76 - 50; if (clearOfPins(x, z)) break; } matrix.compose(new THREE.Vector3(x, heightAt(x, z) + .2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, random() * 6, 0)), new THREE.Vector3(.5 + random() * .8, .35 + random() * .75, .5 + random() * .8)); rocks.setMatrixAt(i, matrix); } rocks.instanceMatrix.needsUpdate = true; scene.add(rocks);
  const moundGeo = new THREE.ConeGeometry(.4, 1.1, 6); const mounds = new THREE.InstancedMesh(moundGeo, materials.wall, high ? 14 : 6); resources.push(moundGeo); for (let i = 0; i < mounds.count; i++) { let x = 0, z = 0; for (let tries = 0; tries < 12; tries++) { x = (random() - .5) * 80; z = random() * 68 - 48; if (clearOfPins(x, z)) break; } matrix.compose(new THREE.Vector3(x, heightAt(x, z) + .5, z), new THREE.Quaternion(), new THREE.Vector3(1, .7 + random() * .6, 1)); mounds.setMatrixAt(i, matrix); } mounds.instanceMatrix.needsUpdate = true; scene.add(mounds);
  const treeMaterial = materials.grass; for (let i = 0; i < (high ? 7 : 3); i++) { const tree = new THREE.Group(); const x = -40 + random() * 80, z = -42 + random() * 72; mesh(tree, new THREE.CylinderGeometry(.08, .14, 3.2 + random() * 1.2, 6), materials.wood, [0, 1.6, 0], [0, (random() - .5) * .2, 0]); mesh(tree, new THREE.SphereGeometry(1.2, 7, 5), treeMaterial, [0, 3.35, 0]); mesh(tree, new THREE.SphereGeometry(.85, 7, 5), treeMaterial, [.75, 3.1, .1]); tree.position.set(x, heightAt(x, z), z); scene.add(tree); }
}

export function createSavannaMap(host: HTMLDivElement, options: { quality: "low" | "high"; reducedMotion: boolean; onQuality: (quality: "low" | "high") => void }): Controller {
  const high = options.quality === "high";
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" }); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .78; renderer.shadowMap.enabled = high; renderer.shadowMap.type = THREE.PCFShadowMap; host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2("#efe9d8", .0042); const camera = new THREE.PerspectiveCamera(46, 1, .1, 220); camera.position.set(0, 27, 43); const target = new THREE.Vector3(0, 0, -32), look = new THREE.Vector3(0, 1.8, -54);
  const resources: THREE.Object3D[] = []; const disposables: Array<{ dispose: () => void }> = []; const own = <T extends { dispose: () => void }>(item: T) => { disposables.push(item); return item; }; const toonMap = own(gradientMap()); const smokeMap = own(softSmokeMap()); const materials: Palette = { soil: mat("#6b5a3d", true, toonMap), wall: mat("#a99268", false, toonMap), wood: mat("#493a26", false, toonMap), roof: mat("#79633d", false, toonMap), stone: mat("#77745f", false, toonMap), ivory: mat("#f0eee5", true, toonMap), glow: mat("#e0bd79", false, toonMap), grass: mat("#66764c", true, toonMap) };
  scene.add(new THREE.HemisphereLight("#f4ead0", "#40533d", 1.35)); const sun = new THREE.DirectionalLight("#ffe2a8", 2.9); sun.position.set(-28, 46, 24); sun.castShadow = high; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 1; sun.shadow.camera.far = 120; sun.shadow.bias = -.0008; scene.add(sun);
  const terrainGeo = own(new THREE.PlaneGeometry(150, 120, 36, 30)); terrainGeo.rotateX(-Math.PI / 2); terrainGeo.translate(0, 0, -18); const colors = new Float32Array(terrainGeo.attributes.position.count * 3); const color = new THREE.Color();
  for (let i = 0; i < terrainGeo.attributes.position.count; i++) { const x = terrainGeo.attributes.position.getX(i), z = terrainGeo.attributes.position.getZ(i); terrainGeo.attributes.position.setY(i, heightAt(x, z)); color.set("#667052").lerp(new THREE.Color("#aa9165"), (Math.sin(x * .19) * Math.cos(z * .15) + 1) * .25); color.toArray(colors, i * 3); } terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3)); terrainGeo.computeVertexNormals(); const terrain = new THREE.Mesh(terrainGeo, own(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: false }))); terrain.receiveShadow = high; scene.add(terrain); resources.push(terrain);
  const mountain = (points: number[][], fill: string, z: number) => { const shape = new THREE.Shape(); shape.moveTo(points[0][0], -4); points.forEach(([x, y]) => shape.lineTo(x, y)); shape.lineTo(points.at(-1)![0], -4); shape.closePath(); const item = new THREE.Mesh(own(new THREE.ShapeGeometry(shape)), own(new THREE.MeshBasicMaterial({ color: fill }))); item.position.z = z; scene.add(item); resources.push(item); }; mountain([[-100, 1], [-40, 7], [-25, 16], [-12, 17], [0, 9], [17, 5], [48, 2], [100, 0]], "#8c9280", -118); mountain([[-100, 0], [-40, 3], [-10, 1], [18, 5], [65, 1], [100, 0]], "#707b62", -84);
  const trailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-55, .08, 40), ...Object.values(spots).map(([x, z]) => new THREE.Vector3(x, heightAt(x, z) + .06, z)), new THREE.Vector3(50, .08, -32)]); const trail = new THREE.Mesh(own(new THREE.TubeGeometry(trailCurve, 52, .34, 7, false)), own(new THREE.MeshLambertMaterial({ color: "#756344", flatShading: true }))); scene.add(trail); resources.push(trail);
  let seed = 913; const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; }; Object.entries(spots).forEach(([section, [x, z]]) => { const item = createLandmark(section as Section, materials, high, toonMap, smokeMap); item.position.set(x, heightAt(x, z), z); item.traverse(child => { const meshChild = child as THREE.Mesh; meshChild.castShadow = high; meshChild.receiveShadow = high; }); scene.add(item); resources.push(item); }); addTrailDetails(scene, trailCurve, materials, high, disposables); addInstancedFill(scene, materials, high, random, disposables);
  const count = high ? 3600 : 1500; const grassGeo = own(new THREE.InstancedBufferGeometry()); grassGeo.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.34, .4, 0, .34, .4, 0, -.16, .78, 0, .16, .78, 0, 0, 1, 0], 3)); grassGeo.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]); const roots = new Float32Array(count * 4), shapes = new Float32Array(count * 4); for (let i = 0; i < count; i++) { const x = (random() - .5) * 100, z = random() * 90 - 55; roots.set([x, heightAt(x, z) + .05, z, .45 + random() * .85], i * 4); shapes.set([random() * Math.PI * 2, .026 + random() * .045, random(), (random() - .5) * .55], i * 4); } grassGeo.setAttribute("aRoot", new THREE.InstancedBufferAttribute(roots, 4)); grassGeo.setAttribute("aShape", new THREE.InstancedBufferAttribute(shapes, 4)); const grassMaterial = own(new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uMotion: { value: options.reducedMotion ? 0 : 1 }, uPointer: { value: new THREE.Vector3() }, uInfluence: { value: 0 }, uGustX: { value: 0 }, uGustStrength: { value: 0 }, uRootColor: { value: new THREE.Color("#1f3526") }, uMidColor: { value: new THREE.Color("#707c42") }, uTipColor: { value: new THREE.Color("#d1b778") }, uFogColor: { value: new THREE.Color("#b1a483") } }, vertexShader: grassVertex, fragmentShader: grassFragment, side: THREE.DoubleSide })); const grass = new THREE.Mesh(grassGeo, grassMaterial); scene.add(grass); resources.push(grass);
  const dustGeo = own(new THREE.BufferGeometry()); const dustPos = new Float32Array((high ? 72 : 38) * 3); for (let i = 0; i < dustPos.length; i += 3) { dustPos[i] = (random() - .5) * 55; dustPos[i + 1] = random() * 3.2 + .5; dustPos[i + 2] = random() * 34 - 18; } dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3)); const dust = new THREE.Points(dustGeo, own(new THREE.PointsMaterial({ color: "#e8d3a8", size: .085, transparent: true, opacity: .15, depthWrite: false }))); scene.add(dust); resources.push(dust);
  let composer: EffectComposer | undefined; let ssao: SSAOPass | undefined; let quality = options.quality;
  const ensureComposer = () => { if (composer) return; composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera)); ssao = new SSAOPass(scene, camera, 1, 1); ssao.kernelRadius = 7; ssao.minDistance = .001; ssao.maxDistance = .12; composer.addPass(ssao); composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), .16, .45, .86)); composer.addPass(new OutputPass()); };
  if (high) ensureComposer();
  let frame = 0, disposed = false, last = 0, active: Section | null = null; let modelRuntime: ModelRuntime | null = null; let modelPulse = 0; let modelPulseTarget = 0; let modelTilt = 0; const pointer = new THREE.Vector2(); const pointerCurrent = new THREE.Vector2(); const projectedPointer = new THREE.Vector2(); const projectedModel = new THREE.Vector3(); const modelRaycaster = new THREE.Raycaster(); let pointerActive = false;
  const landmarks = resources.filter(item => item instanceof THREE.Group) as Landmark[];
  const markerRects: DOMRect[] = [];
  const refreshMarkerRects = () => { markerRects.length = 0; surface.querySelectorAll<HTMLElement>(".marker-label").forEach(label => markerRects.push(label.getBoundingClientRect())); };
  const resize = () => { const rect = host.getBoundingClientRect(); renderer.setPixelRatio(Math.min(devicePixelRatio, quality === "high" ? 2 : 1)); renderer.setSize(rect.width, rect.height, false); composer?.setSize(rect.width, rect.height); ssao?.setSize(rect.width, rect.height); camera.aspect = rect.width / rect.height; camera.updateProjectionMatrix(); };
  const onResize = () => { resize(); refreshMarkerRects(); }; addEventListener("resize", onResize); resize();
  const surface = host.closest<HTMLElement>(".menu") || host;
  refreshMarkerRects();
  const onPointerMove = (event: PointerEvent) => { if (options.reducedMotion) return; pointer.set((event.clientX / innerWidth) * 2 - 1, -(event.clientY / innerHeight) * 2 + 1); pointerActive = true; };
  const onPointerLeave = () => { pointer.set(0, 0); pointerActive = false; };
  if (!options.reducedMotion) { surface.addEventListener("pointermove", onPointerMove, { passive: true }); surface.addEventListener("pointerleave", onPointerLeave); }
  const projectedObject = new THREE.Vector3(); const cull3DMarker = (object: THREE.Object3D) => { object.getWorldPosition(projectedObject); projectedObject.project(camera); const rect = surface.getBoundingClientRect(); const x = rect.left + (projectedObject.x * .5 + .5) * rect.width; const y = rect.top + (-projectedObject.y * .5 + .5) * rect.height; return x < rect.left + rect.width * .34 || markerRects.some(label => x >= label.left - 10 && x <= label.right + 10 && y >= label.top - 10 && y <= label.bottom + 10); };
  void loadSavannaModel(renderer, terrain, quality === "high", () => disposed).then(runtime => { if (!runtime) return; if (disposed) { disposeDetachedModel(runtime.rig); return; } modelRuntime = runtime; scene.add(runtime.rig); simplifyModel(runtime, quality === "high"); }).catch(error => {
    const failure = error as ModelLoadError;
    console.warn("[savanna-menu] using procedural model fallback", { url: failure.url || SAVANNA_MODEL_URL, status: failure.status || "unknown", error: failure.message || String(error) });
  });
  const animate = (now: number) => {
    if (disposed) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const time = now * .001; grassMaterial.uniforms.uTime.value = time; dust.rotation.y = time * .006; landmarks.forEach(item => item.userData.pulse?.(time, item.userData.section === active));
    if (!options.reducedMotion) { camera.position.x += (target.x - camera.position.x) * dt * 2; camera.position.z += (target.z + 35 - camera.position.z) * dt * 2; camera.position.y = 34 + Math.sin(time * .16) * .35; look.lerp(new THREE.Vector3(target.x, 0, target.z), dt * 2); pointerCurrent.lerp(pointer, .1); }
    if (modelRuntime) {
      const runtime = modelRuntime; runtime.fade = Math.min(1, runtime.fade + dt * 1.35); modelPulse += (modelPulseTarget - modelPulse) * dt * 7; modelPulseTarget = Math.max(0, modelPulseTarget - dt * 1.8); projectedModel.copy(runtime.center).project(camera);
      projectedPointer.set(projectedModel.x, projectedModel.y); const proximity = pointerActive ? (modelRaycaster.setFromCamera(pointerCurrent, camera), modelRaycaster.intersectObject(runtime.proxy, false).length ? 1 : Math.max(0, 1 - pointerCurrent.distanceTo(projectedPointer) / SAVANNA_MODEL_VIEW.screenRadius)) : 0; const reaction = Math.min(1, proximity * .7 + modelPulse * .3);
      runtime.visual.rotation.x += (pointerCurrent.y * .035 - runtime.visual.rotation.x) * .08; runtime.visual.rotation.y += (pointerCurrent.x * .05 + modelTilt * modelPulse - runtime.visual.rotation.y) * .08; runtime.visual.rotation.z += (pointerCurrent.x * .014 - runtime.visual.rotation.z) * .08; const breathe = 1 + reaction * .014 + Math.sin(time * 2.2) * reaction * .004; runtime.visual.scale.setScalar(breathe);
      runtime.materials.forEach(material => { const record = material as THREE.Material & { opacity: number; transparent: boolean; depthWrite: boolean; userData: Record<string, unknown> }; record.opacity = runtime.fade; if (runtime.fade >= 1) { record.transparent = Boolean(record.userData.modelBaseTransparent); record.depthWrite = Boolean(record.userData.modelBaseDepthWrite); } }); (runtime.shadow.material as THREE.MeshBasicMaterial).opacity = runtime.fade * (.16 + reaction * .08);
      const proxyMaterial = runtime.proxy.material as THREE.MeshBasicMaterial; proxyMaterial.opacity = runtime.fade * reaction * .08; runtime.proxy.scale.setScalar(1 + reaction * .08);
    }
    landmarks.forEach(item => { item.visible = !cull3DMarker(item); }); if (modelRuntime) modelRuntime.rig.visible = !cull3DMarker(modelRuntime.rig);
    camera.lookAt(look); if (composer && quality === "high") composer.render(); else renderer.render(scene, camera); frame = requestAnimationFrame(animate);
  };
  frame = requestAnimationFrame(animate);
  return { focus: section => { const [x, z] = spots[section]; target.set(x, 0, z); active = section; modelTilt = THREE.MathUtils.clamp((x - SAVANNA_MODEL_VIEW.anchor.x) / 34, -1, 1) * .055; modelPulseTarget = 1; }, setQuality: value => { quality = value; if (value === "high") ensureComposer(); renderer.shadowMap.enabled = value === "high"; sun.castShadow = value === "high"; scene.traverse(object => { const item = object as THREE.Mesh; if (item.isMesh) { item.castShadow = value === "high"; item.receiveShadow = value === "high"; } }); if (modelRuntime) simplifyModel(modelRuntime, value === "high"); resize(); options.onQuality(value); }, dispose: () => { if (disposed) return; disposed = true; cancelAnimationFrame(frame); removeEventListener("resize", onResize); surface.removeEventListener("pointermove", onPointerMove); surface.removeEventListener("pointerleave", onPointerLeave); if (modelRuntime) { scene.remove(modelRuntime.rig); disposeDetachedModel(modelRuntime.rig); modelRuntime = null; } scene.traverse(object => { const item = object as THREE.Mesh; if (item.geometry) item.geometry.dispose(); if (Array.isArray(item.material)) item.material.forEach(material => material.dispose()); else if (item.material) item.material.dispose(); }); disposables.forEach(item => item.dispose()); composer?.dispose(); renderer.dispose(); renderer.domElement.remove(); } };
}
