/* GLSL for the wedding envelope scene. */

/* ------------------------------------------------------------------ */
/* Background: maroon silk + kaleidoscopic gold mandala + jaali lattice */
/* ------------------------------------------------------------------ */

export const BG_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const BG_FRAG = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform float uOpen;   // 0 -> 1 when the envelope opens
uniform vec2  uRes;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float line(float d, float w) { return smoothstep(w, 0.0, abs(d)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// 16-fold kaleidoscope: rings + scalloped circles = rangoli / mandala feel
float mandala(vec2 p) {
  float r = length(p);
  float a = atan(p.y, p.x);
  float seg = 6.2831853 / 16.0;
  float aa = abs(mod(a + seg * 0.5, seg) - seg * 0.5);
  vec2 q = vec2(cos(aa), sin(aa)) * r;

  float m = 0.0;
  m += line(length(q - vec2(0.30, 0.0)) - 0.075, 0.003);
  m += line(length(q - vec2(0.46, 0.0)) - 0.045, 0.003);
  m += line(length(q - vec2(0.58, 0.0)) - 0.025, 0.003);
  m += smoothstep(0.010, 0.0, length(q - vec2(0.38, 0.0)));
  m += line(r - 0.20, 0.003) + line(r - 0.215, 0.0015);
  m += line(r - 0.68, 0.003) + line(r - 0.70, 0.0015);
  return m * smoothstep(0.80, 0.50, r);
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float r = length(p);

  vec3 deep = vec3(0.09, 0.00, 0.03);
  vec3 warm = vec3(0.40, 0.04, 0.09);
  vec3 gold = vec3(1.00, 0.74, 0.30);

  vec3 col = mix(warm, deep, smoothstep(0.0, 1.0, r * 1.15));

  float glow = 0.35 + 0.65 * uOpen;
  float shimmer = 0.75 + 0.25 * sin(uTime * 1.4 + r * 10.0);

  // slowly turning mandala
  float m = mandala(rot(uTime * 0.04) * p);
  col += gold * m * 0.30 * glow * shimmer;

  // jaali (diamond trellis) with dots, stronger toward the edges
  vec2 g = fract(p * 5.5) - 0.5;
  float lat = line(abs(g.x) + abs(g.y) - 0.30, 0.018);
  float dots = smoothstep(0.05, 0.03, length(g));
  float edge = 0.35 + 0.65 * smoothstep(0.15, 0.85, r);
  col += gold * (lat * 0.10 + dots * 0.12) * edge * glow;

  // warm centre glow, blooms on open
  col += vec3(0.90, 0.45, 0.10) * exp(-r * r * 6.0) * 0.18 * (0.5 + uOpen);

  // expanding golden shock-ring when the seal breaks
  float wave = smoothstep(0.07, 0.0, abs(r - uOpen * 1.3))
             * (1.0 - uOpen) * smoothstep(0.0, 0.05, uOpen);
  col += gold * wave * 0.8;

  // twinkling zari sparkles
  vec2 gp = p * 12.0;
  vec2 id = floor(gp);
  vec2 f = fract(gp) - 0.5;
  float h = hash(id);
  vec2 off = (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.6;
  float sp = smoothstep(0.06, 0.0, length(f - off)) * step(0.82, h)
           * (0.5 + 0.5 * sin(uTime * 2.0 + h * 50.0));
  col += gold * sp * 0.8;

  // vignette
  col *= 1.0 - 0.5 * smoothstep(0.35, 0.9, length(vUv - 0.5));

  gl_FragColor = vec4(col, 1.0);
}
`;

/* ------------------------------------------------------------------ */
/* Falling marigold / rose petals (GL_POINTS, petal shape in fragment)  */
/* ------------------------------------------------------------------ */

export const PETAL_VERT = /* glsl */ `
attribute vec4 aData; // x: seed, y: fall speed, z: size, w: phase
uniform float uTime;
uniform float uSpawn; // 0 = all petals at the envelope, 1 = spread over the scene
uniform float uPx;
varying float vAlpha;
varying float vRot;
varying float vSeed;

void main() {
  vec3 p = position;

  float fall = mod(p.y + 6.0 + uTime * aData.y, 12.0);
  p.y = 6.0 - fall;
  p.x += sin(uTime * 0.7 + aData.w * 6.2831) * 0.6 + sin(p.y * 0.8 + aData.w * 10.0) * 0.3;
  p.z += cos(uTime * 0.5 + aData.w * 6.2831) * 0.4;

  float edgeFade = smoothstep(-6.0, -4.5, p.y) * smoothstep(6.0, 4.5, p.y);

  // burst out of the envelope, then drift down
  float s = 1.0 - pow(1.0 - uSpawn, 3.0);
  vec3 origin = vec3(0.0, -0.5, 3.0);
  p = mix(origin, p, s);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aData.z * 160.0 * uPx / max(-mv.z, 0.1);

  vSeed = aData.x;
  vRot = aData.w * 6.2831 + uTime * (aData.x - 0.5) * 2.0;
  vAlpha = smoothstep(0.0, 0.15, uSpawn) * edgeFade;
}
`;

export const PETAL_FRAG = /* glsl */ `
varying float vAlpha;
varying float vRot;
varying float vSeed;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float c = cos(vRot), s = sin(vRot);
  uv = mat2(c, -s, s, c) * uv;

  // tapered petal: wider at one end, pointed at the other
  uv.x /= 0.7 + (uv.y + 0.5) * 0.6;
  float d = length(uv / vec2(0.22, 0.46));
  float shape = smoothstep(1.0, 0.82, d);
  if (shape < 0.01) discard;

  vec3 c1 = vec3(1.00, 0.55, 0.05); // marigold orange
  vec3 c2 = vec3(1.00, 0.80, 0.12); // marigold yellow
  vec3 c3 = vec3(0.86, 0.12, 0.30); // rose
  vec3 col = vSeed < 0.5 ? mix(c1, c2, vSeed * 2.0) : mix(c1, c3, (vSeed - 0.5) * 1.2);

  col *= 0.85 + 0.15 * smoothstep(0.0, 0.5, d);               // soft edge shading
  col *= 1.0 - 0.15 * smoothstep(0.03, 0.0, abs(uv.x));        // centre vein

  gl_FragColor = vec4(col, shape * vAlpha);
}
`;
