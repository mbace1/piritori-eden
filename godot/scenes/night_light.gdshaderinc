// How a night place lights whatever is in it, in the web's numbers: the sky, the
// glow of the place itself, the moon, the lamps and the light behind the yard.
// The set (night_place.gdshaderinc) and the real people standing in it
// (night_person.gdshaderinc) are both lit by `light_on` below, so neither can
// drift from the other. night_place.gd fills in the uniforms.

#include "res://scenes/night_tone.gdshaderinc"

#define LAMPS 4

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
uniform float lamp_range = 19.0;
uniform int lamps = 0;
uniform int shadowed = -1; // the lamp with the shadow map, or none
uniform vec3 air;
uniform vec2 air_reach = vec2(22.0, 50.0);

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

// Everything that reaches the point `at`, facing `n`, seen from the side `v`.
//
// `apart` keeps the lamp with the shadow map out of the sum and hands it back by
// itself: `key` is its light with nothing in the way, `key_way` where it is, and
// `key_reach` what Godot will call its attenuation, by Godot's own spot formula,
// so that light() can divide that out again and be left with the shadow alone.
vec3 light_on(vec3 at, vec3 n, vec3 v, vec3 matte, vec3 gloss, float r, bool apart, out vec3 key, out float key_reach, out vec3 key_way) {
	key = vec3(0.0);
	key_reach = 0.0;
	key_way = vec3(0.0);
	vec3 lit = matte * mix(ground_light, sky_light, 0.5 * n.y + 0.5) / PI + matte * around(n);
	float nv = clamp(dot(n, v), 0.0, 1.0);
	vec4 e = r * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
	float ab = min(e.x * e.x, exp2(-9.28 * nv)) * e.x + e.y;
	lit += around(reflect(-v, n)) * (gloss * (-1.04 * ab + e.z) + 1.04 * ab + e.w);
	lit += moon_light * bounce(matte, gloss, r, n, v, moon_toward);
	vec3 to_rear = rear_at - at;
	float far = length(to_rear);
	lit += rear_light * falloff(far, 9.0, 2.0) * bounce(matte, gloss, r, n, v, to_rear / far);
	for (int i = 0; i < lamps; i++) {
		vec3 to_lamp = lamp_at[i] - at;
		float d = length(to_lamp);
		to_lamp /= d;
		vec3 add = lamp_light[i] * falloff(d, lamp_range, 1.6) * cone(dot(-to_lamp, lamp_toward[i])) * bounce(matte, gloss, r, n, v, to_lamp);
		if (apart && i == shadowed) {
			key = add;
			key_way = to_lamp;
			float edge = max(0.0001, (1.0 - max(dot(-to_lamp, lamp_toward[i]), 0.581683)) / (1.0 - 0.581683));
			float w = max(1.0 - pow(d / lamp_range, 4.0), 0.0);
			key_reach = w * w * pow(max(d, 0.0001), -1.6) * (1.0 - edge);
			continue;
		}
		lit += add;
	}
	return lit;
}

float haze_at(float depth) {
	return smoothstep(air_reach.x, air_reach.y, depth);
}
