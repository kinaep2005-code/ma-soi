// Lông sói: nhiều lớp vỏ mỏng chồng lên nhau, mỗi lớp giữ lại những sợi còn đủ dài.
import { DAU, CHUNG, SANG } from './glsl.js';
import { SANG_DONG } from './nguoi-glsl.js';
const LONG_V = `
uniform vec4 uL; uniform vec4 uGi; // uL: số lớp, độ dài, cỡ sợi, dựng lông; uGi: gió, chải
vec3 longDai(vec3 g,vec3 n,float dai,vec3 chai,float k){ vec3 t=chai-n*dot(chai,n); float d=dai*.08*uL.y; vec3 h=normalize(n*(1.15-.55*k*(1.-uL.w))+t*(.95*k*(1.-uL.w*.8))); return g+h*d*k; }
`;
/** Đầu sói gắn trên một ma trận; hàm xoay quanh bản lề. */
export const DAU_V = DAU + CHUNG + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aM; uniform mat4 uM; uniform vec4 uHam; out vec3 vP,vN,vG,vC; out float vK,vD,vA; ` + LONG_V + `
void main(){ float k=uL.x>1.?float(gl_InstanceID)/(uL.x-1.):0.; vec3 g=aP.xyz*.30,n=aN.xyz; vG=g; vD=aP.w; vK=k; vA=fract(aN.w<0.?aN.w*.498+1.:aN.w*.498); vC=pow(aM.rgb,vec3(2.2)); vec3 q=longDai(g,n,aP.w,normalize(vec3(sign(g.x)*.25,-.35,-1.)),k); q+=vec3(sin(uMat.w*2.1+g.y*30.),0.,cos(uMat.w*1.7+g.x*30.))*.0012*k*k*uDat.w; if(aM.a>.5){ float a=uHam.w; vec3 o=uHam.xyz; vec3 r=q-o; q=o+vec3(r.x,r.y*cos(a)-r.z*sin(a),r.y*sin(a)+r.z*cos(a)); n=vec3(n.x,n.y*cos(a)-n.z*sin(a),n.y*sin(a)+n.z*cos(a)); } vec4 p=uM*vec4(q,1.); vP=p.xyz; vN=normalize(mat3(uM)*n); gl_Position=uVP*p; }`;
export const THAN_V = DAU + CHUNG + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aM; layout(location=3) in vec4 aB; layout(location=4) in vec4 aW; uniform vec4 uXg[84]; out vec3 vP,vN,vG,vC; out float vK,vD,vA; ` + LONG_V + `
mat4 x(int i){ vec4 a=uXg[i*3],b=uXg[i*3+1],c=uXg[i*3+2]; return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); }
void main(){ float k=uL.x>1.?float(gl_InstanceID)/(uL.x-1.):0.; vec3 g=aP.xyz*1.2,n=aN.xyz; vG=g; vD=aP.w; vK=k; vA=fract(aN.w<0.?aN.w*.498+1.:aN.w*.498); vC=pow(aM.rgb,vec3(2.2)); vec3 q=longDai(g,n,aP.w,g.y<.44&&g.z>-.5?vec3(0.,-1.,-.15):normalize(vec3(0.,-.45,-1.)),k); ivec4 b=ivec4(aB*255.+.5); mat4 M=x(b.x)*aW.x+x(b.y)*aW.y+x(b.z)*aW.z+x(b.w)*aW.w; vec4 p=M*vec4(q,1.); vP=p.xyz; vN=normalize(mat3(M)*n); gl_Position=uVP*p; }`;
export const LONG_F = DAU + CHUNG + `
in vec3 vP,vN,vG,vC; in float vK,vD,vA; out vec4 o; uniform vec4 uL; uniform vec4 uMl; uniform vec4 uTr; // uMl: màu nhân, kiểu (0 giữ màu, 1 đen, 2 trắng); uTr: mờ, viền sáng, xám, tối hẳn
` + SANG + SANG_DONG + `
vec3 h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
void main(){ float a=1.; if(vK>0.){ if(vD<.006) discard; vec3 c=vG*uL.z,i=floor(c),f=fract(c)-.5; vec3 h=h3(i); vec3 d=f-(h-.5)*.45; float tm=texture(uNh,vG.xy*5.3+vG.z*3.1).b; float dai=.22+.42*h.x+.50*tm; float r=.66*(1.-.80*vK/dai); float l=length(d); a=smoothstep(r,r-.16-fwidth(l)*.8,l)*step(vK,dai); if(a<.08) discard; }
  if(uTr.x>.001&&bam(gl_FragCoord.xy*.73)<uTr.x) discard; vec3 N=normalize(vN),V=normalize(uMat.xyz-vP); vec3 al=vC; float lm=dot(al,vec3(.3,.5,.2)); float thit=smoothstep(.06,.14,al.r-al.g*1.5)*step(vD,.01); float ran=step(vD,.01)*step(.36,al.r)*(1.-thit);
  if(uMl.w>.5&&uMl.w<1.5) al=mix(mix(vec3(lm)*.10,al*.10,.4)+.004,al,max(thit,ran)); else if(uMl.w>1.5) al=mix(vec3(.62,.62,.64)*(.55+.55*lm)+.10,al,max(max(thit,ran),step(vD,.004)*step(lm,.05))); else al=mix(al*uMl.rgb,al,max(thit,ran));
  float dai=step(.006,vD); vec3 hh=h3(floor(vG*uL.z)+7.); float tum=texture(uNh,vG.xy*3.1+vG.z*2.3).r*.6+texture(uNh,vG.zy*7.3).g*.4; al*=mix(1.,(.88+.24*hh.y)*(.62+.76*tum),dai); float ao=vA*mix(1.,mix(.28,1.12,pow(vK,.8)),dai*step(1.5,uL.x)); vec3 L,El,Eh; vec3 E=sangDong(vP,N,min(ao,1.),1.,mix(1.,bongHuong(vP+N*.06),.9),.45*dai,L,El,Eh); float nv=max(dot(N,V),0.); vec3 c=al*E/PI*1.9*mix(1.,ao,.5);
  // sợi lông bắt sáng ở rìa và dọc sợi
  float ri=pow(1.-nv,2.6); c+=dai*(mix(al,vec3(.5),.22))*ri*(El*max(dot(N,L)*.6+.4,0.)*.75+Eh*max(dot(N,uHuong.xyz)*.6+.4,0.)*1.15+uTroi.rgb*1.6)*(.25+.75*vK); if(dai<.5){ float r=thit>.5?.22:ran>.5?.25:.28; c+=(El*ggx(N,V,L,r)+Eh*ggx(N,V,uHuong.xyz,r))*(.05+.5*fre(nv)); }
  if(uTr.y>.001) c+=vec3(1.,.12,.06)*ri*uTr.y*1.6; if(uTr.z>.001){ float l=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(l)*vec3(.72,.86,1.1)*.8,uTr.z); } c*=1.-uTr.w; o=vec4(tong(suong(c,vP)),a); }`;
export const DAU_BONG_V = DAU + CHUNG + `layout(location=0) in vec4 aP; uniform mat4 uM; uniform vec2 uKg; vec4 quanh(vec3 P,float goc){ vec3 d=P-uLua.xyz; float r=max(length(d.xz),.05),g=atan(d.x*cos(goc)-d.z*sin(goc),d.x*sin(goc)+d.z*cos(goc)); float u=(g+goc)/6.2831853+.5; return vec4(u*2.-1.,((d.y/r+.27)/.74)*2.-1.,r/40.*2.-1.,1.); }
void main(){ vec4 p=uM*vec4(aP.xyz*.30,1.); gl_Position=uKg.x>.5?quanh(p.xyz,uKg.y):uVPBong*p; }`;
export const THAN_BONG_V = DAU + CHUNG + `layout(location=0) in vec4 aP; layout(location=3) in vec4 aB; layout(location=4) in vec4 aW; uniform vec4 uXg[84]; uniform vec2 uKg; vec4 quanh(vec3 P,float goc){ vec3 d=P-uLua.xyz; float r=max(length(d.xz),.05),g=atan(d.x*cos(goc)-d.z*sin(goc),d.x*sin(goc)+d.z*cos(goc)); float u=(g+goc)/6.2831853+.5; return vec4(u*2.-1.,((d.y/r+.27)/.74)*2.-1.,r/40.*2.-1.,1.); }
mat4 x(int i){ vec4 a=uXg[i*3],b=uXg[i*3+1],c=uXg[i*3+2]; return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); }
void main(){ ivec4 b=ivec4(aB*255.+.5); mat4 M=x(b.x)*aW.x+x(b.y)*aW.y+x(b.z)*aW.z+x(b.w)*aW.w; vec4 p=M*vec4(aP.xyz*1.2,1.); gl_Position=uKg.x>.5?quanh(p.xyz,uKg.y):uVPBong*p; }`;
