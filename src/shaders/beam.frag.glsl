uniform vec3 uColor;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vNormal;

void main() {
  float verticalFade = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
  float edgeFade = pow(abs(vNormal.z), 1.4);
  gl_FragColor = vec4(uColor, verticalFade * edgeFade * uOpacity);
}
