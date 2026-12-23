// Second act: a social studio. Two people at laptops, the back wall blows out, we swing round and go into a screen.
(()=>{
const cv=document.querySelector("#desk"),gl=cv&&cv.getContext("webgl",{antialias:true,alpha:true});
if(!gl){window.deskDraw=()=>false;return}
const hi=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision?"highp":"mediump";
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,"precision "+hi+" float;"+fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);
  const u={},a={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i++){const n=gl.getActiveAttrib(p,i).name;a[n]=gl.getAttribLocation(p,n)}return{p,u,a}}

// One shader for everything solid. m picks the surface: 0 smooth, 1 wood, 2 denim, 3 knit, 4 wall panel, 5 glowing, 6 leather, 7 brushed metal.
// For the back wall, k is the centre of the piece each point belongs to and w is that piece's own luck.
const solid=prog(`attribute vec3 p,n,c,k;attribute vec2 mw;uniform mat4 V;uniform float boom;varying vec3 N,P,C,Q;varying float S;
mat3 spin(vec3 a,float t){float s=sin(t),o=cos(t),i=1.-o;return mat3(o+a.x*a.x*i,a.x*a.y*i+a.z*s,a.x*a.z*i-a.y*s,a.x*a.y*i-a.z*s,o+a.y*a.y*i,a.y*a.z*i+a.x*s,a.x*a.z*i+a.y*s,a.y*a.z*i-a.x*s,o+a.z*a.z*i);}
void main(){vec3 q=p,nn=n;Q=p;S=mw.x;
if(mw.y>0.){float r=fract(mw.y*13.7),r2=fract(mw.y*71.3),d=length(k.xy-vec2(0.,1.15));
  float t=max(boom*1.7-d*.11-r*.08,0.);
  mat3 R=spin(normalize(vec3(r-.5,r2-.5,fract(mw.y*29.1)-.5)),t*(3.+r*7.));
  vec3 away=vec3(k.x*(.9+r),(k.y-1.)*(1.1+r2)+.9*r2,2.2/(1.+d*d*.35)*(.4+r2)-.6*r);
  float shrink=1.-smoothstep(.75,1.35,t);
  q=k+away*t*1.7+vec3(0.,-2.6*t*t,0.)+R*(p-k)*shrink;q.y=max(q.y,.02*shrink);nn=R*n;}
N=nn;P=q;C=c;gl_Position=V*vec4(q,1.);}`,
`uniform vec3 E;uniform float fire,time;varying vec3 N,P,C,Q;varying float S;
float h(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 n=normalize(N),v=normalize(E-P),c=C;float gloss=.08,sharp=18.;
if(S>4.5&&S<5.5){gl_FragColor=vec4(c*(1.2+.08*sin(time*3.+Q.x*4.))+vec3(.06),1.);return;}
if(S>.5&&S<1.5){float g=vn(vec3(Q.x*3.,Q.y*40.,Q.z*28.))*.7+vn(Q*vec3(9.,60.,90.))*.3,lane=floor((Q.z+4.)*7.);c*=.72+.55*g+.1*h(vec3(lane));c*=1.-.35*step(.965,fract((Q.z+4.)*7.));gloss=.28;sharp=40.;}
else if(S>1.5&&S<2.5){float t=vn(Q*260.),w=sin((Q.x+Q.y+Q.z)*520.);c*=.82+.3*t+.07*w;c+=.05*vn(Q*14.);}
else if(S>2.5&&S<3.5){c*=.86+.2*vn(Q*170.)+.08*sin(Q.y*420.);c*=.94+.12*vn(Q*22.);}
else if(S>3.5&&S<4.5){vec2 g=fract(vec2(Q.x/.9+.5,Q.y/.84));float seam=step(g.x,.012)+step(g.y,.014);c*=.86+.22*vn(Q*6.)+.1*vn(Q*38.);c*=1.-.45*min(seam,1.);}
else if(S>5.5&&S<6.5){c*=.92+.16*vn(Q*210.);gloss=.35;sharp=26.;}
else if(S>6.5){c*=.9+.18*vn(vec3(Q.x*600.,Q.y*8.,Q.z*8.));gloss=.6;sharp=60.;}
vec3 key=normalize(vec3(-.55,.75,.4));float d=max(dot(n,key),0.),sky=.5+.5*n.y;
vec3 lit=c*(mix(vec3(.13,.14,.22),vec3(.34,.37,.48),sky)+d*vec3(1.,.87,.74)*.76);
// neon spill: teal from the left, coral from the right
vec3 a=vec3(-2.4,1.9,-.6)-P,b=vec3(2.4,1.6,-.6)-P;
lit+=c*vec3(.05,.75,.85)*max(dot(n,normalize(a)),0.)*1.6/(1.+.22*dot(a,a));
lit+=c*vec3(1.,.28,.35)*max(dot(n,normalize(b)),0.)*1.6/(1.+.22*dot(b,b));
for(int i=0;i<2;i++){vec3 L=vec3(i==0?-.6:.6,.94,.22)-P;float l=length(L);lit+=c*vec3(.6,.8,1.)*max(dot(n,L/l),0.)*.14/(1.+10.*l*l);}
vec3 F=vec3(0.,1.3,-2.3)-P;lit+=(c+.12)*vec3(1.,.55,.18)*fire*max(dot(n,normalize(F))*.8+.2,0.)*5./(1.+.5*dot(F,F));
lit+=vec3(1.,.95,.9)*gloss*pow(max(dot(n,normalize(key+v)),0.),sharp);
lit+=vec3(.2,.45,.62)*pow(1.-max(dot(n,v),0.),3.)*.28;
gl_FragColor=vec4(lit,1.);}`);
const screenProg=prog("attribute vec3 p;attribute vec2 u;uniform mat4 V;varying vec2 U;void main(){U=u;gl_Position=V*vec4(p,1.);}",
"uniform sampler2D tex;varying vec2 U;void main(){gl_FragColor=vec4(texture2D(tex,U).rgb,1.);}");
// fire, sparks and the stars seen through the hole
const spark=prog("attribute vec3 p;attribute vec4 c;attribute float s;uniform mat4 V;uniform float H;varying vec4 C;void main(){C=c;gl_Position=V*vec4(p,1.);gl_PointSize=clamp(s*H/max(gl_Position.w,.2),0.,900.);}",
"varying vec4 C;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(C.rgb,C.a*a*a);}");

// ---- building blocks: position, normal, colour, piece centre, surface, piece number ----
const D=[];let piece=[0,0,0],luck=0;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mulv=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mulv(a,1/(Math.hypot(...a)||1));
function quads(nu,nv,f,col,m=0){for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const[p,n]=f((i+a)/nu,(j+b)/nv);D.push(...p,...n,...col,...piece,m,luck)}}
function blob(c,r,col,m=0,seg=18){quads(seg,seg,(u,v)=>{const a=u*6.28319,b=(v-.5)*3.14159,d=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];
  return[[c[0]+d[0]*r[0],c[1]+d[1]*r[1],c[2]+d[2]*r[2]],norm([d[0]/r[0],d[1]/r[1],d[2]/r[2]])]},col,m)}
function limb(a,b,ra,rb,col,m=0,ends=true){const w=norm(sub(b,a)),x=norm(cross(w,Math.abs(w[1])>.9?[1,0,0]:[0,1,0])),y=cross(w,x);
  quads(14,1,(u,v)=>{const t=u*6.28319,d=add(mulv(x,Math.cos(t)),mulv(y,Math.sin(t)));return[add(v?b:a,mulv(d,v?rb:ra)),d]},col,m);
  if(ends){blob(a,[ra,ra,ra],col,m,10);blob(b,[rb,rb,rb],col,m,10)}}
const path=(pts,r,col,m=5)=>{for(let i=0;i<pts.length-1;i++)limb(pts[i],pts[i+1],r,r,col,m)};
// a smooth body built from oval slices: [height, forward, half width, half depth]
function loft(cx,cz,rings,col,m,seg=26){for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1];
  quads(seg,1,(u,v)=>{const t=u*6.28319,r=v?b:a,co=Math.cos(t),si=Math.sin(t);
    return[[cx+co*r[2],r[0],cz+r[1]+si*r[3]],norm([co,(a[2]-b[2]+a[3]-b[3])/(2*(b[0]-a[0])),si])]},col,m)}}
function box(c,s,col,m=0,r=.008,tilt=0,seg=6){const h=s.map(v=>v/2),k=Math.min(r,...h),co=Math.cos(tilt),si=Math.sin(tilt),turn=v=>[v[0],v[1]*co-v[2]*si,v[1]*si+v[2]*co];
  for(const[ax,sg]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const i=(ax+1)%3,j=(ax+2)%3;
    quads(seg,seg,(u,v)=>{const q=[0,0,0];q[ax]=sg*h[ax];q[i]=(u*2-1)*h[i];q[j]=(v*2-1)*h[j];
      const inner=q.map((x,z)=>Math.max(-h[z]+k,Math.min(h[z]-k,x))),n=norm(sub(q,inner));return[add(c,turn(add(inner,mulv(n,k)))),turn(n)]},col,m)}}
const ring=(c,r,n,ax="z")=>Array.from({length:n+1},(_,i)=>{const t=i/n*6.28319,x=Math.cos(t)*r,y=Math.sin(t)*r;return ax==="x"?[c[0],c[1]+y,c[2]+x]:[c[0]+x,c[1]+y,c[2]]});

const wood=[.50,.31,.19],metal=[.62,.65,.70],dark=[.07,.08,.10],black=[.035,.04,.05],navy=[.08,.12,.18],teal=[.05,.78,.80],coral=[1,.40,.34],violet=[.62,.38,1],pink=[1,.28,.62],amber=[1,.72,.22],white=[.95,.96,.98],cream=[.90,.88,.84],leaf=[.14,.42,.27],gold=[1,.78,.36],wall=[.13,.15,.20];

// ---- the room ----
box([0,-.03,0],[10,.02,6.4],[.11,.10,.11],1,.005,0,1);blob([0,-.02,0],[2.1,.008,1.25],[.12,.13,.18],3,40);
// back wall: separate blocks so it can blow apart. Everything hung on it goes with it.
const BZ=-1.55;
const chunk=(x,y)=>{piece=[x,y,BZ];luck=.001+.998*(((x*91.7+y*47.3)%1)+1)%1};
for(let ix=-9;ix<9;ix++)for(let iy=0;iy<8;iy++){const x=(ix+.5)*.45+(iy%2?0:.11),y=(iy+.5)*.42;chunk(x,y);box([x,y,BZ],[.446,.416,.11],wall,4,.006,0,1)}
// neon signs: each hangs on the block behind it
const sign=(x,y,f)=>{chunk(x,y);f(x,y,BZ+.085)};
sign(-1.55,1.95,(x,y,z)=>{path([[x,y-.17,z],[x-.2,y+.03,z],[x-.19,y+.14,z],[x-.1,y+.18,z],[x,y+.09,z],[x+.1,y+.18,z],[x+.19,y+.14,z],[x+.2,y+.03,z],[x,y-.17,z]],.017,pink)});
sign(1.55,1.98,(x,y,z)=>{path([[x-.24,y-.15,z],[x-.24,y+.15,z],[x+.24,y+.15,z],[x+.24,y-.15,z],[x-.24,y-.15,z]],.017,coral);path([[x-.07,y-.08,z],[x+.1,y,z],[x-.07,y+.08,z],[x-.07,y-.08,z]],.016,white)});
sign(-2.35,1.25,(x,y,z)=>{path([[x-.14,y-.2,z],[x-.1,y-.11,z],[x-.22,y-.11,z],[x-.22,y+.16,z],[x+.22,y+.16,z],[x+.22,y-.11,z],[x-.01,y-.11,z],[x-.14,y-.2,z]],.016,teal);for(const i of[-1,0,1])blob([x+i*.1,y+.025,z],[.024,.024,.012],white,5,10)});
sign(2.35,1.3,(x,y,z)=>{path([[x-.2,y-.2,z],[x-.2,y+.2,z],[x+.2,y+.2,z],[x+.2,y-.2,z],[x-.2,y-.2,z]],.017,violet);path(ring([x,y,z],.095,20),.015,white);blob([x+.12,y+.12,z],[.022,.022,.012],white,5,10)});
sign(0,1.84,(x,y,z)=>{ // our h
  path([[x-.11,y+.24,z],[x-.11,y-.22,z]],.028,white);path([[x-.11,y+.01,z],[x-.07,y+.07,z],[x,y+.095,z],[x+.07,y+.07,z],[x+.095,y,z],[x+.095,y-.09,z]],.028,white);
  path([[x+.08,y-.1,z+.02],[x+.25,y-.17,z+.02],[x+.17,y-.2,z+.02],[x+.14,y-.29,z+.02],[x+.08,y-.1,z+.02]],.014,coral);
  path([[x-.2,y+.2,z],[x-.23,y+.13,z],[x-.2,y+.06,z]],.013,teal);path([[x-.26,y+.25,z],[x-.31,y+.13,z],[x-.26,y+.01,z]],.013,coral)});
sign(-.82,1.68,(x,y,z)=>{for(const d of[-.055,.055]){path([[x+d-.02,y-.13,z],[x+d+.02,y+.13,z]],.012,amber);path([[x-.13,y+d,z],[x+.13,y+d,z]],.012,amber)}});
sign(.82,1.68,(x,y,z)=>{for(let i=0;i<3;i++)path(Array.from({length:9},(_,j)=>{const a=.785+j/8*1.571,r=.07+i*.07;return[x+Math.cos(a)*r,y-.1+Math.sin(a)*r,z]}),.012,teal);blob([x,y-.1,z],[.024,.024,.012],teal,5,10)});
// light strips along the bottom of the wall
for(let ix=-7;ix<7;ix++){const x=(ix+.5)*.5;chunk(x,.12);box([x,.06,BZ+.075],[.49,.022,.016],ix<0?teal:coral,5,.004,0,1)}
piece=[0,0,0];luck=0;
// shelves with little things
for(const s of[-1,1]){box([s*3.25,1.5,BZ+.2],[.8,.035,.26],wood,1);for(let i=0;i<4;i++)box([s*3.25-.28+i*.15,1.63+(i%2)*.02,BZ+.2],[.1,.22+(i%2)*.04,.16],[navy,cream,[.3,.1,.14],[.06,.3,.32]][i],6,.01)}
// front wall (seen once we turn round): frames for big screens and light bars
const FZ=2.55,frontStart=D.length/14;
box([0,1.6,FZ+.09],[7.6,3.3,.08],[.09,.10,.14],4,.006,0,1);
for(const x of[-1.55,0,1.55]){box([x,1.62,FZ+.02],[1.36,.82,.05],black,7,.012);box([x,2.14,FZ],[.9,.025,.02],x?violet:teal,5,.004,0,1)}
for(const s of[-1,1])box([s*2.55,1.5,FZ],[.03,2.1,.02],s<0?teal:coral,5,.004,0,1);
const frontCount=D.length/14-frontStart;

// ---- desk ----
box([0,.735,.27],[2.55,.042,.8],wood,1,.016,0,10);box([0,.708,.27],[2.45,.012,.72],black,7,.004,0,1);
for(const s of[-1,1]){limb([s*1.12,.71,-.03],[s*1.12,.02,-.03],.022,.022,dark,7);limb([s*1.12,.71,.57],[s*1.12,.02,.57],.022,.022,dark,7);limb([s*1.12,.03,-.08],[s*1.12,.03,.62],.022,.022,dark,7)}
box([0,.70,-.11],[2.3,.012,.012],teal,5,.003,0,1);

// ---- the two of them ----
const FAIR=[[.93,.73,.61],[.87,.66,.53]];
function sneaker(x,z,o){ // chunky, white sole
  box([x,.028,z+.035],[.108,.038,.245],white,6,.019);box([x,.052,z+.035],[.11,.01,.24],o.stripe,6,.004);
  blob([x,.082,z+.03],[.052,.044,.11],o.shoe,6);blob([x,.115,z-.035],[.05,.052,.058],o.shoe,6);blob([x,.07,z+.12],[.05,.032,.045],white,6);
  for(let i=0;i<3;i++)limb([x-.028,.124-i*.009,z+.015+i*.03],[x+.028,.124-i*.009,z+.015+i*.03],.006,.006,white,0);box([x,.135,z-.082],[.03,.045,.012],o.stripe,6,.005)}
function person(x,o){
  const at=(dx,y,z)=>[x+dx,y,z];
  // low-back studio chair, so the screen stays in view
  box(at(0,.485,-.42),[.45,.07,.43],black,6,.032);box(at(0,.73,-.635),[.36,.2,.05],black,6,.028,-.1);limb(at(0,.49,-.62),at(0,.66,-.64),.018,.018,metal,7);
  limb(at(0,.45,-.42),at(0,.1,-.42),.028,.028,metal,7);for(let i=0;i<5;i++){const a=i*1.2566+.3,e=at(Math.cos(a)*.27,.045,-.42+Math.sin(a)*.27);limb(at(0,.1,-.42),e,.02,.015,metal,7);blob([e[0],.022,e[2]],[.024,.024,.024],black,6,10)}
  // trousers
  blob(at(0,.615,-.40),[o.hip,.098,.125],o.pant,o.pm);
  for(const s of[-1,1]){const hip=at(s*.085,.60,-.40),knee=at(s*.125,.585,-.02),ank=at(s*.13,.17,.015);
    limb(hip,knee,.082,o.wide?.066:.062,o.pant,o.pm);limb(knee,ank,o.wide?.064:.058,o.wide?.072:.045,o.pant,o.pm);
    if(o.cargo){box(at(s*.172,.60,-.2),[.03,.09,.11],o.pant,o.pm,.012);box(at(s*.19,.632,-.2),[.012,.016,.115],o.trim,3,.004);limb(at(s*.13,.175,.015),at(s*.13,.15,.018),.056,.056,o.trim,3)}
    else limb(at(s*.13,.205,.015),at(s*.13,.175,.016),.077,.077,o.trim,2,false);
    sneaker(x+s*.13,.03,o)}
  box(at(0,.665,-.40),[o.hip*1.9,.028,.235],o.belt,6,.014);
  // top: a fitted jacket or hoodie made of oval slices
  const w=o.w,back=-.385;
  loft(x,back,[[.665,0,o.hip-.012,.1],[.74,0,w*.82,.092],[.86,.008,w*.92,.108],[.97,.01,w*1.08,.12],[1.05,.008,w*1.12,.098],[1.10,.012,w*.72,.074],[1.135,.018,.048,.05]],o.top,o.tm);
  limb(at(0,.672,back),at(0,.70,back),o.hip-.01,o.hip-.012,o.trim,3,false);
  for(const s of[-1,1]){const sh=at(s*(w+.012),1.038,-.375),el=at(s*(w+.11),.855,-.2),ha=at(s*.085,.806,.085);
    blob(sh,[.068,.064,.068],o.top,o.tm);limb(sh,el,.064,.047,o.top,o.tm);limb(el,ha,.046,.031,o.top,o.tm);
    limb(add(ha,[s*.012,.008,-.035]),add(ha,[s*.002,.001,-.006]),.034,.033,o.trim,3);
    blob(at(s*.078,.797,.12),[.03,.018,.042],o.skin);for(let f=0;f<3;f++)limb(at(s*(.058+f*.02),.797,.14),at(s*(.056+f*.02),.788,.175),.008,.007,o.skin)}
  if(o.watch)limb(at(-.112,.814,.04),at(-.104,.813,.055),.037,.037,metal,7,false);
  // neck and head, bent a little to the work
  limb(at(0,1.11,-.362),at(0,1.19,-.34),.041,.037,o.skin);
  blob(at(0,1.275,-.318),[.094,.118,.106],o.skin,0,30);blob(at(0,1.225,-.282),[.062,.052,.06],o.skin,0,20);
  blob(at(0,1.262,-.212),[.014,.022,.018],o.skin,0,10);for(const s of[-1,1])blob(at(s*.095,1.265,-.325),[.014,.028,.02],o.skin,0,10);
  if(o.cap){
    blob(at(0,1.292,-.345),[.101,.104,.108],o.hair,3,28);for(const s of[-1,1])box(at(s*.092,1.262,-.305),[.012,.07,.024],o.hair,3,.006);
    blob(at(0,1.355,-.327),[.110,.078,.121],o.capCol,3,30);box(at(0,1.345,-.188),[.138,.016,.132],o.capCol,3,.008,.24);
    limb(at(0,1.428,-.33),at(0,1.442,-.33),.012,.008,o.capCol,3);box(at(0,1.375,-.205),[.05,.026,.006],coral,0,.003,-.15);
    limb(at(-.05,1.315,-.43),at(.05,1.315,-.43),.008,.008,black,6);
    blob(at(0,1.075,-.455),[.105,.075,.055],o.top,o.tm);for(const s of[-1,1])limb(at(s*.028,1.09,-.27),at(s*.034,.96,-.248),.006,.006,white,0)}
  else{
    blob(at(0,1.318,-.345),[.106,.093,.118],o.hair,3,32);blob(at(0,1.285,-.375),[.099,.105,.092],o.hair,3,28);
    for(const s of[-1,1])limb(at(s*.08,1.345,-.26),at(s*.102,1.20,-.265),.018,.006,o.hair,3);
    // tied up high, the tail falling behind
    limb(at(0,1.375,-.43),at(0,1.385,-.455),.034,.034,coral,3);blob(at(0,1.392,-.455),[.052,.05,.05],o.hair,3);
    const tail=[[0,1.392,-.47],[0,1.375,-.525],[.005,1.31,-.555],[.012,1.23,-.548],[.022,1.14,-.525],[.03,1.085,-.515]],fat=[.042,.052,.05,.042,.027,.008];
    for(let i=0;i<tail.length-1;i++)limb(at(...tail[i]),at(...tail[i+1]),fat[i],fat[i+1],o.hair,3);
    for(const s of[-1,1]){path(ring(at(s*.11,1.208,-.318),.03,20,"x"),.0048,gold,7);blob(at(s*.11,1.24,-.318),[.009,.009,.009],gold,7,8)}
    path(ring(at(0,1.135,-.348),.046,14).slice(7),.0035,gold,7)}
}
person(-.6,{skin:FAIR[0],hair:[.66,.46,.24],w:.116,hip:.13,top:[.83,.33,.25],tm:6,pant:[.16,.27,.45],pm:2,trim:[.09,.16,.28],wide:true,shoe:white,stripe:coral,belt:[.22,.12,.07]});
person(.6,{skin:FAIR[1],hair:[.17,.11,.07],w:.148,hip:.138,cap:true,capCol:black,cargo:true,watch:true,top:[.11,.13,.17],tm:3,pant:[.27,.29,.20],pm:2,trim:[.17,.18,.13],shoe:[.08,.55,.60],stripe:amber,belt:black});

// ---- laptops, each with a small h on the lid ----
const TILT=.22,SW=.43,SH=.27,screens=[];
for(const x of[-.6,.6]){
  box([x,.765,.16],[.45,.015,.29],metal,7,.007);box([x,.774,.13],[.37,.003,.13],black,6,.0015);
  for(let r=0;r<4;r++)for(let k=0;k<11;k++)box([x-.165+k*.033,.777,.082+r*.03],[.026,.003,.022],[.12,.13,.16],6,.001,0,1);box([x,.774,.245],[.14,.002,.072],[.5,.53,.58],7,.001,0,1);
  const hz=.305,up=[0,Math.cos(TILT),Math.sin(TILT)],n=[0,Math.sin(TILT),-Math.cos(TILT)],c=add([x,.772,hz],mulv(up,.146));
  box(c,[.45,.292,.011],metal,7,.0055,TILT);box(add(c,mulv(n,.005)),[.438,.28,.004],black,0,.002,TILT);
  const b=add(c,mulv(n,-.0075)),on=(dx,dy)=>add(add(b,[dx,0,0]),mulv(up,dy));
  path([on(-.014,.03),on(-.014,-.028)],.0042,white);path([on(-.014,.002),on(-.006,.011),on(.006,.011),on(.014,.003),on(.014,-.028)],.0042,white);path([on(.022,-.014),on(.043,-.025),on(.032,-.029),on(.028,-.04),on(.022,-.014)],.003,coral);
  screens.push({c:add(c,mulv(n,.0077)),n,up})}
// on the desk: coffee, a ring light with a phone, a camera, headphones, a plant
const cup=(x,z,col)=>{limb([x,.757,z],[x,.855,z],.033,.04,col,6);limb([x,.86,z],[x,.875,z],.043,.043,white,6);limb([x,.79,z],[x,.825,z],.038,.0395,wood,1,false)};
cup(-.17,.1,cream);cup(.2,.36,black);
box([.04,.80,.45],[.075,.15,.012],black,7,.006,-.25);box([.04,.802,.4425],[.062,.128,.002],[.2,.55,.75],5,.001,-.25,1);
path(ring([-.99,1.08,.47],.14,30),.014,[1,.94,.82]);limb([-.99,.94,.47],[-.99,.76,.47],.009,.009,black,7);limb([-.99,.76,.47],[-.99,.77,.47],.075,.07,black,7);box([-.99,1.08,.47],[.05,.1,.012],black,7,.006);
box([1.0,.805,.14],[.16,.09,.08],black,6,.018);limb([1.0,.805,.1],[1.0,.805,.04],.032,.032,dark,7,false);blob([1.0,.805,.045],[.022,.022,.008],[.1,.3,.5],7,14);
path([[.24,.77,.06],[.25,.83,.05],[.30,.86,.05],[.35,.83,.05],[.36,.77,.06]],.011,black,6);for(const d of[.24,.36])blob([d,.775,.06],[.032,.022,.042],coral,6,14);
limb([1.14,.755,.46],[1.14,.85,.46],.05,.066,[.82,.80,.76],4);for(let i=0;i<11;i++){const a=i*.7,r=.04+(i%3)*.022;limb([1.14,.84,.46],[1.14+Math.cos(a)*r,.96+(i%4)*.04,.46+Math.sin(a)*r],.005,.003,leaf);blob([1.14+Math.cos(a)*r,.97+(i%4)*.04,.46+Math.sin(a)*r],[.03,.042,.014],leaf,3,10)}

const vb=gl.createBuffer(),count=D.length/14;gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);D.length=0;

// ---- screens ----
function quad(c,w,h,right,up){const o=[];for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])o.push(...add(add(c,mulv(right,(a-.5)*w)),mulv(up,(.5-b)*h)),a,b);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.STATIC_DRAW);return q}
const art=(w,h,draw)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");
  g.box=(x,y,w,h,r,f)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fillStyle=f;g.fill()};
  g.mark=(x,y,k)=>{g.save();g.translate(x,y);g.scale(k,k);g.lineCap=g.lineJoin="round";const line=(d,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))};
    line("M27 18v58M27 54c0-10 7-16 16-16s15 6 15 16","#eef3f2",12);line("M55 56 83 67 71.5 71.5 67 83z","#ff6b4a",7);g.restore()};
  g.text=(s,x,y,size,col="#eef3f2",weight=600,align="left")=>{g.fillStyle=col;g.textAlign=align;g.font=weight+" "+size+"px -apple-system,system-ui,sans-serif";g.fillText(s,x,y)};
  g.fillStyle="#06111a";g.fillRect(0,0,w,h);draw(g,w,h);
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
// hers: our own "What we do", drawn from the real page at this visitor's size, so the dive lands on it
const SITE_H=1440,SITE_W=Math.round(SITE_H*SW/SH);let site=null,siteFor="",regionH=SH;
function drawSite(vw,vh){
  const sec=document.getElementById("services"),top=sec.getBoundingClientRect().top-(parseFloat(getComputedStyle(sec).scrollMarginTop)||0)-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0);
  const asp=vw/vh,rh=asp<=SW/SH?SITE_H:SITE_W/asp,k=rh/vh,ox=(SITE_W-vw*k)/2,oy=(SITE_H-rh)/2;regionH=SH*rh/SITE_H;
  if(site)gl.deleteTexture(site);
  site=art(SITE_W,SITE_H,g=>{g.translate(ox,oy);g.scale(k,k);g.textBaseline="middle";
    const words=(el,dy)=>{const cs=getComputedStyle(el),node=el.firstChild,r=document.createRange(),re=/\S+/g;if(!node||node.nodeType!==3)return;
      g.font=cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;g.fillStyle=cs.color;g.textAlign="left";g.letterSpacing=cs.letterSpacing==="normal"?"0px":cs.letterSpacing;
      for(let m;(m=re.exec(node.data));){r.setStart(node,m.index);r.setEnd(node,m.index+m[0].length);const b=r.getBoundingClientRect();g.fillText(m[0],b.left,b.top+b.height/2-dy)}g.letterSpacing="0px"};
    words(sec.querySelector("h2"),top);
    for(const li of sec.querySelectorAll(".cards li")){const b=li.getBoundingClientRect(),ic=li.querySelector("svg"),q=ic.getBoundingClientRect();
      g.box(b.left,b.top-top,b.width,b.height,18,"#0b1a23");g.strokeStyle="rgba(159,182,189,.16)";g.lineWidth=1;g.stroke();
      g.save();g.translate(q.left,q.top-top);g.scale(q.width/32,q.width/32);g.strokeStyle="#0f8b8d";g.lineWidth=2.4;g.lineCap=g.lineJoin="round";
      for(const e of ic.children){const v=n=>+e.getAttribute(n);let p;if(e.tagName==="path")p=new Path2D(e.getAttribute("d"));else{p=new Path2D();
        if(e.tagName==="circle")p.arc(v("cx"),v("cy"),v("r"),0,6.2832);else p.roundRect?p.roundRect(v("x"),v("y"),v("width"),v("height"),v("rx")):p.rect(v("x"),v("y"),v("width"),v("height"))}g.stroke(p)}
      g.restore();words(li.querySelector("h3"),top);words(li.querySelector("p"),top)}
    // the top bar, where the real one sits
    const head=document.querySelector("header"),hb=head.getBoundingClientRect(),mark=head.querySelector(".brand svg"),wa=head.querySelector(".btn.wa");
    g.fillStyle="#06111a";g.fillRect(-ox/k,0,SITE_W/k,hb.height);
    if(mark){const b=mark.getBoundingClientRect();g.mark(b.left,b.top,b.height/100)}
    const name=head.querySelector(".brand span");if(name)words(name,0);
    for(const l of head.querySelectorAll("nav a:not(.btn)")){const b=l.getBoundingClientRect();if(!b.width)continue;if(parseFloat(getComputedStyle(l).paddingLeft))g.box(b.left,b.top,b.width,b.height,b.height/2,"#1b2b36");words(l,0)}
    if(wa){const b=wa.getBoundingClientRect();g.box(b.left,b.top,b.width,b.height,b.height/2,"#ff6b4a");if(wa.querySelector("span").offsetWidth)g.text("WhatsApp",b.left+b.width/2,b.top+b.height/2,14,"#1a0904",700,"center")}
  });
}
const tile=(g,x,y,w,h,a,b)=>{const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,a);q.addColorStop(1,b);g.box(x,y,w,h,14,q)};
const HUES=[["#0f8b8d","#063b4a"],["#ff6b4a","#7a1f3d"],["#8a5cf6","#27145c"],["#ffb52e","#a63d12"],["#ff4f9a","#4a1150"],["#2f80ed","#0b2a55"]];
// his: a video being cut
const edit=art(640,400,g=>{g.box(0,0,640,34,0,"#0d1b26");g.mark(8,0,.34);g.text("Video edit",50,23,16);tile(g,150,48,340,196,...HUES[1]);g.fillStyle="#fff";g.beginPath();g.moveTo(300,120);g.lineTo(354,146);g.lineTo(300,172);g.fill();
  for(let i=0;i<5;i++)g.box(14,52+i*38,120,28,7,"#122533");for(let i=0;i<4;i++)g.box(506,52+i*48,120,38,7,"#122533");
  for(let r=0;r<4;r++){let x=20;for(let i=0;x<600;i++){const w=50+((i*37+r*53)%90);g.box(x,268+r*30,Math.min(w,620-x),22,5,["#0f8b8d","#ff6b4a","#8a5cf6","#2f80ed"][r]);x+=w+6}}g.box(330,258,3,128,0,"#fff")});
// on the wall: posts, numbers, a phone-shaped video
const posts=art(640,384,g=>{g.mark(14,6,.5);g.text("Social posts",72,42,28,"#eef3f2",800);for(let i=0;i<8;i++){const x=20+(i%4)*152,y=72+(i>>2)*150;tile(g,x,y,138,138,...HUES[i%6]);g.mark(x+44,y+38,.55)}});
const stats=art(640,384,g=>{g.text("This month",28,48,28,"#eef3f2",800);for(let i=0;i<9;i++){const h=40+i*24+((i*31)%40);g.box(34+i*66,330-h,44,h,8,i%2?"#ff6b4a":"#0f8b8d")}
  g.strokeStyle="#ffd166";g.lineWidth=7;g.lineJoin="round";g.beginPath();[0,1,2,3,4,5,6,7,8].forEach(i=>g[i?"lineTo":"moveTo"](56+i*66,250-i*22-((i*47)%30)));g.stroke()});
const reels=art(640,384,g=>{g.text("Ad videos",28,48,28,"#eef3f2",800);for(let i=0;i<4;i++){const x=26+i*152;tile(g,x,72,138,286,...HUES[(i+2)%6]);g.mark(x+42,160,.6);g.box(x+14,320,110,10,5,"#ffffffaa");g.box(x+14,338,70,10,5,"#ffffff66")}});
const shown=screens.map((s,i)=>[quad(s.c,SW,SH,[-1,0,0],s.up),i?edit:null]);
const panels=[[-1.55,posts],[0,stats],[1.55,reels]].map(([x,t])=>[quad([x,1.62,FZ-.012],1.28,.75,[-1,0,0],[0,1,0]),t]);

// ---- sparks and stars ----
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const stars=Array.from({length:500},()=>[(rnd()-.5)*30,rnd()*12-2,-7-rnd()*6,.02+rnd()*.05,rnd()*6.3]);
const embers=Array.from({length:520},()=>{const a=rnd()*6.283,e=rnd()*2-1,s=.6+rnd()*2.6;return[Math.cos(a)*s,Math.sin(a)*s*.8+e*.3,(rnd()*.9-.2)*s,rnd(),rnd(),rnd()]});
const P=new Float32Array((stars.length+embers.length+90)*8),pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,P,gl.DYNAMIC_DRAW);

// ---- camera ----
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function view(eye,to,asp,fov){const f=norm(sub(to,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),t=Math.tan(fov/2),n=.03,far=60,
  A=1/(t*asp),B=1/t,C=-(far+n)/(far-n),E=-2*far*n/(far-n),tx=-dot(r,eye),ty=-dot(u,eye),tz=dot(f,eye);
  return[A*r[0],B*u[0],-C*f[0],f[0], A*r[1],B*u[1],-C*f[1],f[1], A*r[2],B*u[2],-C*f[2],f[2], A*tx,B*ty,C*tz+E,-tz]}
const FOV=36*Math.PI/180,T=Math.tan(FOV/2),BOOM=.43;
function points(list,V,h){let n=0;for(const q of list){P.set(q,n*8);n++}gl.useProgram(spark.p);gl.uniformMatrix4fv(spark.u.V,false,V);gl.uniform1f(spark.u.H,h/(2*T));
  gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,P.subarray(0,n*8));
  for(const[k,s,o]of[["p",3,0],["c",4,12],["s",1,28]]){gl.enableVertexAttribArray(spark.a[k]);gl.vertexAttribPointer(spark.a[k],s,gl.FLOAT,false,32,o)}
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.drawArrays(gl.POINTS,0,n);gl.disable(gl.BLEND);gl.depthMask(true);
  for(const k in spark.a)gl.disableVertexAttribArray(spark.a[k])}
// a: 0 to 1 through the second act
window.deskDraw=(a,t)=>{
  const d=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(!w||!h)return;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const asp=w/h,far=Math.max(3.5,(asp<.8?1.02:1.6)/(T*asp));
  // the blast, then a swing from in front of them round to behind
  const boom=Math.min(Math.max((a-BOOM)/.19,0),1),fire=ease((a-BOOM)/.012)*(1-ease((a-BOOM-.03)/.11));
  const swing=ease((a-.55)/.2),th=swing*Math.PI,R=far*(1-.16*Math.sin(th))*(1.07-.07*ease((a-.26)/.2));
  let to=[0,1.08-.12*swing,0],eye=[Math.sin(th)*R,1.45+swing*(asp<.8?1.25:.66),Math.cos(th)*R];
  const shake=fire*.07;eye=[eye[0]+Math.sin(a*900)*shake,eye[1]+Math.cos(a*1300)*shake,eye[2]+fire*.35*(1-swing)];
  const size=cv.clientWidth+"x"+cv.clientHeight+document.documentElement.lang;if(size!==siteFor){siteFor=size;drawSite(cv.clientWidth,cv.clientHeight);shown[0][1]=site}
  // over her shoulder and into the screen
  const s=screens[0],fill=regionH/2/T,end=add(s.c,mulv(s.n,fill)),shoulder=[-.12,1.62,-.85],past=[-.14,1.36,0];
  const k1=ease((a-.80)/.09),k2=ease((a-.89)/.09);
  if(k1>0){eye=mix(eye,shoulder,k1);to=mix(to,s.c,k1)}
  if(k2>0){eye=mix(mix(eye,past,k2),mix(past,end,k2),k2);to=mix(to,s.c,ease(k2*1.6))}
  const V=new Float32Array(view(eye,to,asp,FOV));
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  gl.useProgram(solid.p);gl.uniformMatrix4fv(solid.u.V,false,V);gl.uniform3fv(solid.u.E,eye);gl.uniform1f(solid.u.boom,boom);gl.uniform1f(solid.u.fire,fire);gl.uniform1f(solid.u.time,t);
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);
  for(const[k,size,off]of[["p",3,0],["n",3,12],["c",3,24],["k",3,36],["mw",2,48]]){gl.enableVertexAttribArray(solid.a[k]);gl.vertexAttribPointer(solid.a[k],size,gl.FLOAT,false,56,off)}
  const front=eye[2]<FZ-.15;
  gl.drawArrays(gl.TRIANGLES,0,frontStart);
  if(front)gl.drawArrays(gl.TRIANGLES,frontStart,frontCount);
  gl.drawArrays(gl.TRIANGLES,frontStart+frontCount,count-frontStart-frontCount);
  for(const k in solid.a)gl.disableVertexAttribArray(solid.a[k]);
  gl.useProgram(screenProg.p);gl.uniformMatrix4fv(screenProg.u.V,false,V);gl.enableVertexAttribArray(screenProg.a.p);gl.enableVertexAttribArray(screenProg.a.u);
  for(const[q,tx]of front?shown.concat(panels):shown){gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bindTexture(gl.TEXTURE_2D,tx);gl.vertexAttribPointer(screenProg.a.p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(screenProg.a.u,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLES,0,6)}
  gl.disableVertexAttribArray(screenProg.a.p);gl.disableVertexAttribArray(screenProg.a.u);
  // night sky behind the wall, then the fire and flying sparks
  const list=[];
  if(boom>0){for(const[x,y,z,sz,ph]of stars)list.push([x,y,z,.85,.9,1,.55+.35*Math.sin(t*1.5+ph),sz*1.6]);
    const e=boom*1.5,fade=1-ease((boom-.35)/.6);
    if(fade>0){for(const[vx,vy,vz,r,r2,r3]of embers){const k=Math.max(e-r*.12,0),slow=k/(1+k*.8);
        list.push([vx*slow*1.5,Math.max(1.15+vy*slow*1.5-1.5*k*k*r2,.02),BZ+vz*slow*1.4,1,.35+.5*r3,.08+.2*r3*r2,k>0?fade*(.5+.5*r2):0,.02+r*.06])}
      for(let i=0;i<60;i++){const[vx,vy,vz,r,r2]=embers[i*7],k=Math.min(e*2.2,1),puff=1-ease((boom-.04-r*.12)/.3);
        list.push([vx*k*.45,1.2+vy*k*.45,BZ-.15+vz*k*.2,1,.5+.4*r2*puff,.12+.6*puff*r,.5*puff,.35+r*.8*k])}}}
  if(list.length)points(list,V,h);
  return true};
})();
