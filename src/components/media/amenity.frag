// Image coordinates in a 560 x 315 reference frame, before object-fit cropping.
uniform sampler2D photo;
uniform float time;
uniform int sceneId;
varying vec2 uvPhoto;

float band(float x, float lo, float hi, float softness) {
  return smoothstep(lo, lo+softness, x) * (1.-smoothstep(hi-softness, hi, x));
}
float canopy(vec2 p, vec2 center, vec2 radius) {
  return 1.-smoothstep(.48,1.,length((p-center)/radius));
}
vec2 breeze(vec2 p) {
  float gust = sin(time*1.35+p.x*.043+p.y*.016)+.44*sin(time*2.12-p.y*.12);
  return vec2(gust,.29*cos(time*1.6+p.x*.09))*(.78+.22*sin(.8*time));
}
vec3 sampleAt(vec2 p) {
  return texture2D(photo,vec2(p.x/560.,1.-p.y/315.)).rgb;
}

void main() {
  vec2 p = vec2(uvPhoto.x,1.-uvPhoto.y)*vec2(560.,315.);
  float x=p.x, y=p.y;
  float wind=0., sky=0., pool=0., glint=0.;
  vec3 light=vec3(1.);
  if(sceneId==0) {
    // Edge of the infinity pool recedes toward the left. Exclude the roof post.
    float clear = smoothstep(4.6,6.,abs(x-356.));
    float depth = y-(156.8+.049*x);
    pool=clear*band(x,200.,570.,10.)*band(depth,-.009*(x-200.),.041*(x-200.)+3.,1.5);
    float roof = x<165. ? 108.+.09*x : 164.-.238*x;
    sky=band(y,roof+2.,150.,9.)*clear*smoothstep(2.,5.,abs(x-166.));
    wind=clear*(canopy(p,vec2(429.,159.),vec2(16.,16.))+
      canopy(p,vec2(134.,174.),vec2(30.,11.))+
      canopy(p,vec2(526.,167.),vec2(27.,12.)));
    // Crossing waves perturb reflected light, with shorter ripples at the far edge.
    if(pool>0.) {
      float phase=depth*2.8+.8*sin(.23*x+time*1.7);
      float wave=sin(phase-time*3.1)+.55*sin(phase*1.73+x*.41+time*2.6);
      p+=pool*vec2(.82*wave,.64*sin(phase+.11*x+time*2.1));
      float sun=exp(-abs(x-481.)*.035);
      glint=pool*(.045*wave+(.13+.52*sun)*smoothstep(.88,1.46,wave));
    }
    // A faint reflection of the ripples on the face of the pool.
    glint+=.018*band(x,368.,580.,16.)*band(depth,20.,46.,8.)*
        sin(x*.14+time*1.6+sin(y*.36+x*.06-time*1.9));
    glint+=.085*canopy(p,vec2(482.,184.),vec2(24.,16.))*(.5+.5*sin(time*2.2));
  } else if(sceneId==1) {
    sky=(1.-smoothstep(115.,124.,x))*band(y,-25.,154.,12.);
    wind=canopy(p,vec2(60.,173.),vec2(93.,17.))+canopy(p,vec2(210.,170.),vec2(50.,10.));
    light+=vec3(.08,.053,.027)*sin(time*.72)*exp(-x*.006);
  } else if(sceneId==2) {
    wind=canopy(p,vec2(250.,149.),vec2(9.,16.))+canopy(p,vec2(435.,121.),vec2(10.,13.));
    // Soft variation in the sunlight on the desk, seating and floor.
    float sun=sin(time*.75+.009*x+.005*y);
    light+=vec3(1.,.9,.72)*sun*(.025+.085*smoothstep(175.,280.,y));
  } else if(sceneId==3) {
    sky=band(y,-15.,75.+.27*x,11.)*(1.-smoothstep(150.,192.,x))
        +band(x,418.,590.,12.)*band(y,-20.,192.,15.);
    wind=canopy(p,vec2(48.,178.),vec2(49.,35.))+canopy(p,vec2(126.,201.),vec2(31.,20.))
        +canopy(p,vec2(467.,227.),vec2(33.,30.))+canopy(p,vec2(249.,222.),vec2(15.,15.));
    // Narrow planters follow the diagonal roof and terrace lines.
    float roof=band(x,252.,365.,10.)*band(y,202.-.49*x,212.-.49*x,4.);
    float ledge=band(x,228.,328.,9.)*band(y,235.-.43*x,245.-.43*x,4.);
    wind+=.52*(roof+ledge);
    light+=.048*sin(time*.55+x*.012);
    glint=.045*canopy(p,vec2(295.,182.),vec2(14.,27.))*(.5+.5*sin(time*.9));
  } else {
    wind=canopy(p,vec2(246.,159.),vec2(20.,52.))+canopy(p,vec2(325.,170.),vec2(15.,38.))
        +canopy(p,vec2(268.,242.),vec2(98.,32.))+canopy(p,vec2(42.,297.),vec2(43.,38.))
        +canopy(p,vec2(506.,299.),vec2(48.,37.));
    light+=.047*sin(time*.81+x*.018)*smoothstep(193.,296.,y);
  }
  p+=wind*breeze(p);
  p.x+=sky*4.*sin(time*.19);
  vec3 rgb=sampleAt(p)*light+glint*vec3(1.,.91,.68);
  gl_FragColor=vec4(rgb,1.);
}
