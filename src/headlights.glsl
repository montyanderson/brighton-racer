// The road field uses a separate row for the angular shadow strip.
// Its texel centres need to line up with the world grid on both render paths.
uniform float drivePower;
uniform sampler2D vehicleMap;
uniform vec3 vehicleOrigin;
uniform vec3 beamAcross, beamUp;
uniform vec4 beamStyle;
const float lampEdge=LAMP_WIDTH;
const float lampReach=LAMP_SPAN;

vec3 spill(vec3 world) {
 vec3 o=world-vehicleOrigin;
 vec2 p=o.xz/lampReach;
 float end=max(abs(p.x),abs(p.y));
 if(end>=.483)return vec3(0.);
 p+=.5;
 p.y*=lampEdge/(lampEdge*2.+1.);
 vec4 light=texture2D(vehicleMap,p);
 float height=o.y-(light.a*255.-128.)/6.;
 // Fade the upper part of bodywork. Brief flashes should never light
 // the floors above the road or shine down through a bridge deck.
 float spillGain=(1.-smoothstep(.372,.483,end))*(1.-smoothstep(.39,1.82,height))*
     smoothstep(-4.1,-1.89,height);
 return (vec3(1.69,1.79,1.94)*light.r+
         vec3(2.76,.09,.031)*light.g+
         vec3(3.42,1.07,.036)*light.b)*spillGain;
}

vec3 beamPattern(vec3 world){
 vec3 d=world-beams.xyz;
 float depth=dot(d,beamAxis);
 float farBeam=beamStyle.x;
 float reach=mix(50.,83.,farBeam);
 if(depth<=0.||depth>reach)return vec3(0.);
 float side=dot(d,beamAcross);
 float y=dot(d,beamUp);
 float off=abs(side);
 if(off>beams.w+1.+depth*.61 || y>2.+.2*depth)return vec3(0.);
 float slope=dot(d,vec3(-beamAxis.z,0.,beamAxis.x))/max(.1,dot(d.xz,beamAxis.xz));
 vec2 ray=vec2(clamp(.5+slope/2.4,0.,1.),1.);
 ray=(ray*vec2(lampEdge-1.,lampEdge)+.5)/vec2(lampEdge,lampEdge*2.+1.);
 float wall=texture2D(vehicleMap,ray).r*85.;
 // The right edge of dipped beams stays low for oncoming drivers.
 // The short upsweep to the left picks out the pavement and street signs.
 float lateral=(off-beams.w)/(.494+.45*depth);
 float vertical=(y+.036*depth)/(.369+.145*depth);
 float angle=1.-smoothstep(.032,1.,lateral*lateral+vertical*vertical);
 float edge=.014+depth*(.019+.046*smoothstep(.023,.29,-slope));
 float dipped=1.-smoothstep(edge-.047,edge+.134+.011*depth,y);
 float wide=angle*dipped*1.46/(1.+.0052*depth*depth);
 vec2 spot=vec2((off-beams.w)/(.335+depth*.166),(y+.017*depth)/(.243+depth*.095));
 float focused=1.-smoothstep(.019,1.,dot(spot,spot));
 // Long-range beam peaks higher, with a gentle blend as the driver dips.
 float core=focused*(mix(3.57,5.61,farBeam)*mix(dipped,1.,farBeam))/
     (1.+mix(.0027,.00096,farBeam)*depth*depth);
 float lum=(wide+core)*smoothstep(.032,1.31,depth)*(1.-smoothstep(reach*.44,reach,depth));
 float penumbra=mix(.61,2.95,smoothstep(2.,36.,wall));
 float shadow=1.-smoothstep(wall+.08,wall+penumbra,length(d.xz));
 return lum*beamStyle.yzw*shadow;
}
