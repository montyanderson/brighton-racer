// This pass only runs while a still is being composed. The source is
// the finished street grade, including puddles, contact shadows and bloom.
varying vec2 coord;
uniform sampler2D negative,depth;
uniform vec2 pixel,clip;
uniform float focus,diameter,limit;
uniform int stock,taps;

float metres(vec2 uv){
  float z=texture2D(depth,uv).r;
  return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
}

// Signed circle of confusion in pixels. A point behind the focus plane
// gives a positive radius. Near points can blur across a distant edge.
float radius(float d){
  return clamp(diameter*(1.-focus/d),-limit,limit);
}

vec3 gatherLens(vec3 centre){
  float here=metres(coord);
  float blur=radius(here);
  float disc=max(abs(blur),1.);
  vec3 col=centre;
  float weight=1.;
  vec3 nearCol=vec3(0.);
  float nearWeight=0.;
  // Avoid a hard seam between near glass and a sharp subject behind it.
  // Probe for nearby discs before expanding the spiral out of focus.
  vec2 box=pixel*limit*.45;
  float closeUp=min(radius(metres(coord+box)),radius(metres(coord-box)));
  box.x=-box.x;
  closeUp=min(closeUp,min(radius(metres(coord+box)),radius(metres(coord-box))));
  float reach=max(disc,-closeUp);
  if(reach<1.05)return centre;
  // Evenly cover the aperture. Fixed orientation keeps edges still
  // between previewing the shot and developing the downloaded JPEG.
  vec2 dir=vec2(.889,.458);
  for(int i=0;i<64;i++){
    if(i>=taps)break;
    float r=reach*sqrt((float(i)+.53)/float(taps));
    dir=mat2(-.73736888,.67549029,-.67549029,-.73736888)*dir;
    vec2 at=coord+pixel*dir*r;
    float d=metres(at);
    float other=radius(d);
    vec3 sampleCol=texture2D(negative,at).rgb;
    // Don't drag a nearer sharp silhouette into the blurred background.
    float closer=1.-smoothstep(-.094,-.015,(d-here)/here);
    float same=1.-smoothstep(disc-.55,disc+.55,r);
    float w=same*(1.-closer);
    float spread=1.-smoothstep(-other-.65,-other+.65,r);
    float occlusion=closer*spread;
    // A focused background point must remain blocked by a blurred
    // foreground object of similar depth to the centre.
    w+=closer*same*(1.-smoothstep(.09,.25,(here-d)/here))*step(0.,-blur);
    col+=sampleCol*w;
    weight+=w;
    nearCol+=sampleCol*occlusion;
    nearWeight+=occlusion;
  }
  float cover=min(nearWeight/float(taps),1.);
  return mix(col/weight,nearCol/max(nearWeight,.001),cover);
}

void main(){
  vec3 c=texture2D(negative,coord).rgb;
  if(diameter>0.)c=gatherLens(c);
  float y=dot(c,vec3(.238,.679,.083));
  if(stock==1){
    // Amber highlights and cooler, lifted shadows.
    c=mix(vec3(y),c,.902)*mix(vec3(.84,1.,1.109),vec3(1.12,1.013,.817),smoothstep(.012,.54,y));
    c=c*1.052+vec3(.006,.009,.012);
  }else if(stock==2){
    c=vec3(pow(max(0.,y-.004),1.11)*1.22)*vec3(1.006,1.,.966)+.003;
  }else if(stock==3){
    c=mix(vec3(y),c,1.173);
    c=max(c-.012,vec3(0.))*vec3(.969,1.042,1.11)+vec3(.002,.005,.009);
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}
