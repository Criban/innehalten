// The photograph and both animation layers use the same 1913 × 822 coordinate system.
function createBeachRenderer(photo){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
 if(!gl)return null
 const vert=`#version 300 es
precision highp float;
uniform vec4 crop;
out highp vec2 pixel;
void main(){
 vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 pixel=crop.xy+a*crop.zw;
 gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);
}`
const frag=`#version 300 es
precision highp float;
precision highp sampler2D;
in highp vec2 pixel;
uniform sampler2D photo;
uniform float time,lod;
out vec4 color;
const vec2 size=vec2(1913.,822.);
// Separable Catmull-Rom interpolation. Combine middle taps with linear filtering.
vec3 samplePhoto(vec2 p){
 if(lod>=.55)return textureLod(photo,p/size,lod).rgb;
 vec2 i=floor(p-.5)+.5,f=p-i;
 vec2 a=f*(-.5+f*(1.-.5*f)), b=1.+f*f*(-2.5+1.5*f);
 vec2 c=f*(.5+f*(2.-1.5*f)),d=.5*f*f*(f-1.),m=b+c;
 vec2 lo=(i-1.)/size,mid=(i+c/m)/size,hi=(i+2.)/size;
 #define tap(x,y) textureLod(photo,vec2(x,y),0.).rgb
 vec3 v=a.y*(a.x*tap(lo.x,lo.y)+m.x*tap(mid.x,lo.y)+d.x*tap(hi.x,lo.y))
 +m.y*(a.x*tap(lo.x,mid.y)+m.x*tap(mid.x,mid.y)+d.x*tap(hi.x,mid.y))
 +d.y*(a.x*tap(lo.x,hi.y)+m.x*tap(mid.x,hi.y)+d.x*tap(hi.x,hi.y));
 return mix(v,textureLod(photo,p/size,lod).rgb,smoothstep(.0,.55,lod));
}
float sq(float a){return a*a;}
void main(){
 float x=pixel.x,y=pixel.y,t=time;
 float shore=681.-.114*x-.000002*x*x-14.*smoothstep(1340.,1640.,x);
 float dist=shore-y;
 float left=1074.+10.*smoothstep(410.,470.,y)-85.*smoothstep(518.,562.,y);
 float right=1317.+87.*smoothstep(523.,561.,y);
 float clearPerson=1.-smoothstep(left-36.,left,x)+smoothstep(right,right+40.,x);
 float clearGrass=1.-smoothstep(535.,590.,y)*(1.-smoothstep(110.,243.,x));
 float mask=clearGrass*clearPerson*smoothstep(410.,433.,y)*smoothstep(-42.,-12.,dist)*(1.-smoothstep(1480.,1600.,x));
 vec2 p=pixel;
 float light=0.;
 if(mask>0.){
  float depth=clamp((y-410.)/(shore-410.),0.,1.2);
  float nearScale=clamp((shore-410.)/210.,.28,1.15);
  // Project wave spacing toward the horizon. Each train has its own heading and period.
  float z=log(1.+(y-410.)*.009);
  float phase=24.*z+.005*x+.000002*x*x-.94*t+.3*sin(.013*x+.23*t);
  float swell=sin(phase)+.28*sin(phase*2.-.72);
  float crossWave=sin(z*36.-.002*x-1.23*t+.6*sin(.018*x-.4*t));
  float foam=sin(.028*x+z*58.-1.68*t+.75*crossWave);
  float wash=smoothstep(.62,.95,depth);
  float arrival=.88*t-.0029*x+.18*sin(.015*x+.45*t);
  float runup=sin(arrival)+.22*sin(2.*arrival+.6)+.19*sin(.58*t+.009*x);
  float dy=mix((.65+3.3*depth)*(swell+.32*crossWave+.11*foam),10.*runup+.55*foam,wash);
  float dx=mix(.75*crossWave-1.35*cos(phase),3.7*runup,wash);
  p-=mask*nearScale*vec2(dx,dy);
  // Use continuous surface slopes for the sunset reflection.
  float slope=.54*cos(z*83.+x*.032-t*1.76+.84*foam)+.31*cos(z*133.-x*.052-t*2.15+crossWave)+.15*foam;
  float sun=exp(-sq((x-556.)/(22.+85.*depth)));
  light=mask*((.014*swell+.009*crossWave+.007*foam)*(1.-wash)
    +sun*(.085*slope+.07*sq(max(0.,slope)))*(1.-.67*wash));
 }
 // Keep breathing inside the silhouette so the horizon stays level.
 if(y>338.&&y<588.&&abs(x-1200.)<112.){
  float width=mix(52.,111.,smoothstep(347.,429.,y));
  float weight=smoothstep(338.,428.,y)*(1.-smoothstep(448.,588.,y))
              *(1.-smoothstep(width-22.,width,abs(x-1200.)));
  float breath=.5-.5*cos(time*1.04719755);
  p+=vec2((1200.-x)*.0113,2.9)*breath*weight;
 }
 color=vec4(samplePhoto(p)+light*vec3(1.,.88,.63),1.);
}`

 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 let photoSource
 function updatePhoto(image){
  if(photoSource===image.src)return
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
  gl.generateMipmap(gl.TEXTURE_2D)
  photoSource=image.src
 }
 updatePhoto(photo)
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 const time=gl.getUniformLocation(program,'time')
 const lod=gl.getUniformLocation(program,'lod')
 const crop=gl.getUniformLocation(program,'crop')
 const limit=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)
 // Keep the 2D layer above the sea for breathing and swaying grass.
 photo.after(canvas)
 canvas.hidden=true
 canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true})
 return {
  updatePhoto,
  resize(w,h,left,top,scale){
   const ratio=Math.min(devicePixelRatio,limit/Math.max(w,h))
   canvas.width=Math.round(w*ratio)
   canvas.height=Math.round(h*ratio)
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.uniform4f(crop,left,top,w/scale,h/scale)
   gl.uniform1f(lod,Math.max(0,Math.log2(w/scale/canvas.width)))
  },
  draw(t){
   if(gl.isContextLost())return false
   gl.uniform1f(time,t)
   gl.drawArrays(gl.TRIANGLES,0,3)
   canvas.hidden=false
   return true
  },
  hide(){canvas.hidden=true}
 }
}
