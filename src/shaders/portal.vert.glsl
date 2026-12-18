uniform float uTime;
uniform float uHover;
uniform vec2 uPointer;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);

  vec3 pos = position;
  float ripple = sin(pos.x * 4.5 + uTime * 2.2) * cos(pos.y * 4.5 - uTime * 1.8);
  pos += normal * ripple * (0.04 + uHover * 0.08);

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
