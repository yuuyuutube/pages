window.InvoiceStudyShader={prelude:`precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uMouseV;
uniform float uDown;
uniform float uP0,uP1,uP2;
uniform float uMode;
uniform float uFloatRT;
uniform float uFrame;
uniform float uStage;
uniform float uSeed;
uniform float uDt;      /* \u9019\u4E00\u5E40\u7684\u79D2\u6578\uFF0C\u7528\u4F86\u756B\u51FA\u9023\u7E8C\u7684\u8ECC\u8DE1 */
uniform float uActive;  /* \u6E38\u6A19\u771F\u7684\u79FB\u52D5\u904E\u624D\u662F 1 */
uniform sampler2D uPrev;
uniform sampler2D uSrc;

#define PI 3.141592653589793
#define TAU 6.283185307179586

float hash11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float hash12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
  return fract((q.xx+q.yz)*q.zy);}
vec3 hash32(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);
  return fract((q.xxy+q.yzz)*q.zyx);}

float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}

/* \u9023\u7E8C\u516B\u5EA6\u6578\u7684 fbm\uFF1Aoct \u53EF\u4EE5\u662F\u5C0F\u6578\uFF0C\u5C64\u6578\u6DE1\u5165\u4E0D\u6703\u8DF3\u968E */
float fbm(vec2 p,float oct){
  float a=.5,s=0.,t=0.;
  for(int i=0;i<7;i++){
    float m=clamp(oct-float(i),0.,1.);
    s+=a*m*vnoise(p); t+=a*m;
    p=mat2(.80,.60,-.60,.80)*p*2.03; a*=.5;
  }
  return t>0.?s/t:0.;
}
float fbm(vec2 p){return fbm(p,5.);}

/* \u7C97\u7CD9\u5EA6\u8F03\u9AD8\u7684\u810A\u72C0\u96DC\u8A0A\uFF0C\u7528\u5728\u5927\u7406\u77F3\u8207\u7E54\u54C1 */
float ridged(vec2 p,float oct){
  float a=.5,s=0.,t=0.;
  for(int i=0;i<6;i++){
    float m=clamp(oct-float(i),0.,1.);
    float n=1.-abs(vnoise(p)*2.-1.);
    s+=a*m*n*n; t+=a*m;
    p=mat2(.80,.60,-.60,.80)*p*2.07; a*=.5;
  }
  return t>0.?s/t:0.;
}

float sgrain(vec2 fc,float t){return hash12(fc+fract(t*.731)*vec2(97.13,53.77))-.5;}
/* \u7C97\u4E00\u9EDE\u3001\u5E36\u7D50\u584A\u611F\u7684\u9846\u7C92\uFF0C\u6BD4\u55AE\u7D14\u767D\u96DC\u8A0A\u66F4\u50CF\u5E95\u7247 */
float filmGrain(vec2 fc,float t){
  float a=hash12(fc+fract(t*.731)*vec2(97.13,53.77));
  float b=hash12(fc*.5+fract(t*.517)*vec2(31.7,11.3));
  return (a*.68+b*.32)-.5;
}
/* \u7D19\u5F35\u7E96\u7DAD */
float paperFiber(vec2 uv){
  float f=fbm(uv*vec2(340.,12.),3.)*.5+fbm(uv*vec2(11.,300.),3.)*.5;
  return f-.5;
}
vec3 deband(vec3 c,vec2 fc){return c+(hash12(fc*1.37)-.5)*(1./220.);}
float vign(vec2 uv,float amt,float outer){
  vec2 d=uv-.5; float r=length(d*vec2(1.06,1.));
  return 1.-amt*smoothstep(.22,outer,r);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sat(float x){return clamp(x,0.,1.);}
vec3 sat3(vec3 x){return clamp(x,0.,1.);}
`,shaders:{main:`
float plateA(vec2 p){              /* \u87A2\u5149\u7C89\u7248 */
  float disc=smoothstep(.004,-.004, length(p-vec2(-.12,.05))-.285);
  float arc =smoothstep(.004,-.004, abs(length(p-vec2(.19,-.11))-.255)-.052);
  float barr=smoothstep(.004,-.004, max(abs(p.x-.02)-.33, abs(p.y+.335)-.022));
  return sat(max(max(disc*.92, arc*.80), barr*.86));
}
float plateB(vec2 p){              /* \u85CD\u7248 */
  float disc=smoothstep(.004,-.004, length(p-vec2(.13,-.01))-.245);
  float stripe=step(.52, fract(p.y*8.5+.25))
             * smoothstep(.004,-.004, abs(p.x+.14)-.30)
             * smoothstep(.004,-.004, abs(p.y-.02)-.285);
  float ring=smoothstep(.004,-.004, abs(length(p-vec2(-.26,-.19))-.105)-.015);
  return sat(max(max(disc*.86, stripe*.55), ring*.9));
}
float dots(vec2 fc,float cov,float ang,float S){
  vec2 q=rot(ang)*fc/S;
  vec2 f=fract(q)-.5;
  float r=sqrt(sat(cov))*.63;
  return smoothstep(r+.10,r-.10,length(f));
}
void main(){
  vec2 uv=vUv;
  float asp=uRes.x/uRes.y;
  vec2 p=(uv-.5)*vec2(asp,1.);
  p*=mix(1.20,1.0,sat(asp-.6));

  /* \u5957\u8272\u504F\u79FB\uFF1A\u5169\u7248\u53CD\u5411\uFF0C\u4E26\u4E14\u5F88\u6162\u5730\u547C\u5438 */
  float off=mix(.0,.020,uP0)*(1.+.28*sin(uTime*.21));
  vec2 oA=vec2( off, -off*.55);
  vec2 oB=vec2(-off*.78, off*.42);

  /* \u6EFE\u7B52\u4E0D\u5747\uFF1A\u6A6B\u5411\u689D\u7D0B + \u5927\u9762\u7A4D\u6FC3\u6DE1 */
  float rollA=.80+.30*fbm(vec2(uv.x*3.2, uv.y*44.+uTime*.05),3.);
  float rollB=.80+.30*fbm(vec2(uv.x*2.7+9.1, uv.y*38.-uTime*.04),3.);
  float dens=mix(.45,1.15,uP2);

  float covA=plateA(p+oA)*rollA*dens;
  float covB=plateB(p+oB)*rollB*dens;

  float S=mix(2.8,10.5,uP1)*max(uRes.y/900.,.62);
  float dA=dots(gl_FragCoord.xy, sat(covA), .262, S);
  float dB=dots(gl_FragCoord.xy, sat(covB), 1.309, S*1.06);

  vec3 paper=vec3(.953,.937,.902);
  vec3 pink=vec3(1.,.282,.690);
  vec3 blue=vec3(0.,.471,.749);

  vec3 c=paper;
  c=mix(c, c*blue*1.05, dB*.90);     /* \u5148\u5370\u85CD */
  c=mix(c, c*pink*1.05, dA*.90);     /* \u518D\u58D3\u7C89 */

  /* \u7D19\u5F35\u8207\u58D3\u5370\u7684\u75D5\u8DE1 */
  c+=paperFiber(uv*1.1)*.035;
  c*= .97+.05*fbm(uv*1.4+7.7,3.);
  c+=filmGrain(gl_FragCoord.xy,uTime)*.028;
  c*=vign(uv,.16,.98);
  gl_FragColor=vec4(sat3(c),1.);
}
`}};
