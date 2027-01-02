varying vec2 coord;
uniform sampler2D frame,depth,bloom;
uniform vec2 pixel,clip,lens;
uniform float wet,night,dusk,exposure;
uniform int detail;
uniform bool glare;

float eyeDepth(vec2 at) {
  float z=texture2D(depth,at).x;
  return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
}
vec3 pointAt(vec2 at) {
  float d=eyeDepth(at);
  return vec3((2.*at-1.)*d*lens,-d);
}
vec3 shorter(vec3 a,vec3 b) { return abs(a.z)<abs(b.z)?a:b; }
vec3 surfaceNormal(vec3 p) {
  // Choose the neighbour on the same side of a depth discontinuity.
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec3 a=shorter(pointAt(coord+dx)-p,p-pointAt(coord-dx));
  vec3 b=shorter(pointAt(coord+dy)-p,p-pointAt(coord-dy));
  return normalize(cross(a,b)+vec3(0.,0.,1.e-11));
}

float contact(vec3 p,vec3 n) {
  float rays=detail==0?7.:detail==1?9.:detail==2?12.:16.;
  float radius=clamp(.56/(-p.z*lens.y),4.*pixel.y,.166);
  float shade=0.;
  vec2 dir=vec2(.826,.564);
  vec2 aspect=vec2(pixel.x/pixel.y,1.);
  // A fixed spiral concentrates the first samples at joins and spreads
  // the others along reveals. No frame-varying grain at a standstill.
  for(int j=0;j<16;j++){
    if(float(j)>=rays) break;
    dir=mat2(-.737,.676,-.676,-.737)*dir;
    float r=(float(j)+.55)/rays;
    vec3 v=pointAt(coord+dir*aspect*radius*(.024+r*r))-p;
    float d=length(v);
    float cosine=dot(n,v)/max(.006,d);
    shade+=max(0.,cosine-.105)*(1.-smoothstep(.061,1.26,d));
  }
  return 1.-min(.735,shade*3.26/rays)*(1.-smoothstep(31.,83.,-p.z));
}

// Trace only pixels tagged by the wet road material, in view space. The
// local normal comes from the actual road mesh, including hills and ramps.
// Screen edges, missing surfaces and occluded rays fade to the underlying
// sky and environment lighting. No second render of the town is needed.
vec3 puddle(vec3 p,vec3 n,vec3 colour,float cover) {
  float depth0=-p.z;
  vec3 eye=normalize(p);
  float cosine=-dot(eye,n);
  if(cosine<.028||cosine>.916) return colour;
  vec3 ray=reflect(eye,n);
  if(ray.z>-.046) return colour;
  vec3 start=p+n*.021;
  float last=0.;
  float steps=detail==3?21.:14.;
  float range=min(43.,13.+depth0*1.25);
  for(int i=1;i<=21;i++) {
    if(float(i)>steps) break;
    float t=float(i)/steps;
    float reach=.096+range*t*t;
    vec3 q=start+ray*reach;
    vec2 at=.5-.5*q.xy/(q.z*lens);
    if(any(greaterThan(abs(at-.5),vec2(.5)))) break;
    float ahead=eyeDepth(at);
    if(ahead+q.z<0.){
      float gap=-q.z-ahead;
      if(gap>reach-last+.72||ahead<depth0-.18) break;
      // Refine the first surface crossing before looking up its colour.
      float hi=reach,lo=last;
      for(int k=0;k<4;k++) {
        float mid=(hi+lo)*.5;
        q=start+ray*mid;
        at=.5-.5*q.xy/(q.z*lens);
        if(eyeDepth(at)+q.z<0.) hi=mid;
        else lo=mid;
      }
      q=start+ray*hi;
      at=.5-.5*q.xy/(q.z*lens);
      float residual=abs(eyeDepth(at)+q.z);
      if(residual>.6) break;
      float edge=max(abs(at.x-.5),abs(at.y-.5));
      float valid=(1.-smoothstep(.418,.497,edge))*(1.-smoothstep(.194,.6,residual));
      float fresnel=pow(1.-cosine,3.);
      float weight=cover*valid*(.112+.563*fresnel)*(1.-smoothstep(23.,47.,depth0));
      // The neighbouring coverage samples introduce stable fine ripples.
      float grain=texture2D(frame,coord+pixel*vec2(1.,2.)).a-texture2D(frame,coord-pixel*vec2(1.,2.)).a;
      vec2 smear=vec2(.00092/lens.x,.0042/lens.y)*(.58+1.26*(1.-cover));
      at+=smear*grain*1.73;
      vec3 light=texture2D(frame,at).rgb*.43;
      light+=.19*(texture2D(frame,at+smear*.43).rgb+texture2D(frame,at-smear*.43).rgb);
      light+=.095*(texture2D(frame,at+smear).rgb+texture2D(frame,at-smear).rgb);
      return mix(colour,min(light,vec3(2.86)),weight);
    }
    last=reach;
  }
  return colour;
}

vec3 film(vec3 c) {
  // Apply a soft shoulder in scene-linear space before display conversion.
  c=max(c,vec3(0.));
  vec3 d=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  return min(vec3(1.),d);
}

void main() {
  vec3 p=pointAt(coord);
  vec4 sample0=texture2D(frame,coord);
  vec3 c=sample0.rgb;
  if(p.z> -83.) {
    vec3 n=surfaceNormal(p);
    if(detail>=2 && wet>.5 && sample0.a<.964 && p.z> -47.)
      c=puddle(p,n,c,1.-sample0.a);
    float ao=contact(p,n);
    c*=vec3(ao,ao,.066+.934*ao);
  }
  if(glare){
    vec4 aura=textureLod(bloom,coord,.47)*.51+
              textureLod(bloom,coord,1.79)*.32+
              textureLod(bloom,coord,3.32)*.17;
    c+=aura.rgb*(.22+.39*night+.116*dusk);
    c+=aura.a*mix(vec3(.073,.061,.05),vec3(.191,.083,.033),dusk);
  }
  float l=dot(c,vec3(.2126,.7152,.0722));
  vec2 edge=coord-.5;
  c=mix(vec3(l),c,.977-.167*wet);
  c*=mix(vec3(.924,.994,1.082),vec3(1.048,1.008,.962),smoothstep(.033,.488,l));
  c*=(.98+.085*night-.049*wet)*exposure;
  c*=1.-.568*dot(edge,edge);
  c=mix(c,film(c),.78);
  gl_FragColor=vec4(c+vec3(.0021,.0029,.0043),1.);
  #include <colorspace_fragment>
}
