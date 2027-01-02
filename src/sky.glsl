varying vec3 ray;
uniform sampler2D atlas;
uniform float dusk,night,dawn,wetSky,flightRange,mapped;
uniform vec3 horizonColor,sunRay,moonRay;

// Sampling the projected hemisphere saves an atan and an asin for the
// lunar limb. R is LROC reflectance, GB hold the two LOLA surface slopes.
vec3 moon(vec3 d,float radius,float width) {
  float distanceToMoon=length(d-moonRay);
  float disc=1.-smoothstep(radius-width,radius+width,distanceToMoon);
  if(disc<=0.) return vec3(0.);
  vec3 right=normalize(cross(moonRay,vec3(0.,1.,0.)));
  vec3 up=cross(right,moonRay);
  vec2 p=vec2(dot(d,right),dot(d,up))/radius;
  p=mat2(.969,-.246,.246,.969)*p;
  vec3 data=vec3(.52,.5,.5);
  if(mapped>0.) {
    vec2 at=clamp(.5+.493*vec2(p.x,-p.y),.007,.993);
    at.y*=160./180.;
    data=textureLod(atlas,at,clamp(log2(108.*width/radius),0.,3.)).rgb;
  }
  vec3 normal=normalize(vec3(p+.49*(data.gb-.5),sqrt(max(.0001,1.-dot(p,p)))));
  float incidence=dot(normal,vec3(-.463,.27,.844));
  float maria=mix(.135,1.47,smoothstep(.165,.976,data.r));
  float lit=(.034+.966*smoothstep(-.06,.22,incidence))*(.66+.44*max(0.,incidence));
  return mix(vec3(1.85,1.55,1.22),vec3(1.24,1.366,1.54),smoothstep(.08,.42,d.y))*disc*maria*lit;
}
void main(){
  vec3 d=normalize(ray);
  float h=d.y;
  vec2 uv=skyUV(d);
  // Both atan and the repeat wrap can fall inside a single pixel.
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=floor(dx.x+.5);
  dy.x-=floor(dy.x+.5);
  vec3 photo=textureGrad(panorama,uv,dx,dy).rgb;
  float cloud=cloudAt(photo);
  float facing=clamp(dot(d,sunRay),0.,1.);
  float span=length(d-sunRay);
  float pixel=max(.00008,.65*length(fwidth(d)));
  float air=exp(-4.85*max(h,0.));
  float veil=1.-.681*cloud;
  float daylight=smoothstep(-.056,.069,sunRay.y);
  float halo=1./(1.+132.*span*span);
  vec3 col=photo*vec3(.971,1.018,1.057);
  col=mix(col,vec3(.442,.667,.919),.134*air*(1.-cloud));
  col+=vec3(1.,.876,.617)*(.116*pow(facing,7.)+halo*.793)*veil;
  if(dusk>.001){
    float warmth=pow(facing,5.);
    vec3 horizon=mix(vec3(1.11,.457,.183),vec3(2.154,.649,.105),warmth);
    vec3 low=mix(horizon,mix(vec3(.902,.372,.285),vec3(1.999,.648,.269),warmth),dawn);
    vec3 high=mix(vec3(.036,.104,.277),vec3(.043,.176,.366),dawn);
    vec3 gold=mix(high,low,air);
    // A warm rim on the sunward edges and a cool base under dense clouds.
    float cover=clamp(photo.r*1.216-.024,0.,1.);
    vec3 edge=mix(vec3(.247,.219,.302),vec3(1.245,.472,.136),air);
    edge=mix(edge,mix(vec3(.252,.194,.289),vec3(1.146,.423,.322),air),dawn);
    edge*=.52+.89*cover+.737*warmth;
    edge+=vec3(.805,.439,.186)*cover*cover*(.32+.68*warmth);
    gold=mix(gold,edge,cloud);
    gold+=vec3(1.,.477,.137)*(.276*pow(facing,15.)+halo*.974)*veil;
    col=mix(col,gold,dusk);
  }
  float sun=1.-smoothstep(.0162-pixel,.0162+pixel,span);
  col+=mix(vec3(1.,.907,.718),vec3(1.,.667,.305),dusk)
      *daylight*(sun*7.25+1.31/(1.+1052.*span*span))*veil;
  if(night>.001){
    float toMoon=length(d-moonRay);
    vec3 blue=mix(vec3(.00195,.00412,.0141),vec3(.064,.1,.179),air);
    float sheen=1./(1.+76.*toMoon*toMoon);
    blue+=vec3(.016,.029,.056)*photo*cloud*(1.+4.*sheen);
    blue+=vec3(.246,.483,.912)*(.14*sheen+.1/(1.+970.*toMoon*toMoon))*veil;
    blue+=moon(d,.024,pixel)*(1.-.762*cloud);
    col=mix(col,blue,night);
  }
  vec3 clouded=mix(vec3(.087,.139,.225),vec3(.568,.595,.64),smoothstep(.019,.87,photo.r));
  col=mix(col,mix(clouded,vec3(.029,.045,.082)+.021*photo,night),wetSky*.916);
  float fade=smoothstep(-.009,.054+.037*night+.047*wetSky,h);
  if(flightRange>0.){
    float drop=clamp((cameraPosition.y+9.16)/flightRange,0.,.54);
    fade=smoothstep(-.017-.79*drop,.146+.036*night+.051*wetSky,h);
    vec3 thin=mix(vec3(.467,.678,.923),vec3(1.,.74,.53),pow(facing,4.));
    col=mix(col,thin,(1.-smoothstep(.015,.296,h))*(1.-night)*(1.-dusk)*(1.-wetSky)*.427);
  }
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  // Keep the exact mobile fog colour at the lower edge of the sky.
  gl_FragColor.rgb=mix(horizonColor,gl_FragColor.rgb,fade);
  #include <colorspace_fragment>
}
