const frag = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#define SEED 1581.0
#else
precision mediump float;
#define SEED 0.0
#endif

uniform vec4 u_scene; // width, height, time, colour count

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float ease(float x) {
  return smoothstep(0.0, 1.0, clamp(x, 0.0, 1.0));
}

// black > grey > black > grey, blended in OKLab lightness
float palette(float x) {
  float f = clamp(x, 0.0, 1.0) * 3.0;
  float v = ease(f);
  v = mix(v, 0.0, ease(f - 1.0));
  v = mix(v, 1.0, ease(f - 2.0));
  float lin = pow(v * 0.6399, 3.0);
  return lin <= 0.0031308 ? lin * 12.92 : 1.055 * pow(lin, 1.0 / 2.4) - 0.055;
}

void main() {
  vec2 res = u_scene.xy;
  float t = u_scene.z;

  vec2 p = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);
  p = p * 1.26 + vec2(-0.23, 0.0);

  vec2 q = p * 1.6;
  for (float i = 1.0; i < 5.0; i += 1.0) {
    q.x += 0.3265 / i * cos(i * 2.4 * q.y + t * 0.8 + SEED);
    q.y += 0.3265 / i * cos(i * 1.7 * q.x + t * 0.6);
  }

  float c = palette(0.5 + 0.5 * sin(q.x + q.y));
  c = (c - 0.5) * 1.11 + 0.5 - 0.07;                          // contrast, brightness
  c += (grainHash(gl_FragCoord.xy + SEED * vec2(17.0, 31.0)) - 0.5) * 0.17; // grain

  gl_FragColor = vec4(vec3(clamp(c, 0.0, 1.0)), 1.0);
}
`;
export default frag;