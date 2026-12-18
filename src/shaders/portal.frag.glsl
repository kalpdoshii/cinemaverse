uniform float uTime;
uniform float uHover;
uniform vec3 uAccent;
uniform vec2 uPointer;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPos;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 centered = vUv - 0.5;
  float r = length(centered);
  float angle = atan(centered.y, centered.x);

  float swirl = angle + (1.0 - r) * (3.2 + uHover * 2.4) - uTime * 0.7;
  vec2 nCoord = vec2(cos(swirl), sin(swirl)) * (r * 4.2 + 0.5) + uPointer * 0.25;

  float n1 = noise(nCoord + uTime * 0.35);
  float n2 = noise(nCoord * 2.1 - uTime * 0.5);
  float horizon = smoothstep(0.52, 0.14, r) * (0.45 + 0.55 * n1);

  vec3 viewDir = normalize(vViewPos);
  float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.4);

  // Chromatic fringing intensifies on hover
  float fringe = uHover * 0.22 * sin(r * 24.0 - uTime * 4.0);
  vec3 baseVoid = vec3(0.015, 0.02, 0.06);
  vec3 accentGlow = uAccent * (horizon * 1.15 + fresnel * (1.2 + uHover * 0.8));
  vec3 chroma = vec3(
    accentGlow.r + fringe,
    accentGlow.g + n2 * 0.15,
    accentGlow.b - fringe * 0.7
  );

  vec3 col = mix(baseVoid, chroma, clamp(horizon + fresnel * 0.85, 0.0, 1.0));
  float alpha = clamp(0.68 + fresnel * 0.32 + uHover * 0.15, 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
