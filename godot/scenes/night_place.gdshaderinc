// The web's light, in the web's numbers — the surface of everything a night
// place is made of (night_place.gd picks the defines).
//
// WHY THE LAMPS ARE WORKED OUT IN A SHADER (night_light.gdshaderinc) and not left
// to Godot's own light loop:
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
// ground, so it must be cut out of the reflection), HELD (in somebody's hand).

#include "res://scenes/night_light.gdshaderinc"

uniform vec3 colour = vec3(1.0);
uniform float rough = 0.7;
uniform float metal = 0.0;
uniform vec3 emit = vec3(0.0);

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

	bool apart = false;
#ifdef RECEIVES
	apart = !mirror;
#endif
	vec3 one;
	vec3 one_way;
	float one_reach;
	vec3 lit = glow + light_on(world_at, n, v, matte, gloss, r, apart, one, one_reach, one_way);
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
	float haze = haze_at(-(VIEW_MATRIX * vec4(world_at, 1.0)).z);
	lit = mix(lit, air, haze);
#ifdef RECEIVES
	unshadowed = lit;
	key = one * (1.0 - haze);
	key_reach = one_reach;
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
