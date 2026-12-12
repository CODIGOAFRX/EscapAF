import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Trabajamos en luz lineal hasta la última pasada para conservar el detalle de las llamas y los vitrales.
const vertexShader = `varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
function pass(uniforms, fragmentShader) {
  return new FullScreenQuad(
    new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false }),
  )
}
const blur = `
 varying vec2 v;
 uniform sampler2D source;
 uniform vec2 stepUV;
 uniform bool extract;
 vec3 pick(vec2 uv){
  vec3 c=texture2D(source,uv).rgb;
  if(extract) c=min(c,vec3(5.))*smoothstep(.15,.95,max(c.r,max(c.g,c.b)));
  return c;
 }
 void main(){
  vec3 sum=pick(v)*.202;
  for(int j=1;j<=4;j++){
   float t=float(j);
   vec2 d=t*stepUV;
   sum+=(pick(v+d)+pick(v-d))*.202*exp(-t*t*.125);
  }
  gl_FragColor=vec4(sum,1.);
 }`
const grade = `
 varying vec2 v;
 uniform sampler2D source,depth,bloom;
 uniform vec2 pixel;
 uniform float nearPlane,farPlane,zoom;
 float z(vec2 uv){
  float d=texture2D(depth,uv).r;
  return nearPlane*farPlane/(farPlane-d*(farPlane-nearPlane));
 }
 vec3 pos(vec2 uv){
  return z(uv)*vec3((uv-.5)*vec2(pixel.y/pixel.x,1.)*zoom,-1.);
 }
 // Oclusión de contacto en el espacio de la cámara. Usamos el lado continuo de cada borde.
 float ambient(vec2 uv,float seed){
  vec3 p=pos(uv);
  vec3 l=p-pos(uv-vec2(pixel.x,0.)),r=pos(uv+vec2(pixel.x,0.))-p;
  vec3 d=p-pos(uv-vec2(0.,pixel.y)),u=pos(uv+vec2(0.,pixel.y))-p;
  vec3 normal=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u));
  float a=seed*6.283;
  vec2 stepDir=vec2(cos(a),sin(a));
  float radius=clamp(.42/(-p.z*pixel.y*zoom),5.,110.);
  float sum=0.;
  for(int j=0;j<12;j++){
   float t=(float(j)+.8)/12.;
   vec3 q=pos(uv+stepDir*pixel*(1.5+radius*t*t))-p;
   float len=max(length(q),.0001);
   sum+=max(0.,dot(normal,q)/len-.083)*(1.-smoothstep(.02,.53,len));
   stepDir=mat2(-.737,.676,-.676,-.737)*stepDir;
  }
  return exp(-sum*.255);
 }
 vec3 film(vec3 x){
   x=max(x,vec3(.0));
   return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 }
 void main(){
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 c=texture2D(source,v).rgb;
  vec3 a=texture2D(source,v+pixel*vec2(.55,.55)).rgb;
  vec3 b=texture2D(source,v+pixel*vec2(-.55,.55)).rgb;
  vec3 d=texture2D(source,v+pixel*vec2(.55,-.55)).rgb;
  vec3 e=texture2D(source,v-pixel*.55).rgb;
  float edge=smoothstep(.04,.48,length(a-e)+length(b-d));
  c=mix(c,(a+b+d+e)*.25,.4*edge);
  vec3 soft=texture2D(bloom,v).rgb;
  float occ=ambient(v,seed);
  c=c*occ+soft*.32;
  c=film(c*1.41);
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(l),c,.87);
  c*=mix(vec3(.79,.96,1.08),vec3(1.05,1.,.92),smoothstep(.013,.58,l));
  c+=vec3(.003,.006,.009)*(1.-l);
  c*=1.-.33*dot(v-.5,v-.5);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(seed-.5)*.014;
 }`
export class Optics {
  constructor(renderer, camera) {
    this.r = renderer
    this.cam = camera
    const hdr = renderer.extensions.has('EXT_color_buffer_float')
    const type = hdr ? T.HalfFloatType : T.UnsignedByteType
    this.frame = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1), type })
    this.a = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, type })
    this.b = this.a.clone()
    this.mirror = new T.WebGLRenderTarget(1, 1, { type })
    this.reflected = camera.clone()
    this.projection = new T.Matrix4()
    this.blur = pass(
      { source: { value: null }, stepUV: { value: new T.Vector2() }, extract: { value: true } },
      blur,
    )
    this.finish = pass(
      {
        source: { value: this.frame.texture },
        bloom: { value: this.b.texture },
        depth: { value: this.frame.depthTexture },
        nearPlane: { value: camera.near },
        farPlane: { value: camera.far },
        zoom: { value: 1 },
        pixel: { value: new T.Vector2() },
      },
      grade,
    )
  }
  resize() {
    const { x: w, y: h } = this.r.getDrawingBufferSize(new T.Vector2())
    this.frame.setSize(w, h)
    this.a.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    this.b.setSize(this.a.width, this.a.height)
    this.mirror.setSize(Math.ceil(w * 0.39), Math.ceil(h * 0.39))
    this.finish.material.uniforms.pixel.value.set(1 / w, 1 / h)
    this.finish.material.uniforms.zoom.value = 2 * Math.tan((this.cam.fov * Math.PI) / 360)
  }
  wetStone(m) {
    // El reflejo se proyecta en coordenadas del mundo. El relieve y la rugosidad lo rompen entre las losas.
    m.onBeforeCompile = (shader) => {
      shader.uniforms.reflection = { value: this.mirror.texture }
      shader.uniforms.reflectedVP = { value: this.projection }
      shader.vertexShader =
        'varying vec4 reflectedPos;uniform mat4 reflectedVP;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
 reflectedPos=reflectedVP*modelMatrix*vec4(transformed,1.);`,
        )
      shader.fragmentShader =
        'varying vec4 reflectedPos;uniform sampler2D reflection;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 vec2 projected=.5+.5*reflectedPos.xy/max(.001,reflectedPos.w);
 vec3 grain=texture2D(normalMap,vNormalMapUv).rgb-.5;
 float wet=clamp(1.35-texture2D(roughnessMap,vRoughnessMapUv).g*1.3,0.,1.);
 vec2 rippled=projected+grain.xy*vec2(.12,.26);
 vec3 mirrorLight=texture2D(reflection,rippled).rgb;
 float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
 outgoingLight+=min(mirrorLight,vec3(2.6))*(.045+.52*fresnel)*wet*step(.0,reflectedPos.w);
 #include <opaque_fragment>`,
        )
    }
  }
  render(scene, floor, quality) {
    const { r, cam, reflected: c, frame, a, b, mirror } = this
    if (floor && (quality > 0.68 || !this.skipReflection)) {
      c.copy(cam)
      c.position.y *= -1
      c.rotation.x *= -1
      c.updateMatrixWorld()
      this.projection.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
      floor.visible = false
      r.setRenderTarget(mirror)
      r.render(scene, c)
      floor.visible = true
      this.skipReflection = quality <= 0.68
    } else this.skipReflection = false
    r.setRenderTarget(frame)
    r.render(scene, cam)
    const u = this.blur.material.uniforms
    u.source.value = frame.texture
    u.extract.value = true
    u.stepUV.value.set(1.3 / a.width, 0)
    r.setRenderTarget(a)
    this.blur.render(r)
    u.source.value = a.texture
    u.extract.value = false
    u.stepUV.value.set(0, 1.3 / b.height)
    r.setRenderTarget(b)
    this.blur.render(r)
    r.setRenderTarget(null)
    this.finish.render(r)
  }
}
