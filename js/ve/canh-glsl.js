// Vật đứng yên: khối nhà, mặt sân, lá cây; trời; lửa; hạt; khung cuối.
import { DAU, CHUNG, SANG } from './glsl.js';
export const KHOI_V = DAU + CHUNG + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec2 aU; layout(location=4) in vec4 aS;
out vec3 vP, vN, vC; out vec2 vU; out vec4 vS; flat out int vM;
void main(){ vec3 p=aP.xyz*64.; vM=int(aP.w*32767.+.5); float w=aN.w; if(w>0.){ float t=uMat.w; p+=vec3(sin(t*1.3+p.x*.7+p.z*.4),0.,cos(t*1.1+p.z*.6))*w*w*.05*uDat.w; } vP=p; vN=aN.xyz; vC=aC.rgb*2.; vU=aU; vS=aS; gl_Position=uVP*vec4(p,1.); }`;
/** Sáng đã nướng: x lửa (tỉ lệ), y trăng, z đèn lồng, w nắng sớm. */
const NUONG = `
vec3 nuong(vec4 s,vec3 P,vec3 N0,vec3 N,out vec3 L,out float bl,out float bh){ bl=uLua.w>.01?bongLua(P):1.; bh=bongHuong(P); float ng=max(dot(N0,uHuong.xyz),.25),ti=clamp(mix(1.,max(dot(N,uHuong.xyz),0.)/ng,.55),.45,1.6);
  vec3 e=lua(P,N,s.x*1.5,bl,L); float tr=s.y*s.y*1.2,dn=s.z*s.z*s.z*.5,ngay=s.w*s.w*1.5; float ch=.88+.12*sin(uMat.w*(5.+3.*bam(floor(P.xz*.22)))+P.x)*sin(uMat.w*3.1+P.z*.7); float d0=mix(1.,bh,uHuong.w*step(.0,dot(N0,uHuong.xyz)));
  float thang=smoothstep(.55,1.0,ngay)*clamp(dot(N0,uHuong.xyz)*4.,0.,1.); return e+(uTrang.rgb*tr+mix(uTroi.rgb*1.9*ngay,uNgay.rgb*ngay,thang))*mix(1.,ti,.3+.7*thang)*mix(1.,d0,.35+.65*max(thang,1.-uMauDen.w))+uMauDen.rgb*(dn*uTrang.w*ch)+uTroi.rgb*.10*(.35+.65*sqrt(max(tr,ngay))); }
`;
export const KHOI_F = DAU + CHUNG + `
in vec3 vP, vN, vC; in vec2 vU; in vec4 vS; flat in int vM; out vec4 o; uniform sampler2DArray uVM, uVP2;
` + SANG + NUONG + `
void main(){ vec3 N=normalize(vN),N0=N,V=normalize(uMat.xyz-vP); if(dot(N,V)<-.2) N=N0=-N; vec3 al; float r=.6,f0=.04,kim=0.; vec3 ph=vec3(0.);
  if(vM<32){ vec3 q=vec3(vU,float(vM)); al=texture(uVM,q).rgb*vC; vec3 m=texture(uVP2,q).rgb; N=apPhap(N,vP,vU,m.xy,1.); r=clamp(m.z*.95,.25,1.); }
  else if(vM==32){ al=vC; r=.22; f0=.05; } else if(vM==33){ al=vC; r=.34; } else if(vM==34){ al=vC; r=.36; kim=1.; }
  else if(vM==35){ float g=.80+.2*sin(uMat.w*6.3+vP.x*3.)*sin(uMat.w*4.1+vP.z*2.); vec3 e=vC*uMauDen.rgb*uTrang.w*g*2.1*(.55+.75*pow(max(dot(N,V),0.),1.2)); al=vC*.45; ph=e; r=.6; }
  else { al=vC*.25; r=.9; }
  vec3 L; float bl,bh; vec3 E=nuong(vS,vP,N0,N,L,bl,bh); vec3 c=al*E/PI*(1.-kim)*1.9;
  // than hồng trong đống củi
  float gr=length(vP.xz); if(gr<.75&&vP.y<.75){ float n=texture(uNh,vP.xz*1.7+vec2(vP.y*.9,uMat.w*.012)).r*texture(uNh,vP.zy*2.3-vec2(uMat.w*.02,0.)).g; ph+=vec3(1.,.20,.028)*uLua.w*smoothstep(.75,.12,gr)*smoothstep(.17,.42,n)*7.; }
  float fv=fre(dot(N,V)); vec3 F=mix(vec3(f0),al,kim)+(1.-f0)*fv*.35*(1.-r); float d2=dot(uLua.xyz-vP,uLua.xyz-vP); vec3 s=uMauLua.rgb*(uLua.w*vS.x*1.5*bl*xaLua(d2+.3)*ggx(N,V,L,max(r,.2)));
  s+=(uTrang.rgb*vS.y*vS.y*1.2+uNgay.rgb*vS.w*vS.w*.9)*ggx(N,V,uHuong.xyz,max(r,.24))*bh*1.4; vec3 R=reflect(-V,N); s+=mix(uDat.rgb,uTroi.rgb,smoothstep(-.3,.6,R.y))*.30*(1.-r*.7)*(kim>.5?2.2:1.)*(.3+.7*vS.y);
  o=vec4(tong(suong(c+s*F+ph,vP)),1.); }`;
export const NEN_V = DAU + CHUNG + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; out vec3 vP, vN; void main(){ vP=aP; vN=aN; gl_Position=uVP*vec4(aP,1.); }`;
export const NEN_F = DAU + CHUNG + `
in vec3 vP, vN; out vec4 o; uniform sampler2DArray uVM, uVP2; uniform sampler2D uMa, uLM;
` + SANG + NUONG + `
vec4 lm(vec2 u){ u=clamp(u,.0015,.9985)*.5; return vec4(texture(uLM,u).r,texture(uLM,u+vec2(.5,0.)).r,texture(uLM,u+vec2(0.,.5)).r,texture(uLM,u+.5).r); }
void main(){ vec3 N=normalize(vN),N0=N,V=normalize(uMat.xyz-vP); vec2 p=vP.xz,u=p/64.+.5; vec4 m=texture(uMa,u); float n=texture(uNh,p*.11).r,n2=texture(uNh,p*.037+.4).g; 
  vec3 g=vec3(p/2.,0.),d=vec3(p/2.6+.13*n2,1.),c=vec3(p/1.9,2.); vec3 A=texture(uVM,g).rgb,B=texture(uVM,d).rgb,C=texture(uVM,c).rgb,a=texture(uVP2,g).rgb,b=texture(uVP2,d).rgb,e=texture(uVP2,c).rgb;
  float wg=smoothstep(.35,.65,m.r+(1.-a.z-.5)*.25),wc=smoothstep(.30,.62,m.g+(n-.5)*.5)*(1.-wg*.92); vec3 al=mix(B*(.72+.5*n2),A*(.80+.35*n2),wg),ph=mix(b,a,wg); al=mix(al,C*vec3(.80,.92,.62)*(.75+.5*n),wc); ph=mix(ph,e,wc);
  float reu=smoothstep(.25,.75,m.b+(n-.5)*.55); al=mix(al,al*vec3(.50,.66,.30)+vec3(.006,.014,.004),reu*.75); al*=mix(1.,.62,m.a*.4);
  float am=clamp(uTroi.w*(.45+.8*smoothstep(.42,.70,n2+.35*reu)),0.,1.); float vung=smoothstep(.66,.80,n2*.75+n*.35+uTroi.w*.10-(ph.z-.5)*.2)*wg*step(.05,uTroi.w); al*=1.-.42*am; float r=mix(ph.z,ph.z*.50+.06,am); r=mix(r,.06,vung);
  N=apPhap(N0,vP,p,mix(ph.xy,vec2(.5),vung*.94),1.15); if(vung>.02){ vec2 w=vec2(texture(uNh,p*.9+uMat.w*.02).r-.5,texture(uNh,p*.9-uMat.w*.017+.5).g-.5)*.05*vung; N=normalize(N+vec3(w.x,0.,w.y)); }
  vec4 s=lm(u); vec3 L; float bl,bh; vec3 E=nuong(s,vP,N0,N,L,bl,bh); vec3 c0=al*E/PI*1.9; float d2=dot(uLua.xyz-vP,uLua.xyz-vP),fv=.035+.60*fre(dot(N,V))*(1.-r); float rr=clamp(r,.12,1.);
  // lửa soi trên gạch ướt: ngọn lửa là một vệt đứng chứ không phải một điểm
  vec3 Rf=reflect(-V,N); vec3 lc=uLua.xyz-vP; float tl=clamp(dot(lc,Rf)/max(dot(Rf,Rf),1e-3),0.,60.); vec3 qd=vP+Rf*tl; vec3 gq=vec3(uLua.x,clamp(qd.y,.15,1.55),uLua.z); vec3 Lx=normalize(gq-vP); vec3 sp=uMauLua.rgb*(uLua.w*s.x*1.5*bl*xaLua(d2+1.1)*ggx(N,V,Lx,rr))*1.25;
  sp+=(uTrang.rgb*s.y*s.y*1.2+uNgay.rgb*s.w*s.w*.8)*ggx(N,V,uHuong.xyz,max(rr,.30))*bh*.8; sp+=mix(uDat.rgb,uTroi.rgb,smoothstep(.0,.5,Rf.y))*mix(.55,1.5,vung)*(1.-rr)*(.35+.65*s.y);
  o=vec4(tong(suong(c0+sp*fv,vP)),1.); }`;
export const LA_V = DAU + CHUNG + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec2 aU; layout(location=4) in vec4 aS;
out vec3 vP, vN, vC; out vec2 vU; out vec4 vS;
void main(){ vec3 p=aP.xyz*64.; float w=aN.w*uDat.w,t=uMat.w; vec3 q=p*vec3(.35,.2,.35); float g=sin(t*.9+q.x+q.z)*.6+sin(t*2.1+q.x*2.3-q.z*1.7)*.3; p+=vec3(g*.16+.05*sin(t*6.+p.y*5.+p.x*3.),.03*sin(t*4.3+p.x*4.),.10*sin(t*1.2+q.z*2.)+.04*sin(t*5.3+p.z*4.+p.y*2.))*w*(.35+.65*w); vP=p; vN=aN.xyz; vC=aC.rgb*2.; vU=aU; vS=aS; gl_Position=uVP*vec4(p,1.); }`;
export const LA_F = DAU + CHUNG + `
in vec3 vP, vN, vC; in vec2 vU; in vec4 vS; out vec4 o; uniform sampler2D uLa, uLaP;
` + SANG + NUONG + `
void main(){ vec4 t=texture(uLa,vU); float a=t.a; a=clamp((a-.42)/max(fwidth(a),.0001)+.5,0.,1.); if(a<.04) discard; vec3 N=normalize(vN),V=normalize(uMat.xyz-vP); vec3 al=t.rgb*vC; vec3 m=texture(uLaP,vU).rgb; N=apPhap(N,vP,vU,m.xy,.8); if(dot(N,V)<0.) N=-N;
  vec3 L; float bl,bh; vec4 s=vS; vec3 E=nuong(s,vP,normalize(vN),N,L,bl,bh); float d2=dot(uLua.xyz-vP,uLua.xyz-vP); float xl=max(dot(-N,L),0.)*.5+max(dot(N,L),0.)*.2,xt=pow(max(dot(-V,uHuong.xyz),0.),3.)*.8+.15; vec3 q=uMauLua.rgb*(uLua.w*s.x*1.5*bl*xaLua(d2)*xl)+(uTrang.rgb*s.y*s.y+uNgay.rgb*s.w*s.w)*xt; vec3 c=al*E/PI*1.9+al*vec3(1.05,1.2,.45)*q/PI*1.5;
  c+=(uTrang.rgb*s.y*s.y*1.2+uNgay.rgb*s.w*s.w)*ggx(N,V,uHuong.xyz,.42)*.05; o=vec4(tong(suong(c,vP)),a); }`;
// ───────── trời
export const PHU_V = DAU + `out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vU=p*.5+.5; gl_Position=vec4(p,uZ,1.); }`.replace('out vec2', 'uniform float uZ; out vec2');
export const TROI_F = DAU + CHUNG + `
in vec2 vU; out vec4 o; uniform mat4 uNg; uniform vec4 uDinh,uChan,uTrg,uMay; uniform sampler2D uNui; // uDinh: màu đỉnh trời, sao; uChan: màu chân trời, mây; uTrg: hướng trăng, to; uMay: màu mây, mặt trời
` + SANG + `
float nh(vec2 p){ return texture(uNh,p).r; }
float fbm(vec2 p){ return nh(p)*.5+nh(p*2.07+.31)*.27+nh(p*4.3+.77)*.15+nh(p*8.9+.13)*.08; }
void main(){ vec4 q=uNg*vec4(vU*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uMat.xyz); float y=max(d.y,0.); vec3 c=mix(uChan.rgb,uDinh.rgb,pow(smoothstep(0.,.75,y),.62)); float ng=uMauDen.w;
  vec3 mt=uTrg.xyz; float cm=dot(d,mt); 
  if(uDinh.w>.01){ // sao và dải ngân hà
    vec3 e=d*mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6);
    for(int l=0;l<2;l++){ float S=l==0?95.:46.; vec3 p=e*S+float(l)*7.3,i=floor(p),f=p-i; vec3 h=fract(sin(vec3(dot(i,vec3(127.1,311.7,74.7)),dot(i,vec3(269.5,183.3,246.1)),dot(i,vec3(113.5,271.9,124.6))))*43758.5453); if(h.x<(l==0?.055:.030)){ vec3 c0=.5+(fract(h*vec3(57.3,91.7,33.1))-.5)*.6; float r=length(f-c0)/S,k=fract(h.x*913.7),px=max(uTrg.w>=0.?length(fwidth(d)):0.,4e-4); float to=(l==0?.00075:.0011)*(.6+.9*k*k); float g=smoothstep(max(to,px)*1.25,0.,r)*min(1.,to*to/(px*px)*1.6); float nn=.75+.25*sin(uMat.w*(1.5+4.*h.y)+h.z*40.); c+=mix(vec3(1.,.80,.58),vec3(.70,.83,1.),h.z)*g*nn*(l==0?.34:.95)*(.35+k*k*1.4)*uDinh.w*smoothstep(.02,.30,d.y); } }
    float nhg=exp(-pow((e.y+.05*fbm(e.xz*.7))*3.2,2.)); float v=fbm(vec2(atan(e.x,e.z)*.55,e.y*.9)); c+=vec3(.16,.19,.30)*nhg*smoothstep(.30,.72,v)*uDinh.w*.16*smoothstep(.05,.4,d.y); }
  float rt=.034*uTrg.w; float moc=acos(clamp(cm,-1.,1.)); vec3 quang=uTrang.rgb*(.0032/(moc*moc+.0032)*.55+exp(-moc*5.)*.22);
  float trv=0.; if(uTrg.w>.01&&moc<rt*1.05){ vec3 x=normalize(cross(vec3(0.,1.,0.),mt)),yy=cross(mt,x); vec2 u=vec2(dot(d,x),dot(d,yy))/rt; float r2=dot(u,u); trv=smoothstep(1.02,.965,sqrt(r2)); float z=sqrt(max(1.-r2,0.)); vec2 su=u/(1.+.35*z)*.42; float bi=smoothstep(.36,.66,fbm(su*.62+.27)),ho=fbm(su*2.6+.6); vec3 tm=mix(vec3(1.,.965,.88),vec3(.55,.56,.60),bi*.72)*(.72+.5*ho); tm*=.55+.45*pow(z,.35); vec3 mc=tm*2.3*(1.-ng*.45)*mix(vec3(1.),vec3(1.12,.95,.76),min(1.,ng*1.6)); c=mix(c,max(mc,c+mc*.62),trv); } // trăng chỉ thêm sáng vào nền trời, không bao giờ tối hơn trời
  c+=quang*(1.-trv)*(1.-ng);
  vec3 sd=uHuong.xyz; if(ng>.01){ float cs=max(dot(d,sd),0.); c+=uNgay.rgb*(pow(cs,900.)*9.+pow(cs,60.)*.30+pow(cs,7.)*.16)*ng*uMay.w; }
  // mây mỏng trôi, sáng viền quanh trăng
  if(d.y>.01){ vec2 u=d.xz/(d.y+.16)*.085+vec2(uMat.w*.00045,uMat.w*.0002); float m=fbm(u+.12*vec2(nh(u*1.7),nh(u*1.7+.5))); float k=smoothstep(.50-.20*uChan.w,.86-.16*uChan.w,m)*smoothstep(.015,.22,d.y); float k2=smoothstep(.50-.20*uChan.w,.86-.16*uChan.w,fbm(u+mt.xz*.006)); vec3 mm=uMay.rgb*(.45+.9*max(k-k2*.75,0.)*2.)+uTrang.rgb*(1.-ng)*exp(-moc*3.2)*.55*(1.-k*.55)+uNgay.rgb*ng*pow(max(dot(d,sd),0.),4.)*.5; c=mix(c,mm,k*.86*uChan.w); }
  // núi đá vôi ở chân trời, mỗi lớp xa hơn lại nhạt vào sương
  float az=atan(d.x,-d.z)/(2.*PI)+.5, el=d.y/max(length(d.xz),.01); if(el<.34){ vec4 n=texture(uNui,vec2(az,1.-clamp(el/.34,0.,.998))); if(el<0.) n=texture(uNui,vec2(az,.998)); vec3 sn=n.rgb; float a=n.a; vec3 nd=mix(uChan.rgb*.16,uChan.rgb*.95,sn.b); nd+=uTrang.rgb*(1.-ng)*sn.r*.055*(1.-sn.b*.8)+uNgay.rgb*ng*sn.g*.11*(1.-sn.b*.7); c=mix(c,nd,a); }
  float e=exp(-max(d.y,0.)*mix(11.,5.,uMu.w)); c=mix(c,uSuong.rgb,clamp(e*(.55+uMu.w*.45),0.,1.)); if(uMu.w>.01) c=mix(c,uSuong.rgb,uMu.w*.6);
  vec3 of=uLua.xyz-uMat.xyz; float b=dot(of,d),hh=sqrt(max(dot(of,of)-b*b,0.)+.42); c+=uMauLua.rgb*(uLua.w*(1.5708+atan(b/hh))/hh*(.0105+.045*uMu.w)); o=vec4(tong(c),1.); }`;
// ───────── lửa, quầng đèn, hạt
export const LUA_V = DAU + CHUNG + `
uniform vec4 uD; uniform vec3 uPh,uLe; out vec2 vU; out float vK; // uD: tâm đáy, rộng; uLe: cao, nghiêng, lệch
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vU=q; vec3 p=uD.xyz+uPh*((q.x-.5)*uD.w)+vec3(0.,q.y*uLe.x,0.)+uPh*(q.y*q.y*uLe.y); vK=1.; gl_Position=uVP*vec4(p,1.); }`;
export const LUA_F = DAU + CHUNG + `
in vec2 vU; in float vK; out vec4 o; uniform sampler2D uT; uniform vec4 uK2; uniform vec3 uMauL; // uK2: khung, mạnh, lật, dìm chân
vec3 kh(float i,vec2 u){ i=mod(i,64.); vec2 c=vec2(mod(i,8.),floor(i/8.)); u=clamp(u,vec2(.012,.006),vec2(.988,.994)); return texture(uT,(c+vec2(u.x,1.-u.y))/8.).rgb; }
void main(){ vec2 u=vU; if(uK2.z>.5) u.x=1.-u.x; float f=floor(uK2.x),g=fract(uK2.x); vec3 a=mix(kh(f,u),kh(f+1.,u),g); float L=max(a.r-.030,0.)*1.031,T=a.g; L=pow(L,1.22)*uK2.y*smoothstep(0.,uK2.w,vU.y+.004); 
  vec3 c=vec3(1.,.15+.60*T,.006+.36*pow(T,2.6)); c=mix(c,c.bgr*vec3(.9,1.,1.1),0.)*uMauL; vec3 e=c*L*5.2; e=tong2(e); o=vec4(e,clamp(L*.55,0.,1.)); }`.replace('vec3 kh(', 'vec3 tong2(vec3 c){ c*=uNgay.w; float m=max(c.r,max(c.g,c.b)); vec3 h=c/(1.+.42*c); h=mix(h,vec3(m/(1.+.42*m)),.18*smoothstep(1.,7.,m)); return pow(clamp(h*.62,0.,1.),vec3(1./2.2)); }\nvec3 kh(');
export const QUANG_V = DAU + CHUNG + `
layout(location=0) in vec4 aP; uniform vec4 uX,uY; out vec2 vU; out float vK; // aP: chỗ, cỡ
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vU=q; float r=aP.w; vK=.86+.14*sin(uMat.w*5.+aP.x*3.); vec3 p=aP.xyz+(uX.xyz*q.x+uY.xyz*q.y)*r+normalize(uMat.xyz-aP.xyz)*.25; gl_Position=uVP*vec4(p,1.); }`;
export const QUANG_F = DAU + CHUNG + `in vec2 vU; in float vK; out vec4 o; void main(){ float r=dot(vU,vU); if(r>1.) discard; float a=exp(-r*5.5)*(1.-r); o=vec4(uMauDen.rgb*(a*uTrang.w*vK*(.20+.35*uMu.w)),0.); }`;
/** Hạt: tàn lửa, đom đóm, bụi trong nắng. Mọi chuyển động tính từ số thứ tự và giờ. */
export const HAT_V = DAU + CHUNG + `
uniform vec4 uL; uniform vec2 uMh; out vec4 vC; out float vR; // uL: loại, số, mạnh, giờ gốc
float b1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
void main(){ float i=float(gl_VertexID),t=uMat.w,a=b1(i),b=b1(i+.37),c=b1(i+.71),d=b1(i+.13); vec3 p; float s=.02,k=1.; vec3 m;
  if(uL.x<.5){ float T=1.5+2.4*a,u=fract(t/T+b),n=floor(t/T+b); float g=b1(i+n*.173)*6.283,r=.05+.20*b1(i+n*.71); float h=u*(2.2+3.6*c)*(1.-.25*u); p=vec3(cos(g)*r,.25+h,sin(g)*r); p.xz+=vec2(sin(h*2.3+g*3.+t*.7),cos(h*1.9+g*2.))*(.10+.42*u)*(.4+h*.35); p.x+=.35*u*u*uDat.w; k=(1.-u)*(1.-u)*(.55+.45*sin(t*30.*a+i))*smoothstep(0.,.05,u); s=.0085*(1.+1.2*d); m=mix(vec3(1.,.55,.14),vec3(1.,.22,.03),u)*uLua.w*5.; }
  else if(uL.x<1.5){ float g=a*6.283,r=7.+17.*sqrt(b),w=.10+.12*c; p=vec3(cos(g)*r,.35+1.6*c,sin(g)*r); p+=vec3(sin(t*w*2.+i)*1.4+sin(t*w*5.3+i*2.)*.4,sin(t*w*3.+i*1.7)*.45,cos(t*w*1.7+i*1.3)*1.4); float f=fract(t*(.16+.10*d)+c); k=smoothstep(0.,.12,f)*smoothstep(.55,.22,f); s=.020; m=vec3(.62,1.,.16)*2.6; }
  else { p=fract(vec3(a,b,c)+vec3(t*.006*(d+.3),-t*.004*(a+.4),t*.005*b))*vec3(18.,5.,18.)-vec3(9.,-.05,9.); p.x+=.3*sin(t*.4+i); k=.5+.5*sin(t*.8+i*3.); s=.0065; m=uNgay.rgb*.35+uTrang.rgb*.10; }
  vec4 q=uVP*vec4(p,1.); float px=s*uMh.y/max(q.w,.1); vR=px; float nho=min(px/1.5,1.); float gan=smoothstep(.6,2.6,q.w); gl_PointSize=clamp(max(px,1.5)*2.6,2.,uMh.y*.022); vC=vec4(m*k*uL.z*nho*nho*gan,1.); gl_Position=k<.004?vec4(2.,2.,2.,1.):q; }`;
export const HAT_F = DAU + CHUNG + `in vec4 vC; in float vR; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); float a=exp(-r*7.)+.35*exp(-r*2.6)*(1.-r); vec3 c=vC.rgb*max(a,0.)*uNgay.w; c=c/(1.+c); o=vec4(pow(max(c,0.),vec3(1./1.7)),0.); }`;
