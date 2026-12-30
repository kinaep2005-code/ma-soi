// Phần GLSL dùng chung cho mọi vật trong cảnh: khối tham số của khung hình, ánh sáng, bóng lửa, sương, tông màu.
export const DAU = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
`;
/** Khối tham số chung (std140). Thứ tự phải khớp với CHUNG_O trong canh.js. */
export const CHUNG = `layout(std140) uniform Chung {
  mat4 uVP; mat4 uVPBong;
  vec4 uMat;    // mắt người xem; w: giờ chạy (giây)
  vec4 uLua;    // tâm ngọn lửa; w: độ mạnh
  vec4 uMauLua; // màu lửa; w: bóng vươn cao bao nhiêu
  vec4 uTrang;  // ánh trăng đã nhân màu; w: độ sáng của đèn lồng
  vec4 uMauDen; // màu đèn lồng; w: phần ngày (0 đêm, 1 ngày)
  vec4 uNgay;   // nắng sớm đã nhân màu; w: độ phơi sáng
  vec4 uTroi;   // sáng nền từ trời cho người và vật di chuyển; w: độ ướt mặt sân
  vec4 uDat;    // sáng hắt từ đất; w: gió
  vec4 uSuong;  // màu sương; w: độ dày
  vec4 uMu;     // sương là mặt đất: dày, độ cao, trôi, sương mù của Sói Sương
  vec4 uHuong;  // hướng trăng hoặc nắng; w: độ gắt của bóng
  vec4 uMauH;   // màu nguồn sáng theo hướng cho người; w: chớp sáng
};
`;
export const SANG = `
uniform sampler2DShadow uBL, uBH;
uniform sampler2D uNh;
const float PI = 3.14159265;
float bam(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// bóng của lửa: bản đồ cuộn quanh đống lửa, trục ngang là góc, trục dọc là độ dốc, càng xa càng nhòe
float bongLua(vec3 P){ vec3 d=P-uLua.xyz; float r=length(d.xz), g=atan(d.x,d.z)/(2.*PI)+.5, v=(d.y/max(r,.05)/uMauLua.w+.27)/.74; if(r<1.6||v<0.||v>1.) return 1.; float z=r/40.-.0016, k=clamp((r-3.)/14.,0.,1.); vec2 w=vec2(.0009+.0030*k,.006+.018*k); float a=bam(gl_FragCoord.xy)*6.283, s=0.; vec2 e=vec2(cos(a),sin(a));
  s+=texture(uBL,vec3(vec2(g,v)+e*w,z)); s+=texture(uBL,vec3(vec2(g,v)-e*w,z)); e=vec2(-e.y,e.x)*.62; s+=texture(uBL,vec3(vec2(g,v)+e*w,z)); s+=texture(uBL,vec3(vec2(g,v)-e*w,z)); s+=texture(uBL,vec3(g,v,z)); return s*.2; }
// bóng trăng hoặc nắng của người quanh đống lửa
float bongHuong(vec3 P){ vec4 q=uVPBong*vec4(P,1.); vec3 c=q.xyz*.5+.5; vec2 m=min(c.xy,1.-c.xy); if(min(m.x,m.y)<.01||c.z>1.) return 1.; float a=bam(gl_FragCoord.xy+17.)*6.283, s=0.; vec2 e=vec2(cos(a),sin(a))*.0020; c.z-=.0022; s+=texture(uBH,vec3(c.xy+e,c.z)); s+=texture(uBH,vec3(c.xy-e,c.z)); e=vec2(-e.y,e.x)*.6; s+=texture(uBH,vec3(c.xy+e,c.z)); s+=texture(uBH,vec3(c.xy-e,c.z)); return s*.25; }
float ggx(vec3 n,vec3 v,vec3 l,float r){ vec3 h=normalize(v+l); float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)*.125; return nl*a2/(PI*d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)+1e-4)*nl/max(nl,1e-3); }
float fre(float c){ return pow(1.-clamp(c,0.,1.),5.); }
// pháp tuyến ảnh áp lên mặt mà không cần sẵn tiếp tuyến
vec3 apPhap(vec3 N,vec3 P,vec2 uv,vec2 m,float k){ vec3 x=dFdx(P),y=dFdy(P); vec2 a=dFdx(uv),b=dFdy(uv); vec3 q=cross(y,N),w=cross(N,x),T=q*a.x+w*b.x,B=q*a.y+w*b.y; float l=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); m=(m*2.-1.)*k; return normalize(N+(T*m.x+B*m.y)*l); }
// lửa yếu dần theo quãng đường, thoải hơn đời thật một chút để ánh lửa chạm tới mái đình
float xaLua(float d2){ return 27.9/(d2+2.6)*(1.+.135*sqrt(d2)); }
// sáng lửa tới một điểm: x tỉ lệ khuất đã nướng
vec3 lua(vec3 P,vec3 N,float ti,float bong,out vec3 L){ L=uLua.xyz-P; float d2=dot(L,L); L*=inversesqrt(max(d2,1e-4)); return uMauLua.rgb*(uLua.w*ti*bong*xaLua(d2)*(.25+.75*max(dot(N,L),0.))); }
// sương: tan dần theo quãng đường, là là mặt đất, và quầng sáng của lửa trong hơi ẩm
vec3 suong(vec3 c,vec3 P){ vec3 v=P-uMat.xyz; float t=length(v); vec3 d=v/max(t,1e-4); float e=uSuong.w*t*(1.+.5*uMu.w); float y0=uMat.y,y1=P.y,h=uMu.y; float dy=y1-y0; float cao=abs(dy)>.02?h*(exp(-max(y0,0.)/h)-exp(-max(y1,0.)/h))/dy:exp(-max(y1,0.)/h);
  float n=1.; if(uMu.x+uMu.w>.001){ vec2 q=(P.xz*.028+vec2(uMat.w*.006,uMat.w*.0035)); n=.35+1.3*texture(uNh,q).r*texture(uNh,q*2.3+vec2(uMat.w*.004,.3)).g*2.; } float m=1.-exp(-(e+(uMu.x+uMu.w*2.2)*cao*max(t-1.5,0.)*n)); vec3 s=uSuong.rgb;
  vec3 o=uLua.xyz-uMat.xyz; float b=dot(o,d),hh=sqrt(max(dot(o,o)-b*b,0.)+.42),g=(atan((t-b)/hh)+atan(b/hh))/hh*smoothstep(0.,5.,t); c=mix(c,s,clamp(m,0.,1.)); return c+uMauLua.rgb*(uLua.w*g*(.0105+.045*uMu.w)); }
// tông màu phim: cùng đường cong với lúc dựng trong Blender
vec3 tong(vec3 c){ c*=uNgay.w; c+=uMauH.w*vec3(1.9,1.25,.62); c=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*max(c,vec3(1e-6)); c=clamp((log2(c)+12.47393)/16.5,0.,1.); vec3 a=c*c,b=a*a; c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232; float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(1.24)); c=l+(c-l)*1.22; return clamp(mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*c,0.,1.); }
`;
