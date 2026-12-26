export const VERTEX_SHADER = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

/*
 * Parallel lines whose weight follows the photo's tone and whose path follows
 * its relief, the way a banknote portrait is cut.
 *
 * plate:  photo tone (rgb) and cut-out (alpha)
 * relief: small, soft height map that bends the lines
 */
export const FRAGMENT_SHADER = `
#extension GL_OES_standard_derivatives : enable
precision highp float;

uniform sampler2D plate;
uniform sampler2D relief;
uniform vec2 size;      // canvas, CSS px
uniform float density;  // device px per CSS px
uniform vec4 figure;    // x, y, width, height of the portrait, CSS px
uniform vec3 pointer;   // x, y, strength
uniform vec3 ink;
uniform vec3 paper;
uniform float pitch;
uniform float rise;
uniform float time;

float stroke(float line, float weight) {
  float edge = fwidth(line);
  float middle = abs(fract(line) - 0.5);
  float inner = 0.5 - weight * 0.5;
  return smoothstep(inner - edge * 0.6, inner + edge * 0.6, middle);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;
  vec2 uv = (px - figure.xy) / figure.zw;
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  float within = inside.x * inside.y;
  float height = texture2D(relief, clamp(uv, 0.002, 0.998)).r * within;

  vec2 away = px - pointer.xy;
  float lens = exp(-dot(away, away) / 34000.0) * pointer.z;
  float line = (px.y + height * figure.z * 0.14 * rise
    + lens * sin(length(away) * 0.05 - time * 2.0) * 3.0) / pitch;

  // Read the tone at the middle of the stroke, so its edges stay clean.
  vec2 centre = uv + vec2(0.0, (0.5 - fract(line)) * pitch / figure.w);
  vec4 tone = texture2D(plate, clamp(centre, 0.002, 0.998));
  float person = smoothstep(0.35, 0.65, tone.a) * within * rise;
  float light = pow(tone.r, 1.12);
  float alpha = stroke(line, 0.06 + light * 0.84) * 0.9;

  // A soft tint under the lines holds small features like the eyes together.
  float tint = texture2D(plate, clamp(uv, 0.002, 0.998)).r;
  alpha *= 0.3 + 0.8 * smoothstep(0.12, 0.72, tint);
  alpha = min(max(alpha, pow(tint, 1.45) * 0.78), 1.0);

  // Opaque, so nothing behind the portrait shows between its lines.
  gl_FragColor = vec4(mix(paper, ink, alpha) * person, person);
}
`;
