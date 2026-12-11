export const mandalaGlowVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const mandalaGlowFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  varying vec2 vUv;

  float ring(float r, float radius, float width) {
    return smoothstep(width, 0.0, abs(r - radius));
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);

    // Slow counter-rotating angles for delicate filigree layers
    float a1 = a + uTime * 0.06;
    float a2 = a - uTime * 0.045;

    // 16-petal outer lotus curve
    float lotusOuter = 0.56 + 0.14 * pow(abs(cos(a1 * 8.0)), 1.6);
    float outerLine = ring(r, lotusOuter, 0.008);

    // 12-petal middle lotus curve
    float lotusMid = 0.38 + 0.09 * pow(abs(sin(a2 * 6.0)), 1.4);
    float midLine = ring(r, lotusMid, 0.007);

    // Fine concentric sacred circles & dotted border
    float c1 = ring(r, 0.74, 0.005);
    float c2 = ring(r, 0.78, 0.003);
    float dots = smoothstep(0.018, 0.006, length(vec2(r - 0.76, sin(a1 * 24.0) * 0.03)));
    float innerCircle = ring(r, 0.24, 0.005);

    // Subtle radial filigree spokes
    float spokes = smoothstep(0.985, 1.0, cos(a2 * 16.0)) * smoothstep(0.24, 0.28, r) * (1.0 - smoothstep(0.55, 0.74, r)) * 0.35;

    float pattern = clamp(outerLine + midLine + c1 + c2 + dots * 0.7 + innerCircle + spokes, 0.0, 1.0);

    // Soft warm aura behind the filigree
    float aura = exp(-r * 2.8) * 0.22;

    vec3 col = mix(uColorOuter, uColorInner, 0.65 + 0.35 * sin(r * 6.0 - uTime * 0.6));
    float alpha = clamp(pattern * 0.55 + aura, 0.0, 0.85) * (1.0 - smoothstep(0.82, 1.0, r));

    gl_FragColor = vec4(col, alpha);
  }
`;
