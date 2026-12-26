// How a real person is drawn in a Night Shift fight. A port of
// `web/fight-module/person-look.js`: two hard steps of warm light, a broken pale
// edge on the lamp's side, and an ink line of constant thickness. Under that they
// stand in the same light as the place itself (night_light.gdshaderinc).
//
// One of three is defined, and one body is drawn with all three in turn:
//   CLOTH   the person
//   INK     the same body once more, inside out and a fixed number of pixels
//           bigger, so the line is as heavy near as far
//   HIDDEN  whatever hides a person, the hidden part still shows: printed dots
//           in their side's colour
//
// THE STENCIL is how the dots know their place. The web draws them after the
// scenery and before any person; here people are drawn with the scenery, so every
// person marks the pixels they cover and the dots keep off them.
//
// CUSTOM0 is where the point is on the body at REST. The dry-brush gaps are cut by
// it, so they stay where they are on the cloth while the person moves.

#include "res://scenes/night_light.gdshaderinc"

uniform float ratio = 1.0; // screen pixels to one of the page's own
uniform float dim = 0.0; // 1 is somebody who has no part in the blow being shown

// Where the painted light comes from, and how much of each thing there is.
const vec3 KEY = vec3(-0.352208, 0.754732, 0.553470);
const vec3 KEY_COLOUR = vec3(1.0, 0.80, 0.58);
const float KEY_AMOUNT = 0.42;
const float RIM_AMOUNT = 0.55;
const float LIFT = 0.10;

varying vec3 on_body;

float speck(vec3 p) {
	return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
}

#ifndef CLOTH
// The ink's width in pixels: heavier close to, and never thinner than one.
float line_width(mat4 projection) {
	return max(1.0, 1.25 * ratio * clamp(4.5 * abs(projection[1][1]), 1.0, 2.2));
}

// How far a pixel is, sideways and up, at this depth.
vec2 pixel(vec2 screen, mat4 projection, float depth) {
	return 2.0 / screen / abs(vec2(projection[0][0], projection[1][1])) * (projection[2][3] * depth + projection[3][3]);
}
#endif

#ifdef CLOTH
uniform sampler2D map : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
uniform vec3 rim_colour;

varying vec4 paint;
varying vec3 stands;
varying vec3 faces;
varying vec3 unshadowed; // everything but the shadowed lamp
varying vec3 key; // that lamp, with nothing in its way
varying float key_reach;
varying vec3 key_way;
varying vec3 cloth; // for a light the place does not know of: a police lamp

void vertex() {
	on_body = CUSTOM0.xyz;
	paint = vec4(pow(COLOR.rgb, vec3(2.2)), COLOR.a);
	stands = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	faces = mat3(MODEL_MATRIX) * NORMAL;
}

void fragment() {
	vec3 n = normalize(faces);
	vec3 v = PROJECTION_MATRIX[3][3] > 0.5 ? INV_VIEW_MATRIX[2].xyz : normalize(CAMERA_POSITION_WORLD - stands);

	const vec3 tint = vec3(0.693872, 0.658375, 0.603827); // #d9d4cc
	vec3 base = tint * decode(texture(map, UV).rgb);
	// Each texture is hundreds of small scraps. From across the yard they blur
	// into one another, so far away the point's own colour is drawn instead.
	vec2 px = UV * vec2(textureSize(map, 0));
	float lod = 0.5 * log2(max(0.000001, max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px)))));
	// A body dressed from a drawing is one whole picture and keeps its ink (a = 0).
	base = mix(base, tint * paint.rgb, smoothstep(0.1, 1.4, lod) * paint.a);
	base = pow(base, vec3(0.80));

	vec3 lamp;
	vec3 way;
	float reach;
	vec3 lit = light_on(stands, n, v, base, vec3(0.04), 0.92, true, lamp, reach, way) * 0.55;

	// The two steps. Pale cloth takes half as much, or a white coat burns out.
	float wrap = clamp((dot(n, KEY) + 0.35) / 1.35, 0.0, 1.0);
	float step_up = 0.10 + 0.38 * smoothstep(0.30, 0.34, wrap) + 0.52 * smoothstep(0.66, 0.70, wrap);
	step_up *= mix(1.0, 0.50, smoothstep(0.30, 0.80, dot(base, vec3(0.2126, 0.7152, 0.0722))));
	lit += base * (KEY_COLOUR * step_up * KEY_AMOUNT * 1.7 + LIFT * vec3(0.62, 0.80, 1.0));

	// The pale edge: only on the lamp's side, and broken, like a dry brush.
	vec3 seen = (VIEW_MATRIX * vec4(n, 0.0)).xyz;
	float left = (VIEW_MATRIX * vec4(KEY, 0.0)).x > 0.0 ? 0.75 : -0.75;
	float edge = 1.0 - clamp(dot(n, v), 0.0, 1.0);
	float side = smoothstep(-0.05, 0.45, dot(seen, normalize(vec3(left, 0.62, 0.0))));
	float dry = smoothstep(0.16, 0.24, speck(on_body * vec3(26.0, 15.0, 26.0)));
	lit += rim_colour * smoothstep(0.62, 0.70, edge) * side * dry * 0.62 * RIM_AMOUNT;

	float left_of_it = 1.0 - 0.88 * dim;
	lit = lit * left_of_it + vec3(0.004, 0.008, 0.012) * dim;
	float haze = haze_at(-(VIEW_MATRIX * vec4(stands, 1.0)).z);
	unshadowed = mix(lit, air, haze);
	key = lamp * 0.55 * left_of_it * (1.0 - haze);
	key_reach = reach;
	key_way = (VIEW_MATRIX * vec4(way, 0.0)).xyz;
	cloth = base * 0.55 * left_of_it * (1.0 - haze);
	ALBEDO = vec3(0.0);
	SPECULAR = 0.0;
	ROUGHNESS = 1.0;
	EMISSION = encode(unshadowed);
}

void light() {
	if (key_reach > 0.0 && dot(LIGHT, key_way) > 0.9999) {
		// The lamp with the shadow map is drawn in a pass that is tone-mapped by
		// itself and added on, so this asks for the difference it should make.
		float seen = clamp(ATTENUATION / max(key_reach, 0.00001), 0.0, 1.0);
		SPECULAR_LIGHT += from_screen(max(to_screen(unshadowed + key * seen) - to_screen(unshadowed), 0.0));
	} else {
		SPECULAR_LIGHT += cloth * LIGHT_COLOR * ATTENUATION * clamp(dot(NORMAL, LIGHT), 0.0, 1.0) / PI;
	}
}
#endif

#ifdef INK
uniform vec3 pale_colour;
uniform float outward_by = 1.0; // -1 draws it as the web does (night_person.gd, `outline`)

varying vec2 outward;

void vertex() {
	if (IN_SHADOW_PASS) {
		VERTEX = vec3(0.0); // a line casts no shadow, and the body already has
	} else {
		on_body = CUSTOM0.xyz;
		VERTEX = (MODELVIEW_MATRIX * vec4(VERTEX, 1.0)).xyz;
		vec2 way = (MODELVIEW_NORMAL_MATRIX * NORMAL).xy;
		way *= outward_by / max(0.0001, length(way));
		outward = vec2(way.x * sign((VIEW_MATRIX * vec4(KEY, 0.0)).x + 0.0001), way.y);
		VERTEX.xy += way * line_width(PROJECTION_MATRIX) * pixel(VIEWPORT_SIZE, PROJECTION_MATRIX, VERTEX.z);
		VERTEX.z -= 0.018; // just behind the cloth it goes round
	}
}

void fragment() {
	const vec3 ink = vec3(0.001518, 0.002125, 0.003035); // #05070a
	float way = smoothstep(0.15, 0.55, dot(outward, vec2(0.447214, 0.894427)));
	float gap = smoothstep(0.20, 0.28, speck(on_body * vec3(17.0, 11.0, 17.0)));
	vec3 c = mix(ink, pale_colour, way * gap * RIM_AMOUNT * (1.0 - 0.85 * dim));
	ALBEDO = encode(mix(c, air, haze_at(-VERTEX.z)));
}
#endif

#ifdef HIDDEN
uniform vec3 dot_colour;

void vertex() {
	VERTEX = (MODELVIEW_MATRIX * vec4(VERTEX, 1.0)).xyz;
	// So that boots standing on the paving do not count as hidden by it.
	VERTEX.z += 0.084;
}

void fragment() {
	float cell = max(3.0, line_width(PROJECTION_MATRIX) * 2.4);
	vec2 at = FRAGCOORD.xy / cell;
	at.x += mod(floor(at.y), 2.0) * 0.5;
	if (dim >= 0.5 || length(fract(at) - 0.5) > 0.36) {
		discard;
	}
	ALBEDO = encode(mix(dot_colour * 0.62, air, haze_at(-VERTEX.z)));
}
#endif
