// Khung cuối: phóng đúng điểm ảnh màn hình, làm nét, quầng sáng, tối góc, mí mắt nhắm mở, ám đỏ, mất màu.
export const NHOE_F = `in vec2 vU; out vec4 o; uniform sampler2D uA,uB; uniform vec4 uK;
void main(){ vec2 t=uK.xy; vec3 c; if(uK.z<1.5){ c=texture(uA,vU).rgb*.5; for(int i=0;i<4;i++){ vec2 d=vec2(i&1,i>>1)*2.-1.; c+=texture(uA,vU+d*t).rgb*.125; } if(uK.z<.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uK.w,1.,l)*.9+.10*l*l; } }
  else { c=texture(uA,vU).rgb*.25; for(int i=0;i<4;i++){ vec2 d=vec2(i&1,i>>1)*2.-1.; c+=texture(uA,vU+d*t).rgb*.1875; } c=c*uK.w+texture(uB,vU).rgb; } o=vec4(c,1.); }`;
export const CUOI_F = `in vec2 vU; out vec4 o; uniform sampler2D uA,uB; uniform vec4 uC,uG,uMi; uniform vec2 uK; uniform float uTi; // uC: 1/rộng, 1/cao, độ nét, quầng sáng; uG: tối góc, giờ, hạt mịn, nhòe; uMi: mí mắt khép 0..1, loại, ám đỏ, mất màu
float hat(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 lay(vec2 p){ return texture(uA,clamp(p,vec2(.5),uK-.5)*uC.xy).rgb; }
// khung vẽ thưa hơn màn hình: nội suy bậc ba qua các điểm đã vẽ rồi kẹp trong bốn điểm gần nhất, mép vẫn sắc mà không sinh viền
vec3 noi(vec2 p){ vec2 c=floor(p-.5)+.5,f=p-c,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),d=f*(.5+f*(2.-1.5*f)),e=f*f*(-.5+.5*f),m=b+d,x=c-1.,y=c+d/m,z=c+2.;
  float k1=m.x*a.y,k2=a.x*m.y,k3=m.x*m.y,k4=e.x*m.y,k5=m.x*e.y; vec3 r=(lay(vec2(y.x,x.y))*k1+lay(vec2(x.x,y.y))*k2+lay(y)*k3+lay(vec2(z.x,y.y))*k4+lay(vec2(y.x,z.y))*k5)/(k1+k2+k3+k4+k5);
  ivec2 i=ivec2(c),h=ivec2(uK)-1; vec3 g=texelFetch(uA,clamp(i,ivec2(0),h),0).rgb,l=texelFetch(uA,clamp(i+ivec2(1,0),ivec2(0),h),0).rgb,n=texelFetch(uA,clamp(i+ivec2(0,1),ivec2(0),h),0).rgb,q=texelFetch(uA,clamp(i+1,ivec2(0),h),0).rgb; return clamp(r,min(min(g,l),min(n,q)),max(max(g,l),max(n,q))); }
void main(){ vec2 p=vU*uK; vec3 c; if(uTi>1.03){ vec2 h=vec2(uTi*.27); c=(lay(p+h)+lay(p-h)+lay(p+vec2(h.x,-h.y))+lay(p+vec2(-h.x,h.y)))*.25; } else c=uTi>.985?lay(p):noi(p);
  float k=max(uTi,1.); vec3 a=lay(p+vec2(k,0.)),b=lay(p-vec2(k,0.)),d=lay(p+vec2(0.,k)),e=lay(p-vec2(0.,k)),mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e))),w=-sqrt(clamp(min(mn,1.-mx)/max(mx,1e-3),0.,1.))*uC.z; c=clamp((c+(a+b+d+e)*w)/(1.+4.*w),0.,1.);
  vec3 q=texture(uB,vU).rgb; if(uG.w>.01) c=mix(c,q*.55+c*.35,uG.w); c=1.-(1.-c)*(1.-clamp(q*uC.w*.42,0.,1.)); vec2 g=(vU-.5)*vec2(1.,.92); float gg=dot(g,g); c*=1.-uG.x*smoothstep(.10,.62,gg);
  if(uMi.w>.01){ float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l)*vec3(.92,.96,1.05),uMi.w); } if(uMi.z>.01){ float l=dot(c,vec3(.4,.4,.2)); c=mix(c,vec3(l*1.25+.03,l*.16,l*.12),uMi.z*(.35+.65*smoothstep(.02,.45,gg))); }
  // mí mắt: hai mép cong khép lại, mép mờ dần như nhìn qua hàng mi
  if(uMi.x>.001){ float x=(vU.x-.5)*2.; float m=uMi.x; float mo=(1.-m)*(.78-.42*x*x)+(1.-m)*.05; float tr=vU.y-.5-mo*.92+.10*m*(1.-x*x), du=.5-vU.y-mo*.72-.05*m*(1.-x*x); float s=max(tr,du); float t=smoothstep(-.16*(1.-m*.6),.012,s); vec3 den=mix(vec3(.020,.007,.006),vec3(.006,.003,.004),m); den+=vec3(.05,.012,.004)*(1.-smoothstep(0.,.10,abs(s)))*(1.-m); c=mix(c*(1.-.35*t),den,t); }
  o=vec4(c+(hat(gl_FragCoord.xy+fract(uG.y)*61.)-.5)*uG.z,1.); }`;
