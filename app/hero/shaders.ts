// Per-frame CPU work is limited to shared uniforms, never individual blades.
export const grassVertex = /* glsl */ `
  attribute vec4 aRoot;
  attribute vec4 aShape;
  uniform float uTime;
  uniform float uMotion;
  uniform vec3 uPointer;
  uniform float uInfluence;
  varying float vHeight;
  varying float vVariation;
  varying float vDepth;
  varying float vLight;
  void main() {
    float h = position.y;
    float angle = aShape.x;
    vec2 sideways = vec2(cos(angle), sin(angle));
    vec3 p = vec3(aRoot.x, aRoot.y + h * aRoot.w, aRoot.z);
    p.xz += sideways * position.x * aShape.y;
    float slow = sin(uTime * 1.3 + aRoot.x * .27 + aRoot.z * .16);
    float flutter = sin(uTime * 3.4 + aShape.z * 9.0 + h * 2.0) * .12;
    // The first front crosses the near field during the name reveal, then every 8s.
    float front = mod(uTime + 1.0, 8.0) * 24.0 - 26.0;
    float sweep = aRoot.x * .55 - aRoot.z + sin(aRoot.x * .17) * 3.0;
    float gust = exp(-pow((sweep - front) / 9.0, 2.0));
    vec2 wind = vec2(.25 + slow * .17 + gust * .85, .10 + flutter);
    p.xz += (wind * uMotion + sideways * aShape.w) * h * h * aRoot.w;
    vec2 away = aRoot.xz - uPointer.xz;
    float radius = exp(-dot(away, away) / 5.5) * uInfluence;
    p.xz += normalize(away + vec2(.001)) * radius * h * h * .95;
    p.y -= radius * h * h * .18;
    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    vDepth = -viewPosition.z;
    vHeight = h;
    vVariation = aShape.z;
    vLight = .85 + .15 * sin(angle + .7);
    gl_Position = projectionMatrix * viewPosition;
  }
`;
export const grassFragment = /* glsl */ `
  uniform vec3 uRootColor;
  uniform vec3 uMidColor;
  uniform vec3 uTipColor;
  uniform vec3 uFogColor;
  varying float vHeight;
  varying float vVariation;
  varying float vDepth;
  varying float vLight;
  void main() {
    vec3 color = mix(uRootColor, uMidColor, smoothstep(0.0, .55, vHeight));
    color = mix(color, uTipColor, smoothstep(.35, 1.0, vHeight) * (.65 + vVariation * .35));
    color *= vLight * (.8 + vVariation * .35);
    float fog = 1.0 - exp(-vDepth * vDepth * .00013);
    gl_FragColor = vec4(mix(color, uFogColor, min(fog, .88)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
export const cloudVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
export const cloudFragment = /* glsl */ `
  uniform float uTime;
  uniform float uDetail;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }
  void main() {
    vec2 p = vUv * vec2(7.0, 4.0) + vec2(uTime * .006, 0);
    float n = noise(p) * .65 + noise(p * 2.1) * .25;
    if (uDetail > .5) n += noise(p * 4.3) * .1;
    float edge = smoothstep(0.0, .22, vUv.x) * (1.0 - smoothstep(.75, 1.0, vUv.x));
    edge *= smoothstep(0.0, .3, vUv.y) * (1.0 - smoothstep(.65, 1.0, vUv.y));
    float alpha = smoothstep(.32, .7, n) * edge * .28;
    gl_FragColor = vec4(mix(vec3(.52,.48,.37), vec3(.94,.79,.53), n), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
