export const silkZariVertexShader = /* glsl */ `
  attribute vec2 position;
  varying vec2 vUv;

  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

export const silkZariFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uGoldColor;

  varying vec2 vUv;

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
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (uv - 0.5) * aspect;

    // Gentle cursor ripple
    vec2 m = (uMouse - 0.5) * aspect;
    float dist = length(p - m);
    float ripple = exp(-dist * 3.0) * 0.08 * sin(dist * 14.0 - uTime * 2.4);

    // Flowing Banarasi silk folds
    float n1 = noise(uv * 3.2 + vec2(uTime * 0.08, -uTime * 0.05));
    float fold = sin((uv.x * 4.5 + uv.y * 2.2) + n1 * 2.8 + uTime * 0.35 + ripple);
    float foldSmooth = smoothstep(-0.7, 0.9, fold);

    vec3 silk = mix(uBaseColor, uAccentColor, foldSmooth * 0.55);

    // Subtle woven zari gold shimmer along fold crests
    float zariThread = pow(max(0.0, sin((uv.x * 26.0 - uv.y * 14.0) + n1 * 4.0 + uTime * 0.6)), 10.0);
    float crest = smoothstep(0.35, 0.95, fold);
    silk = mix(silk, uGoldColor, zariThread * crest * 0.28);

    // Soft vignette
    float vig = 1.0 - smoothstep(0.45, 1.15, length(uv - 0.5));
    silk *= mix(0.88, 1.02, vig);

    gl_FragColor = vec4(silk, 1.0);
  }
`;
