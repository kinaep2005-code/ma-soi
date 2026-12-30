// Dân làng: vải áo, viền thổ cẩm, da tay, mặt nạ sơn mài, con mắt sống.
import { DAU, CHUNG, SANG } from './glsl.js';
const XUONG = `uniform highp sampler2D uX; uniform float uGoc[14]; uniform int uLe; uniform vec4 uKh[14];
mat4 xg(int h,int i){ vec4 a=texelFetch(uX,ivec2(i*3,h),0),b=texelFetch(uX,ivec2(i*3+1,h),0),c=texelFetch(uX,ivec2(i*3+2,h),0); return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); }
mat4 da(int h,vec4 B,vec4 W){ return xg(h,int(B.x*255.+.5))*W.x+xg(h,int(B.y*255.+.5))*W.y+xg(h,int(B.z*255.+.5))*W.z+xg(h,int(B.w*255.+.5))*W.w; }
`;
/** Chiếu quanh ống khói lửa: góc nằm ngang, độ dốc đứng, khoảng cách. */
const QUANH = `vec4 quanh(vec3 P,float goc){ vec3 d=P-uLua.xyz; float r=max(length(d.xz),.05),g=atan(d.x*cos(goc)-d.z*sin(goc),d.x*sin(goc)+d.z*cos(goc)); float u=(g+goc)/6.2831853+.5; return vec4(u*2.-1.,((d.y/r+.27)/.74)*2.-1.,r/40.*2.-1.,1.); }
`;
export const DAN_V = DAU + CHUNG + XUONG + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aB; layout(location=3) in vec4 aW; layout(location=4) in vec4 aX;
out vec3 vP, vN, vG; out vec4 vX; out float vK, vD; flat out int vL, vH; // vD: phần thuộc cổ và đầu, để giấu đi khi nhìn bằng mắt của chính người này
void main(){ int h=uLe>=0?uLe:gl_InstanceID; ivec4 bi=ivec4(aB*255.+.5); vD=dot(vec4(equal(bi,ivec4(4)))+vec4(equal(bi,ivec4(5))),aW); mat4 M=da(h,aB,aW); vec3 g=aP.xyz*1.2; vec4 p=M*vec4(g,1.); vP=p.xyz; vN=mat3(M)*aN.xyz; vG=g; vX=aX; vK=fract(aN.w<0.?aN.w*.498+1.:aN.w*.498); vL=int(aP.w*32767.+.5); vH=h; if(vL==4&&uKh[h].x<.4) p=vec4(0.,-50.,0.,1.); gl_Position=uVP*p; if(vL==1){ vec3 v=normalize(uMat.xyz-p.xyz); vec4 q=uVP*vec4(p.xyz+v*.042*smoothstep(-.05,.30,dot(normalize(vN),v)),1.); gl_Position.z=q.z/q.w*gl_Position.w; } }`; // áo choàng nhích về phía mắt vài phân, áo trong không lòi qua được
export const DAN_BONG_V = DAU + CHUNG + XUONG + QUANH + `
layout(location=0) in vec4 aP; layout(location=2) in vec4 aB; layout(location=3) in vec4 aW; uniform float uKieu;
void main(){ int h=uLe>=0?uLe:gl_InstanceID; vec4 p=da(h,aB,aW)*vec4(aP.xyz*1.2,1.); gl_Position=uKieu>.5?quanh(p.xyz,uGoc[h]):uVPBong*p; }`;
export const BONG_F = DAU + `void main(){}`;
/** Sáng cho vật di chuyển: lửa, trăng hoặc nắng, nền trời, hắt đất. */
export const SANG_DONG = `
vec3 sangDong(vec3 P,vec3 N,float ao,float bl,float bh,float quan,out vec3 Ll,out vec3 El,out vec3 Eh){ Ll=uLua.xyz-P; float d2=dot(Ll,Ll); Ll*=inversesqrt(max(d2,1e-4)); float nl=dot(N,Ll),nh=dot(N,uHuong.xyz); El=uMauLua.rgb*(uLua.w*xaLua(d2)); Eh=uMauH.rgb*bh; float aoM=mix(ao,1.,.25);
  vec3 e=El*(max((nl+quan)/(1.+quan),0.)*bl*mix(1.,ao,.35)+.045*ao)+Eh*max((nh+quan*.6)/(1.+quan*.6),0.)*mix(1.,ao,.4); float u=N.y*.5+.5; e+=mix(uDat.rgb,uTroi.rgb,u)*PI*mix(.55,.80,uMauDen.w)*ao+uMauLua.rgb*(uLua.w*.40*ao*(1.-u)/(1.+d2*.05)); return e; }
`;
export const DAN_F = DAU + CHUNG + `
in vec3 vP, vN, vG; in vec4 vX; in float vK, vD; flat in int vL, vH; out vec4 o; uniform int uMinh; uniform sampler2DArray uVM, uVP2; uniform vec4 uMauA[14], uMauV[14], uTr[14], uKh[14]; // uMauA: màu áo choàng, w: kiểu viền; uMauV: màu viền, w: cháy; uTr: sáng viền chọn, mờ, xám, màu viền sáng
` + SANG + SANG_DONG + `
// thổ cẩm dệt tay: các dải hoa văn chạy theo mép áo, lấy từ ảnh dệt sẵn (tho-cam.js). x: dọc mép (mét, mỗi mét 16 nhịp), y: 0 ở mép ngoài
uniform sampler2DArray uTc;
vec3 thoCam(vec2 u,vec3 m,vec3 nen,float kieu,out float ong){ vec4 h=texture(uTc,vec3(u.x*16.,u.y*1.5,floor(kieu+.5))); float dai=min(1.,h.b*2.),t=max(0.,h.b*2.-1.); vec3 c=mix(mix(nen,m,h.r),vec3(.82,.74,.56),h.g); c=mix(c,mix(m,vec3(.85,.76,.55),t),dai); c*=.50+.72*h.a; ong=dai*.6+h.r*.5; return c; }
// nếp gấp: vài lớp sóng lệch pha, uốn theo chiều dọc
float nep(vec2 p,float h){ float w=.9*sin(p.y*2.3+p.x*.7+h)+.5*sin(p.y*5.1+1.7+h*2.); float a=.5+.5*sin(p.x*5.3+w+h*3.),b=.5+.5*sin(p.x*9.7-w*1.3+2.1+sin(p.y*3.1+h)),c=.5+.5*sin(p.x*17.3+w*1.9+h*5.); return a*a*.46+b*b*.34+c*.20; }
void main(){ if(vH==uMinh&&(vL==1||vD>.10||distance(vP,uMat.xyz)<.16)) discard; vec3 N=normalize(vN),V=normalize(uMat.xyz-vP); bool mt=dot(N,V)>0.; if(!mt) N=-N; float ao=vK; vec3 al; float r=.86,f0=.035,sh=0.,quan=.12; vec4 A=uMauA[vH],B=uMauV[vH],T=uTr[vH]; vec3 ph=vec3(0.);
  if(vL<2){ vec2 uv=vec2(atan(vG.x,-vG.z)*.42+vG.x*.9,vG.y*1.35+vG.z*.35); vec3 m=texture(uVP2,vec3(uv*2.6,14.)).rgb; float so=texture(uVM,vec3(uv*2.6,14.)).g; float vai=texture(uNh,uv*1.3+float(vH)*.17).r; vec3 mau=vL==1?A.rgb:mix(A.rgb*.20+vec3(.030,.018,.011),vec3(.050,.030,.019),.55);
    al=mau*(.55+.70*so)*(.76+.42*vai); float mep=vX.x*.20; float rv=vL==1?.052:.038; bool vien=mep<rv&&vX.z<.98; float ong; if(vien&&mt){ vec3 c=thoCam(vec2(vX.y*10.*(vL==1?2.:1.),mep/rv*.66),B.rgb,vL==1?A.rgb*.26:vec3(.05,.028,.018),vL==1?A.w:1.,ong); al=mix(al,c*(.55+.7*so),.96); r=mix(.86,.55,ong*.6); }
    if(!mt){ al=mix(al*.42,vec3(.10,.055,.03),.35); ao*=.72; } // nếp vải: tỏa từ lòng ra đầu gối ở vạt ngồi, chảy dọc ở áo choàng
    vec2 q0=vG.xz-vec2(0.,.10); float ga=atan(q0.x,q0.y),ra=length(q0); vec2 nu=vL==0?mix(vec2(vG.x*1.7+vG.z*.4,vG.y*.8),vec2(ga*.95,ra*1.5),smoothstep(.44,.30,vG.y)):vec2(atan(vG.x,-vG.z)*1.15,vG.y*.85); float ne=nep(nu,float(vH)*1.37),cn=vL==0?.021:.012;
    { vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx); vec2 nx=dFdx(nu),ny=dFdy(nu); float de=dot(dx,r1),mo=clamp(1.6-length(abs(nx)+abs(ny))*9.,0.,1.),hs=float(vH)*1.37; if(mo>0.){ vec3 gr=((nep(nu+nx,hs)-ne)*r1+(nep(nu+ny,hs)-ne)*r2)*sign(de)*cn; N=normalize(abs(de)*N-gr*mo); } } /* độ dốc nếp vải tính riêng cho từng điểm ảnh, lấy đạo hàm theo ô 2x2 thì vải bị răng cưa */ al*=.74+.40*ne; ao*=.72+.36*ne; ao=min(ao,1.);
    N=apPhap(N,vP,uv*2.6,m.xy,.75); sh=.30; quan=.22; float nep=smoothstep(.9,.35,ao); al*=1.-.28*nep; }
  else if(vL==2){ al=pow(vX.rgb,vec3(2.2))*vec3(1.05,.92,.80)*.86; float g=texture(uNh,vG.xz*9.+vG.y*7.).r; al*=.86+.28*g; r=.50; f0=.030; quan=.30; vec4 kh=uKh[vH]; if(kh.x>.01){ float lg=texture(uNh,vG.xy*vec2(14.,5.)+vG.z*8.).g; vec3 cl=kh.y>1.5?vec3(.50,.50,.52):kh.y>.5?vec3(.022,.020,.022):vec3(.17,.155,.15); al=mix(al,cl*(.45+1.1*lg),kh.x); r=mix(r,.8,kh.x); } }
  else if(vL==4){ al=vec3(.05,.042,.036); r=.28; f0=.05; }
  else { al=vX.rgb*.35; ao*=.25; r=.8; }
  if(B.w>.001){ // lửa ăn từ gấu áo lên: mép cháy mảnh và lởm chởm, sau mép là than còn đỏ lập lòe trong kẽ, trước mép là vải xém nâu
    float n=texture(uNh,vG.xy*.9+vG.z*.7).r*.50+texture(uNh,vG.xz*2.3+.3).g*.34+texture(uNh,vG.xy*7.1+vG.z*2.).r*.30, d=B.w*2.05-n*.62-vG.y*.78-.06; float c=smoothstep(-.02,.05,d), xem=smoothstep(-.34,-.01,d)*(1.-c); float mep=exp(-abs(d-.012)*46.)*(.55+.9*texture(uNh,vG.xz*9.+uMat.w*.35).r); float ke=texture(uNh,vG.xy*5.2+vG.z*3.1).r, tan=smoothstep(.60,.86,ke+.16*sin(uMat.w*2.3+vG.x*9.+vG.y*7.))*c*exp(-max(d,0.)*3.2)*step(B.w,.995);
    al=mix(al,al*vec3(.30,.17,.09),xem); al=mix(al,vec3(.013,.012,.012),c); r=mix(r,.95,c); ph+=vec3(1.,.36,.055)*mep*(6.5*step(B.w,.985))+vec3(1.,.16,.018)*tan*1.5+vec3(1.,.42,.08)*xem*xem*.10; }
  float bl=uLua.w>.01?mix(1.,bongLua(vP+N*.03),.0):1.,bh=mix(1.,bongHuong(vP+N*.05),.92); vec3 L,El,Eh; vec3 E=sangDong(vP,N,ao,bl,bh,quan,L,El,Eh); vec3 c=al*E/PI*1.9; float nv=max(dot(N,V),0.);
  if(vL==2){ float w=max(dot(-N,L)*.5+.35,0.); c+=al*vec3(1.4,.35,.12)*El*w*.05*ao; }
  // tơ vải bắt sáng ở rìa
  if(sh>0.){ float s=pow(1.-nv,3.2); vec3 tm=mix(al,vec3(.35),.25); c+=tm*sh*s*(El*max(dot(N,L)*.5+.5,0.)*.55+Eh*max(dot(N,uHuong.xyz)*.5+.5,0.)*.75+uTroi.rgb*2.2*ao); }
  float ff=f0+(1.-f0)*fre(nv)*.25; c+=(El*bl*ggx(N,V,L,r)+Eh*ggx(N,V,uHuong.xyz,r))*ff*mix(1.,ao,.6);
  if(T.x>.001){ float v=pow(1.-nv,2.4); ph+=mix(vec3(1.,.66,.26),T.w>1.5?vec3(1.,.12,.06):vec3(.35,.75,1.),step(.5,T.w))*v*T.x*2.4; }
  if(T.z>.001){ float l=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(l)*vec3(.72,.86,1.1)*.8,T.z); }
  if(T.y>.001){ float q=texture(uNh,vG.xy*1.7+vG.z*1.1).r*.7+texture(uNh,vG.zy*3.9+.4).g*.3; q=clamp((q-.22)/.56,0.,1.)*.86+.07-T.y; if(q<0.) discard; ph+=vec3(1.,.30,.05)*smoothstep(.07,0.,q)*5.*step(.01,B.w+T.y*.5); }
  o=vec4(tong(suong(c+ph,vP)),1.); }`;
// ───────── mặt nạ
export const MN_V = DAU + CHUNG + XUONG + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec2 aU; uniform mat4 uM; out vec3 vP, vN, vG; out vec2 vU; out float vK;
void main(){ vec3 g=aP.xyz*.4; vec4 p=uM*vec4(g,1.); vP=p.xyz; vN=mat3(uM)*aN.xyz; vG=g; vU=aU; vK=fract(aN.w<0.?aN.w*.498+1.:aN.w*.498); gl_Position=uVP*p; }`;
export const MN_BONG_V = DAU + CHUNG + QUANH + `
layout(location=0) in vec4 aP; uniform mat4 uM; uniform vec2 uKg; void main(){ vec4 p=uM*vec4(aP.xyz*.4,1.); gl_Position=uKg.x>.5?quanh(p.xyz,uKg.y):uVPBong*p; }`;
export const MN_F = DAU + CHUNG + `
in vec3 vP, vN, vG; in vec2 vU; in float vK; out vec4 o; uniform sampler2DArray uMn; uniform vec4 uL; uniform vec4 uTr; uniform vec3 uCh; // uL: lớp ảnh, nứt, mờ, cháy
` + SANG + SANG_DONG + `
void main(){ vec3 N=normalize(vN),V=normalize(uMat.xyz-vP); if(dot(N,V)<0.) N=-N; vec3 al=texture(uMn,vec3(vU.x,1.-vU.y,uL.x)).rgb*.86; float n=texture(uNh,vU*7.+uL.x*.13).r,n2=texture(uNh,vU*19.).g; float mx=max(al.r,max(al.g,al.b)),mn=min(al.r,min(al.g,al.b)),sa=(mx-mn)/max(mx,.01); float kim=smoothstep(.50,.70,sa)*smoothstep(.36,.46,al.r)*smoothstep(.16,.26,al.g)*smoothstep(.26,.14,al.b)*smoothstep(.40,.52,al.g/max(al.r,.01))*smoothstep(.86,.74,al.g/max(al.r,.01));
  vec2 gu=vec2(texture(uNh,vU*5.+.5).b-.5,texture(uNh,vU*5.).a-.5); N=apPhap(N,vP,vU*5.,gu*.5+.5,.45); float r=mix(.40,.30,kim)+.22*(n-.4)+.10*(1.-smoothstep(.02,.2,mx)); r=clamp(r,.20,.8); float ao=vK; vec3 ph=vec3(0.);
  if(uL.y>.001){ float v=abs(texture(uNh,vG.xy*2.1+.3).r-.5)*2.; v=min(v,abs(texture(uNh,vG.yx*2.7+.1).g-.5)*2.4); float k=smoothstep(.05*uL.y,.0,v); al*=1.-.92*k; ph+=vec3(1.,.55,.12)*k*uCh.x*2.; }
  if(uL.w>.001){ float q=texture(uNh,vG.xy*2.1).r*.62+texture(uNh,vG.xy*8.3+.4).r*.42,dc=uL.w*1.55-q-.10; float c=smoothstep(-.02,.06,dc),vm=exp(-abs(dc)*40.)*(.6+.8*texture(uNh,vG.yx*11.+uMat.w*.3).g); al=mix(al,al*vec3(.32,.18,.10),smoothstep(-.3,0.,dc)*(1.-c)); al=mix(al,vec3(.013,.012,.012),c); ph+=vec3(1.,.36,.055)*vm*5.5*step(uL.w,.985)+vec3(1.,.16,.018)*smoothstep(.62,.88,texture(uNh,vG.xy*6.1).g+.15*sin(uMat.w*2.6+vG.x*21.))*c*exp(-max(dc,0.)*3.)*1.3*step(uL.w,.995); }
  float bh=mix(1.,bongHuong(vP+N*.05),.9); vec3 L,El,Eh; vec3 E=sangDong(vP,N,ao,1.,bh,.10,L,El,Eh); float nv=max(dot(N,V),0.); vec3 c=al*E/PI*1.9*(1.-.75*kim); vec3 F0=mix(vec3(.045),al*1.25+.04,kim);
  vec3 F=F0+(1.-F0)*fre(nv)*.55*(1.-r); c+=(El*ggx(N,V,L,r)+Eh*ggx(N,V,uHuong.xyz,r))*F*mix(1.,ao,.5); c+=(El*ggx(N,V,L,.17)*.6+Eh*ggx(N,V,uHuong.xyz,.17)*.5)*(.035+.5*fre(nv))*(.55+.45*n2); // lớp dầu bóng
  vec3 R=reflect(-V,N); vec3 mt=mix(uDat.rgb,uTroi.rgb,smoothstep(-.35,.7,R.y))+uMauLua.rgb*uLua.w*.30*smoothstep(.2,1.,dot(R,L)); c+=mt*F*ao*(1.-r*.6)*1.3;
  if(uTr.x>.001){ ph+=mix(vec3(1.,.66,.26),uTr.w>1.5?vec3(1.,.12,.06):vec3(.35,.75,1.),step(.5,uTr.w))*pow(1.-nv,2.6)*uTr.x*2.; } if(uTr.z>.001){ float l=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(l)*vec3(.72,.86,1.1)*.8,uTr.z); } if(uL.z>.001){ float q=texture(uNh,vG.xy*3.1+.2).r; q=clamp((q-.22)/.56,0.,1.)*.86+.07-uL.z; if(q<0.) discard; ph+=vec3(1.,.30,.05)*smoothstep(.07,0.,q)*4.; }
  o=vec4(tong(suong(c+ph,vP)),1.); }`;
// ───────── mắt: cầu mắt và hai mí, mỗi mắt một ma trận
export const MAT_V = DAU + CHUNG + `
layout(location=0) in vec3 aP; uniform mat4 uM; uniform vec4 uQ; out vec3 vP, vN, vG; flat out int vI; // uQ: liếc ngang, liếc dọc, khép mí 0..1, kiểu mí (0 cầu mắt, 1 mí trên, 2 mí dưới)
void main(){ vec3 g=aP,n=aP; vI=int(uQ.w+.5); if(vI==0){ float a=uQ.x,b=uQ.y; g=vec3(g.x,g.y*cos(b)-g.z*sin(b),g.y*sin(b)+g.z*cos(b)); g=vec3(g.x*cos(a)+g.z*sin(a),g.y,-g.x*sin(a)+g.z*cos(a)); n=g; } else { // mí là nửa vỏ cầu, xoay quanh trục ngang
  float s=vI==1?1.:-1.; g.y=abs(g.y)*s; float a=vI==1?mix(-1.02,.12,uQ.z):mix(.98,.16,uQ.z); g=vec3(g.x,g.y*cos(a)-g.z*sin(a),g.y*sin(a)+g.z*cos(a)); n=g; g*=1.075; } vG=vI==0?aP:g; vec4 p=uM*vec4(g*.0195,1.); vP=p.xyz; vN=normalize(mat3(uM)*n); gl_Position=uVP*p; }`;
export const MAT_F = DAU + CHUNG + `
in vec3 vP, vN, vG; flat in int vI; out vec4 o; uniform vec4 uMong; uniform vec3 uMi; uniform vec4 uTr2; // uMong: màu tròng, sáng lòe; uMi: màu mí; uTr2: mờ, tối, đồng tử dọc, xám
` + SANG + SANG_DONG + `
void main(){ if(uTr2.x>.001&&bam(gl_FragCoord.xy*.73)<uTr2.x) discard; vec3 N=normalize(vN),V=normalize(uMat.xyz-vP); vec3 al; float r; vec3 ph=vec3(0.); float ao=1.; if(vI==0){ float d=length(vG.xy)/max(vG.z*.0+1.,.1); float g=atan(vG.y,vG.x); float tr=vG.z>0.?d:2.; bool thu=uTr2.z>1.5; float mong=thu?smoothstep(.93,.84,tr):smoothstep(.56,.52,tr); float ia=.65+.55*texture(uNh,vec2(g*1.6,tr*.7)).r; float dt=uTr2.z>.5&&!thu?length(vG.xy*vec2(2.6,.95)):thu?d*.80:d; float dg=smoothstep(.235,.205,dt); vec3 mm=uMong.rgb*ia*(.55+1.1*smoothstep(.1,.5,tr)); mm*=thu?1.-.85*smoothstep(.55,.90,tr):1.-.75*smoothstep(.44,.55,tr); al=mix((thu?vec3(.05,.035,.02):vec3(.80,.74,.66))*(1.-.25*smoothstep(.55,1.,tr)),mm,mong); al=mix(al,vec3(.004),dg); al=mix(al,al*vec3(1.,.72,.62),smoothstep(.62,.95,tr)*.6); r=.10; ph=uMong.rgb*uMong.w*(mong*(1.-dg)*1.6+.05*(1.-mong)); ao=smoothstep(.95,.35,length(vG.xy))*.75+.25; }
  else { al=uMi; r=.45; ao=.75; float m=abs(vG.y); al*=mix(.45,1.,smoothstep(.0,.25,m)); }
  vec3 L,El,Eh; vec3 E=sangDong(vP,N,ao,1.,mix(1.,bongHuong(vP),.9),.2,L,El,Eh); float nv=max(dot(N,V),0.); vec3 c=al*E/PI*1.9; float ff=.04+.6*fre(nv); if(vI==0){ c+=(El*ggx(N,V,L,.09)*.55+Eh*ggx(N,V,uHuong.xyz,.09)*.35)*(.045+.4*fre(nv)); vec3 h=normalize(L+V); c+=El*pow(max(dot(N,h),0.),700.)*.35; } else c+=(El*ggx(N,V,L,r)+Eh*ggx(N,V,uHuong.xyz,r))*ff;
  if(uTr2.w>.001){ float l=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(l)*vec3(.72,.86,1.1)*.8,uTr2.w); } o=vec4(tong(suong(c+ph,vP)),1.); }`;
