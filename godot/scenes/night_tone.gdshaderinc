// Colour in and out of the Compatibility renderer, for every shader a night
// place uses.
//
// THIS RENDERER HANDS SHADERS sRGB. A `source_color` texture arrives undecoded,
// and ALBEDO and EMISSION are decoded after the shader has run. Working in
// light and forgetting that paints a night nearly black, so what is read goes
// through `decode` and what is written goes through `encode`. (light() is the
// exception: what it adds is light already.)

vec3 decode(vec3 s) {
	return mix(s / 12.92, pow((s + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), s));
}

// The inverse of the engine's own decoding polynomial, which unlike the real
// curve is also right above one.
vec3 encode(vec3 light) {
	vec3 s = sqrt(max(light, 0.0));
	for (int i = 0; i < 3; i++) {
		vec3 a = 0.682171111 + 0.305306011 * s;
		s = (sqrt(0.000156821 + 4.0 * a * max(light, 0.0)) - 0.012522878) / (2.0 * a);
	}
	return s;
}

// The tone the engine applies after us (three's ACES at the web's exposure, see
// night_place.gd), and the light that comes out of it as a given colour.

vec3 to_screen(vec3 c) {
	c *= 1.7;
	c = vec3(dot(c, vec3(0.59719, 0.35458, 0.04823)), dot(c, vec3(0.07600, 0.90834, 0.01566)), dot(c, vec3(0.02840, 0.13383, 0.83777)));
	c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.432951) + 0.238081);
	c = vec3(dot(c, vec3(1.60475, -0.53108, -0.07367)), dot(c, vec3(-0.10208, 1.10813, -0.00605)), dot(c, vec3(-0.00327, -0.07276, 1.07602)));
	return max(1.055 * pow(clamp(c, 0.0, 1.0), vec3(0.41666667)) - 0.055, 0.0);
}

vec3 from_screen(vec3 s) {
	vec3 c = pow((s + 0.055) / 1.055, vec3(2.4));
	c = mix(vec3(0.0), c, step(vec3(0.0005), s));
	c = vec3(dot(c, vec3(0.643038, 0.311187, 0.045775)), dot(c, vec3(0.059269, 0.931436, 0.009295)), dot(c, vec3(0.005962, 0.063929, 0.930118)));
	c = min(c, 0.985);
	vec3 a = 1.0 - 0.983729 * c;
	vec3 b = 0.0245786 - 0.432951 * c;
	c = (sqrt(b * b + 4.0 * a * (0.000090537 + 0.238081 * c)) - b) / (2.0 * a);
	c = vec3(dot(c, vec3(1.764741, -0.675778, -0.088963)), dot(c, vec3(-0.147028, 1.160252, -0.013224)), dot(c, vec3(-0.036337, -0.162436, 1.198773)));
	return max(c, 0.0) / 1.7;
}
