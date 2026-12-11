export const diyaFlameVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Taper top into a teardrop flame and sway gently
    float heightFactor = smoothstep(0.0, 1.0, uv.y);
    float sway = sin(uTime * 5.2 + uv.y * 4.0) * 0.06 * heightFactor;
    float flicker = cos(uTime * 8.7) * 0.025 * heightFactor;
    pos.x += sway + flicker;
    pos.z += cos(uTime * 4.4 + uv.y * 3.0) * 0.04 * heightFactor;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const diyaFlameFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float y = vUv.y;
    float flicker = 0.9 + 0.1 * sin(uTime * 11.0 + y * 5.0);

    vec3 coreColor = vec3(1.0, 0.97, 0.82);
    vec3 midColor = vec3(0.96, 0.68, 0.10);
    vec3 tipColor = vec3(0.88, 0.25, 0.08);

    vec3 color = mix(coreColor, midColor, smoothstep(0.08, 0.55, y));
    color = mix(color, tipColor, smoothstep(0.55, 0.98, y));

    float alpha = smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.68, 1.0, y));
    gl_FragColor = vec4(color * flicker * 1.35, alpha * 0.95);
  }
`;
