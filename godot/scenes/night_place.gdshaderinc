// The web's light, in the web's numbers — the surface of everything a night
// place is made of (night_place.gd picks the defines).
//
// WHY THE LAMPS ARE WORKED OUT HERE and not left to Godot's own light loop:
//   - three.js and Godot soften a spot cone differently, and three's hemisphere
//     light and captured surroundings have no Godot light to stand in for them;
//   - in the Compatibility renderer a light WITH a shadow is drawn in a second
//     pass that is tone-mapped by itself and ADDED to the picture, so the one
//     shadowed lamp came out nearly twice as bright as the web's. `light()`
//     below asks for exactly the difference the lamp should make instead.
// The Light3D nodes still exist, for the people standing in the place.
//
// Defines: RECEIVES (takes the shadowed lamp's shadow), MAPPED (painted
// plaster by UV), TILED (painted by world position), PAVING (the wet setts),
// MASONRY / PAINTWORK (wear), LETTERED (police tape), BELOW (goes under the
// ground, so it must be cut out of the reflection).

#include "res://scenes/night_tone.gdshaderinc"

#define LAMPS 4

uniform vec3 colour = vec3(1.0);
uniform float rough = 0.7;
uniform float metal = 0.0;
uniform vec3 emit = vec3(0.0);

uniform vec3 sky_light;
uniform vec3 ground_light;
uniform vec3 around_mean;
uniform vec3 around_x;
uniform vec3 around_y;
uniform vec3 around_z;
uniform vec3 moon_toward;
uniform vec3 moon_light;
uniform vec3 rear_at;
uniform vec3 rear_light;
uniform vec3 lamp_at[LAMPS];
uniform vec3 lamp_toward[LAMPS];
uniform vec3 lamp_light[LAMPS];
uniform int lamps = 0;
uniform int shadowed = -1; // the lamp with the shadow map, or none
uniform vec3 air;
uniform vec2 air_reach = vec2(22.0, 50.0);

#if defined(MAPPED) || defined(TILED)
uniform sampler2D paint : source_color, repeat_enable, filter_linear_mipmap;
#endif
#ifdef TILED
uniform vec4 tile; // x0, z1, repeats a metre along x, along z
#endif
#ifdef PAVING
uniform sampler2D mirrored : source_color, repeat_disable, filter_linear;
uniform mat4 mirror_view;
uniform bool mirror_ready = false;
#endif
#ifdef LETTERED
uniform sampler2D words : source_color, repeat_disable, filter_linear;
uniform vec2 row; // where the lettering's row starts and how tall it is
#endif

varying vec3 world_at;
varying vec3 world_facing;

void vertex() {
	world_at = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_facing = mat3(MODEL_MATRIX) * NORMAL;
}

// ---- three's standard material ----------------------------------------------

vec3 bounce(vec3 matte, vec3 gloss, float r, vec3 n, vec3 v, vec3 l) {
	float nl = clamp(dot(n, l), 0.0, 1.0);
	vec3 h = normalize(l + v);
	float nv = clamp(dot(n, v), 0.0, 1.0);
	float nh = clamp(dot(n, h), 0.0, 1.0);
	float vh = clamp(dot(v, h), 0.0, 1.0);
	float edge = exp2((-5.55473 * vh - 6.98316) * vh);
	float a2 = r * r * r * r;
	float shade = 0.5 / max(nl * sqrt(a2 + (1.0 - a2) * nv * nv) + nv * sqrt(a2 + (1.0 - a2) * nl * nl), 0.000001);
	float d = nh * nh * (a2 - 1.0) + 1.0;
	return (matte + (gloss * (1.0 - edge) + edge) * shade * a2 / (d * d)) * nl / PI;
}

float falloff(float d, float range, float decay) {
	float window = clamp(1.0 - pow(d / range, 4.0), 0.0, 1.0);
	return window * window / max(pow(d, decay), 0.01);
}

float cone(float c) {
	return smoothstep(0.581683, 0.989864, c);
}

vec3 around(vec3 n) {
	return max(around_mean + around_x * n.x + around_y * n.y + around_z * n.z, 0.0);
}

float hash(vec2 p, vec3 seed) {
	return fract(sin(dot(p, seed.xy)) * seed.z);
}

float noise(vec2 p, vec3 seed) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i, seed), hash(i + vec2(1.0, 0.0), seed), f.x), mix(hash(i + vec2(0.0, 1.0), seed), hash(i + vec2(1.0, 1.0), seed), f.x), f.y);
}

vec3 worn(vec3 c, vec3 p, vec2 mottle, float damp, float grime) {
	const vec3 seed = vec3(41.7, 289.1, 45758.5453);
	vec2 wall = vec2(p.x + p.z, p.y);
	float stain = 0.6 * noise(wall * vec2(2.9, 0.8), seed) + 0.4 * noise(wall * vec2(9.0, 1.3), seed);
	float low = (1.0 - smoothstep(0.1, 1.3, p.y)) * smoothstep(0.24, 0.74, stain);
	c *= mix(mottle.x, mottle.y, noise(wall * 3.8, seed)) * (1.0 - low * damp);
	return mix(c, c * vec3(0.82, 0.88, 0.78), smoothstep(0.51, 0.78, stain) * grime);
}

#ifdef RECEIVES
varying vec3 unshadowed; // everything but the shadowed lamp
varying vec3 key; // that lamp, with nothing in its way
varying float key_reach; // what the engine will call its attenuation
varying float mirroring;
#endif

void fragment() {
	bool mirror = INV_VIEW_MATRIX[2].y < 0.0; // only the reflection looks up
#ifdef BELOW
	if (mirror && world_at.y < 0.006) {
		discard;
	}
#endif
	vec3 n = normalize(world_facing) * (FRONT_FACING ? 1.0 : -1.0);
	vec3 v = PROJECTION_MATRIX[3][3] > 0.5 ? INV_VIEW_MATRIX[2].xyz : normalize(CAMERA_POSITION_WORLD - world_at);
	vec3 base = colour * COLOR.rgb;
	vec3 glow = emit;
	float r = rough;
#ifdef MAPPED
	base *= decode(texture(paint, vec2(UV.x, 1.0 - UV.y)).rgb);
#endif
#ifdef TILED
	vec3 painted = texture(paint, vec2((world_at.x - tile.x) * tile.z, 1.0 - (tile.y - world_at.z) * tile.w)).rgb;
	base *= decode(painted);
#endif
#ifdef MASONRY
	base = worn(base, world_at, vec2(0.77, 1.12), 0.26, 0.50);
#endif
#ifdef PAINTWORK
	base = worn(base, world_at, vec2(0.87, 1.06), 0.13, 0.24);
#endif
#ifdef LETTERED
	base = decode(texture(words, vec2(fract(UV.x), row.x + (1.0 - UV.y) * row.y)).rgb);
	glow = base * 0.3;
#endif
#ifdef PAVING
	// Coherent puddles, broken up by the joints of the painting itself.
	const vec3 seed = vec3(127.1, 311.7, 43758.5453);
	float basin = 0.65 * noise(world_at.xz * 0.78, seed) + 0.35 * noise(world_at.xz * 2.7, seed);
	r = mix(0.76, 0.29, smoothstep(0.45, 0.69, basin) * smoothstep(0.15, 0.39, painted.r));
#endif
	vec3 matte = base * (1.0 - metal);
	vec3 gloss = mix(vec3(0.04), base, metal);

	vec3 lit = glow + matte * mix(ground_light, sky_light, 0.5 * n.y + 0.5) / PI + matte * around(n);
	float nv = clamp(dot(n, v), 0.0, 1.0);
	vec4 e = r * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
	float ab = min(e.x * e.x, exp2(-9.28 * nv)) * e.x + e.y;
	lit += around(reflect(-v, n)) * (gloss * (-1.04 * ab + e.z) + 1.04 * ab + e.w);
	lit += moon_light * bounce(matte, gloss, r, n, v, moon_toward);
	vec3 to_rear = rear_at - world_at;
	float far = length(to_rear);
	lit += rear_light * falloff(far, 9.0, 2.0) * bounce(matte, gloss, r, n, v, to_rear / far);
	vec3 one = vec3(0.0);
	for (int i = 0; i < lamps; i++) {
		vec3 to_lamp = lamp_at[i] - world_at;
		float d = length(to_lamp);
		to_lamp /= d;
		vec3 add = lamp_light[i] * falloff(d, 19.0, 1.6) * cone(dot(-to_lamp, lamp_toward[i])) * bounce(matte, gloss, r, n, v, to_lamp);
#ifdef RECEIVES
		if (i == shadowed && !mirror) {
			one = add;
			// Godot's own spot formula, so light() can divide it out again and
			// be left with the shadow alone.
			float edge = max(0.0001, (1.0 - max(dot(-to_lamp, lamp_toward[i]), 0.581683)) / (1.0 - 0.581683));
			float w = max(1.0 - pow(d / 19.0, 4.0), 0.0);
			key_reach = w * w * pow(max(d, 0.0001), -1.6) * (1.0 - edge);
			continue;
		}
#endif
		lit += add;
	}
#ifdef PAVING
	if (mirror_ready) {
		vec4 m = mirror_view * vec4(world_at, 1.0);
		vec2 uv = m.xy / m.w * vec2(0.5, -0.5) + 0.5;
		if (all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)))) {
			float s = (0.65 + r) / 256.0;
			vec3 seen = decode(texture(mirrored, uv).rgb) * 0.4 + 0.15 * (
					decode(texture(mirrored, uv + vec2(s, 0.0)).rgb) + decode(texture(mirrored, uv - vec2(s, 0.0)).rgb)
					+ decode(texture(mirrored, uv + vec2(0.0, s)).rgb) + decode(texture(mirrored, uv - vec2(0.0, s)).rgb));
			float wet = mix(0.025, 0.38, 1.0 - smoothstep(0.30, 0.62, r));
			lit = mix(lit, seen, wet);
			one *= 1.0 - wet;
		}
	}
#endif
	float haze = smoothstep(air_reach.x, air_reach.y, -(VIEW_MATRIX * vec4(world_at, 1.0)).z);
	lit = mix(lit, air, haze);
#ifdef RECEIVES
	unshadowed = lit;
	key = one * (1.0 - haze);
	mirroring = mirror || shadowed < 0 ? 1.0 : 0.0;
	ALBEDO = vec3(0.0);
	SPECULAR = 0.0;
	ROUGHNESS = 1.0;
	EMISSION = encode(lit);
#else
	ALBEDO = encode(lit);
#endif
}

#ifdef RECEIVES
void light() {
	if (mirroring < 0.5) {
		float seen = clamp(ATTENUATION / max(key_reach, 0.00001), 0.0, 1.0);
		SPECULAR_LIGHT += from_screen(max(to_screen(unshadowed + key * seen) - to_screen(unshadowed), 0.0));
	}
}
#endif
