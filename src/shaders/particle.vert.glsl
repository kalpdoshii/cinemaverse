uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform vec2 uPointer;
uniform float uAudio;
uniform float uReducedMotion;

attribute float aScale;
attribute float aPhase;

varying float vAlpha;

void main() {
  vec3 pos = position;

  if (uReducedMotion < 0.5) {
    float drift = sin(uTime * 0.45 + aPhase) * 0.28;
    pos.y += drift;
    pos.x += cos(uTime * 0.32 + aPhase * 1.3) * 0.2;

    // Gentle pointer repulsion/attraction in XY plane
    vec2 pointerWorld = uPointer * 10.0;
    vec2 delta = pos.xy - pointerWorld;
    float dist = length(delta);
    if (dist < 4.5 && dist > 0.001) {
      float push = (1.0 - dist / 4.5) * 0.9;
      pos.xy += normalize(delta) * push;
    }
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  float pulse = 1.0 + uAudio * 0.75;
  gl_PointSize = aScale * uSize * uPixelRatio * pulse * (12.0 / max(-mvPosition.z, 1.0));
  vAlpha = clamp(0.35 + 0.55 * sin(uTime * 0.8 + aPhase), 0.15, 0.95);
  gl_Position = projectionMatrix * mvPosition;
}
