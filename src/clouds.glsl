// One advected cloud layer for the skydome, the sea and stellar extinction.
// Rotate high clouds and add the motion of a lower crosswind with height.
uniform vec4 wind;
uniform sampler2D panorama;
vec2 skyUV(vec3 ray) {
  ray.xz=mat2(wind.xy,-wind.y,wind.x)*ray.xz+ray.y*wind.zw;
  ray=normalize(ray);
  return vec2(fract(.5+(atan(ray.z,ray.x)+1.7)*.159154943),
      .5+asin(clamp(ray.y,0.,1.))*.318309886);
}
float cloudAt(vec3 photo) {
  return smoothstep(.092,.535,dot(photo.rg,vec2(.82,.18)));
}
