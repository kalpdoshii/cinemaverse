uniform vec3 uColor;
uniform vec3 uAccent;

varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float d = length(c);
  if (d > 0.5) discard;

  float soft = smoothstep(0.5, 0.05, d);
  vec3 col = mix(uColor, uAccent, soft * 0.45);
  gl_FragColor = vec4(col, soft * vAlpha);
}
