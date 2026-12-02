import*as a from"three";import{OrbitControls as Yo}from"three/addons/controls/OrbitControls.js";var Oe=Math.PI/180,ft=(e,t,o)=>Math.min(o,Math.max(t,e)),Zo=(e,t,o)=>e+(t-e)*o,tt=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,so=e=>1-Math.pow(1-e,3),Be=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,de={get(e,t){try{let o=localStorage.getItem("car4wd."+e);return o===null?t:JSON.parse(o)}catch{return t}},set(e,t){try{localStorage.setItem("car4wd."+e,JSON.stringify(t))}catch{}}},Gt=0,ao=1,qo=2,We={line:{clear:"#ffffff",yellow:"#ffffff",black:"#e2e2dd",blackAcrylic:"#dcdcd6",brass:"#f4f4ef",steel:"#f1f1ec",alu:"#f4f4f0",motorYellow:"#ffffff",can:"#f0f0eb",capWhite:"#ffffff",tire:"#d8d8d2",rim:"#ffffff",pcbBlack:"#e6e6e1",pcbBlue:"#f3f3ef",connector:"#ffffff",header:"#d9d9d3",chip:"#cfcfc9",servo:"#f6f6f2",cell:"#ececE6",gasket:"#d6d6d0",sensorDark:"#d4d4ce",ledClear:"#ffffff",pot:"#f0f0ea",silver:"#f2f2ed",film:"#f6efe2",wireRed:"#d9d9d4",wireBlack:"#cfcfc9",ribbon:"#d6d6d0",horn:"#ffffff",ldr:"#e9e9e4"},color:{clear:"#dfeef5",yellow:"#f4c20d",black:"#26272a",blackAcrylic:"#17181a",brass:"#c9a24d",steel:"#a9afb5",alu:"#b8bec5",motorYellow:"#f6d21b",can:"#c4c8cc",capWhite:"#f1f1ee",tire:"#2a2b2e",rim:"#f5c518",pcbBlack:"#1e2023",pcbBlue:"#1f63b3",connector:"#f2efe6",header:"#1a1a1c",chip:"#2c2d30",servo:"#2b5bd0",cell:"#1d7fe0",gasket:"#202124",sensorDark:"#151517",ledClear:"#e9f4ff",pot:"#2f6fe0",silver:"#c9ced3",film:"#e9c9a0",wireRed:"#d8322a",wireBlack:"#222326",ribbon:"#8a5cc7",horn:"#f3f3f0",ldr:"#c9873a"}},St=new a.Color("#ef5a1c"),Jo=new a.Color("#ffd9c6"),Qo=new a.Color("#161616"),er=new a.Color("#fbfbf8");function Yt(e){let t=new Uint8Array(e.length*4);e.forEach((r,n)=>{let s=Math.round(r*255);t.set([s,s,s,255],n*4)});let o=new a.DataTexture(t,e.length,1,a.RGBAFormat);return o.minFilter=o.magFilter=a.NearestFilter,o.needsUpdate=!0,o}var tr={line:Yt([.8,.9,1]),color:Yt([.56,.78,.94,1])},Zt=new Map;function wt(e,t,o){let r=e+"|"+t+"|"+o,n=Zt.get(r);if(n)return n;let s=new a.Color(We[t][e]||"#ff00ff"),i=s.clone();return o==="new"&&(i=t==="line"?Jo.clone():s.clone().lerp(St,.42)),o==="flash"&&(i=t==="line"?St.clone().lerp(new a.Color("#ffffff"),.25):s.clone().lerp(St,.75)),n=new a.MeshToonMaterial({color:i,gradientMap:tr[t]}),e==="clear"&&t==="color"&&(n.transparent=!0,n.opacity=o==="base"?.32:.55,n.depthWrite=!1,n.side=a.DoubleSide),(e==="ledClear"||e==="glue")&&t==="color"&&(n.transparent=!0,n.opacity=e==="glue"?.7:.85),Zt.set(r,n),n}var or=`
varying vec3 vN;
void main() {
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,rr=`
uniform float uId;
varying vec3 vN;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  gl_FragColor = vec4(n * 0.5 + 0.5, uId);
}`,nr="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",sr=`
uniform sampler2D tColor; uniform sampler2D tId; uniform sampler2D tDepth;
uniform vec2 texel; uniform float thick; uniform float near; uniform float far;
uniform vec3 ink; uniform float inkMix;
varying vec2 vUv;
float invDepth(vec2 uv) {
  float z = texture2D(tDepth, uv).x;
  float n = z * 2.0 - 1.0;
  float lin = 2.0 * near * far / (far + near - n * (far - near));
  return 1.0 / lin;
}
void main() {
  vec2 ox = vec2(texel.x * thick, 0.0);
  vec2 oy = vec2(0.0, texel.y * thick);
  vec4 c0 = texture2D(tId, vUv);
  float idEdge = 0.0;
  float nEdge = 0.0;
  vec2 offs[8];
  offs[0] = ox; offs[1] = -ox; offs[2] = oy; offs[3] = -oy;
  offs[4] = ox + oy; offs[5] = ox - oy; offs[6] = -ox + oy; offs[7] = -ox - oy;
  vec3 n0 = c0.rgb * 2.0 - 1.0;
  for (int i = 0; i < 8; i++) {
    vec4 ci = texture2D(tId, vUv + offs[i] * (i < 4 ? 1.0 : 0.72));
    idEdge += step(0.002, abs(ci.a - c0.a));
    vec3 ni = ci.rgb * 2.0 - 1.0;
    if (ci.a > 0.0 && c0.a > 0.0) nEdge += smoothstep(0.30, 0.55, 1.0 - dot(n0, ni));
  }
  float w = invDepth(vUv);
  float lap = abs(invDepth(vUv - ox) + invDepth(vUv + ox) - 2.0 * w) + abs(invDepth(vUv - oy) + invDepth(vUv + oy) - 2.0 * w);
  float dEdge = (c0.a > 0.0) ? smoothstep(0.004, 0.012, lap / max(w, 1e-6)) : 0.0;
  float e = max(smoothstep(0.0, 3.0, idEdge), max(smoothstep(0.0, 2.5, nEdge), dEdge));
  vec4 col = texture2D(tColor, vUv);
  gl_FragColor = linearToOutputTexel(vec4(mix(col.rgb, ink, clamp(e, 0.0, 1.0) * inkMix), 1.0));
}`,ct=class{constructor(t){this.r=t,this.size=new a.Vector2(1,1),this.rtId=new a.WebGLRenderTarget(1,1,{depthBuffer:!0}),this.rtId.depthTexture=new a.DepthTexture(1,1),this.rtId.depthTexture.type=a.UnsignedIntType,this.rtColor=new a.WebGLRenderTarget(1,1,{depthBuffer:!0}),this.idMat=new a.ShaderMaterial({vertexShader:or,fragmentShader:rr,uniforms:{uId:{value:0}},side:a.DoubleSide,blending:a.NoBlending}),this.comp=new a.ShaderMaterial({vertexShader:nr,fragmentShader:sr,depthTest:!1,depthWrite:!1,uniforms:{tColor:{value:this.rtColor.texture},tId:{value:this.rtId.texture},tDepth:{value:this.rtId.depthTexture},texel:{value:new a.Vector2},thick:{value:1},near:{value:1},far:{value:1e3},ink:{value:Qo.clone()},inkMix:{value:1}}}),this.quadScene=new a.Scene,this.quadCam=new a.OrthographicCamera(-1,1,1,-1,0,1),this.quadScene.add(new a.Mesh(new a.PlaneGeometry(2,2),this.comp))}setSize(t,o,r){let n=Math.max(1,Math.floor(t*r)),s=Math.max(1,Math.floor(o*r));n===this.size.x&&s===this.size.y||(this.size.set(n,s),this.rtId.setSize(n,s),this.rtColor.setSize(n,s),this.comp.uniforms.texel.value.set(1/n,1/s),this.comp.uniforms.thick.value=Math.max(1,r*.95))}render(t,o,r={}){let n=this.r,s=n.getClearColor(new a.Color),i=n.getClearAlpha(),u=this.idMat;t.overrideMaterial=u,o.layers.set(Gt),n.setRenderTarget(this.rtId),n.setClearColor(8421631,0),n.clear(!0,!0,!0),n.render(t,o),t.overrideMaterial=null,o.layers.enableAll(),n.setRenderTarget(this.rtColor),n.setClearColor(r.background||er,1),n.clear(!0,!0,!0),n.render(t,o),this.comp.uniforms.near.value=o.near,this.comp.uniforms.far.value=o.far,this.comp.uniforms.inkMix.value=r.inkMix??1,n.setRenderTarget(r.target||null),n.render(this.quadScene,this.quadCam),n.setRenderTarget(null),n.setClearColor(s,i)}};function io(e){e.add(new a.AmbientLight(16777215,.28*Math.PI));let t=new a.DirectionalLight(16777215,.72*Math.PI);t.position.set(220,420,-260),e.add(t)}var Tt=0;function ar(e,t){return e.userData.kind=t,Tt=Tt%250+1,e.userData.pid=(Tt+2)/255,e.onBeforeRender=(o,r,n,s,i)=>{i&&i.uniforms&&i.uniforms.uId&&(i.uniforms.uId.value=e.userData.pid,i.uniformsNeedUpdate=!0)},e.layers.set(Gt),e}function K(e,t){let o=new a.Mesh(e,wt(t,"line","base"));return ar(o,t)}var Ge=new Set;function Te(e,t,o,r=0){let n={start:performance.now()+r,dur:Math.max(1,e),onUpdate:t,onDone:o,dead:!1};return Ge.add(n),n}function ir(e){let t=!1;for(let o of Ge){if(o.dead){Ge.delete(o);continue}if(e<o.start){t=!0;continue}let r=ft((e-o.start)/o.dur,0,1);o.onUpdate(r),r>=1?(Ge.delete(o),o.onDone&&o.onDone()):t=!0}return t}function lr(){for(let e of Ge)e.dead=!0;Ge.clear()}function h(e,t,o,r,n=0,s=0,i=0){let u=K(new a.BoxGeometry(e,t,o),r);return u.position.set(n,s,i),u}function m(e,t,o,r="y",n=0,s=0,i=0,u=24,w=e){let x=new a.CylinderGeometry(w,e,t,u);r==="x"&&x.rotateZ(-Math.PI/2),r==="z"&&x.rotateX(Math.PI/2);let S=K(x,o);return S.position.set(n,s,i),S}function M(...e){let t=new a.Group;return e.flat().forEach(o=>o&&t.add(o)),t}var _e=(e,t)=>new a.Vector2(e,-t);function $e(e,t,o){let r=new a.ExtrudeGeometry(e,{depth:t,bevelEnabled:!1,curveSegments:24});return r.rotateX(-Math.PI/2),K(r,o)}function ne(e,t,o,r){let n=new a.Path;return n.moveTo(e,-t),n.lineTo(o,-t),n.lineTo(o,-r),n.lineTo(e,-r),n.closePath(),n}function F(e,t,o){let r=new a.Path;return r.absarc(e,-t,o,0,Math.PI*2,!0),r}function Ft(){let o=Math.atan2(75,46),r=[];for(let s=0;s<=24;s++){let i=-o+2*o*s/24;r.push([37+88*Math.cos(i),88*Math.sin(i)])}r.push([80,75],[80,46],[4.5,46],[4.5,75],[-4.5,75],[-4.5,46],[-80,46],[-80,75]);for(let s=0;s<=24;s++){let i=Math.PI-o+2*o*s/24;r.push([-37+88*Math.cos(i),88*Math.sin(i)])}return r.push([-80,-75],[-80,-46],[-4.5,-46],[-4.5,-75],[4.5,-75],[4.5,-46],[80,-46],[80,-75]),new a.Shape(r.map(([s,i])=>_e(s,i)))}var lo=[[84,-52],[84,52],[0,-68],[0,68],[-84,-52],[-84,52]],hr=[["LF",1,-1],["RF",1,1],["LR",-1,-1],["RR",-1,1]],cr=[-13,0,13],dr=18.25,gt=3,ur=dr+gt,pr=40,fr=ur+pr,wr=fr+gt,gr={x:2},mr=wr+10,os=mr+1.6+9.8,Ze={x:97,z:0};function br(){let e=Ft();return lo.forEach(([t,o])=>e.holes.push(F(t,o,1.6))),hr.forEach(([,t,o])=>{[-5,5].forEach(r=>e.holes.push(F(t*62+r,o*21.6,1.6)))}),cr.forEach(t=>{e.holes.push(F(103,t,1.6)),e.holes.push(F(85,t,1.6))}),e.holes.push(ne(58,-16,66,16)),e.holes.push(ne(-66,-16,-58,16)),[[112,-30],[112,30],[-112,-30],[-112,30],[30,0],[-30,0],[0,-30],[0,30]].forEach(([t,o])=>e.holes.push(F(t,o,1.6))),$e(e,gt,"clear")}function yr(){let e=Ft();return lo.forEach(([t,o])=>e.holes.push(F(t,o,1.6))),e.holes.push(ne(Ze.x-7.5,-12.5,Ze.x+7.5,23)),e.holes.push(ne(50,-22,58,22)),e.holes.push(ne(-62,-22,-54,22)),Nr().forEach(([t,o])=>e.holes.push(F(t,o,1.6))),[[-88,-26],[-88,26]].forEach(([t,o])=>e.holes.push(F(t,o,1.6))),[[96,-48],[96,48]].forEach(([t,o])=>e.holes.push(F(t,o,1.6))),[[86,-35],[86,-25],[86,25],[86,35]].forEach(([t,o])=>e.holes.push(F(t,o,1.1))),[[Ze.x-12,-14],[Ze.x-12,0],[Ze.x-12,14]].forEach(([t,o])=>e.holes.push(F(t,o,1.6))),[[30,-40],[30,40],[-30,-40],[-30,40],[-110,0]].forEach(([t,o])=>e.holes.push(F(t,o,1.6))),$e(e,gt,"yellow")}function xr(){return $e(Ft(),.4,"film")}var Er={M3:{hr:2.75,hh:1.9,r:1.45},M2:{hr:1.9,hh:1.4,r:.95},M16:{hr:1.5,hh:1.1,r:.78}};function re(e,t,o=!1){let r=Er[e],n=new a.LatheGeometry([new a.Vector2(0,0),new a.Vector2(r.hr,0),new a.Vector2(r.hr,r.hh*.45),new a.Vector2(r.hr*.78,r.hh*.92),new a.Vector2(0,r.hh)],20),s=M(K(n,"steel"),m(r.r,t,"steel","y",0,-t/2,0,14)),i=r.hr*1.2;if(s.add(h(i,.3,.35,"chip",0,r.hh*.98,0),h(.35,.3,i,"chip",0,r.hh*.98,0)),o){let u=e==="M3"?.75:.5;for(let w=-1.2;w>-t+.4;w-=u){let x=K(new a.TorusGeometry(r.r,.13,4,18),"steel");x.rotation.x=Math.PI/2,x.position.y=w,s.add(x)}}return s.userData.screw={size:e,len:t},s}function ke(e){let t=e==="M3"?5.5:e==="M2"?4:3.2,o=e==="M3"?2.4:e==="M2"?1.6:1.3,r=e==="M3"?1.55:e==="M2"?1.05:.85,n=t/Math.sqrt(3),s=new a.Shape;for(let w=0;w<6;w++){let x=Math.PI/6+w*Math.PI/3;w?s.lineTo(n*Math.cos(x),n*Math.sin(x)):s.moveTo(n*Math.cos(x),n*Math.sin(x))}s.closePath();let i=new a.Path;i.absarc(0,0,r,0,Math.PI*2,!0),s.holes.push(i);let u=new a.ExtrudeGeometry(s,{depth:o,bevelEnabled:!1,curveSegments:16});return u.rotateX(-Math.PI/2),M(K(u,"steel"))}function vr(e=3){let t=new a.Shape;t.absarc(0,0,3,0,Math.PI*2,!1);let o=new a.Path;o.absarc(0,0,1.65,0,Math.PI*2,!0),t.holes.push(o);let r=new a.ExtrudeGeometry(t,{depth:e,bevelEnabled:!1,curveSegments:20});return r.rotateX(-Math.PI/2),M(K(r,"gasket"))}function dt(e){let t=5/Math.sqrt(3);return M(m(t,e,"brass","y",0,e/2,0,6))}function ho(){return M(h(16,22.5,8,"alu",0,0,0),m(1.6,8.2,"chip","z",0,7.5,0,12),m(1.6,8.2,"chip","z",0,-7.5,0,12))}function co(){let e=new a.Group;e.add(h(37,22.5,18.8,"motorYellow",7.5,0,0)),e.add(h(6,7,3,"motorYellow",-14,0,0));let t=m(10,23,"can","x",37.5,0,0,28);return t.scale.z=.8,e.add(t),e.add(m(8.5,4,"capWhite","x",51,0,0,24)),e.add(m(3,1.6,"capWhite","x",53.8,0,0,16)),e.add(h(1.2,3,1.6,"steel",53.6,6.2,0),h(1.2,3,1.6,"steel",53.6,-6.2,0)),e.add(m(2.7,36,"capWhite","z",0,0,0,16)),e}function kr(e=!0){let t=co(),o={motor:t,block:null,screws:[],nuts:[]};if(e){let r=ho();r.position.set(20,0,-9.4-4),t.add(r),o.block=r,[7.5,-7.5].forEach(n=>{let s=re("M3",30);s.rotation.x=Math.PI/2,s.position.set(20,n,9.4+.01),t.add(s),o.screws.push(s);let i=ke("M3");i.rotation.x=-Math.PI/2,i.position.set(20,n,-17.4),t.add(i),o.nuts.push(i)})}return o}function uo(){let e=[[22.5,-12],[28.5,-13],[31.4,-11.6],[32.5,-8],[32.5,8],[31.4,11.6],[28.5,13],[22.5,12]].map(([s,i])=>new a.Vector2(s,i));e.push(new a.Vector2(22.5,-12));let t=new a.LatheGeometry(e,56);t.rotateX(Math.PI/2);let o=M(K(t,"tire")),r=[[22.6,-10],[19.5,-10],[19.5,9],[22.6,9]].map(([s,i])=>new a.Vector2(s,i));r.push(new a.Vector2(22.6,-10));let n=new a.LatheGeometry(r,48);n.rotateX(Math.PI/2),o.add(K(n,"rim")),o.add(m(6.5,14,"rim","z",0,0,0,24));for(let s=0;s<5;s++){let i=s*(Math.PI*2/5),u=h(14,5.2,3,"rim",0,0,5.5);u.position.set(Math.cos(i)*12.8,Math.sin(i)*12.8,5.5),u.rotation.z=i,o.add(u)}return o.add(h(4,1.6,.4,"chip",0,0,7.05)),o}function mt(e,t="steel",o=6,r="x"){let n=new a.Group;for(let s=0;s<e;s++){let i=(s-(e-1)/2)*2.54,u=r==="x"?h(o,.64,.64,t,0,0,i):h(.64,o,.64,t,i,0,0);n.add(u)}return n}function Sr(){let e=M(h(42,1.6,10.5,"pcbBlack"));e.add(h(10,6.5,5.8,"sensorDark",15.5,-4.05,0)),e.add(m(2.4,2,"ledClear","y",13,-8.3,-1.4,14),m(2.4,2,"sensorDark","y",18,-8.3,1.4,14)),e.add(h(6.5,4.5,6.5,"pot",-1,-3.05,0),m(1.6,1,"pot","y",-1,-5.8,0,12)),e.add(h(5,1.6,4,"chip",-10,-1.6,0)),e.add(h(2.5,2.5,7.6,"header",-19.6,-1.6,0));let t=mt(3,"steel",6.5,"x");return t.position.set(-24,-1.6,0),e.add(t),e.userData.pinEnd=new a.Vector3(-27,-1.6,0),e}function Tr(){let e=M(h(31,1.6,14.5,"pcbBlue"));e.add(m(2.5,6,"ledClear","x",17.5,3.4,-3.2,16),m(2.5,6,"sensorDark","x",17.5,3.4,3.2,16)),e.add(h(6.5,4.5,6.5,"pot",4,3,0),h(1.4,1,3.2,"chip",4,5.6,0)),e.add(h(5,1.5,4,"chip",-3.5,1.55,-3)),e.add(h(2.5,2.5,7.6,"header",-13.2,2.05,0));let t=mt(3,"steel",7,"x");return t.position.set(-17.5,2.05,0),e.add(t),e.userData.pinEnd=new a.Vector3(-21,2.05,0),e}function Mr(){let e=M(h(18.5,1.6,15,"pcbBlack"));e.add(m(.3,6,"steel","y",6,3.8,-1.2,6),m(.3,6,"steel","y",6,3.8,1.2,6)),e.add(m(2.6,1.8,"ldr","y",6,7.4,0,20)),e.add(h(3,1.2,2.2,"chip",-1,1.4,3.5)),e.add(h(2.5,2.5,7.6,"header",-7.5,2.05,0));let t=mt(3,"steel",6.5,"x");return t.position.set(-11.6,2.05,0),e.add(t),e.userData.pinEnd=new a.Vector3(-15,2.05,0),e}function po(){let e=M(h(1.6,20,45,"pcbBlue"));[-13,13].forEach(o=>{e.add(m(8,12.2,"silver","x",6.9,1,o,32)),e.add(m(6.1,.6,"sensorDark","x",13.1,1,o,28))}),e.add(h(3.4,4.5,11,"silver",2.5,6.4,0)),e.add(h(2.4,2.5,10.2,"header",-2,-8.8,0));let t=mt(4,"steel",7,"y");return t.rotation.y=Math.PI/2,t.position.set(-2,-13,0),e.add(t),e.userData.pinEnd=new a.Vector3(-2,-16.5,0),e}function Ir(){let e=new a.Shape;e.moveTo(-23,0),e.lineTo(23,0),e.lineTo(23,38),e.lineTo(-23,38),e.closePath();let t=new a.Path;t.moveTo(-8,4),t.lineTo(-8,18),t.lineTo(8,18),t.lineTo(8,4),t.closePath(),e.holes.push(t),[[-19.5,34.5],[19.5,34.5],[-19.5,17.5],[19.5,17.5]].forEach(([s,i])=>{let u=new a.Path;u.absarc(s,i,1,0,Math.PI*2,!0),e.holes.push(u)});let o=new a.ExtrudeGeometry(e,{depth:3,bevelEnabled:!1,curveSegments:12});o.rotateY(Math.PI/2);let r=K(o,"blackAcrylic");r.position.set(-3,0,0);let n=h(26,3,24,"blackAcrylic",-13,1.5,0);return M(r,n)}function fo(){let e=new a.Group;e.add(h(12.2,22.7,22.8,"servo",0,-15.9+22.7/2-2.5+2.5,5.5)),e.add(h(12.2,2.5,32.3,"servo",0,-1.25,5.5)),e.add(m(5.9,4,"servo","y",0,8.8,0,24)),e.add(m(2.6,2.4,"servo","y",0,10.2,7,16)),e.add(m(2.4,3.2,"horn","y",0,12.4,0,16));let t=h(2.8,4,1.2,"ribbon",0,-12,17.5);return e.add(t),e.userData.shaftTop=14,e}function Rr(){return M(m(3.6,3.4,"horn","y",0,1.7,0,18),h(19,1.6,4.6,"horn",-8,.8,0))}function Pr(){let e=new a.Shape;e.moveTo(-17,-20),e.lineTo(17,-20),e.lineTo(17,22),e.lineTo(-17,22),e.closePath();let t=new a.Path;t.moveTo(-6.4,-6.2),t.lineTo(-6.4,17.2),t.lineTo(6.4,17.2),t.lineTo(6.4,-6.2),t.closePath(),e.holes.push(t),[[-12,-14],[-12,0],[-12,14]].forEach(([r,n])=>{let s=new a.Path;s.absarc(r,n,1.6,0,Math.PI*2,!0),e.holes.push(s)});let o=new a.ExtrudeGeometry(e,{depth:3,bevelEnabled:!1,curveSegments:12});return o.rotateX(Math.PI/2),M(K(o,"blackAcrylic"))}function wo(){let e=M(h(68.6,1.6,53.3,"pcbBlack",0,.8,0)),t=(r,n)=>[r-34.3,n-26.65],o=(r,n,s,i,u,w,x)=>{let[S,H]=t(u,w);e.add(h(r,n,s,i,S,x,H))};return o(16.2,11,12,"silver",1.8,15.5,1.6+5.5),o(13.8,11,9,"header",5.1,45.5,1.6+5.5),o(35.5,4,7.6,"chip",49,36,1.6+2),o(2.5,8.5,25.5,"header",30,2.6,1.6+4.25),o(2.5,8.5,20.3,"header",54,2.6,1.6+4.25),o(2.5,8.5,20.3,"header",37.5,50.7,1.6+4.25),o(2.5,8.5,15.2,"header",57.5,50.7,1.6+4.25),e.children.slice(-4).forEach(r=>{r.rotation.y=Math.PI/2}),o(6,3.5,6,"header",6,3.5,1.6+1.75),o(4,2,2,"ledClear",6,3.5,1.6+3.8),e}function go(){return[[13.97,50.8],[15.24,2.54],[66.04,45.72],[66.04,17.78]]}function Or(e,t,o=0){return new a.Vector3(gr.x-(t-26.65),o,e-34.3)}function Nr(){return go().map(([e,t])=>{let o=Or(e,t);return[o.x,o.z]})}var Dr={A1:{u:18.8,v:28.1,w:7.5,d:5.8,pins:2,label:"A1"},B1:{u:30.3,v:28.1,w:7.5,d:5.8,pins:2,label:"B1"},A2:{u:18.8,v:35.2,w:7.5,d:5.8,pins:2,label:"A2"},B2:{u:30.3,v:35.2,w:7.5,d:5.8,pins:2,label:"B2"},BAT:{u:12,v:44.6,w:5.8,d:7.5,pins:2,label:"BAT"},P1:{u:42,v:8.6,w:12.5,d:5.8,pins:4,label:"P1"},P3:{u:57.5,v:18.8,w:15,d:5.8,pins:5,label:"P3"},P6:{u:50,v:44.6,w:5.8,d:10,pins:3,label:"P6 \xB7 A1"},P7:{u:59.5,v:44.6,w:5.8,d:10,pins:3,label:"P7 \xB7 A2"}},Ar={D13:20,D12:22.54,D9:25.08,D8:27.62,D7:30.16,A1:32.7,A2:35.24},qt=41,Cr={D10:26.4,D11:28.94,A0:31.48,A3:34.02},Mt=51.6,Jt={u:57.5,v:8.6},st={u:26.4,v:44.6},Qt={u:40.6,v:44.6};function Lr(){let e=M(h(68.6,1.6,53.3,"pcbBlack",0,.8,0)),t=(n,s)=>[n-34.3,s-26.65],o=(n,s,i,u,w,x,S)=>{let[H,V]=t(w,x),$=h(n,s,i,u,H,S,V);return e.add($),$},r={ports:{}};return Object.entries(Dr).forEach(([n,s])=>{r.ports[n]=o(s.w,6,s.d,"connector",s.u,s.v,1.6+3),o(s.w-1.6,1,s.d-2,"header",s.u,s.v,1.6+6.2)}),e.userData.refs=r,Object.values(Ar).forEach(n=>{for(let s=0;s<3;s++)o(.64,6,.64,"steel",qt+s*2.54,n,1.6+3+2.5)}),o(7.8,2.5,18.3,"header",qt+2.54,27.62,1.6+1.25),Object.values(Cr).forEach(n=>{for(let s=0;s<4;s++)o(.64,6,.64,"steel",Mt+s*2.54+(s===3?2.5:0),n,1.6+5.5)}),o(7.8,2.5,10.4,"header",Mt+2.54,30.2,1.6+1.25),o(2.6,2.5,10.4,"header",Mt+10.1,30.2,1.6+1.25),o(10.2,8.5,2.5,"header",Jt.u,Jt.v,1.6+4.25),o(8.5,1.4,6.6,"chip",24.4,16.5,1.6+.7),r.pwrBody=o(6.4,3.2,6.4,"connector",st.u,st.v,1.6+1.6),r.pwr=o(2.6,2.6,2.6,"pot",st.u,st.v-1.2,1.6+4.4),r.irr=o(5.6,4.6,4.4,"sensorDark",Qt.u,Qt.v,1.6+2.3),o(5,2.4,3,"header",6,4,1.6+1.2),e}function Hr(){let e=M(h(13,27,1.6,"pcbBlue",0,16.5,0));e.add(h(7,6,1.2,"chip",0,11,1.4),h(9,4,.8,"silver",0,21,1.2));for(let t=0;t<4;t++)e.add(h(.64,6,.64,"steel",(t-1.5)*2.54,1,0));return e}function Vt(e=!1){let t=new a.Group;return t.add(h(41,2,77,"black",0,1,0)),t.add(h(2,13,77,"black",-19.5,6.5,0),h(2,13,77,"black",19.5,6.5,0)),t.add(h(41,20,3,"black",0,10,-37),h(41,20,3,"black",0,10,37)),t.add(h(2,9,70,"black",0,6.5,0)),e&&[-9.6,9.6].forEach(o=>{t.add(m(9.2,65,"cell","z",o,11.2,0,28)),t.add(m(3.2,1.6,"silver","z",o,11.2,33.2,16))}),t}function _r(){let e=new a.Group;return[-9.6,9.6].forEach(t=>{e.add(m(9.2,65,"cell","z",t,11.2,0,28)),e.add(m(3.2,1.6,"silver","z",t,11.2,33.2,16))}),e}function Ur(e,t,o={}){let r=new a.CatmullRomCurve3(e.map(w=>w.clone()),!1,"centripetal",.5),n=t.length,s=o.r||.75,i=new a.Group,u=r.computeFrenetFrames(160,!1);if(t.forEach((w,x)=>{let S=(x-(n-1)/2)*s*2.05,H=[];for(let $=0;$<=160;$++){let _=$/160,B=r.getPointAt(_),ie=u.binormals[$].clone().multiplyScalar(S);H.push(B.add(ie))}let V=new a.CatmullRomCurve3(H);i.add(K(new a.TubeGeometry(V,120,s,8,!1),w))}),o.endA){let w=h(...o.endA.size,o.endA.kind);w.position.copy(e[0]),i.add(w)}if(o.endB){let w=h(...o.endB.size,o.endB.kind);w.position.copy(e[e.length-1]),i.add(w)}return i}Object.assign(We.line,{redPcb:"#f2f2ed",heatsink:"#dadad4",glue:"#fbfbf7",wireGray:"#d5d5cf",wireMagenta:"#d0d0ca",shieldBlue:"#f3f3ef",yellowHdr:"#ffffff",potWhite:"#ffffff",tape:"#4a4a47"});Object.assign(We.color,{redPcb:"#c62a2f",heatsink:"#202124",glue:"#eef2ee",wireGray:"#8d9196",wireMagenta:"#c2399b",shieldBlue:"#1d5aa6",yellowHdr:"#f3cf1d",potWhite:"#f2f2ee",tape:"#151517"});var ue={BOT_Y:18.25,T:3,PILLAR:30,shaftX:60,motorZ:40,wheelZ:65.4,STANDOFFS:[[100,-50],[100,50],[0,-56],[0,56],[-100,-50],[-100,50]],L298:{x:-20,z:0},UNO:{x:52},SERVO:{x:108},HOLDER:{x:-88}};ue.BOT_TOP=ue.BOT_Y+ue.T;ue.TOP_Y=ue.BOT_TOP+ue.PILLAR;ue.TOP_TOP=ue.TOP_Y+ue.T;function Br(){let e=[],t=(o,r,n,s)=>{for(let i=s?1:0;i<=14;i++){let u=r+(n-r)*i/14;e.push([o+30.5*Math.cos(u),75*Math.sin(u)])}};return t(97,0,Math.PI/2),e.push([94,75],[94,52],[26,52],[26,62],[-26,62],[-26,52],[-94,52],[-94,75]),t(-97,Math.PI/2,Math.PI),t(-97,Math.PI,1.5*Math.PI,!0),e.push([-94,-75],[-94,-52],[-26,-52],[-26,-62],[26,-62],[26,-52],[94,-52],[94,-75]),t(97,1.5*Math.PI,2*Math.PI),e.pop(),new a.Shape(e.map(([o,r])=>_e(o,r)))}function It(e,t,o,r){let n=new a.Path;return[[-r,-o],[r,-o],[r,-r],[o,-r],[o,r],[r,r],[r,o],[-r,o],[-r,r],[-o,r],[-o,-r],[-r,-r]].forEach(([s,i],u)=>u?n.lineTo(e+s,-(t+i)):n.moveTo(e+s,-(t+i))),n.closePath(),n}function Gr(e){let t=Br();return ue.STANDOFFS.forEach(([o,r])=>t.holes.push(F(o,r,1.6))),t.holes.push(F(-112,0,8)),e?(t.holes.push(ne(90.5,-6.6,114.5,6.6)),t.holes.push(F(-4,-32,7),F(-4,32,7)),[[64,44],[64,-44],[-64,44],[-64,-44]].forEach(([o,r])=>t.holes.push(It(o,r,6,2))),t.holes.push(F(112,40,3.5),F(112,-40,3.5))):([-28,-10,10,28].forEach(o=>t.holes.push(F(121,o,1.6))),[-1,1].forEach(o=>[-1,1].forEach(r=>t.holes.push(ne(o*40-6.5,r*29.35-1.5,o*40+6.5,r*29.35+1.5)))),t.holes.push(It(64,0,9,2.5),It(-64,0,9,2.5),F(0,0,7)),t.holes.push(ne(-18,-20,18,-16),ne(-18,16,18,20))),$e(t,ue.T,"clear")}var Fr=()=>Gr(!1);function mo(e=!0){let t=e?[[-6.4,-5.5],[6.4,-5.5],[6.4,0],[8,0],[8,24.5],[-8,24.5],[-8,0],[-6.4,0]]:[[-8,0],[8,0],[8,24.5],[-8,24.5]],o=new a.Shape(t.map(([n,s])=>new a.Vector2(n,s)));[3.75,18.75].forEach(n=>{let s=new a.Path;s.absarc(0,n,1.6,0,Math.PI*2,!0),o.holes.push(s)});let r=new a.ExtrudeGeometry(o,{depth:2.5,bevelEnabled:!1,curveSegments:12});return r.translate(0,0,-1.25),M(K(r,"clear"))}var Vr={IN1:[-18.4,4.94],IN2:[-18.4,7.48],IN3:[-18.4,10.02],IN4:[-18.4,12.56],OUT1:[-5.01,-21.6],OUT2:[-10.09,-21.6],OUT4:[-3.91,21.6],OUT3:[-8.99,21.6],"12V":[-21.6,-12.73],GND:[-21.6,-7.65],"5V":[-21.6,-2.57]};function bo(){let e=M(h(43,1.6,43,"redPcb",0,.8,0));[[-18.4,-18.4],[-18.4,18.4],[18.4,-18.4],[18.4,18.4]].forEach(([r,n])=>e.add(m(1.6,1.7,"chip","y",r,.8,n,12))),e.add(h(4.5,20,19.5,"chip",5.5,11.6,0)),e.add(h(2,25,23,"heatsink",8.75,14.1,0));for(let r=0;r<6;r++)e.add(h(11.5,25,1.3,"heatsink",15.5,14.1,-10.85+r*4.34));let t=(r,n,s,i,u)=>{let w=r*5.08;e.add(i?h(w,10,8,"pot",n,6.6,s):h(8,10,w,"pot",n,6.6,s));for(let x=0;x<r;x++){let S=(x-(r-1)/2)*5.08,H=i?n+S:n,V=i?s:s+S;e.add(m(1.7,.6,"steel","y",H,11.9,V,14)),e.add(i?h(3.2,3.2,.4,"chip",H,5.6,s+u*4.05):h(.4,3.2,3.2,"chip",n+u*4.05,5.6,V))}};t(2,-7.55,-17.5,!0,-1),t(2,-6.45,17.5,!0,1),t(3,-17.5,-7.65,!1,-1),e.add(h(2.5,2.5,15.5,"header",-18.4,2.85,8.75)),[2.4,15.1].forEach(r=>e.add(h(2.5,2.5,2.5,"header",-15.9,2.85,r))),[2.4,4.94,7.48,10.02,12.56,15.1].forEach(r=>e.add(h(.64,6,.64,"steel",-18.4,7.1,r))),[2.4,15.1].forEach(r=>e.add(h(.64,6,.64,"steel",-15.9,7.1,r))),e.add(h(2.5,2.5,5,"header",-9,2.85,-7.3));let o=[h(5,6,2.6,"header",-17.15,7.6,2.4),h(5,6,2.6,"header",-17.15,7.6,15.1),h(2.6,6,5,"header",-9,7.6,-7.3)];return o.forEach(r=>e.add(r)),e.userData.caps=o,e.add(m(3.15,11,"chip","y",-12.3,7.1,7.8,18),m(3.15,11,"chip","y",-3.8,7.1,-5.4,18)),e.add(h(6.5,2.3,6,"chip",-3.8,2.75,7.3),h(2,1,1.2,"ledClear",-12,2.1,-14.5)),[13,9.3,5.6,1.9].forEach(r=>[-1,1].forEach(n=>e.add(h(2.4,1.6,4,"chip",r,2.4,n*17.7)))),e}function yo(){let e=M(h(76,1.5,60,"clear",0,.75,0));e.add(h(76,6,1.5,"clear",0,4.5,-29.25),h(76,6,1.5,"clear",0,4.5,29.25)),e.add(h(1.5,6,57,"clear",37.25,4.5,0),h(1.5,2,57,"clear",-37.25,2.5,0)),go().forEach(([o,r])=>e.add(m(2.4,3,"clear","y",o-34.3,3,r-26.65,14)));let t=wo();return t.position.y=4.5,e.add(t),e}function xo(){let e=M(h(13,11,8.5,"black",0,-5.5,0),h(15,2,10.5,"black",0,1,0)),t=h(11,3,7,"black",0,3.4,0);return t.rotation.z=-.2,e.add(t),t.add(h(1.2,.3,3,"capWhite",-3,1.55,0)),e.add(h(.8,5,3,"steel",-3,-13,0),h(.8,5,3,"steel",3,-13,0)),e.userData.rocker=t,e}function Le(e=3.2,t=1.6,o=3.2){let r=K(new a.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),"glue");return r.scale.set(e,t,o),M(r)}function Eo(){return M(m(3.6,3.4,"horn","y",0,1.7,0,18),h(32,1.6,4.6,"horn",0,2.6,0))}function he(e,t,o=.55,r={}){let n=new a.CatmullRomCurve3(e,!1,"centripetal",.5),s=M(K(new a.TubeGeometry(n,96,o,7,!1),t));return["a","b"].forEach(i=>{if(!r[i])return;let[u,w]=r[i],x=h(w[0],w[1],w[2],"header",u.x,u.y,u.z);i==="a"&&r.keepA&&(x.userData.keep=!0),s.add(x)}),s}function Wr(){return M(h(58,22,16,"pot",0,0,0),m(4,14,"steel","x",36,2,0,12,1.6),m(1.2,6,"steel","x",45,2,0,8,.6),h(16,44,13,"pot",-14,-30,0),h(6,18,6,"wireRed",8,-16,0),m(5.5,40,"glue","x",-48,2,0,14))}function $r(){return M(m(7,70,"black","x",-30,0,0,18),m(4.5,12,"steel","x",11,0,0,16),m(2.2,36,"steel","x",35,0,0,12),m(2.2,10,"steel","x",58,0,0,10,.4))}var E={w:68.6,h:56,rowsD:{G:17.4,V:19.8,S:22.4},rowsA:{G:31.3,V:33.7,S:36.3},blocks:[[["AREF",5],["GND",8],["D13",11],["D12",14]],[["D11",21],["D10",24],["D9",27],["D8",30]],[["D7",36.5],["D6",39.5],["D5",42.5],["D4",45.5]],[["D3",52.2],["D2",55.2],["D1",58.2],["D0",61.2]]],colA:{A0:19.6,A1:22.6,A2:25.6,A3:28.6,A4:31.6,A5:34.6},uart:{v:33,pins:[["TX",43.6],["RX",46.7],["-",49.8],["+",52.9]]},iic:{v:38.7,pins:[["SCL",43.6],["SDA",46.7],["-",49.8],["+",52.9]]},sel:[8.2,42.7],reset:[5.8,34.8],term:[6.75,50]};E.colD=Object.fromEntries(E.blocks.flat());function zr(e,t="S"){return e.startsWith("IIC")?[E.iic.pins.find(o=>o[0]===e.slice(3))[1],E.iic.v]:/^A\d$/.test(e)?[E.colA[e],E.rowsA[t]]:[E.colD[e],E.rowsD[t]]}function vo(){let e=new a.Group,t=(s,i)=>[s-34.3,i-26.65],o=(s,i,u,w,x,S,H)=>{let[V,$]=t(x,S),_=h(s,i,u,w,V,H,$);return e.add(_),_},r=(s,i)=>o(.64,6,.64,"steel",s,i,7.1);o(E.w,1.6,E.h,"shieldBlue",E.w/2,E.h/2,.8),o(48,2.5,2.5,"header",43,2.54,-1.25),o(40,2.5,2.5,"header",45,50.8,-1.25);let n=(s,i)=>{let u=s.map(x=>x[1]),w=Object.values(i);o(u[u.length-1]-u[0]+2.8,2.5,w[2]-w[0]+2.8,"header",(u[0]+u[u.length-1])/2,(w[0]+w[2])/2,2.85),u.forEach(x=>w.forEach(S=>r(x,S)))};E.blocks.forEach(s=>n(s,E.rowsD)),n(Object.entries(E.colA),E.rowsA),[E.uart,E.iic].forEach(s=>{o(12.2,2.5,2.8,"header",48.25,s.v,2.85),s.pins.forEach(([,i])=>r(i,s.v))}),o(2.8,8.5,15.4,"header",60.7,34.2,5.85),o(2.8,2.5,15.4,"header",66,33.6,2.85);for(let s=0;s<6;s++)r(66,27.3+s*2.54);o(31.5,9,9.7,"header",25.85,7.85,6.1),o(19.1,9,9.7,"header",52.65,7.85,6.1),o(6,3.5,6,"header",E.reset[0],E.reset[1],3.35);{let[s,i]=t(...E.reset);e.add(m(1.7,1.2,"chip","y",s,5.7,i,14))}o(2.6,2.5,5.2,"header",E.sel[0],E.sel[1],2.85),e.userData.selCap=o(2.8,5,5.4,"connector",E.sel[0],E.sel[1],5.6),o(9.5,10,10.5,"pot",E.term[0],E.term[1],6.6),[47.5,52.5].forEach(s=>{let[i,u]=t(E.term[0],s);e.add(m(1.7,.6,"steel","y",i,11.9,u,14))}),o(18.6,2.5,2.8,"header",27.75,53.6,2.85);for(let s=0;s<6;s++)r(19.9+s*3.14,53.6);o(12.2,2.5,2.8,"header",58.3,53.6,2.85);for(let s=0;s<4;s++)r(53.6+s*3.14,53.6);return o(1.6,.8,.8,"ledClear",18.4,45.1,2),e}function ko(){let e=M(h(61,2,62,"black",0,1,0));return[-1,1].forEach(t=>e.add(h(1.6,12,62,"black",t*29.7,6,0),h(61,12,1.6,"black",0,6,t*30.2))),[-21.75,-7.25,7.25,21.75].forEach(t=>e.add(m(7.25,50.5,"cell","z",t,9.25,0,20))),e}var ut={inZ:[-15.75,-5.25,5.25,15.75],outZ:[4.25,6.79,9.33,11.87,14.41,16.95]};function So(){let e=M(h(40,1.6,42,"redPcb",0,.8,0));return ut.inZ.forEach(t=>{e.add(h(2.5,2.5,7.6,"yellowHdr",18.5,2.85,t)),[-2.54,0,2.54].forEach(o=>e.add(h(6.5,.64,.64,"steel",23,2.85,t+o))),e.add(h(6.5,4.5,6.5,"pot",11,3.85,t),m(2.3,1,"potWhite","y",11,6.6,t,16))}),e.add(h(2.5,2.5,15.24,"yellowHdr",-18.5,2.85,10.6)),ut.outZ.forEach(t=>e.add(h(6.5,.64,.64,"steel",-23,2.85,t))),e.add(h(3.9,1.5,8.7,"chip",0,2.35,0)),[-16,-8,0,8,16].forEach(t=>e.add(h(1.6,.8,1,"ledClear",-11,2,t))),[-18.5,18.5].forEach(t=>e.add(m(1.6,1.7,"chip","y",0,.8,t,12))),e}function To(){let e=M(h(13,1.6,13,"redPcb",0,.8,0),m(1.6,1.7,"chip","y",0,.8,0,12));return e.add(h(2.5,2.5,7.6,"yellowHdr",-5.2,2.85,0)),[-2.54,0,2.54].forEach(t=>e.add(h(6.5,.64,.64,"steel",-9.7,2.85,t))),[-4.6,4.6].forEach(t=>e.add(h(1.6,.6,3.2,"chip",-1,1.9,t))),[[3.2,"sensorDark"],[-3.2,"ledClear"]].forEach(([t,o])=>{[-1.27,1.27].forEach(r=>e.add(h(3.2,.5,.5,"steel",8.1,.8,t+r),h(.5,5.1,.5,"steel",9.5,-1.75,t+r))),e.add(m(2.9,1,o,"y",9.5,-4.8,t,18),m(2.5,7.6,o,"y",9.5,-9.1,t,18))}),e}Object.assign(We.line,{pla:"#f6f6f1"});Object.assign(We.color,{pla:"#5aa469"});var d={BOT_Y:43.75,T:3,PILLAR:30,AXLE_Y:32.5,motorZ:46.975,wheelZ:72.375,bracketX:-20,STANDOFFS:[[-62,-48],[-62,48],[50,-55],[50,55]],CASTER_X:-78,SHELF_X:70,IRB_X:48,PROBE_X:95,PROBE_Z:[-27,-9,9,27],MOTOR_HOLES:[[-30,-44],[-30,44]],L298:{x:-35,z:0},UNO:{x:5},HOLDER:{x:-60},SERVO:{x:62},SWITCH:[-30,58],WIRE_HOLES:[[12,46],[-18,-46]]};d.BOT_TOP=d.BOT_Y+d.T;d.TOP_Y=d.BOT_TOP+d.PILLAR;d.TT=2.4;d.TOP_TOP=d.TOP_Y+d.TT;function jr(){let e=[],t=(r,n,s=40)=>{for(let i=0;i<=s;i++){let u=r+(n-r)*i/s;e.push([90*Math.cos(u),90*Math.sin(u)])}},o=Math.atan2(81.58,38);return t(-o,o),e.push([38,59],[-13.4,59],[-13.4,56.15],[-26.6,56.15],[-26.6,59],[-38,59]),t(Math.PI-o,Math.PI+o),e.push([-38,-59],[-26.6,-59],[-26.6,-56.15],[-13.4,-56.15],[-13.4,-59],[38,-59]),new a.Shape(e.map(([r,n])=>_e(r,n)))}function Mo(){let e=jr();return[[-78,-11],[-78,11],[70,-37],[70,37],[48,-18.5],[48,18.5],...d.STANDOFFS].forEach(([t,o])=>e.holes.push(F(t,o,1.7))),d.MOTOR_HOLES.forEach(([t,o])=>e.holes.push(F(t,o,5))),e.holes.push(ne(78,-28,84,28)),[-1,1].forEach(t=>e.holes.push(ne(-26.6,t*34.85,-13.4,t*37.85))),$e(e,d.T,"pla")}function Io(){let e=new a.Shape;return e.absarc(0,0,90,0,Math.PI*2,!1),d.STANDOFFS.forEach(([t,o])=>e.holes.push(F(t,o,1.7))),d.WIRE_HOLES.forEach(([t,o])=>e.holes.push(F(t,o,7))),[-72,-66,-60,-54].forEach(t=>e.holes.push(ne(t-1.5,-36,t+1.5,36))),e.holes.push(ne(-79.5,-35.9,-76.5,35.9),ne(-85.5,-23.31,-82.5,23.31)),[24,30,36].forEach(t=>e.holes.push(ne(t-1.5,-22,t+1.5,22))),e.holes.push(ne(44.5,-6.6,68.5,6.6)),e.holes.push(ne(d.SWITCH[0]-6.6,d.SWITCH[1]-4.4,d.SWITCH[0]+6.6,d.SWITCH[1]+4.4)),$e(e,d.TT,"pla")}function Ro(e=!0){let t=M(h(16,3,32,"pla",0,-1.5,0),m(7.5,21.75,"pla","y",0,-13.875,0,32),m(10.5,3,"pla","y",0,-26.25,0,32,7.5),m(10.5,11,"pla","y",0,-33.25,0,32));return[0,Math.PI/2].forEach(o=>{let r=h(22,8,1.5,"chip",0,-34.75,0);r.rotation.y=o,t.add(r)}),e&&t.add(Po()),t}function Po(){let e=K(new a.SphereGeometry(8,28,18),"steel");return e.position.set(0,-35.75,0),e}function Oo(){let e=new a.Shape([_e(63,-44),_e(101.5,-44),_e(101.5,44),_e(63,44)]);d.PROBE_Z.forEach(r=>e.holes.push(F(d.PROBE_X,r,1.7)));let t=$e(e,3,"pla");t.position.y=18;let o=M(t);return[-1,1].forEach(r=>{o.add(h(14,22.75,12,"pla",70,32.375,r*38));let n=new a.Shape([new a.Vector2(77,21),new a.Vector2(101.5,21),new a.Vector2(101.5,24),new a.Vector2(77,43.75)]),s=new a.ExtrudeGeometry(n,{depth:4,bevelEnabled:!1});s.translate(0,0,r>0?40:-44),o.add(K(s,"pla")),o.add(h(5.8,2.8,8.4,"chip",70,38.35,r*36.1))}),o}function No(){return M(m(4,5,"pla","y",0,2.5,0,24))}var Xr=new a.Group,Kr=new a.Group;Xr.add(Kr);var Ye=[],fe={ports:{},shield:null};function g(e,t,o,r={}){t.add(e);let n={obj:e,step:o,from:r.from?new a.Vector3(...r.from):null,delay:r.delay||0,dur:r.dur||950,spin:!!r.spin,hw:r.hw||null,hold:r.hold||null,hide:r.hide||null,only:!!r.only,anim:r.anim||null,grow:!!r.grow,pop:!!r.pop,holdDelay:r.holdDelay,noPreview:!!r.noPreview,plain:!!r.plain,final:{pos:e.position.clone(),quat:e.quaternion.clone(),scale:e.scale.clone()}};if(n.from&&r.guide!==!1){let s=n.final.pos.clone().add(n.from),i=n.final.pos.clone(),u=new a.BufferGeometry().setFromPoints([s,i]),w=new a.Line(u,new a.LineDashedMaterial({color:1447446,dashSize:2.6,gapSize:2.2,depthWrite:!1,transparent:!0,opacity:.85}));w.computeLineDistances(),w.layers.set(ao),w.visible=!1,w.renderOrder=5,t.add(w),n.guide=w}return Ye.push(n),n}var P=(e,t,o,r,n=0,s=0,i=0)=>(e.position.set(t,o,r),e.rotation.set(n,s,i),e);var Yr=new a.Group,Zr=new a.Group;Yr.add(Zr);var rs=ue.TOP_TOP+1+17.1+10.1;var ze=e=>[l(e.x,e.y+1,e.z),[2.6,14,2.6]];var D=new a.Group,G=new a.Group;D.add(G);var Do=d.TOP_TOP+1+17.1+10.1;function Pe(e,t="S"){let[o,r]=zr(e,t);return new a.Vector3(d.UNO.x+(r-26.65),Do,34.3-o)}function je(e){let[t,o]=Vr[e];return new a.Vector3(d.L298.x+t,d.BOT_TOP+1.5+(/^IN/.test(e)?10.1:5.6),d.L298.z+o)}function qr(){let e=fe;e.motors={};let{BOT_Y:t,BOT_TOP:o,TOP_Y:r,TOP_TOP:n}=d;g(P(Mo(),0,t,0),D,"r-brackets",{hw:"r2bottom"}),[["L",-1,[0,Math.PI,0]],["R",1,[0,0,Math.PI]]].forEach(([p,f,k],v)=>{let T=new a.Group;T.position.set(0,d.AXLE_Y,f*d.motorZ);let R=co();R.rotation.set(...k),T.add(R),g(T,D,"r-brackets",{from:[0,-50,0],delay:v*140,hold:{offset:[0,-38,0],until:"r-motors"},holdDelay:v*160,hw:"motor",guide:!1});let N=d.bracketX,C=v*140;[-1,1].forEach((L,W)=>g(P(mo(!0),N,11.25,f*L*10.625,0,0,Math.PI),T,"r-brackets",{from:[0,0,f*L*24],delay:450+C+W*120,hw:"tbracket",guide:!1})),[-7.5,7.5].forEach((L,W)=>{g(P(re("M3",30),N,L,f*11.9,f*Math.PI/2),T,"r-brackets",{from:[0,0,f*34],delay:900+C+W*90,spin:!0,hw:"M3x30",guide:!1}),g(P(ke("M3"),N,L,-f*11.9,-f*Math.PI/2),T,"r-brackets",{from:[0,0,-f*18],delay:1150+C+W*90,hw:"nutM3",guide:!1})}),[-1,1].forEach((L,W)=>g(P(Le(4.2,3.6,2.8),N,o,f*(d.motorZ+L*10.625)),D,"r-motors",{pop:!0,delay:1100+v*200+W*90,hw:"gluegun"})),e.motors[p]=l(-36,30,f*d.motorZ),g(P(uo(),0,d.AXLE_Y,f*d.wheelZ,0,f<0?Math.PI:0,0),D,"r-wheels",{from:[0,0,f*46],delay:v*160,hw:"wheel"})});let s=Ro(!1),i=Po();g(P(s,d.CASTER_X,t,0),D,"r-caster",{from:[0,-34,0],hw:"r2caster"}),g(i,s,"r-caster",{from:[0,-26,0],delay:1e3,hw:"ball16",guide:!1}),[-11,11].forEach((p,f)=>{g(P(re("M3",10),d.CASTER_X,o,p),D,"r-caster",{from:[0,30,0],delay:1500+f*120,spin:!0,hw:"M3x10"}),g(P(ke("M3"),d.CASTER_X,t-3-2.4,p),D,"r-caster",{from:[0,-18,0],delay:1750+f*120,hw:"nutM3"})});let u=Oo();g(u,D,"r-shelf",{from:[0,-36,0],delay:600,hw:"r2shelf"}),[-37,37].forEach((p,f)=>{g(P(ke("M3"),d.SHELF_X,37.05,p),u,"r-shelf",{from:[0,0,-Math.sign(p)*22],delay:f*160,hw:"nutM3",guide:!1}),g(P(re("M3",10),d.SHELF_X,o,p),D,"r-shelf",{from:[0,30,0],delay:1600+f*120,spin:!0,hw:"M3x10"})}),d.PROBE_Z.forEach((p,f)=>{g(P(To(),d.PROBE_X,21,p),D,"r-probes",{from:[0,34,0],delay:f*140,hw:"irprobe"}),g(P(re("M3",10),d.PROBE_X,22.6,p),D,"r-probes",{from:[0,28,0],delay:650+f*120,spin:!0,hw:"M3x10"}),g(P(ke("M3"),d.PROBE_X,18-2.4,p),D,"r-probes",{from:[0,-20,0],delay:850+f*120,hw:"nutM3"})});let w=o+5;[-18.5,18.5].forEach((p,f)=>{g(P(No(),d.IRB_X,o,p),D,"r-irboard",{from:[0,24,0],delay:f*120,hw:"r2spacer"}),g(P(re("M3",12),d.IRB_X,w+1.6,p),D,"r-irboard",{from:[0,28,0],delay:1e3+f*120,spin:!0,hw:"M3x12"}),g(P(ke("M3"),d.IRB_X,t-2.4,p),D,"r-irboard",{from:[0,-18,0],delay:1250+f*120,hw:"nutM3"})}),g(P(So(),d.IRB_X,w,0),D,"r-irboard",{from:[0,36,0],delay:400,hw:"irboard"});let x=w+2.85,S=21+2.85,H=d.IRB_X+26.75,V=d.PROBE_X-13.45;d.PROBE_Z.forEach((p,f)=>{let k=ut.inZ[f],v=(k+p)/2,T=new a.Group;["wireYellow","wireBlack","wireRed"].forEach((R,N)=>{let C=(N-1)*2.54,L=(1-N)*2.54,W=[l(H+7,x,k+C),l(H+9.5,x-3,k+C*.8),l(81,o,v+C*.6),l(80.5,t-4,v),l(70,31,p+L*.6),l(V-9,S+1,p+L),l(V-7,S,p+L)];T.add(...he(W,R,.5).children)}),T.add(h(14,2.6,7.8,"header",H,x,k),h(14,2.6,7.8,"header",V,S,p)),g(T,D,"r-w-probes",{grow:!0,delay:f*220,dur:1e3,hw:"cable3ff"})});let $=bo();g(P($,d.L298.x,o+1.5,d.L298.z),D,"r-l298n",{from:[0,40,0],delay:700,hw:"l298n"}),$.userData.caps.forEach((p,f)=>g(p,$,"r-l298n",{from:[0,12,0],delay:1500+f*160,hw:"l298n",guide:!1})),[[-14,-14],[-14,14],[14,-14],[14,14]].forEach(([p,f],k)=>g(P(Le(),d.L298.x+p,o,d.L298.z+f),D,"r-l298n",{pop:!0,delay:k*90,hw:"gluegun"})),[["L",-1],["R",1]].forEach(([,p],f)=>{let k=p*44;[["wireRed",p<0?"OUT1":"OUT4",d.AXLE_Y+6.2],["wireBlack",p<0?"OUT2":"OUT3",d.AXLE_Y-6.2]].forEach(([v,T,R],N)=>{let C=je(T),L=(N-.5)*3,W=[l(-53.6,R,p*d.motorZ+L),l(-57,R+3,p*(d.motorZ+4)),l(-52,43,p*47+L),l(-36,43.2,k+L),l(-30,o+2,k+L),l(-31,60,p*36+L),l(C.x,C.y+8,C.z+p*8),l(C.x,C.y,C.z+p*3),C];g(he(W,v,.6),D,"r-w-motors",{grow:!0,delay:f*240+N*120,dur:1100,hw:"motor"})})}),d.STANDOFFS.forEach(([p,f],k)=>{g(P(dt(d.PILLAR),p,o,f),D,"r-standoffs",{from:[0,40,0],delay:k*90,hw:"standoff30"}),g(P(re("M3",10),p,t,f,Math.PI),D,"r-standoffs",{from:[0,-30,0],delay:600+k*90,spin:!0,hw:"M3x10"})});let[_,B]=d.WIRE_HOLES;[["A0","S","wireGreen"],["A3","S","wireBlue"],["A4","S","wireOrange"],["A5","S","wireMagenta"],["A0","G","wireBlack"],["A0","V","wireRed"]].forEach(([p,f,k],v)=>{let T=ut.outZ[v],R=l(_[0]+(v%3-1)*2.6,r+1.5,_[1]-3+Math.floor(v/3)*2.6),N=[l(d.IRB_X-33.75,x,T),l(d.IRB_X-42,x+3,T+6),l(16,66,36),l(R.x,r-4,R.z)],C=[l(d.IRB_X-26.75,x,T),[14,2.6,2.6]],L=n+14+v*1.6;g(he([...N,R,l(R.x,L,R.z)],k,.5,{a:C,b:[l(R.x,L+7,R.z),[2.6,14,2.6]]}),D,"r-w-irjump",{grow:!0,delay:v*150,dur:900,hw:"jumperFF",hide:{from:"r-w-ir"}});let W=Pe(p,f),Ko=[...N,R,l(R.x,n+12,R.z-2),l(20,n+44+v,26-v*1.6),l(W.x-8,W.y+22,W.z),l(W.x,W.y+8,W.z)];g(he(Ko,k,.5,{a:C,b:ze(W),keepA:!0}),D,"r-w-ir",{grow:!0,delay:v*160,dur:1100,hw:"jumperFF"})}),[["IN1","D4","wireOrange"],["IN2","D5","wireGray"],["IN3","D6","wireGreen"],["IN4","D7","wireMagenta"]].forEach(([p,f,k],v)=>{let T=je(p),R=l(_[0]-4+v*2.6,r+1.5,_[1]+3),N=[l(T.x,T.y+8,T.z),l(T.x-6,T.y+12,T.z),l(-66,64,24+v),l(-30,66,34+v),l(R.x,r-5,R.z)],C=n+16+v*1.6;g(he([...N,R,l(R.x,C,R.z)],k,.55,{a:ze(T),b:[l(R.x,C+7,R.z),[2.6,14,2.6]]}),D,"r-w-drvjump",{grow:!0,delay:v*160,dur:900,hw:"jumperFF",hide:{from:"r-w-in"}});let L=Pe(f),W=[...N,R,l(R.x,n+14,R.z-4),l((R.x+L.x)/2,n+40+v*2.6,(R.z+L.z)/2),l(L.x-10,L.y+24-v,L.z),l(L.x,L.y+8,L.z)];g(he(W,k,.55,{a:ze(T),b:ze(L),keepA:!0}),D,"r-w-in",{grow:!0,delay:v*200,dur:1100,hw:"jumperFF"})});let ee=je("5V"),z=je("GND"),Y=je("12V"),De=Pe("IIC+"),Ae=Pe("IIC-");[["wireRed",ee,De,0],["wireBlack",z,Ae,1]].forEach(([p,f,k,v])=>{let T=l(B[0]+(v-.5)*3,r+1.5,B[1]),R=[l(f.x-.4,f.y+1,f.z),l(f.x-8,f.y+6,f.z),l(-62,62,-26),l(-30,64,-42),l(T.x,r-5,T.z)],N=n+15+v*2;g(he([...R,T,l(T.x,N,T.z)],p,.55,{b:[l(T.x,N+7,T.z),[2.6,14,2.6]]}),D,"r-w-drvjump",{grow:!0,delay:700+v*160,dur:900,hw:"jumperFM",hide:{from:"r-w-power"}});let C=[...R,T,l(T.x,n+14,T.z+3),l(-4,n+40-v*3,-30),l(k.x-10,k.y+22,k.z),l(k.x,k.y+8,k.z)];g(he(C,p,.55,{b:ze(k),keepA:!0}),D,"r-w-power",{grow:!0,delay:v*240,dur:1100,hw:"jumperFM"})}),g(P(Io(),0,r,0),G,"r-switch",{from:[0,50,0],hw:"r2top"});let Ie=xo();g(P(Ie,d.SWITCH[0],n,d.SWITCH[1]),G,"r-switch",{from:[0,30,0],delay:700,hw:"rocker"}),e.rocker=Ie.userData.rocker;let Ce=n-15.5,we=l(d.SWITCH[0]-3,Ce,d.SWITCH[1]),ge=l(d.SWITCH[0]+3,Ce,d.SWITCH[1]),me=d.HOLDER.x,y=n+1,O=l(-84,r+1.5,18);g(he([l(me+3,y+6,40),l(me-4,n+2,43),l(-80,n+2,30),l(O.x+1,n+1,O.z+2),O,l(-80,r-8,30),l(-50,66,52),l(we.x-4,we.y-2,we.z),we],"wireRed",.6),G,"r-holder",{grow:!0,delay:900,dur:1100,hw:"holder"}),g(he([l(ge.x,ge.y,ge.z),l(ge.x+3,ge.y-4,ge.z-4),l(-44,62,30),l(-64,58,0),l(Y.x-9,Y.y,Y.z),Y],"wireRed",.6),G,"r-w-battery",{grow:!0,delay:200,dur:1100,hw:"rocker"}),g(he([l(me-9.6,y+12,33.5),l(me-9.6,y+20,37),l(me-14,n+3,40),l(-82,n+2,24),l(O.x-1,r+1.5,O.z-2),l(-82,r-10,10),l(-66,58,-6),l(z.x-9,z.y,z.z),z],"wireBlack",.6),G,"r-w-battery",{grow:!0,delay:600,dur:1100,hw:"holder"}),[[-1,4.5],[1,4.5]].forEach(([p],f)=>g(P(Le(2.2,1.6,2.2),we.x+3+p*3,Ce+2.4,we.z),G,"r-switch",{pop:!0,delay:1500+f*120,hw:"solder",guide:!1}));let X=Vt(!1);g(P(X,me,y,0),G,"r-holder",{from:[0,40,0],delay:400,hw:"holder"}),[[-10,-24],[-10,24]].forEach(([p,f],k)=>g(P(Le(3.4,1.2,3.4),me+p,n,f),G,"r-holder",{pop:!0,delay:k*120,hw:"gluegun"})),g(P(_r(),0,0,0),X,"r-power",{from:[0,34,0],hw:"cells"}),[[-24,-30],[-24,30],[24,-30],[24,30]].forEach(([p,f],k)=>g(P(Le(3.6,1.2,3.6),d.UNO.x+p,n,f),G,"r-uno",{pop:!0,delay:k*90,hw:"gluegun"}));let oe=yo();g(P(oe,d.UNO.x,n+1,0,0,Math.PI/2,0),G,"r-uno",{from:[0,40,0],delay:650,hw:"unocase"});let ce=P(vo(),0,17.1,0);g(ce,oe,"r-shield",{from:[0,34,0],hw:"shield5"});let xe=ce.userData.selCap;ce.remove(xe),g(xe,ce,"r-shield",{hide:{from:"r-servo-power"},hw:"shield5"}),g(h(2.8,5,5.4,"connector",xe.position.x,xe.position.y+12,xe.position.z),ce,"r-servo-power",{only:!0,from:[0,-12,0],delay:300}),g(P(fo(),d.SERVO.x,n+2.5,0,0,-Math.PI/2,0),G,"r-servo",{from:[0,45,0],delay:450,hw:"servo"}),[39.5,73.5].forEach((p,f)=>g(P(Le(2.6,1.8,4),p,n,0),G,"r-servo",{pop:!0,delay:1400+f*120,hw:"gluegun"}));let Re={offset:[0,40,0],until:"r-fit"},yt=n+2.5+11.8,xt=yt+3.4+10;g(P(po(),d.SERVO.x,xt,0,Math.PI,0,0),G,"r-sensor",{from:[0,30,0],hold:Re,holdDelay:300,hw:"us"}),g(P(Eo(),d.SERVO.x,yt,0,0,Math.PI/2,0),G,"r-sensor",{from:[0,-26,0],delay:450,hold:Re,holdDelay:300,hw:"horn2"}),g(P(Le(2.2,2.2,12),d.SERVO.x-2.4,yt+3.4,0),G,"r-sensor",{pop:!0,delay:1100,hold:Re,holdDelay:300,hw:"gluegun"}),d.STANDOFFS.forEach(([p,f],k)=>g(P(re("M3",10),p,n,f),D,"r-join",{from:[0,34,0],delay:1450+k*90,spin:!0,hw:"M3x10"}));let nt=l(d.SERVO.x-17.5,n+2.5-12,0),Et=new a.Group;[["wireBrown","G",-1.3],["wireRed","V",0],["wireOrange","S",1.3]].forEach(([p,f,k])=>{let v=Pe("D10",f),T=[l(nt.x,nt.y,k),l(nt.x+1,r+1.5,k),l(nt.x-4,n+14,k),l(32,n+36,6+k),l(v.x+3,v.y+20,v.z+k*.4),l(v.x,v.y+8,v.z)];Et.add(...he(T,p,.5).children)});let vt=Pe("D10","V");Et.add(h(7.8,14,2.6,"header",vt.x,vt.y+1,vt.z)),g(Et,G,"r-w-servo",{grow:!0,dur:1100,hw:"servo"});let zo=[["VCC",-3.81,"A1","V","wireRed"],["Trig",-1.27,"A1","S","wireGreen"],["Echo",1.27,"A2","S","wireBlue"],["GND",3.81,"A1","G","wireBlack"]];[0,40].forEach(p=>zo.forEach(([,f,k,v,T],R)=>{let N=l(d.SERVO.x-2,xt+16.5+p,f),C=Pe(k,v),L=[l(N.x,N.y+7.5,N.z),l(N.x-2,N.y+18,N.z*1.3),l(44,N.y+10-p*.4,(N.z+C.z)/2),l(C.x+10,C.y+26,C.z),l(C.x,C.y+8,C.z)],W=he(L,T,.55,{a:[l(N.x,N.y+.5,N.z),[2.6,14,2.6]],b:ze(C)});p?g(W,G,"r-w-sensor",{grow:!0,delay:R*200,dur:1e3,hw:"jumperFF",hide:{from:"r-fit"},noPreview:!0}):g(W,G,"r-fit",{hw:"us"})}));let j=l(d.UNO.x+(15.5-26.65),n+1+4.5+1.6+5.5,34.3+6.3),jo=()=>{let p=M(h(12,11,16,"silver",j.x,j.y,j.z+8),h(10,9,10,"black",j.x,j.y,j.z+21));return p.add(he([l(j.x,j.y,j.z+26),l(j.x,j.y+4,j.z+60),l(j.x+10,40,j.z+110),l(j.x+20,2,j.z+170),l(j.x+30,2,j.z+260)],"wireBlue",2)),p};["r-ir-test","r-upload"].forEach(p=>g(jo(),G,p,{only:!0,from:[0,0,70],hw:"usb"}));let Xo=()=>M(h(200,.3,280,"capWhite",124,.15,0),h(19,.6,280,"tape",139,.45,0));["r-ir-cal","r-ir-test"].forEach(p=>g(Xo(),D,p,{only:!0,pop:!0,plain:!0}));let kt=[[-320,0],[150,0]];for(let p=1;p<=12;p++){let f=p/12*Math.PI/3;kt.push([150+300*Math.sin(f),-300+300*Math.cos(f)])}let Xt=M();kt.slice(1).forEach(([p,f],k)=>{let[v,T]=kt[k],R=Math.hypot(p-v,f-T),N=h(R+1,.6,19,"tape",(p+v)/2,.3,(f+T)/2);N.rotation.y=-Math.atan2(f-T,p-v),Xt.add(N)}),g(Xt,D,"r-line",{only:!0,pop:!0,plain:!0});let be=l(d.HOLDER.x,n+1+20.5,0),Kt=n+1+17.1+5;g(P(ko(),be.x,be.y,be.z),G,"r-servo-power",{only:!0,from:[0,40,0],delay:700,hw:"aa4"}),[["wireRed",d.UNO.x+25.85,6],["wireBlack",d.UNO.x+20.85,-6]].forEach(([p,f,k],v)=>{let T=[l(be.x+k,be.y+4,31),l(be.x+k,be.y+1,40),l(-34,n+6,46),l(-10,n+4,46+v),l(f,Kt+4,38),l(f,Kt,30.5)];g(he(T,p,.7),G,"r-servo-power",{only:!0,grow:!0,delay:1500+v*250,dur:1100,hw:"aa4"})});let U=e.points={};["OUT1","OUT2","OUT3","OUT4","12V","GND","5V"].forEach(p=>{let f=je(p);U["drv-"+p]=l(f.x,f.y+9,f.z)}),U["drv-L"]=U["drv-OUT1"].clone().lerp(U["drv-OUT2"],.5),U["drv-R"]=U["drv-OUT3"].clone().lerp(U["drv-OUT4"],.5);let Ee=(p,f)=>Pe(p,f).add(l(0,16,0));return U["sh-D4D7"]=Ee("D5").lerp(Ee("D6"),.5),U["sh-D10"]=Ee("D10","V"),U["sh-A1A2"]=Ee("A1","V").lerp(Ee("A2","V"),.5),U["sh-A0"]=Ee("A0","V"),U["sh-A3A5"]=Ee("A4"),U["sh-IIC"]=Ee("IIC+").lerp(Ee("IIC-"),.5),U.sel=l(d.UNO.x+(E.sel[1]-26.65),Do,34.3-E.sel[0]),U.inPins=l(d.L298.x-18.4,o+14,8.75),U.usb=l(j.x,j.y+10,j.z+12),U.rocker=l(d.SWITCH[0],n+10,d.SWITCH[1]),U.servo=l(d.SERVO.x-6,n+18,0),U.sensor=l(d.SERVO.x+6,xt+14,0),d.PROBE_Z.forEach((p,f)=>{U["probe"+f]=l(d.PROBE_X+9.5,26,p)}),U.irKnobs=l(d.IRB_X+11,w+11,0),U.irOut=l(d.IRB_X-26,w+9,10.6),U.holeR=l(_[0],n+10,_[1]),U.holeL=l(B[0],n+10,B[1]),U.slot=l(81,o+6,0),U.casterBall=l(d.CASTER_X,6,0),U.shelfNut=l(d.SHELF_X,40,30),U.stems=l(d.bracketX,o+6,d.motorZ+10.625),U.term=l(d.UNO.x+23.35,n+1+17.1+3,33.5),U.aaPack=l(be.x,be.y+18,be.z),U.selOff=l(d.UNO.x+(E.sel[1]-26.65),n+1+17.1+5.6+12+6,34.3-E.sel[0]),D}Object.assign(We.line,{wireYellow:"#dcdcd6",wireGreen:"#d3d3cd",wireBlue:"#cbcbc5",wireOrange:"#d9d9d3",wireBrown:"#c9c9c3",tie:"#cfcfc9"});Object.assign(We.color,{wireYellow:"#f1c40f",wireGreen:"#2e9e4f",wireBlue:"#2b67d6",wireOrange:"#f08a1c",wireBrown:"#7a4a2a",tie:"#1b1b1d"});var l=(e,t,o)=>new a.Vector3(e,t,o),ve={size:[2.6,7,7.8],kind:"header"},Jr={size:[2.6,7,10.4],kind:"header"};var pe=96,eo=44,c=(e,t,o,r,n,s)=>({t:[e,t,o],d:r,az:n,el:s}),Z=e=>`<span class="port">${e}</span>`;var Qr=`
<svg viewBox="0 0 320 112" role="img" aria-label="Red wire must line up with VS on the BAT socket">
  <g font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#161616">
    <g transform="translate(8,8)">
      <rect x="0" y="0" width="148" height="96" rx="10" fill="#e3f4ea" stroke="#12804a" stroke-width="1.5"/>
      <rect x="20" y="24" width="30" height="48" rx="3" fill="#fff" stroke="#161616" stroke-width="1.5"/>
      <text x="58" y="38">VS +</text><text x="58" y="66">GND \u2212</text>
      <circle cx="35" cy="36" r="5" fill="#d23a2a"/><circle cx="35" cy="60" r="5" fill="#161616"/>
      <path d="M40 36 C 80 36, 90 18, 140 18" stroke="#d23a2a" stroke-width="4" fill="none"/>
      <path d="M40 60 C 80 60, 96 30, 140 30" stroke="#161616" stroke-width="4" fill="none"/>
      <circle cx="128" cy="78" r="11" fill="#12804a"/><path d="M122 78l4 4 8-9" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    </g>
    <g transform="translate(164,8)">
      <rect x="0" y="0" width="148" height="96" rx="10" fill="#fde8e5" stroke="#d23a2a" stroke-width="1.5"/>
      <rect x="20" y="24" width="30" height="48" rx="3" fill="#fff" stroke="#161616" stroke-width="1.5"/>
      <text x="58" y="38">VS +</text><text x="58" y="66">GND \u2212</text>
      <circle cx="35" cy="36" r="5" fill="#161616"/><circle cx="35" cy="60" r="5" fill="#d23a2a"/>
      <path d="M40 36 C 80 36, 90 18, 140 18" stroke="#161616" stroke-width="4" fill="none"/>
      <path d="M40 60 C 80 60, 96 30, 140 30" stroke="#d23a2a" stroke-width="4" fill="none"/>
      <circle cx="128" cy="78" r="11" fill="#d23a2a"/><path d="M123 73l10 10M133 73l-10 10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
    </g>
  </g>
</svg>`,Wt=`
<svg viewBox="0 0 320 104" role="img" aria-label="Seen from above: the sensor should face straight ahead, not sideways">
  <g stroke="#161616" stroke-width="1.5" fill="#fff">
    <g transform="translate(8,6)">
      <rect x="0" y="0" width="148" height="92" rx="10" fill="#e3f4ea" stroke="#12804a"/>
      <path d="M24 80 Q74 6 124 80" fill="#fff"/>
      <rect x="54" y="30" width="40" height="12" rx="2"/><circle cx="64" cy="27" r="5"/><circle cx="84" cy="27" r="5"/>
      <path d="M74 20 V6 M69 11 L74 6 79 11" fill="none" stroke="#12804a" stroke-width="2"/>
    </g>
    <g transform="translate(164,6)">
      <rect x="0" y="0" width="148" height="92" rx="10" fill="#fde8e5" stroke="#d23a2a"/>
      <path d="M24 80 Q74 6 124 80" fill="#fff"/>
      <g transform="rotate(-35 74 36)"><rect x="54" y="30" width="40" height="12" rx="2"/><circle cx="64" cy="27" r="5"/><circle cx="84" cy="27" r="5"/></g>
      <path d="M50 22 L36 12 M36 19 V12 H43" fill="none" stroke="#d23a2a" stroke-width="2"/>
    </g>
  </g>
</svg>`,en=`
<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#161616" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="22" cy="15" r="7" fill="#fff"/><path d="M22 22v18M22 28l-9 8M22 28l9 6M22 40l-7 16M22 40l7 16"/>
  <path d="M38 8h20v14H46l-5 5v-5h-3z" fill="#fff"/><path d="M46 12.5c0-2 3.5-2 3.5 0 0 1.6-1.8 1.6-1.8 3.2M47.7 18.6v.2"/>
</g></svg>`,ns=[{id:"tools",chapter:"Get ready",title:"What you need",preview:!0,auto:!0,cam:c(0,62,0,600,-40,24),say:"Everything is in the box except the batteries. Work on a clear table and tip the screw bag into a tray so nothing rolls away.",callouts:[{hw:"screwdriver",n:"1x",c:"Phillips"},{hw:"cells",n:"2x",c:"18650 3.7 V"},{hw:"tape",n:"1x",c:"tape + pen"}],tips:[{type:"warn",text:"Use two <b>3.7 V 18650</b> Li-ion cells (button top). They are not in the kit. Charge them with a proper 18650 charger."},{type:"info",text:"Allow about two hours. A partner helps with the wiring steps."}],helper:!0},{id:"parts",chapter:"Get ready",title:"Check the parts",preview:!0,auto:!0,inventory:!0,cam:c(0,62,0,600,-10,30),say:"Tap each part as you find it. Missing something? LAFVIN support can replace it."},{id:"film",chapter:"Get ready",title:"Peel the film",cam:c(0,86,0,620,-28,30),say:"Both acrylic plates come covered in protective paper. Peel it off <b>both sides</b> of the clear plate and the yellow plate.",callouts:[{hw:"plateB",n:"1x",c:"clear plate"},{hw:"plateT",n:"1x",c:"yellow plate"}],tips:[{type:"ok",text:"Start at a corner with a fingernail. Clean plates make the sensors easier to see later."}]},{id:"trackers",chapter:"Bottom deck",title:"Line sensors",cam:c(92,16,0,270,35,-40),say:"Turn the clear plate over. Fix the three line sensors under the <b>round front edge</b>: screw from the sensor side, a gasket between sensor and plate, a nut on top.",callouts:[{hw:"tracker",n:"3x"},{hw:"M3x12",n:"6x",c:"M3 \xD7 12"},{hw:"gasket",n:"6x",c:"gasket"},{hw:"nutM3",n:"6x",c:"M3 nut"}],tags:[{at:[104,7,-13],text:"L"},{at:[104,7,0],text:"C"},{at:[104,7,13],text:"R"}],tips:[{type:"ok",text:"The black sensors face the floor. Pins point back toward the middle of the car."},{type:"info",text:"L, C and R are as the car sees them, looking forward."}]},{id:"pillars",chapter:"Bottom deck",title:"Six long pillars",cam:c(0,40,0,520,-32,30),say:"Stand the six long brass pillars on the clear plate: two near the front, two on the middle tabs, two near the back. Screw them on from underneath.",callouts:[{hw:"pillar40",n:"6x",c:"M3 \xD7 40"},{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}]},{id:"blocks",chapter:"Bottom deck",title:"Motor blocks",cam:c(0,100,0,470,-32,24),say:"Bolt an aluminium block to each motor: two long screws through the motor and the block, nuts on the far side.",callouts:[{hw:"motor",n:"4x"},{hw:"block",n:"4x",c:"alu block"},{hw:"M3x30",n:"8x",c:"M3 \xD7 30"},{hw:"nutM3",n:"8x",c:"M3 nut"}],tips:[{type:"warn",text:"The block's <b>threaded holes face down</b> toward the plate. That makes two mirror pairs: left-front matches right-rear, right-front matches left-rear."}]},{id:"motors",chapter:"Bottom deck",title:"Motors on the plate",cam:c(0,40,0,520,-36,34),say:"Set each motor on the plate with its shaft pointing out into the wheel gap and its silver end toward the nearest end of the car. Screw up through the plate into the block.",callouts:[{hw:"M3x8",n:"8x",c:"M3 \xD7 8"}],tags:[{ref:"motor:LF",text:"LF"},{ref:"motor:RF",text:"RF"},{ref:"motor:LR",text:"LR"},{ref:"motor:RR",text:"RR"}],tips:[{type:"ok",text:"Put a tape flag on each motor wire now: LF, LR, RF, RR. You will need it when wiring."}]},{id:"wheels",chapter:"Bottom deck",title:"Wheels",cam:c(0,34,0,560,-42,20),say:"Line up the flat in the wheel hole with the flat on the shaft and push straight on. Hold the motor from behind while you push.",callouts:[{hw:"wheel",n:"4x"}],tips:[{type:"ok",text:"Spin each wheel by hand. It should turn freely and not rub the plate."}]},{id:"irmod",chapter:"Top deck",title:"Obstacle sensors",cam:c(80,64+pe,0,350,-24,40),say:'On the yellow plate, fix one IR obstacle sensor at each front corner. The two "eyes" point forward and the blue knob faces up.',callouts:[{hw:"ir",n:"2x"},{hw:"M3x8",n:"2x",c:"M3 \xD7 8"},{hw:"nutM3",n:"2x",c:"M3 nut"}]},{id:"light",chapter:"Top deck",title:"Light sensors",cam:c(80,64+pe,0,330,-32,42),say:"Fix a light sensor just inside each obstacle sensor. A gasket goes under each screw, between the board and the plate.",callouts:[{hw:"light",n:"2x"},{hw:"M2x12",n:"4x",c:"M2 \xD7 12"},{hw:"gasket",n:"4x",c:"gasket"},{hw:"nutM2",n:"4x",c:"M2 nut"}]},{id:"usmount",chapter:"Top deck",title:"Ultrasonic sensor",cam:c(104,108+pe+eo,0,250,-30,14),say:'Screw the HC-SR04 to the front of the black ultrasonic holder: the silver "eyes" face forward, the pins point down, a gasket behind each corner.',callouts:[{hw:"us",n:"1x"},{hw:"usholder",n:"1x",c:"holder"},{hw:"M16x12",n:"4x",c:"M1.6 \xD7 12"},{hw:"gasket",n:"4x",c:"gasket"},{hw:"nutM16",n:"4x",c:"M1.6 nut"}]},{id:"horn",chapter:"Top deck",title:"Servo arm",cam:c(96,84+pe+eo,0,210,-36,-22),say:"From the servo's small bag, take the one-sided arm. Screw it under the holder's foot with the two tiny screws, hub centred under the hole.",callouts:[{hw:"horn",n:"1x",c:"servo arm"},{hw:"hornscrew",n:"2x",c:"tiny screw"}]},{id:"servo",chapter:"Top deck",title:"Servo in its holder",cam:c(96,62+pe,4,260,-38,26),say:"Lower the servo into the flat black holder so its ears rest on the plate and the shaft sits on the car's centre line. Fix the ears with two screws and nuts.",callouts:[{hw:"servo",n:"1x",c:"SG90"},{hw:"servoholder",n:"1x",c:"holder"},{hw:"M2x12",n:"2x",c:"M2 \xD7 12"},{hw:"nutM2",n:"2x",c:"M2 nut"}]},{id:"neck",chapter:"Top deck",title:"Centre, then fit",cam:c(100,92+pe,0,330,-34,16),say:"Find the middle of the servo: turn the shaft gently to one end, then the other, and stop halfway. Press the holder onto the shaft facing <b>straight ahead</b> and fix it with the servo's centre screw.",callouts:[{hw:"centerscrew",n:"1x",c:"centre screw"}],tips:[{type:"ok",text:"Sensor looks straight ahead.",svg:Wt},{type:"info",text:"Never force the shaft. If the sensor later looks sideways at 90\xB0, lift the holder off and refit it."}]},{id:"neckplate",chapter:"Top deck",title:"Neck on the deck",cam:c(92,62+pe,0,280,-40,42),say:"Set the servo holder on the front of the yellow plate. The servo body drops through the opening. Fix it with three screws and nuts.",callouts:[{hw:"M3x10",n:"3x",c:"M3 \xD7 10"},{hw:"nutM3",n:"3x",c:"M3 nut"}]},{id:"unopillars",chapter:"Top deck",title:"Board pillars",cam:c(4,64+pe,0,320,-42,42),say:"Screw the four short brass pillars to the middle of the plate from underneath.",callouts:[{hw:"pillar10",n:"4x",c:"M3 \xD7 10"},{hw:"M3x6",n:"4x",c:"M3 \xD7 6"}]},{id:"uno",chapter:"Top deck",title:"Arduino board",cam:c(4,74+pe,0,330,-48,36),say:"Lay the UNO R3 on the pillars with its USB socket facing the <b>left side</b> of the car, so you can reach it later. Screw it down.",callouts:[{hw:"uno",n:"1x",c:"UNO R3"},{hw:"M3x6",n:"4x",c:"M3 \xD7 6"}]},{id:"shield",chapter:"Top deck",title:"Expansion board",cam:c(4,84+pe,0,300,-50,34),say:"Press the expansion board straight down onto the UNO. Push evenly on both ends until every pin is fully in.",callouts:[{hw:"shield",n:"1x",c:"expansion board"}],tips:[{type:"ok",text:"All pins in their sockets, the boards sit level."},{type:"bad",text:"A bent pin, or a row shifted by one hole."}]},{id:"batbox",chapter:"Top deck",title:"Battery box",cam:c(-78,70+pe,0,300,-140,36),say:"Screw the battery box to the back of the yellow plate, its wires on the left side, toward the board.",callouts:[{hw:"batbox",n:"1x",c:"2 \xD7 18650 box"},{hw:"M3x8",n:"2x",c:"M3 \xD7 8"},{hw:"nutM3",n:"2x",c:"M3 nut"}]},{id:"join",chapter:"Join the decks",title:"Join the decks",cam:c(0,86,0,640,-34,20),say:"Pull the motor wires and the line-sensor wires up through the openings. Lower the yellow deck onto the six pillars and screw it down.",callouts:[{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}],tips:[{type:"bad",text:"Do not over-tighten. Acrylic cracks: stop as soon as the screw is snug."}]},{id:"w-motors",chapter:"Wiring",title:"Motors",cam:c(10,66,0,470,-48,40),say:`Switch ${Z("PWR")} to <b>OFF</b> before plugging anything in. Then plug each motor into its socket. The plugs only fit one way.`,links:[["Left front motor","A1"],["Left rear motor","A2"],["Right front motor","B1"],["Right rear motor","B2"]],board:["A1","A2","B1","B2","PWR"],tags:[{ref:"motor:LF",text:"A1"},{ref:"motor:LR",text:"A2"},{ref:"motor:RF",text:"B1"},{ref:"motor:RR",text:"B2"}]},{id:"w-track",chapter:"Wiring",title:"Line sensors",cam:c(46,56,0,420,38,28),say:`Use three 3-pin female\u2013female cables. Plug each sensor onto its pin row: match ${Z("S")} to ${Z("S")}, ${Z("V+")} to ${Z("VCC")}, ${Z("G")} to ${Z("GND")}.`,callouts:[{hw:"cable3ff",n:"3x",c:"3-pin F\u2013F"}],links:[["Left line sensor","D7"],["Centre line sensor","D8"],["Right line sensor","D9"]],board:["D7","D8","D9"],tags:[{at:[100,4,-14],text:"D7"},{at:[100,4,0],text:"D8"},{at:[100,4,14],text:"D9"}]},{id:"w-ir",chapter:"Wiring",title:"Obstacle sensors",cam:c(40,78,0,400,-18,52),say:"Use the two 3-pin cables with one white plug. The white plug goes into the board, the black end onto the sensor: VCC to VCC, GND to GND, OUT to the signal wire.",callouts:[{hw:"cable3xh",n:"2x",c:"3-pin XH\u2013F"}],links:[["Left obstacle sensor","P6 \xB7 A1"],["Right obstacle sensor","P7 \xB7 A2"]],board:["P6","P7"],tags:[{at:[96,72,-48],text:"P6"},{at:[96,72,48],text:"P7"}]},{id:"w-light",chapter:"Wiring",title:"Light sensors",cam:c(40,78,0,400,-24,50),say:`Two more 3-pin female\u2013female cables, onto the ${Z("A0")} and ${Z("A3")} rows of the P4 block. Match ${Z("S")} to ${Z("S")}, the middle pin to ${Z("VCC")}, ${Z("\u2212")} to ${Z("GND")}.`,callouts:[{hw:"cable3ff",n:"2x",c:"3-pin F\u2013F"}],links:[["Left light sensor","A0"],["Right light sensor","A3"]],board:["A0","A3"],tags:[{at:[88,76,-30],text:"A0"},{at:[88,76,30],text:"A3"}]},{id:"w-us",chapter:"Wiring",title:"Ultrasonic sensor",cam:c(64,92,4,340,-52,24),say:`The 4-pin cable: white plug into ${Z("P1")}, black end onto the HC-SR04. VCC to VCC, Trig to D12, Echo to D13, GND to GND.`,callouts:[{hw:"cable4xh",n:"1x",c:"4-pin XH\u2013F"}],links:[["Ultrasonic sensor (HC-SR04)","P1"]],board:["P1"],tags:[{at:[112,126,0],text:"P1"}]},{id:"w-servo",chapter:"Wiring",title:"Servo",cam:c(52,74,14,330,48,36),say:`Plug the servo lead onto the ${Z("D10")} row: <b>orange</b> on S, <b>red</b> on VCC, <b>brown</b> on GND.`,links:[["Servo (SG90)","D10"]],board:["D10"],tags:[{at:[92,78,18],text:"D10"}]},{id:"w-bt",chapter:"Wiring",title:"Bluetooth",cam:c(22,92,20,260,-30,30),say:`Push the Bluetooth module into the ${Z("P2")} socket. Match the labels: VCC to VCC, GND to GND. It can stay in while you upload code.`,callouts:[{hw:"bt",n:"1x",c:"Bluetooth"}],links:[["Bluetooth module","P2"]],board:["P2"],tags:["P2"]},{id:"w-bat",chapter:"Wiring",title:"Battery",cam:c(-50,80,-18,360,-122,40),say:`Check the battery plug first: the <b>red wire must line up with VS</b> on the ${Z("BAT")} socket. Then put in the two cells, flat end on the spring, and plug in.`,callouts:[{hw:"cells",n:"2x",c:"18650"}],links:[["Battery box","BAT"]],board:["BAT","PWR"],tags:[{at:[-88,90,-38],text:"BAT"}],tips:[{type:"warn",text:'If red lands on GND, your box is "Model B". Do not plug it in: ask LAFVIN for a Model A box, or have an adult swap the two pins in the plug.',svg:Qr}]},{id:"tidy",chapter:"Wiring",title:"Tidy the wires",cam:c(0,76,0,560,-36,34),say:"Bundle loose wires with the three cable ties. Keep every wire clear of the wheels and of the ultrasonic sensor's swing.",callouts:[{hw:"tie",n:"3x",c:"cable tie"},{hw:"tape",n:"1x",c:"tape"}]},{id:"poweron",chapter:"Wiring",title:"Switch on",cam:c(4,86,-12,300,-62,46),final:!0,power:!0,say:`Slide ${Z("PWR")} to <b>ON</b>. The board lights come on and the car is ready for code. Switch off again before you upload a sketch.`,board:["PWR"],tags:["PWR"],pinmap:!0,helper:!0}],tn="SmartCar_2WD_L298N_IR.ino",on=`/*
  Smart car firmware for the "2WD + L298N, sensor shield, IR probes" build
  in the 3D assembly manual: a printed 2WD chassis (two motors and a ball
  caster) with an L298N driver, an UNO under a Sensor Shield v5.0, an HC-SR04
  on a servo, and four IR line probes.
  The code, pins and wiring are the same as the 4WD sketch
  (SmartCar_L298N_IR.ino). Only the tuning differs: two wheels and a caster
  pivot much more easily than four skidding wheels, so the starting speeds,
  turn time and steering are gentler.
  It needs only the Servo library, which comes with the Arduino IDE.

  HOW TO USE IT
    1. Switch on. The sensor turns to face straight ahead and the car waits.
    2. Put the car down. Hold a hand in front of the sensor, closer than
       10 cm, then take it away. The car starts.
    3. With black tape under the probes, the car FOLLOWS THE LINE and stops
       while something blocks the way. Without, it EXPLORES: it drives
       forward, and when something is close it backs up, looks right and
       left, and turns toward the side with more room. If it drives onto a
       line, it follows it.
    4. Lift the car and it stops, because the probes no longer see the floor.
       Put it down and wave again. A black patch about 10 cm long works as a
       finish box: the car stops on it.

  PINS (on the sensor shield; signal wires on the S pins)
    L298N IN1 IN2 IN3 IN4      D4 D5 D6 D7   ENA and ENB keep their jumper caps
    left motor                 OUT1, OUT2
    right motor                OUT3, OUT4
    servo                      D10
    HC-SR04 Trig, Echo         A1, A2
    IR board IN4 IN3 IN2 IN1   A0 A3 A4 A5   probes far left to far right

  SERIAL MONITOR at 9600 baud
    With the battery off and the USB cable in, the waiting car prints what
    the probes and the sensor see, 4 times a second. Good for testing.
*/
#include <Servo.h>

// ---------- pins ----------
const int IN1 = 4, IN2 = 5, IN3 = 6, IN4 = 7;   // L298N inputs; only D5 and D6 can pulse (PWM)
const int SERVO_PIN = 10;
const int TRIG = A1, ECHO = A2;
const int PROBE[4]     = {A0, A3, A4, A5};       // far left, left middle, right middle, far right
const int PROBE_POS[4] = {-3, -1, 1, 3};         // where each probe sits, about 1 cm per step

// ---------- tuning ----------
const bool LEFT_INVERT  = false;   // true if the left wheel rolls backward when it should go forward
const bool RIGHT_INVERT = false;   // the same for the right wheel
const int  LINE_BLACK   = HIGH;    // what a probe reads over black tape; set LOW if yours read 0

// following a line (2WD starting values; the 4WD uses 150, 30, 60 and 170)
const int   LINE_SPEED   = 130;    // speed on a straight line (0..255)
const float KP           = 25.0;   // steer harder the further the line is from the middle
const float KD           = 50.0;   // damping: reacts to how fast the line moves, stops the zig-zag
const int   SEARCH_SPEED = 150;    // spin speed while looking for a lost line
const int   LINE_STOP_CM = 15;     // stop while something is this close, go on when it's gone
const unsigned long LOST_MS   = 2000;   // look this long for a lost line, then explore
const unsigned long FINISH_MS = 150;    // all four probes black this long: finish box, or lifted

// exploring (2WD starting values; the 4WD uses 160, 200 and 400 ms)
const int   CRUISE_SPEED = 150;
const int   TURN_SPEED   = 170;
const int   STOP_CM      = 30;     // this close or closer: back up, look around, turn (25 to 45)
const unsigned long BACKUP_MS = 300;
const unsigned long TURN_MS   = 300;   // about a quarter turn; tune on your floor
const unsigned long STUCK_MS  = 2000;  // distance ahead unchanged this long while driving: stuck

// servo and ultrasonic sensor
const int SERVO_CENTER = 90;       // straight ahead; fit the sensor while the servo sits here
const int LOOK_RIGHT   = 30;
const int LOOK_LEFT    = 150;
const int WAVE_CM      = 10;       // a hand closer than this, then taken away, starts the car

const unsigned long LOOP_MS = 20;  // read the probes 50 times a second
const unsigned long PING_MS = 60;  // ping at most this often, so the last echo has died away

Servo neck;

enum Mode { WAITING, FOLLOWING, EXPLORING };
Mode mode = WAITING;
bool useProbes = true;          // false when all four probes saw black at the start: a dark floor

int   seen = 0;                 // how many probes see black, 0..4
float linePos = 0;              // where the line was last seen: -3 far left .. 0 middle .. +3 far right
float lastPos = 0;              // the steering position one loop ago, for the KD term
unsigned long lostSince = 0;    // when the line went out of sight (0 = in sight)
unsigned long blackSince = 0;   // when all four probes went black (0 = they aren't)
unsigned long lastPing = 0;
int closePings = 0;             // pings in a row that found something close
int handPings = 0;              // pings in a row that found a hand, while waiting
unsigned long lastPrint = 0;
unsigned long lastTurn = 0;     // when the last look-around ended
int stuckCm = 0;                // exploring: the distance ahead when it last changed...
unsigned long stuckSince = 0;   // ...and when that was

// ---------- motors ----------
// With ENA and ENB capped the driver is always on, and the IN pins alone set each side:
//   IN2 HIGH, IN1 LOW: left wheels forward     IN4 HIGH, IN3 LOW: right wheels forward
//   IN1 HIGH, IN2 LOW: left wheels backward    IN3 HIGH, IN4 LOW: right wheels backward
//   both the same: brake
// For speed, one pin of each pair pulses on and off (PWM). The share of the time
// the two pins differ sets the speed.

// speed -255..255 for each side; positive = forward
void setMotor(int left, int right) {
  if (LEFT_INVERT)  left = -left;
  if (RIGHT_INVERT) right = -right;
  left  = constrain(left, -255, 255);
  right = constrain(right, -255, 255);

  if (left >= 0) { digitalWrite(IN1, LOW);  analogWrite(IN2, left); }           // IN2 pulses forward
  else           { digitalWrite(IN1, HIGH); analogWrite(IN2, 255 + left); }     // IN2 LOW = backward, HIGH = brake
  if (right >= 0) { digitalWrite(IN4, HIGH); analogWrite(IN3, 255 - right); }   // IN3 LOW = forward, HIGH = brake
  else            { digitalWrite(IN4, LOW);  analogWrite(IN3, -right); }        // IN3 pulses backward
}
void stopMotors() { setMotor(0, 0); }

// Turn on the spot: positive speed turns right, negative turns left.
void spin(int speed, unsigned long ms) {
  setMotor(speed, -speed);
  delay(ms);
  stopMotors();
  delay(100);
}

// ---------- ultrasonic sensor ----------
// One ping. Returns the distance in cm, or 0 if nothing answered from within maxCm.
int pingCm(int maxCm) {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, maxCm * 58UL + 2000);   // 58 microseconds per cm, there and back
  return us / 58;
}

int pingOrFar() {
  int d = pingCm(300);
  return d == 0 ? 300 : d;          // no echo: nothing within 3 m
}

// Distance with the sensor turned to angle. The middle of three pings throws away one bad echo.
int lookCm(int angle) {
  neck.write(angle);
  delay(450);                       // let the servo get there
  int a = pingOrFar(); delay(30);
  int b = pingOrFar(); delay(30);
  int c = pingOrFar();
  return max(min(a, b), min(max(a, b), c));
}

// True once two pings in a row have found something within cm.
bool closeAhead(int cm) {
  if (millis() - lastPing < PING_MS) return closePings >= 2;
  lastPing = millis();
  int d = pingCm(cm);
  closePings = (d > 0 && d <= cm) ? closePings + 1 : 0;
  return closePings >= 2;
}

// ---------- IR probes ----------
// Counts the probes that see black into seen. If any do, their average position goes into linePos.
void readLine() {
  int sum = 0;
  seen = 0;
  for (int i = 0; i < 4; i++) {
    if (digitalRead(PROBE[i]) == LINE_BLACK) {
      seen++;
      sum += PROBE_POS[i];
    }
  }
  if (seen > 0) linePos = (float)sum / seen;
}

// ---------- switching jobs ----------
void startFollowing(const __FlashStringHelper *why) {
  Serial.println(why);
  mode = FOLLOWING;
  lastPos = linePos;
  lostSince = 0;
  blackSince = 0;
  closePings = 0;
}

void startExploring(const __FlashStringHelper *why) {
  Serial.println(why);
  mode = EXPLORING;
  blackSince = 0;
  closePings = 0;
  stuckSince = millis();
}

void stopAndWait(const __FlashStringHelper *why) {
  stopMotors();
  neck.write(SERVO_CENTER);
  Serial.println(why);
  Serial.println(F("Stopped. Wave to start again."));
  mode = WAITING;
  handPings = 0;
}

// ---------- waiting ----------
void printSensors(int d) {
  Serial.print(F("Probes "));
  for (int i = 0; i < 4; i++) Serial.print(digitalRead(PROBE[i]) == LINE_BLACK ? '1' : '0');
  Serial.print(F("   distance "));
  if (d > 0) { Serial.print(d); Serial.println(F(" cm")); }
  else Serial.println(F("--"));
}

void startDriving() {
  Serial.println(F("Go!"));
  delay(500);                       // give the hand time to get clear
  readLine();
  useProbes = seen < 4;
  if (seen > 0 && seen < 4) startFollowing(F("Line under the car: following it."));
  else if (useProbes)       startExploring(F("No line under the car: exploring."));
  else                      startExploring(F("All four probes see black, so the floor is dark: exploring without them."));
}

// Starts the car once a hand has come closer than WAVE_CM and gone away again.
void waitForWave() {
  int d = pingCm(100);
  if (d > 0 && d < WAVE_CM) {
    handPings++;
  } else if (handPings >= 2) {
    handPings = 0;
    startDriving();
    return;
  } else {
    handPings = 0;
  }
  if (millis() - lastPrint >= 250) {
    lastPrint = millis();
    printSensors(d);
  }
  delay(PING_MS);
}

// ---------- following a line ----------
// Something in the way: stop until it has been gone for about half a second.
void waitForClearPath() {
  stopMotors();
  Serial.println(F("Something in the way: waiting."));
  int clearPings = 0;
  while (clearPings < 8) {
    delay(PING_MS);
    int d = pingCm(LINE_STOP_CM + 5);
    clearPings = (d > 0 && d <= LINE_STOP_CM + 5) ? 0 : clearPings + 1;
  }
  closePings = 0;
  Serial.println(F("Clear: going on."));
}

void followLine() {
  readLine();

  // All four black: a cross line (drive straight over it), the finish box, or the car was lifted.
  if (seen == 4) {
    if (blackSince == 0) blackSince = millis();
    if (millis() - blackSince > FINISH_MS) {
      stopAndWait(F("All four probes see black: finish box, or lifted."));
      return;
    }
    setMotor(LINE_SPEED, LINE_SPEED);
    delay(LOOP_MS);
    return;
  }
  blackSince = 0;

  float pos = linePos;
  if (seen == 0) {
    if (lostSince == 0) lostSince = millis();
    if (millis() - lostSince > LOST_MS) {
      startExploring(F("Lost the line: exploring."));
      return;
    }
    if (abs(linePos) >= 2) {
      // it slipped out past an outer probe: spin back toward that side
      if (linePos < 0) setMotor(-SEARCH_SPEED, SEARCH_SPEED);
      else             setMotor(SEARCH_SPEED, -SEARCH_SPEED);
      delay(LOOP_MS);
      return;
    }
    pos = 0;                        // last seen under a middle probe: it's between the two middle probes
  } else {
    lostSince = 0;
  }

  if (closeAhead(LINE_STOP_CM)) {
    waitForClearPath();
    return;
  }

  // line to the right (pos > 0): left wheels faster, right wheels slower, so the car turns right
  float correction = KP * pos + KD * (pos - lastPos);
  lastPos = pos;
  setMotor(LINE_SPEED + (int)correction, LINE_SPEED - (int)correction);
  delay(LOOP_MS);
}

// ---------- exploring ----------
// Something close ahead: back up, look both ways, and turn toward the side with more room.
// Back here within 1.5 s of the last turn means a corner: turn round instead.
void lookAndTurn() {
  bool cornered = millis() - lastTurn < 1500;
  stopMotors();
  delay(100);
  setMotor(-CRUISE_SPEED, -CRUISE_SPEED);
  delay(BACKUP_MS);
  stopMotors();

  int right = lookCm(LOOK_RIGHT);
  int left  = lookCm(LOOK_LEFT);
  neck.write(SERVO_CENTER);
  delay(300);
  Serial.print(F("Left ")); Serial.print(left);
  Serial.print(F(" cm, right ")); Serial.print(right); Serial.println(F(" cm"));

  int toRoom = left > right ? -TURN_SPEED : TURN_SPEED;          // spin toward the side with more room
  if (cornered || (left <= STOP_CM && right <= STOP_CM)) spin(toRoom, TURN_MS * 2);   // turn round
  else                                                    spin(toRoom, TURN_MS);
  closePings = 0;
  lastTurn = millis();
  stuckSince = millis();
}

void explore() {
  if (useProbes) {
    readLine();
    if (seen == 4) {
      if (blackSince == 0) blackSince = millis();
      if (millis() - blackSince > FINISH_MS) {
        stopAndWait(F("All four probes see black: lifted?"));
        return;
      }
    } else {
      blackSince = 0;
      if (seen > 0) {
        startFollowing(F("Found a line: following it."));
        return;
      }
    }
  }

  if (millis() - lastPing >= PING_MS) {
    lastPing = millis();
    int d = pingCm(300);
    closePings = (d > 0 && d <= STOP_CM) ? closePings + 1 : 0;
    // Driving, yet the distance ahead stays the same: stuck on something the sensor can't see.
    if (d == 0 || abs(d - stuckCm) > 2) { stuckCm = d; stuckSince = millis(); }
    bool stuck = millis() - stuckSince > STUCK_MS;
    if (stuck) Serial.println(F("Not moving: backing out."));
    if (stuck || closePings >= 2) {
      lookAndTurn();
      return;
    }
    setMotor(CRUISE_SPEED, CRUISE_SPEED);
  }
  delay(LOOP_MS);
}

// ---------- main ----------
void setup() {
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  stopMotors();
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int i = 0; i < 4; i++) pinMode(PROBE[i], INPUT);
  neck.attach(SERVO_PIN);
  neck.write(SERVO_CENTER);
  Serial.begin(9600);
  Serial.println(F("Smart car ready. Probes print far left to far right, 1 = black."));
  Serial.println(F("Wave a hand in front of the sensor to start."));
}

void loop() {
  if (mode == WAITING)        waitForWave();
  else if (mode == FOLLOWING) followLine();
  else                        explore();
}
`,rn="SmartCar_L298N_IR.ino",nn=`/*
  Smart car firmware for the "4WD + L298N, sensor shield, IR probes" build
  in the 3D assembly manual: a 4WD chassis with an L298N driver, an UNO under
  a Sensor Shield v5.0, an HC-SR04 on a servo, and four IR line probes.
  It needs only the Servo library, which comes with the Arduino IDE.

  HOW TO USE IT
    1. Switch on. The sensor turns to face straight ahead and the car waits.
    2. Put the car down. Hold a hand in front of the sensor, closer than
       10 cm, then take it away. The car starts.
    3. With black tape under the probes, the car FOLLOWS THE LINE and stops
       while something blocks the way. Without, it EXPLORES: it drives
       forward, and when something is close it backs up, looks right and
       left, and turns toward the side with more room. If it drives onto a
       line, it follows it.
    4. Lift the car and it stops, because the probes no longer see the floor.
       Put it down and wave again. A black patch about 10 cm long works as a
       finish box: the car stops on it.

  PINS (on the sensor shield; signal wires on the S pins)
    L298N IN1 IN2 IN3 IN4      D4 D5 D6 D7   ENA and ENB keep their jumper caps
    left motors                OUT1, OUT2
    right motors               OUT3, OUT4
    servo                      D10
    HC-SR04 Trig, Echo         A1, A2
    IR board IN4 IN3 IN2 IN1   A0 A3 A4 A5   probes far left to far right

  SERIAL MONITOR at 9600 baud
    With the battery off and the USB cable in, the waiting car prints what
    the probes and the sensor see, 4 times a second. Good for testing.
*/
#include <Servo.h>

// ---------- pins ----------
const int IN1 = 4, IN2 = 5, IN3 = 6, IN4 = 7;   // L298N inputs; only D5 and D6 can pulse (PWM)
const int SERVO_PIN = 10;
const int TRIG = A1, ECHO = A2;
const int PROBE[4]     = {A0, A3, A4, A5};       // far left, left middle, right middle, far right
const int PROBE_POS[4] = {-3, -1, 1, 3};         // where each probe sits, about 1 cm per step

// ---------- tuning ----------
const bool LEFT_INVERT  = false;   // true if the left wheels roll backward when they should go forward
const bool RIGHT_INVERT = false;   // the same for the right wheels
const int  LINE_BLACK   = HIGH;    // what a probe reads over black tape; set LOW if yours read 0

// following a line
const int   LINE_SPEED   = 150;    // speed on a straight line (0..255)
const float KP           = 30.0;   // steer harder the further the line is from the middle
const float KD           = 60.0;   // damping: reacts to how fast the line moves, stops the zig-zag
const int   SEARCH_SPEED = 170;    // spin speed while looking for a lost line
const int   LINE_STOP_CM = 15;     // stop while something is this close, go on when it's gone
const unsigned long LOST_MS   = 2000;   // look this long for a lost line, then explore
const unsigned long FINISH_MS = 150;    // all four probes black this long: finish box, or lifted

// exploring
const int   CRUISE_SPEED = 160;
const int   TURN_SPEED   = 200;
const int   STOP_CM      = 30;     // this close or closer: back up, look around, turn (25 to 45)
const unsigned long BACKUP_MS = 300;
const unsigned long TURN_MS   = 400;   // about a quarter turn; tune on your floor
const unsigned long STUCK_MS  = 2000;  // distance ahead unchanged this long while driving: stuck

// servo and ultrasonic sensor
const int SERVO_CENTER = 90;       // straight ahead; fit the sensor while the servo sits here
const int LOOK_RIGHT   = 30;
const int LOOK_LEFT    = 150;
const int WAVE_CM      = 10;       // a hand closer than this, then taken away, starts the car

const unsigned long LOOP_MS = 20;  // read the probes 50 times a second
const unsigned long PING_MS = 60;  // ping at most this often, so the last echo has died away

Servo neck;

enum Mode { WAITING, FOLLOWING, EXPLORING };
Mode mode = WAITING;
bool useProbes = true;          // false when all four probes saw black at the start: a dark floor

int   seen = 0;                 // how many probes see black, 0..4
float linePos = 0;              // where the line was last seen: -3 far left .. 0 middle .. +3 far right
float lastPos = 0;              // the steering position one loop ago, for the KD term
unsigned long lostSince = 0;    // when the line went out of sight (0 = in sight)
unsigned long blackSince = 0;   // when all four probes went black (0 = they aren't)
unsigned long lastPing = 0;
int closePings = 0;             // pings in a row that found something close
int handPings = 0;              // pings in a row that found a hand, while waiting
unsigned long lastPrint = 0;
unsigned long lastTurn = 0;     // when the last look-around ended
int stuckCm = 0;                // exploring: the distance ahead when it last changed...
unsigned long stuckSince = 0;   // ...and when that was

// ---------- motors ----------
// With ENA and ENB capped the driver is always on, and the IN pins alone set each side:
//   IN2 HIGH, IN1 LOW: left wheels forward     IN4 HIGH, IN3 LOW: right wheels forward
//   IN1 HIGH, IN2 LOW: left wheels backward    IN3 HIGH, IN4 LOW: right wheels backward
//   both the same: brake
// For speed, one pin of each pair pulses on and off (PWM). The share of the time
// the two pins differ sets the speed.

// speed -255..255 for each side; positive = forward
void setMotor(int left, int right) {
  if (LEFT_INVERT)  left = -left;
  if (RIGHT_INVERT) right = -right;
  left  = constrain(left, -255, 255);
  right = constrain(right, -255, 255);

  if (left >= 0) { digitalWrite(IN1, LOW);  analogWrite(IN2, left); }           // IN2 pulses forward
  else           { digitalWrite(IN1, HIGH); analogWrite(IN2, 255 + left); }     // IN2 LOW = backward, HIGH = brake
  if (right >= 0) { digitalWrite(IN4, HIGH); analogWrite(IN3, 255 - right); }   // IN3 LOW = forward, HIGH = brake
  else            { digitalWrite(IN4, LOW);  analogWrite(IN3, -right); }        // IN3 pulses backward
}
void stopMotors() { setMotor(0, 0); }

// Turn on the spot: positive speed turns right, negative turns left.
void spin(int speed, unsigned long ms) {
  setMotor(speed, -speed);
  delay(ms);
  stopMotors();
  delay(100);
}

// ---------- ultrasonic sensor ----------
// One ping. Returns the distance in cm, or 0 if nothing answered from within maxCm.
int pingCm(int maxCm) {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, maxCm * 58UL + 2000);   // 58 microseconds per cm, there and back
  return us / 58;
}

int pingOrFar() {
  int d = pingCm(300);
  return d == 0 ? 300 : d;          // no echo: nothing within 3 m
}

// Distance with the sensor turned to angle. The middle of three pings throws away one bad echo.
int lookCm(int angle) {
  neck.write(angle);
  delay(450);                       // let the servo get there
  int a = pingOrFar(); delay(30);
  int b = pingOrFar(); delay(30);
  int c = pingOrFar();
  return max(min(a, b), min(max(a, b), c));
}

// True once two pings in a row have found something within cm.
bool closeAhead(int cm) {
  if (millis() - lastPing < PING_MS) return closePings >= 2;
  lastPing = millis();
  int d = pingCm(cm);
  closePings = (d > 0 && d <= cm) ? closePings + 1 : 0;
  return closePings >= 2;
}

// ---------- IR probes ----------
// Counts the probes that see black into seen. If any do, their average position goes into linePos.
void readLine() {
  int sum = 0;
  seen = 0;
  for (int i = 0; i < 4; i++) {
    if (digitalRead(PROBE[i]) == LINE_BLACK) {
      seen++;
      sum += PROBE_POS[i];
    }
  }
  if (seen > 0) linePos = (float)sum / seen;
}

// ---------- switching jobs ----------
void startFollowing(const __FlashStringHelper *why) {
  Serial.println(why);
  mode = FOLLOWING;
  lastPos = linePos;
  lostSince = 0;
  blackSince = 0;
  closePings = 0;
}

void startExploring(const __FlashStringHelper *why) {
  Serial.println(why);
  mode = EXPLORING;
  blackSince = 0;
  closePings = 0;
  stuckSince = millis();
}

void stopAndWait(const __FlashStringHelper *why) {
  stopMotors();
  neck.write(SERVO_CENTER);
  Serial.println(why);
  Serial.println(F("Stopped. Wave to start again."));
  mode = WAITING;
  handPings = 0;
}

// ---------- waiting ----------
void printSensors(int d) {
  Serial.print(F("Probes "));
  for (int i = 0; i < 4; i++) Serial.print(digitalRead(PROBE[i]) == LINE_BLACK ? '1' : '0');
  Serial.print(F("   distance "));
  if (d > 0) { Serial.print(d); Serial.println(F(" cm")); }
  else Serial.println(F("--"));
}

void startDriving() {
  Serial.println(F("Go!"));
  delay(500);                       // give the hand time to get clear
  readLine();
  useProbes = seen < 4;
  if (seen > 0 && seen < 4) startFollowing(F("Line under the car: following it."));
  else if (useProbes)       startExploring(F("No line under the car: exploring."));
  else                      startExploring(F("All four probes see black, so the floor is dark: exploring without them."));
}

// Starts the car once a hand has come closer than WAVE_CM and gone away again.
void waitForWave() {
  int d = pingCm(100);
  if (d > 0 && d < WAVE_CM) {
    handPings++;
  } else if (handPings >= 2) {
    handPings = 0;
    startDriving();
    return;
  } else {
    handPings = 0;
  }
  if (millis() - lastPrint >= 250) {
    lastPrint = millis();
    printSensors(d);
  }
  delay(PING_MS);
}

// ---------- following a line ----------
// Something in the way: stop until it has been gone for about half a second.
void waitForClearPath() {
  stopMotors();
  Serial.println(F("Something in the way: waiting."));
  int clearPings = 0;
  while (clearPings < 8) {
    delay(PING_MS);
    int d = pingCm(LINE_STOP_CM + 5);
    clearPings = (d > 0 && d <= LINE_STOP_CM + 5) ? 0 : clearPings + 1;
  }
  closePings = 0;
  Serial.println(F("Clear: going on."));
}

void followLine() {
  readLine();

  // All four black: a cross line (drive straight over it), the finish box, or the car was lifted.
  if (seen == 4) {
    if (blackSince == 0) blackSince = millis();
    if (millis() - blackSince > FINISH_MS) {
      stopAndWait(F("All four probes see black: finish box, or lifted."));
      return;
    }
    setMotor(LINE_SPEED, LINE_SPEED);
    delay(LOOP_MS);
    return;
  }
  blackSince = 0;

  float pos = linePos;
  if (seen == 0) {
    if (lostSince == 0) lostSince = millis();
    if (millis() - lostSince > LOST_MS) {
      startExploring(F("Lost the line: exploring."));
      return;
    }
    if (abs(linePos) >= 2) {
      // it slipped out past an outer probe: spin back toward that side
      if (linePos < 0) setMotor(-SEARCH_SPEED, SEARCH_SPEED);
      else             setMotor(SEARCH_SPEED, -SEARCH_SPEED);
      delay(LOOP_MS);
      return;
    }
    pos = 0;                        // last seen under a middle probe: it's between the two middle probes
  } else {
    lostSince = 0;
  }

  if (closeAhead(LINE_STOP_CM)) {
    waitForClearPath();
    return;
  }

  // line to the right (pos > 0): left wheels faster, right wheels slower, so the car turns right
  float correction = KP * pos + KD * (pos - lastPos);
  lastPos = pos;
  setMotor(LINE_SPEED + (int)correction, LINE_SPEED - (int)correction);
  delay(LOOP_MS);
}

// ---------- exploring ----------
// Something close ahead: back up, look both ways, and turn toward the side with more room.
// Back here within 1.5 s of the last turn means a corner: turn round instead.
void lookAndTurn() {
  bool cornered = millis() - lastTurn < 1500;
  stopMotors();
  delay(100);
  setMotor(-CRUISE_SPEED, -CRUISE_SPEED);
  delay(BACKUP_MS);
  stopMotors();

  int right = lookCm(LOOK_RIGHT);
  int left  = lookCm(LOOK_LEFT);
  neck.write(SERVO_CENTER);
  delay(300);
  Serial.print(F("Left ")); Serial.print(left);
  Serial.print(F(" cm, right ")); Serial.print(right); Serial.println(F(" cm"));

  int toRoom = left > right ? -TURN_SPEED : TURN_SPEED;          // spin toward the side with more room
  if (cornered || (left <= STOP_CM && right <= STOP_CM)) spin(toRoom, TURN_MS * 2);   // turn round
  else                                                    spin(toRoom, TURN_MS);
  closePings = 0;
  lastTurn = millis();
  stuckSince = millis();
}

void explore() {
  if (useProbes) {
    readLine();
    if (seen == 4) {
      if (blackSince == 0) blackSince = millis();
      if (millis() - blackSince > FINISH_MS) {
        stopAndWait(F("All four probes see black: lifted?"));
        return;
      }
    } else {
      blackSince = 0;
      if (seen > 0) {
        startFollowing(F("Found a line: following it."));
        return;
      }
    }
  }

  if (millis() - lastPing >= PING_MS) {
    lastPing = millis();
    int d = pingCm(300);
    closePings = (d > 0 && d <= STOP_CM) ? closePings + 1 : 0;
    // Driving, yet the distance ahead stays the same: stuck on something the sensor can't see.
    if (d == 0 || abs(d - stuckCm) > 2) { stuckCm = d; stuckSince = millis(); }
    bool stuck = millis() - stuckSince > STUCK_MS;
    if (stuck) Serial.println(F("Not moving: backing out."));
    if (stuck || closePings >= 2) {
      lookAndTurn();
      return;
    }
    setMotor(CRUISE_SPEED, CRUISE_SPEED);
  }
  delay(LOOP_MS);
}

// ---------- main ----------
void setup() {
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  stopMotors();
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int i = 0; i < 4; i++) pinMode(PROBE[i], INPUT);
  neck.attach(SERVO_PIN);
  neck.write(SERVO_CENTER);
  Serial.begin(9600);
  Serial.println(F("Smart car ready. Probes print far left to far right, 1 = black."));
  Serial.println(F("Wave a hand in front of the sensor to start."));
}

void loop() {
  if (mode == WAITING)        waitForWave();
  else if (mode == FOLLOWING) followLine();
  else                        explore();
}
`,sn="0X_S7BlKe-M",to={id:"7ADyJrIgcpE",label:"Watch the chassis video"},Rt=()=>({id:sn,label:"Same pins in the video"}),ss=[{id:"g-tools",chapter:"Get ready",title:"What you need",preview:!0,auto:!0,video:48,cam:c(0,58,0,620,-40,24),say:"Most parts come in the 4WD chassis kit. Besides the electronics you need two 18650 cells, a glue gun, and a soldering iron for the power switch.",callouts:[{hw:"screwdriver",n:"1x",c:"Phillips"},{hw:"gluegun",n:"1x",c:"glue gun"},{hw:"solder",n:"1x",c:"soldering iron"},{hw:"cells",n:"2x",c:"18650 3.7 V"}],tips:[{type:"warn",text:"Use two 3.7 V 18650 Li-ion cells, 7 to 10 V in total. A 9 V battery or AA cells can't drive all four motors."},{type:"info",text:"The glue gun and the soldering iron get hot. Do those steps with an adult."}],helper:!0},{id:"g-parts",chapter:"Get ready",title:"Check the parts",preview:!0,auto:!0,inventory:!0,video:48,cam:c(0,58,0,620,-10,30),say:"Tap each part as you find it. Chassis kits differ a little from seller to seller, so compare your screw bag with this list."},{id:"g-brackets",chapter:"Chassis",title:"Motor brackets",cam:c(0,62,0,600,-32,26),video:to,say:"Hold each motor between two clear T-shaped brackets. Push two M3 \xD7 30 screws through bracket, motor and bracket, then add the nuts.",callouts:[{hw:"motor",n:"4x"},{hw:"tbracket",n:"8x",c:"T-bracket"},{hw:"M3x30",n:"8x",c:"M3 \xD7 30"},{hw:"nutM3",n:"8x",c:"M3 nut"}],tips:[{type:"bad",text:"Don't overtighten. The acrylic cracks easily."},{type:"info",text:"No wires on your motors? Solder a red and a black wire to each one first."}]},{id:"g-motors",chapter:"Chassis",title:"Motors on the plate",cam:c(0,34,0,500,-36,34),video:160,say:"Push the bracket tabs into the slots of one plate. The shafts point outward, and the two motors on each side meet back to back in the middle.",tags:[{ref:"motor:LF",text:"LF"},{ref:"motor:LR",text:"LR"},{ref:"motor:RF",text:"RF"},{ref:"motor:RR",text:"RR"}],tips:[{type:"ok",text:"Label the motor wires with tape now: LF, LR, RF, RR. It makes the wiring easier."}]},{id:"g-standoffs",chapter:"Chassis",title:"Six standoffs",cam:c(0,34,0,520,-30,30),video:to,say:"Screw the six brass standoffs onto the plate with M3 \xD7 10 screws from underneath: one at each corner and one on each side tab.",callouts:[{hw:"standoff30",n:"6x",c:"M3 \xD7 30"},{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}]},{id:"g-wheels",chapter:"Chassis",title:"Wheels",cam:c(0,30,0,560,-42,20),say:"Line up the flat in each wheel hole with the flat on the shaft, then push the wheel straight on. Hold the motor from behind while you push.",callouts:[{hw:"wheel",n:"4x"}],tips:[{type:"ok",text:"Spin each wheel by hand. It should turn freely."},{type:"bad",text:"Don't force a wheel. Too much push can break the bracket or the shaft."}]},{id:"g-probes",chapter:"Line sensors",title:"IR probes",cam:c(114,22,0,280,-30,34),say:"Screw the four IR probes onto the front edge of the lower plate, LEDs over the edge and pins pointing back. Then bend each probe's two LEDs down so they point at the floor.",callouts:[{hw:"irprobe",n:"4x"},{hw:"M3x10",n:"4x",c:"M3 \xD7 10"},{hw:"nutM3",n:"4x",c:"M3 nut"}],tips:[{type:"ok",text:"Put the middle two about 2 cm apart, as wide as your tape, and the outer two about 2 cm further out."},{type:"info",text:"Aim for the LED tips to sit about 1 cm above the floor."}]},{id:"g-irboard",chapter:"Line sensors",title:"IR board",cam:c(72,26,0,320,-34,46),say:"Hot-glue the 4-channel IR board onto the lower plate behind the probes, blue knobs up and its four 3-pin headers facing forward.",callouts:[{hw:"irboard",n:"1x",c:"4-channel IR"},{hw:"gluegun",n:"1x",c:"glue gun"}],tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"info",text:"You'll turn the knobs later through the gap between the plates, so keep the space in front of them clear."}]},{id:"g-w-probes",chapter:"Line sensors",title:"Probe cables",cam:c(92,24,0,260,-48,54),say:"Connect each probe to the header behind it with a 3-pin cable: OUT to IN, GND to GND, VCC to VCC.",links:[["Far-left probe","IN4"],["Left-middle probe","IN3"],["Right-middle probe","IN2"],["Far-right probe","IN1"]],diagram:"probes",callouts:[{hw:"cable3ff",n:"4x",c:"3-pin F\u2013F"}],tags:[{ref:"probe0",text:"IN4"},{ref:"probe1",text:"IN3"},{ref:"probe2",text:"IN2"},{ref:"probe3",text:"IN1"}],tips:[{type:"info",text:"The board numbers its channels IN4 to IN1 from left to right."}]},{id:"g-w-irjump",chapter:"Line sensors",title:"IR board jumpers",cam:c(14,40,14,330,40,36),say:"Push six female-to-female jumpers onto the IR board's 6-pin header now, while you can still reach it. Leave the other ends loose, pointing up through the hole on the right.",callouts:[{hw:"jumperFF",n:"6x",c:"F\u2013F jumper"}],tags:[{ref:"irOut",text:"IN4 IN3 IN2 IN1 GND VCC"}],tips:[{type:"ok",text:"Use six different colors. It makes the shield end easier to get right."}]},{id:"g-jumpers",chapter:"Top deck",title:"Driver jumpers",cam:c(-26,90,4,270,-150,40),video:135,say:"Find the three small jumper caps on the L298N driver: on ENA, on ENB, and beside the power terminal. New boards come with them fitted. Leave all three on.",callouts:[{hw:"l298n",n:"1x",c:"L298N"}],tags:[{ref:"inPins",text:"ENA \xB7 ENB"}],tips:[{type:"info",text:"With ENA and ENB capped, the driver is always on. The sketch sets the speed by switching IN2 and IN3 on and off very fast."}]},{id:"g-glue-l298n",chapter:"Top deck",title:"Glue the driver",cam:c(-12,58,0,430,-140,40),video:170,say:"Rest the second plate on the standoffs so everything lines up. Hot-glue the driver near the back, heatsink facing forward.",callouts:[{hw:"gluegun",n:"1x",c:"glue gun"}]},{id:"g-glue-uno",chapter:"Top deck",title:"Glue the UNO",cam:c(36,60,0,400,-40,42),video:200,say:"Put the UNO in its clear case and glue the case in front of the driver. Turn it so the USB socket faces the car's right side, where you can reach it.",callouts:[{hw:"unocase",n:"1x",c:"UNO + case"}]},{id:"g-shield",chapter:"Top deck",title:"Sensor shield",cam:c(52,76,0,300,-45,44),say:"Press the Sensor Shield v5.0 straight down onto the UNO. Push evenly on both ends until every pin is in its socket.",callouts:[{hw:"shield5",n:"1x",c:"Sensor Shield v5"}],board:["SEL"],tags:[{ref:"sel",text:"SEL"}],tips:[{type:"ok",text:"Each pin now has three: G (ground), V (5 V) and S (signal). Signal wires go on S."},{type:"warn",text:"Leave the SEL jumper on, and never connect anything to the blue screw terminal while it is."}]},{id:"g-join",chapter:"Top deck",title:"Join the decks",cam:c(0,52,0,620,-34,22),video:230,say:"Lift the top plate and feed the motor wires and the six IR jumpers up through the holes beside the driver. Then set the plate back on the standoffs and screw it down.",callouts:[{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}],tips:[{type:"bad",text:"Stop turning as soon as a screw is snug. Acrylic cracks."}]},{id:"g-w-motors",chapter:"Wiring",title:"Motors to the driver",cam:c(-20,62,0,300,-95,58),video:330,say:"Twist each pair of same-colored wires together and clamp it in the driver's screw terminals.",links:[["Left motors, both red wires","OUT1"],["Left motors, both black wires","OUT2"],["Right motors, both black wires","OUT3"],["Right motors, both red wires","OUT4"]],diagram:"motors",tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}]},{id:"g-w-in",chapter:"Wiring",title:"Driver to shield",cam:c(6,76,-4,340,-130,44),video:Rt(395,"6:35"),say:"Connect the driver's four input pins to the S pins of D4 to D7 with female-to-female jumpers. The video plugs these into the UNO; the shield has the same pin numbers.",links:[["IN1","D4"],["IN2","D5"],["IN3","D6"],["IN4","D7"]],diagram:"in",board:["D4","D5","D6","D7"],callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"}],tags:[{ref:"inPins",text:"IN1\u2013IN4"},{ref:"sh-D4D7",text:"D4\u2013D7"}]},{id:"g-switch",chapter:"Wiring",title:"Power switch",cam:c(-86,104,24,280,140,26),video:455,say:"Solder the battery holder's red wire to one tab of the switch and a new red wire to the other tab. Hot-glue the switch to the end of the holder.",callouts:[{hw:"holder",n:"1x",c:"2 \xD7 18650"},{hw:"rocker",n:"1x",c:"switch"},{hw:"solder",n:"1x"}],diagram:"switch",tips:[{type:"warn",text:"Soldering is a job for an adult, or for you with an adult beside you."}]},{id:"g-holder",chapter:"Wiring",title:"Battery holder",cam:c(-80,66,0,330,-145,38),video:510,say:"Glue the battery holder across the back of the top plate, with the switch at the right-hand end.",tags:[{ref:"rocker",text:"switch"}]},{id:"g-servo",chapter:"Wiring",title:"Servo",cam:c(100,62,0,240,-35,30),video:545,say:"Push the servo into the slot at the front so its ears rest on the plate and the shaft points up. Fix it with hot glue.",callouts:[{hw:"servo",n:"1x",c:"SG90"}]},{id:"g-w-servo",chapter:"Wiring",title:"Servo plug",cam:c(70,84,6,300,-38,48),video:Rt(560,"9:20"),say:"Plug the servo's 3-pin plug straight onto the D10 pins: brown on G, red on V, orange on S. No jumpers needed.",links:[["Brown","D10 G"],["Red","D10 V"],["Orange (signal)","D10 S"]],diagram:"servo",board:["D10*"],tags:[{ref:"sh-D10",text:"D10"}]},{id:"g-sensor",chapter:"Wiring",title:"Sensor on its arm",cam:c(106,120,0,230,-30,16),video:600,say:"Hot-glue a servo arm to the HC-SR04 along the edge without pins. The sensor is mounted upside down, so its pins point up. Don't put it on the servo yet.",callouts:[{hw:"us",n:"1x",c:"HC-SR04"},{hw:"horn2",n:"1x",c:"servo arm"}],tips:[{type:"info",text:"You fit the sensor after uploading the code, once the servo has turned to face straight ahead."}]},{id:"g-w-sensor",chapter:"Wiring",title:"Sensor wires",cam:c(82,100,0,350,-45,30),video:Rt(630,"10:30"),say:"Connect the ultrasonic sensor to the A1 and A2 pins with four female-to-female jumpers.",links:[["VCC","A1 V"],["Trig","A1 S"],["Echo","A2 S"],["GND","A1 G"]],diagram:"sensor",board:["A1*","A2"],callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"}],tags:[{ref:"sh-A1A2",text:"A1 \xB7 A2"}]},{id:"g-w-ir",chapter:"Wiring",title:"IR board to shield",cam:c(24,66,14,440,55,28),say:"Plug the loose ends of the six IR jumpers onto the shield. The far-left probe's channel goes to A0, and the power pair shares the A0 row.",links:[["IN4 (far left)","A0 S"],["IN3","A3 S"],["IN2","A4 S"],["IN1 (far right)","A5 S"],["GND","A0 G"],["VCC","A0 V"]],diagram:"irout",board:["A0*","A3","A4","A5"],tags:[{ref:"irHole",text:"IR jumpers"},{ref:"sh-A0",text:"A0"},{ref:"sh-A3A5",text:"A3\u2013A5"}]},{id:"g-w-power",chapter:"Wiring",title:"Power wires",cam:c(-14,76,-6,430,-125,46),say:"Clamp the switch's red wire in the driver's 12V terminal and the holder's black wire in GND. Then run two jumpers from the driver to the shield's IIC header: 5V to +, GND to \u2212.",links:[["Battery red, through the switch","12V"],["Battery black","GND"],["Driver 5V","IIC +"],["Driver GND","IIC \u2212"]],diagram:"power",board:["IIC+","IIC-"],callouts:[{hw:"jumperFM",n:"2x",c:"M\u2013F jumper"}],tags:[{ref:"drv-5V",text:"5V"},{ref:"sh-IIC",text:"IIC + \u2212"}],tips:[{type:"warn",text:"This differs from the video. The shield covers the UNO's VIN pin, so the UNO now runs on the driver's 5V output. Keep the driver's 5V-EN jumper on."},{type:"info",text:"Clamp the male end of each jumper in the driver's screw terminal."}]},{id:"g-power",chapter:"Code and test",title:"Power check",cam:c(-74,70,14,330,-150,38),video:735,power:!0,say:"Put two 18650 cells in the holder, flat end against the spring, and switch on. The lights on the UNO, the shield, the driver and the IR board come on. Switch off again.",callouts:[{hw:"cells",n:"2x",c:"18650"}],tags:[{ref:"rocker",text:"ON"}],tips:[{type:"bad",text:"No lights? Switch off, then check which way the cells face and the wires at the driver's 12V, GND and 5V terminals."}]},{id:"g-ir-cal",chapter:"Code and test",title:"Tune the IR probes",cam:c(104,24,0,340,-24,14),power:!0,say:"Stick a strip of black electrical tape on white paper. Switch on and slide the car slowly across the tape. Turn each blue knob until its LED changes cleanly as its probe crosses the tape.",tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"ok",text:"Tune in the room where the car will run. Lighting changes the readings."},{type:"bad",text:"An LED that never changes means a loose probe cable, or LEDs too far from the floor."}]},{id:"g-upload",chapter:"Code and test",title:"Upload the code",cam:c(40,62,40,400,45,30),video:760,say:"Switch the battery off and connect the USB cable. This sketch follows lines with the IR probes and steers around things with the ultrasonic sensor. It needs no extra library.",ol:["In the Arduino IDE, choose File \u203A New Sketch.","Click Copy on the sketch below, then select everything in the new sketch and paste over it.","Choose Tools \u203A Board \u203A Arduino Uno, then Tools \u203A Port. Not sure which port? Device Manager \u203A Ports (COM & LPT) lists the Arduino.","Click Upload. When it finishes, the servo turns to face straight ahead."],code:nn,codeName:rn,callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"warn",text:"Keep the battery switch off while the USB cable is plugged in, so only one supply feeds the shield's 5 V."},{type:"info",text:`Robot Lk's own sketch also runs on this wiring, but it only avoids obstacles and needs the NewPing library. It's on <a href="https://robotlk.com/how-to-build-an-obstacle-avoidance-robot-car-using-arduino/" target="_blank" rel="noopener">his tutorial page</a>.`}]},{id:"g-ir-test",chapter:"Code and test",title:"Check the sensors",cam:c(80,36,20,600,34,20),say:"Leave the USB cable in and open Tools \u203A Serial Monitor at 9600 baud. While the car waits, it prints its four probes, far left to far right, with 1 for black, then the distance the ultrasonic sensor measures. Slide the car slowly across the tape: each digit should flip as its probe crosses. Then point the sensor at your hand: the distance should follow it.",callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"info",text:"A digit that never changes points to that probe's jumper on A0, A3, A4 or A5."},{type:"warn",text:"Digits show 1 over white and 0 over the tape? Your board reads the other way round. Set LINE_BLACK to LOW in the sketch and upload again."},{type:"info",text:"Distance stuck at -- ? Check the sensor's jumpers on A1 and A2."}]},{id:"g-fit",chapter:"Code and test",title:"Fit the sensor",cam:c(104,88,0,250,-30,18),video:865,say:"Once the code runs, the servo turns to its straight-ahead position. Unplug the USB cable, then press the sensor's arm onto the servo shaft with the sensor facing forward.",tips:[{type:"ok",text:"Sensor looks straight ahead.",svg:Wt},{type:"bad",text:"Don't turn the servo shaft by hand from now on."}]},{id:"g-test",chapter:"Code and test",title:"Test drive",cam:c(0,58,0,640,-38,24),video:1060,power:!0,auto:!0,pinmap:!0,say:"Put the car on the floor, away from any tape, and switch on. Hold your hand in front of the sensor, closer than 10 cm, then pull it away. The car explores: it drives forward, and when something is closer than 30 cm it backs up, looks right and left, and turns toward the side with more room.",tips:[{type:"ok",text:"Lift the car to stop it. The probes no longer see the floor, so it stops and waits for the next wave."}]},{id:"g-line",chapter:"Code and test",title:"Follow a line",cam:c(40,30,0,560,-24,14),power:!0,auto:!0,say:"Make a loop of black electrical tape on a light, matte floor, with curves no tighter than a dinner plate. Set the car on the tape, facing along it, then switch on and wave. The car follows the line and stops while your hand blocks the way.",tips:[{type:"ok",text:"A black patch about 10 cm long across the tape makes a finish box. The car stops on it."},{type:"info",text:"Tape between the two middle probes at the start? The car explores for a moment, then finds the line and follows it."},{type:"info",text:"If it loses the line for 2 seconds, it explores until it finds a line again."}]},{id:"g-servo-power",chapter:"Code and test",title:"Servo battery",cam:c(-5,66,20,640,58,32),say:"Only if the car restarts whenever the servo moves: give the servo its own 4-AA pack. Switch everything off and pull the SEL cap off the shield. Set the pack on the battery holder, then clamp its red wire in the blue terminal's VCC side and its black wire in GND.",callouts:[{hw:"aa4",n:"1x",c:"4 \xD7 AA holder"},{hw:"aacell",n:"4x",c:"AA 1.5 V"},{hw:"gluegun",n:"1x",c:"or tape"}],diagram:"servobat",board:["SEL","TERM"],tags:[{ref:"selOff",text:"SEL off"},{ref:"term",text:"VCC \xB7 GND"},{ref:"aaPack",text:"4 \xD7 AA"}],tips:[{type:"bad",text:"Never put the SEL cap back while the AA pack is connected. It would join the pack to the UNO's 5 V."},{type:"info",text:"Only the servo's power pins now get the pack's 6 V, which suits a servo. The sensors stay on the UNO's 5 V, and the servo can no longer pull it down."},{type:"ok",text:"Switch the AA pack off with the main battery, or take a cell out if the pack has no switch."}]},{id:"g-trouble",chapter:"Code and test",title:"Fix common problems",cam:c(-20,64,0,340,-95,55),video:900,final:!0,say:"Most problems are fixed by changing one number near the top of the sketch. Change it, then upload again with the battery off.",fixes:[{title:"Wheels turn the wrong way",text:"Swap the two wires of that side at the driver: OUT1 and OUT2 for the left wheels, OUT3 and OUT4 for the right. Or set that side to true in the sketch.",code:"const bool LEFT_INVERT = true;",video:925},{title:"Steers away from the line",text:"Check that the far-left probe goes to A0 and the left motors to OUT1 and OUT2. If the Serial Monitor shows 1 over white floor, change this line.",code:"const int LINE_BLACK = LOW;"},{title:"Runs off the line on curves",text:"Slow it down: try 120 to 150. If it still runs off, raise KP a little. If it zig-zags on straight tape, raise KD.",code:"const int LINE_SPEED = 130;"},{title:"Bumps into things",text:"Make it stop sooner: try 30 to 45.",code:"const int STOP_CM = 40;"},{title:"Spins too far when it turns",text:"Shorten the turn: try 250 to 400.",code:"const unsigned long TURN_MS = 300;"},{title:"Won't start when you wave",text:"Hold your hand closer than 10 cm for a moment, then pull it away. Still nothing? In the Serial Monitor the distance should change as your hand moves. If it stays at --, check the sensor wires on A1 and A2."},{title:"Stops by itself",text:"And waits for a wave? All four probes saw black, from a dark patch or a gap under the car, or the UNO restarted because the cells are low. Charge the cells and try again."},{title:"Restarts when the servo moves",text:"The servo pulls the UNO's 5 V down each time it starts. Give the servo its own battery, as in the Servo battery step."}],tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}],helper:!0}],an=[{id:"r-tools",chapter:"Get ready",title:"What you need",preview:!0,auto:!0,cam:c(0,62,0,600,-40,24),say:"This car uses two motors, two wheels and the electronics from the 4WD kit, on a 3D-printed chassis with a ball caster. You also need two 18650 cells, a glue gun and a soldering iron. The 16 mm caster ball is printed too, or use a steel one.",callouts:[{hw:"screwdriver",n:"1x",c:"Phillips"},{hw:"gluegun",n:"1x",c:"glue gun"},{hw:"solder",n:"1x",c:"soldering iron"},{hw:"ball16",n:"1x",c:"16 mm ball"},{hw:"cells",n:"2x",c:"18650 3.7 V"}],tips:[{type:"warn",text:"Use two 3.7 V 18650 Li-ion cells, 7 to 10 V in total. A 9 V battery or AA cells can't drive the motors well."},{type:"info",text:"The glue gun and the soldering iron get hot. Do those steps with an adult."}],helper:!0},{id:"r-print",chapter:"Get ready",title:"Print the chassis",preview:!0,cam:c(0,40,0,560,-30,40),say:"Print the parts first, in PLA, from the STL files on this page: the bottom deck with the caster post, probe shelf and four spacers (about 3 hours), then the top deck with the two halves of the caster ball (about 1\xBD hours). Then follow the steps.",callouts:[{hw:"r2bottom",n:"1x",c:"bottom deck"},{hw:"r2top",n:"1x",c:"top deck"},{hw:"r2caster",n:"1x",c:"caster post"},{hw:"r2shelf",n:"1x",c:"probe shelf"},{hw:"r2spacer",n:"4x",c:"spacer"}],tips:[{type:"ok",text:"Before you build, push one T-bracket into a slot. It should slide in with a light push."},{type:"info",text:"The print settings are on the lesson page, under 3D Print the Parts."}]},{id:"r-parts",chapter:"Get ready",title:"Check the parts",preview:!0,auto:!0,inventory:!0,cam:c(0,62,0,600,-10,30),say:"Tap each part as you find it. Half of the 4WD kit's motors, wheels and brackets are spare in this build."},{id:"r-brackets",chapter:"Bottom deck",title:"Motor brackets",cam:c(-10,26,0,440,60,-6),say:"Hold each motor between two clear T-shaped brackets, with the narrow tab of each bracket pointing up. Push two M3 \xD7 30 screws through bracket, motor and bracket, then add the nuts.",callouts:[{hw:"motor",n:"2x"},{hw:"tbracket",n:"4x",c:"T-bracket"},{hw:"M3x30",n:"4x",c:"M3 \xD7 30"},{hw:"nutM3",n:"4x",c:"M3 nut"}],tips:[{type:"info",text:"Unlike the 4WD, these motors hang under the deck, so the brackets go on upside down."},{type:"bad",text:"Don't overtighten. The acrylic brackets crack easily."}]},{id:"r-motors",chapter:"Bottom deck",title:"Motors under the deck",cam:c(-16,36,0,420,65,-8),say:"From underneath, push each motor's two bracket tabs up into the slots beside a wheel well, shafts pointing out and the motors toward the back. Put a dab of hot glue over each tab where it pokes through the top.",callouts:[{hw:"gluegun",n:"1x",c:"glue gun"}],tags:[{ref:"motor:L",text:"L"},{ref:"motor:R",text:"R"},{ref:"stems",text:"glue tabs"}],tips:[{type:"ok",text:"Label the motor wires with tape now: L and R."},{type:"info",text:"On the floor, the car's weight pushes the brackets up against the deck. The glue only stops them dropping out when you lift the car."}]},{id:"r-wheels",chapter:"Bottom deck",title:"Wheels",cam:c(0,30,0,520,-42,16),say:"Line up the flat in each wheel hole with the flat on the shaft, then push the wheel straight on. Hold the motor from behind while you push.",callouts:[{hw:"wheel",n:"2x"}],tips:[{type:"ok",text:"Spin each wheel by hand. It should turn freely without rubbing the deck."}]},{id:"r-caster",chapter:"Bottom deck",title:"Ball caster",cam:c(-78,26,0,260,-150,10),say:"Press the 16 mm ball into the caster post until it snaps between the four fingers. Bolt the post under the two holes at the back with M3 \xD7 10 screws from the top and nuts underneath.",callouts:[{hw:"r2caster",n:"1x",c:"caster post"},{hw:"ball16",n:"1x",c:"16 mm ball"},{hw:"M3x10",n:"2x",c:"M3 \xD7 10"},{hw:"nutM3",n:"2x",c:"M3 nut"}],tags:[{ref:"casterBall",text:"16 mm ball"}],tips:[{type:"ok",text:"The ball should spin freely in every direction."},{type:"info",text:"Printed ball: push a 5 mm piece of filament into the hole of one half, glue the two halves together and sand the seam. It slides more than it rolls, so it suits smooth floors. A 16 mm (or 5/8 inch) steel bearing ball rolls better."}]},{id:"r-shelf",chapter:"Bottom deck",title:"Probe shelf",cam:c(84,30,0,300,25,4),say:"Slide an M3 nut into the slot on the inside of each of the shelf's two columns. Hold the shelf under the front of the deck and screw it on with M3 \xD7 10 screws from the top.",callouts:[{hw:"r2shelf",n:"1x",c:"probe shelf"},{hw:"M3x10",n:"2x",c:"M3 \xD7 10"},{hw:"nutM3",n:"2x",c:"M3 nut"}],tags:[{ref:"shelfNut",text:"nut slot"}]},{id:"r-probes",chapter:"Line sensors",title:"IR probes",cam:c(92,22,0,260,40,26),say:"Screw the four IR probes onto the shelf, LEDs over the front edge and pins pointing back. Then bend each probe's two LEDs down so they point at the floor.",callouts:[{hw:"irprobe",n:"4x"},{hw:"M3x10",n:"4x",c:"M3 \xD7 10"},{hw:"nutM3",n:"4x",c:"M3 nut"}],tips:[{type:"info",text:"The holes put the probes 18 mm apart. Aim for the LED tips to sit about 1 cm above the floor."}]},{id:"r-irboard",chapter:"Line sensors",title:"IR board",cam:c(48,52,0,300,-36,44),say:"Set two printed spacers over the two holes at the front of the deck. Put the 4-channel IR board on them, blue knobs up and its four 3-pin headers facing forward, and bolt it down with M3 \xD7 12 screws and nuts.",callouts:[{hw:"irboard",n:"1x",c:"4-channel IR"},{hw:"r2spacer",n:"2x",c:"spacer"},{hw:"M3x12",n:"2x",c:"M3 \xD7 12"},{hw:"nutM3",n:"2x",c:"M3 nut"}],tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"info",text:"No M3 \xD7 12 screws? Hot-glue the board onto the spacers instead."}]},{id:"r-w-probes",chapter:"Line sensors",title:"Probe cables",cam:c(80,36,0,280,50,30),say:"Connect each probe to the header on the board with a 3-pin cable, down through the slot at the front of the deck: OUT to IN, GND to GND, VCC to VCC.",links:[["Far-left probe","IN4"],["Left-middle probe","IN3"],["Right-middle probe","IN2"],["Far-right probe","IN1"]],diagram:"probes",callouts:[{hw:"cable3ff",n:"4x",c:"3-pin F\u2013F"}],tags:[{ref:"slot",text:"front slot"}],tips:[{type:"info",text:"The board numbers its channels IN4 to IN1 from left to right."}]},{id:"r-l298n",chapter:"Between the decks",title:"Driver",cam:c(-35,70,0,260,-140,44),say:"Check that the L298N driver has its three jumper caps: on ENA, on ENB, and beside the power terminal. Hot-glue the driver on the bottom deck between the motors, heatsink facing forward.",callouts:[{hw:"l298n",n:"1x",c:"L298N"},{hw:"gluegun",n:"1x",c:"glue gun"}],tags:[{ref:"inPins",text:"ENA \xB7 ENB"}],tips:[{type:"info",text:"Unlike the 4WD, the driver sits between the decks, right above the motors."}]},{id:"r-w-motors",chapter:"Between the decks",title:"Motors to the driver",cam:c(-40,60,0,300,-120,46),say:"Feed each motor's two wires up through the round hole above it and clamp them in the driver's screw terminals.",links:[["Left motor, red","OUT1"],["Left motor, black","OUT2"],["Right motor, black","OUT3"],["Right motor, red","OUT4"]],diagram:"motors2",tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}]},{id:"r-standoffs",chapter:"Between the decks",title:"Four standoffs",cam:c(0,46,0,520,-30,30),say:"Screw the four brass standoffs onto the bottom deck with M3 \xD7 10 screws from underneath.",callouts:[{hw:"standoff30",n:"4x",c:"M3 \xD7 30"},{hw:"M3x10",n:"4x",c:"M3 \xD7 10"}]},{id:"r-w-irjump",chapter:"Between the decks",title:"IR board jumpers",cam:c(20,70,20,340,40,30),say:"Push six female-to-female jumpers onto the IR board's 6-pin header now, while you can still reach it. Gather the other ends where the top deck's right-hand hole will be.",callouts:[{hw:"jumperFF",n:"6x",c:"F\u2013F jumper"}],tags:[{ref:"irOut",text:"IN4 IN3 IN2 IN1 GND VCC"}],tips:[{type:"ok",text:"Use six different colors. It makes the shield end easier to get right."}]},{id:"r-w-drvjump",chapter:"Between the decks",title:"Driver jumpers",cam:c(-40,70,0,360,-150,34),say:"Push four female-to-female jumpers onto the driver's IN1 to IN4 pins and lead them around the back to the right-hand hole. Clamp the male ends of two more jumpers in the driver's 5V and GND terminals and lead them to the left-hand hole.",callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"},{hw:"jumperFM",n:"2x",c:"M\u2013F jumper"}],tags:[{ref:"inPins",text:"IN1\u2013IN4"},{ref:"drv-5V",text:"5V \xB7 GND"}]},{id:"r-switch",chapter:"Top deck",title:"Power switch",cam:c(-30,84,40,260,130,30),say:"Clip the rocker switch into its cut-out in the top deck, from above. Solder a red wire to each of its two tabs underneath.",callouts:[{hw:"r2top",n:"1x",c:"top deck"},{hw:"rocker",n:"1x",c:"switch"},{hw:"solder",n:"1x"}],tags:[{ref:"rocker",text:"switch"}],tips:[{type:"warn",text:"Soldering is a job for an adult, or for you with an adult beside you."}]},{id:"r-holder",chapter:"Top deck",title:"Battery holder",cam:c(-60,86,10,330,-150,40),say:"Glue the battery holder across the back of the top deck. Feed both of its wires down through the rearmost slot, and solder the red one to one of the switch's wires.",callouts:[{hw:"holder",n:"1x",c:"2 \xD7 18650"}],diagram:"switch",tips:[{type:"info",text:"Zip ties through the slots under the holder hold it too, if you prefer them to glue."}]},{id:"r-uno",chapter:"Top deck",title:"Glue the UNO",cam:c(10,86,0,380,-40,44),say:"Put the UNO in its clear case and glue the case in the middle of the top deck. Turn it so the USB socket faces the car's right side.",callouts:[{hw:"unocase",n:"1x",c:"UNO + case"}]},{id:"r-shield",chapter:"Top deck",title:"Sensor shield",cam:c(10,100,0,300,-45,44),say:"Press the Sensor Shield v5.0 straight down onto the UNO. Push evenly on both ends until every pin is in its socket.",callouts:[{hw:"shield5",n:"1x",c:"Sensor Shield v5"}],board:["SEL"],tags:[{ref:"sel",text:"SEL"}],tips:[{type:"ok",text:"Each pin now has three: G (ground), V (5 V) and S (signal). Signal wires go on S."},{type:"warn",text:"Leave the SEL jumper on, and never connect anything to the blue screw terminal while it is."}]},{id:"r-servo",chapter:"Top deck",title:"Servo",cam:c(56,86,0,240,-35,30),say:"Push the servo into the cut-out at the front so its ears rest on the deck and the shaft points up. Fix it with hot glue.",callouts:[{hw:"servo",n:"1x",c:"SG90"}]},{id:"r-w-battery",chapter:"Top deck",title:"Battery wires",cam:c(-50,62,0,340,-150,8),say:"Lift the top deck a little. Clamp the switch's free red wire in the driver's 12V terminal and the holder's black wire in GND.",links:[["Battery red, through the switch","12V"],["Battery black","GND"]],tags:[{ref:"drv-12V",text:"12V"},{ref:"drv-GND",text:"GND"}],tips:[{type:"info",text:"Do this now: once the top deck is screwed on, the driver's terminals are hard to reach."}]},{id:"r-join",chapter:"Top deck",title:"Join the decks",cam:c(0,64,0,600,-34,22),say:"Feed the six IR jumpers and the four driver jumpers up through the right-hand hole, and the 5V and GND jumpers through the left-hand hole. Then set the top deck on the standoffs and screw it down.",callouts:[{hw:"M3x10",n:"4x",c:"M3 \xD7 10"}],tags:[{ref:"holeR",text:"IR + IN jumpers"},{ref:"holeL",text:"5V \xB7 GND"}],tips:[{type:"bad",text:"Stop turning as soon as a screw is snug, or it strips the printed deck."}]},{id:"r-w-in",chapter:"Wiring",title:"Driver to shield",cam:c(10,100,10,320,-40,44),say:"Plug the four driver jumpers onto the S pins of D4 to D7.",links:[["IN1","D4"],["IN2","D5"],["IN3","D6"],["IN4","D7"]],diagram:"in",board:["D4","D5","D6","D7"],tags:[{ref:"sh-D4D7",text:"D4\u2013D7"}]},{id:"r-w-servo",chapter:"Wiring",title:"Servo plug",cam:c(30,104,6,300,-38,48),say:"Plug the servo's 3-pin plug straight onto the D10 pins: brown on G, red on V, orange on S. No jumpers needed.",links:[["Brown","D10 G"],["Red","D10 V"],["Orange (signal)","D10 S"]],diagram:"servo",board:["D10*"],tags:[{ref:"sh-D10",text:"D10"}]},{id:"r-sensor",chapter:"Wiring",title:"Sensor on its arm",cam:c(62,140,0,230,-30,16),say:"Hot-glue a servo arm to the HC-SR04 along the edge without pins. The sensor is mounted upside down, so its pins point up. Don't put it on the servo yet.",callouts:[{hw:"us",n:"1x",c:"HC-SR04"},{hw:"horn2",n:"1x",c:"servo arm"}],tips:[{type:"info",text:"You fit the sensor after uploading the code, once the servo has turned to face straight ahead."}]},{id:"r-w-sensor",chapter:"Wiring",title:"Sensor wires",cam:c(40,120,0,350,-45,30),say:"Connect the ultrasonic sensor to the A1 and A2 pins with four female-to-female jumpers.",links:[["VCC","A1 V"],["Trig","A1 S"],["Echo","A2 S"],["GND","A1 G"]],diagram:"sensor",board:["A1*","A2"],callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"}],tags:[{ref:"sh-A1A2",text:"A1 \xB7 A2"}]},{id:"r-w-ir",chapter:"Wiring",title:"IR board to shield",cam:c(16,96,20,360,50,34),say:"Plug the six IR jumpers onto the shield. The far-left probe's channel goes to A0, and the power pair shares the A0 row.",links:[["IN4 (far left)","A0 S"],["IN3","A3 S"],["IN2","A4 S"],["IN1 (far right)","A5 S"],["GND","A0 G"],["VCC","A0 V"]],diagram:"irout",board:["A0*","A3","A4","A5"],tags:[{ref:"sh-A0",text:"A0"},{ref:"sh-A3A5",text:"A3\u2013A5"}]},{id:"r-w-power",chapter:"Wiring",title:"Shield power",cam:c(0,100,-14,360,-125,40),say:"Plug the two jumpers from the driver onto the shield's IIC header: 5V to +, GND to \u2212.",links:[["Driver 5V","IIC +"],["Driver GND","IIC \u2212"]],diagram:"power",board:["IIC+","IIC-"],tags:[{ref:"sh-IIC",text:"IIC + \u2212"}],tips:[{type:"warn",text:"The shield covers the UNO's VIN pin, so the UNO runs on the driver's 5V output. Keep the driver's 5V-EN jumper on."}]},{id:"r-power",chapter:"Code and test",title:"Power check",cam:c(-50,90,14,330,-150,38),power:!0,say:"Put two 18650 cells in the holder, flat end against the spring, and switch on. The lights on the UNO, the shield, the driver and the IR board come on. Switch off again.",callouts:[{hw:"cells",n:"2x",c:"18650"}],tags:[{ref:"rocker",text:"ON"}],tips:[{type:"bad",text:"No lights? Switch off, then check which way the cells face and the wires at the driver's 12V, GND and 5V terminals."}]},{id:"r-ir-cal",chapter:"Code and test",title:"Tune the IR probes",cam:c(80,30,0,340,-24,14),power:!0,say:"Stick a strip of black electrical tape on white paper. Switch on and slide the car slowly across the tape. Turn each blue knob until its LED changes cleanly as its probe crosses the tape.",tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"ok",text:"Tune in the room where the car will run. Lighting changes the readings."},{type:"bad",text:"An LED that never changes means a loose probe cable, or LEDs too far from the floor."}]},{id:"r-upload",chapter:"Code and test",title:"Upload the code",cam:c(0,82,40,400,45,30),say:"Switch the battery off and connect the USB cable. This sketch is the 4WD sketch with gentler starting values for two wheels and a caster. It follows lines with the IR probes and steers around things with the ultrasonic sensor.",ol:["In the Arduino IDE, choose File \u203A New Sketch.","Click Copy on the sketch below, then select everything in the new sketch and paste over it.","Choose Tools \u203A Board \u203A Arduino Uno, then Tools \u203A Port. Not sure which port? Device Manager \u203A Ports (COM & LPT) lists the Arduino.","Click Upload. When it finishes, the servo turns to face straight ahead."],code:on,codeName:tn,callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"warn",text:"Keep the battery switch off while the USB cable is plugged in, so only one supply feeds the shield's 5 V."}]},{id:"r-ir-test",chapter:"Code and test",title:"Check the sensors",cam:c(60,46,20,600,34,20),say:"Leave the USB cable in and open Tools \u203A Serial Monitor at 9600 baud. While the car waits, it prints its four probes, far left to far right, with 1 for black, then the distance the ultrasonic sensor measures. Slide the car slowly across the tape: each digit should flip as its probe crosses. Then point the sensor at your hand: the distance should follow it.",callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"info",text:"A digit that never changes points to that probe's jumper on A0, A3, A4 or A5."},{type:"warn",text:"Digits show 1 over white and 0 over the tape? Your board reads the other way round. Set LINE_BLACK to LOW in the sketch and upload again."}]},{id:"r-fit",chapter:"Code and test",title:"Fit the sensor",cam:c(60,106,0,250,-30,18),say:"Once the code runs, the servo turns to its straight-ahead position. Unplug the USB cable, then press the sensor's arm onto the servo shaft with the sensor facing forward.",tips:[{type:"ok",text:"Sensor looks straight ahead.",svg:Wt},{type:"bad",text:"Don't turn the servo shaft by hand from now on."}]},{id:"r-test",chapter:"Code and test",title:"Test drive",cam:c(0,62,0,620,-38,24),power:!0,auto:!0,pinmap:!0,say:"Put the car on the floor, away from any tape, and switch on. Hold your hand in front of the sensor, closer than 10 cm, then pull it away. The car explores: it drives forward, and when something is closer than 30 cm it backs up, looks right and left, and turns toward the side with more room.",tips:[{type:"ok",text:"Lift the car to stop it. The probes no longer see the floor, so it stops and waits for the next wave."}]},{id:"r-line",chapter:"Code and test",title:"Follow a line",cam:c(40,34,0,560,-24,14),power:!0,auto:!0,say:"Make a loop of black electrical tape on a light, matte floor, with curves no tighter than a dinner plate. Set the car on the tape, facing along it, then switch on and wave. The car follows the line and stops while your hand blocks the way.",tips:[{type:"ok",text:"A black patch about 10 cm long across the tape makes a finish box. The car stops on it."},{type:"info",text:"If it loses the line for 2 seconds, it explores until it finds a line again."}]},{id:"r-servo-power",chapter:"Code and test",title:"Servo battery",cam:c(-20,86,20,600,58,32),say:"Only if the car restarts whenever the servo moves: give the servo its own 4-AA pack. Switch everything off and pull the SEL cap off the shield. Set the pack on the battery holder, then clamp its red wire in the blue terminal's VCC side and its black wire in GND.",callouts:[{hw:"aa4",n:"1x",c:"4 \xD7 AA holder"},{hw:"aacell",n:"4x",c:"AA 1.5 V"}],diagram:"servobat",board:["SEL","TERM"],tags:[{ref:"selOff",text:"SEL off"},{ref:"term",text:"VCC \xB7 GND"},{ref:"aaPack",text:"4 \xD7 AA"}],tips:[{type:"bad",text:"Never put the SEL cap back while the AA pack is connected. It would join the pack to the UNO's 5 V."},{type:"info",text:"Only the servo's power pins now get the pack's 6 V, which suits a servo. The sensors stay on the UNO's 5 V, and the servo can no longer pull it down."}]},{id:"r-trouble",chapter:"Code and test",title:"Fix common problems",cam:c(-35,62,0,360,-125,12),final:!0,say:"Most problems are fixed by changing one number near the top of the sketch. Change it, then upload again with the battery off.",fixes:[{title:"A wheel turns the wrong way",text:"Swap that motor's two wires at the driver: OUT1 and OUT2 for the left, OUT3 and OUT4 for the right. Or set that side to true in the sketch.",code:"const bool LEFT_INVERT = true;"},{title:"Spins too far when it turns",text:"Two wheels and a caster pivot easily. Shorten the turn: try 200 to 350.",code:"const unsigned long TURN_MS = 250;"},{title:"Zig-zags along the line",text:"Lower KP a little, or raise KD. Slowing down helps too.",code:"const float KP = 20.0;"},{title:"Runs off the line on curves",text:"Slow it down: try 110 to 140. If it still runs off, raise KP a little.",code:"const int LINE_SPEED = 120;"},{title:"Bumps into things",text:"Make it stop sooner: try 30 to 45.",code:"const int STOP_CM = 40;"},{title:"Probes miss the tape",text:"The LEDs may be too far from the floor. Bend them down a little more, then tune the knobs again."},{title:"Stops by itself",text:"And waits for a wave? All four probes saw black, from a dark patch or a gap under the car, or the UNO restarted because the cells are low. Charge the cells and try again."},{title:"Restarts when the servo moves",text:"The servo pulls the UNO's 5 V down each time it starts. Give the servo its own battery, as in the Servo battery step."}],tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}],helper:!0}];function Fe(e,t){let o=[l(-30,0,-10),l(-14,0,12),l(4,0,-12),l(18,0,10),l(30,0,-6)];return Ur(o,e,{r:.9,endA:t[0],endB:t[1]})}function ln(){let e=M(m(6,34,"pot","x",-20,0,0,20),m(4.2,6,"header","x",0,0,0,20),m(1.6,48,"steel","x",27,0,0,12));return e.add(m(1.6,4,"steel","x",53,0,0,4,.3)),e}function hn(){let e=new a.Shape;e.absarc(0,0,16,0,Math.PI*2,!1);let t=new a.Path;t.absarc(0,0,10,0,Math.PI*2,!0),e.holes.push(t);let o=new a.ExtrudeGeometry(e,{depth:15,bevelEnabled:!1,curveSegments:32});return o.rotateX(-Math.PI/2),M(K(o,"black"))}function cn(){let e=M(h(40,6,86,"black"));for(let t=0;t<4;t++)for(let o=0;o<3;o++)e.add(m(4,1.4,"connector","y",-12+o*12,3.4,4+t*10,16));return e.add(m(5,1.4,"wireRed","y",0,3.4,-22,18)),[[0,-33],[0,-11],[-11,-22],[11,-22]].forEach(([t,o])=>e.add(m(3.2,1.4,"connector","y",t,3.4,o,12))),e}function dn(){return M(Fe(["wireBlue"],[{size:[12,8,16],kind:"silver"},{size:[12,4.5,18],kind:"silver"}]))}function un(){return kr(!1).motor}var Ne={M3x30:{name:"M3 \xD7 30 screw",make:()=>re("M3",30,!0),view:[90,8]},M3x12:{name:"M3 \xD7 12 screw",make:()=>re("M3",12,!0),view:[90,8]},M3x10:{name:"M3 \xD7 10 screw",make:()=>re("M3",10,!0),view:[90,8]},M3x8:{name:"M3 \xD7 8 screw",make:()=>re("M3",8,!0),view:[90,8]},M3x6:{name:"M3 \xD7 6 screw",make:()=>re("M3",6,!0),view:[90,8]},M2x12:{name:"M2 \xD7 12 screw",make:()=>re("M2",12,!0),view:[90,8]},M16x12:{name:"M1.6 \xD7 12 screw",make:()=>re("M16",12,!0),view:[90,8]},hornscrew:{name:"tiny arm screw",make:()=>re("M16",6,!0),view:[90,8]},centerscrew:{name:"servo centre screw",make:()=>re("M2",5,!0),view:[90,8]},nutM3:{name:"M3 nut",make:()=>ke("M3"),view:[60,50]},nutM2:{name:"M2 nut",make:()=>ke("M2"),view:[60,50]},nutM16:{name:"M1.6 nut",make:()=>ke("M16"),view:[60,50]},gasket:{name:"plastic gasket",make:()=>vr(3),view:[60,40]},pillar40:{name:"brass pillar M3 \xD7 40",make:()=>dt(40),view:[60,12]},pillar10:{name:"brass pillar M3 \xD7 10",make:()=>dt(10),view:[60,20]},block:{name:"aluminium block",make:()=>ho(),view:[40,25]},motor:{name:"TT gear motor",make:un,view:[-50,28]},wheel:{name:"wheel",make:()=>uo(),view:[70,15]},tracker:{name:"line tracking module",make:()=>{let e=Sr();return e.rotation.x=Math.PI,M(e)},view:[-55,40]},ir:{name:"IR obstacle module",make:()=>Tr(),view:[-50,38]},light:{name:"light sensor (photoresistor)",make:()=>Mr(),view:[-50,38]},us:{name:"HC-SR04 ultrasonic sensor",make:()=>po(),view:[-35,14]},usholder:{name:"ultrasonic holder",make:()=>Ir(),view:[-40,18]},servo:{name:"SG90 micro servo",make:()=>fo(),view:[-40,22]},horn:{name:"servo arm",make:()=>Rr(),view:[-40,40]},servoholder:{name:"servo holder plate",make:()=>Pr(),view:[-40,50]},uno:{name:"UNO R3 board",make:()=>wo(),view:[-40,45]},shield:{name:"expansion board",make:()=>Lr(),view:[-40,50]},bt:{name:"Bluetooth module",make:()=>Hr(),view:[-30,15]},batbox:{name:"2 \xD7 18650 battery box",make:()=>Vt(!1),view:[-45,40]},cells:{name:"18650 cell",make:()=>{let e=m(9.2,65,"cell","z",0,0,0,28);return M(e,m(3.2,1.6,"silver","z",0,0,33.2,16))},view:[-50,25]},plateB:{name:"clear bottom plate",make:()=>br(),view:[-30,55]},plateT:{name:"yellow top plate",make:()=>yr(),view:[-30,55]},film:{name:"protective film",make:()=>xr(),view:[-30,55]},cable3ff:{name:"3-pin F\u2013F Dupont cable",make:()=>Fe(["wireBlack","wireRed","wireYellow"],[ve,ve]),view:[0,70]},cable3xh:{name:"3-pin XH to Dupont cable",make:()=>Fe(["wireRed","wireGreen","wireBlue"],[{size:[5.4,4,9.4],kind:"connector"},ve]),view:[0,70]},cable4xh:{name:"4-pin XH to Dupont cable",make:()=>Fe(["wireRed","wireGreen","wireBlue","wireYellow"],[{size:[5.4,4,13.6],kind:"connector"},Jr]),view:[0,70]},tie:{name:"cable tie",make:()=>{let e=K(new a.TorusGeometry(9,1,6,32),"tie");return e.rotation.x=Math.PI/2.4,M(e,h(4,4,4,"tie",0,0,9))},view:[20,35]},tape:{name:"electrical tape",make:hn,view:[30,45]},screwdriver:{name:"Phillips screwdriver",make:ln,view:[-70,30]},remote:{name:"IR remote",make:cn,view:[-30,55]},usb:{name:"USB cable",make:dn,view:[0,70]}};Object.assign(Ne,{gplate:{name:"acrylic chassis plate",make:()=>Fr(),view:[-30,55]},tbracket:{name:"T-type motor bracket",make:()=>mo(!0),view:[-35,15]},standoff30:{name:"brass standoff M3 \xD7 30",make:()=>dt(30),view:[60,12]},l298n:{name:"L298N motor driver",make:()=>bo(),view:[-150,38]},unocase:{name:"UNO in a clear case",make:()=>yo(),view:[-40,45]},shield5:{name:"Sensor Shield v5.0",make:()=>vo(),view:[-40,52]},irboard:{name:"4-channel IR board",make:()=>So(),view:[-35,50]},irprobe:{name:"IR probe",make:()=>To(),view:[-40,30]},holder:{name:"2 \xD7 18650 battery holder",make:()=>Vt(!1),view:[-45,40]},rocker:{name:"rocker switch",make:()=>xo(),view:[-40,28]},horn2:{name:"servo arm",make:()=>Eo(),view:[-40,40]},jumperFF:{name:"jumper wire, female to female",make:()=>Fe(["wireBlue"],[ve,ve]),view:[0,70]},jumperFM:{name:"jumper wire, male to female",make:()=>Fe(["wireGreen"],[ve,ve]),view:[0,70]},jumperMM:{name:"jumper wire, male to male",make:()=>Fe(["wireOrange"],[ve,ve]),view:[0,70]},gluegun:{name:"hot glue gun",make:Wr,view:[-90,15]},solder:{name:"soldering iron",make:$r,view:[-70,30]},aa4:{name:"4 \xD7 AA battery holder",make:()=>ko(),view:[-40,40]},aacell:{name:"AA cell, 1.5 V",make:()=>M(m(7.25,50.5,"cell","z",0,0,0,20)),view:[-30,30]}});var pn={head:["Part","L298N","Shield pin"],rows:[["Left motors (red, black)","OUT1, OUT2",""],["Right motors (black, red)","OUT3, OUT4",""],["Driver inputs","IN1\u2013IN4","D4\u2013D7 S"],["Motor speed","ENA, ENB capped","D5, D6 pulse"],["Servo plug","","D10 G V S"],["Sensor Trig, Echo","","A1 S, A2 S"],["Sensor VCC, GND","","A1 V, A1 G"],["IR board IN4\u2013IN1","","A0, A3, A4, A5 S"],["IR board VCC, GND","","A0 V, A0 G"],["Battery + (switch), \u2212","12V, GND",""],["UNO power","5V, GND","IIC +, IIC \u2212"]],note:"The sketch uses exactly these pins. Robot Lk's original code uses the same motor, servo and sensor pins, and ignores the IR probes."},Pt={red:"#d8322a",black:"#2a2b2e",brown:"#7a4a2a",orange:"#e8730c",green:"#1f9e4a",blue:"#2b67d6",gray:"#8a8f96",magenta:"#c2399b",yellow:"#e2b80c"},Ao={motors:{label:"Left motors to OUT1 and OUT2, right motors to OUT3 and OUT4",cols:[{title:"Left motors",pins:[["lr","red","\xD72"],["lb","black","\xD72"]]},{title:"L298N",pins:[["OUT1"],["OUT2"],["OUT3"],["OUT4"]]},{title:"Right motors",pins:[null,null,["rb","black","\xD72"],["rr","red","\xD72"]]}],links:[["lr","OUT1","red"],["lb","OUT2","black"],["OUT3","rb","black"],["OUT4","rr","red"]]},in:{label:"Driver inputs IN1 to IN4 go to the S pins of D4 to D7",cols:[{title:"L298N",pins:[["ENA","ENA","jumper on"],["IN1"],["IN2"],["IN3"],["IN4"],["ENB","ENB","jumper on"]]},{title:"Shield",pins:[null,["D4","D4","S"],["D5","D5","S"],["D6","D6","S"],["D7","D7","S"]]}],links:[["IN1","D4","orange"],["IN2","D5","gray"],["IN3","D6","green"],["IN4","D7","magenta"]]},servo:{label:"Servo plug onto D10: brown on G, red on V, orange on S",cols:[{title:"Servo plug",pins:[["sb","brown"],["sr","red"],["so","orange","signal"]]},{title:"Shield D10",pins:[["G"],["V"],["S"]]}],links:[["sb","G","brown"],["sr","V","red"],["so","S","orange"]]},sensor:{label:"Sensor VCC to A1 V, Trig to A1 S, Echo to A2 S, GND to A1 G",cols:[{title:"HC-SR04",pins:[["VCC"],["Trig"],["Echo"],["ug","GND"]]},{title:"Shield",pins:[["a1v","A1","V"],["a1s","A1","S"],["a2s","A2","S"],["a1g","A1","G"]]}],links:[["VCC","a1v","red"],["Trig","a1s","green"],["Echo","a2s","blue"],["ug","a1g","black"]]},probes:{label:"Each probe: OUT to its IN pin on the board, GND to GND, VCC to VCC",cols:[{title:"Each probe",pins:[["po","OUT"],["pg","GND"],["pv","VCC"]]},{title:"IR board",pins:[["bi","IN","IN4\u2026IN1"],["bg","GND"],["bv","VCC"]]}],links:[["po","bi","yellow"],["pg","bg","black"],["pv","bv","red"]]},irout:{label:"IR board IN4, IN3, IN2, IN1 to A0, A3, A4, A5; GND to A0 G; VCC to A0 V",cols:[{title:"IR board",pins:[["i4","IN4"],["i3","IN3"],["i2","IN2"],["i1","IN1"],["ig","GND"],["iv","VCC"]]},{title:"Shield",pins:[["a0s","A0","S"],["a3s","A3","S"],["a4s","A4","S"],["a5s","A5","S"],["a0g","A0","G"],["a0v","A0","V"]]}],links:[["i4","a0s","green"],["i3","a3s","blue"],["i2","a4s","orange"],["i1","a5s","magenta"],["ig","a0g","black"],["iv","a0v","red"]]},power:{label:"Battery to driver 12V and GND; driver 5V and GND to the shield IIC + and \u2212",cols:[{title:"Battery",pins:[["b+","+","via switch"],["b-","\u2212"]]},{title:"L298N",pins:[["12V"],["GND"],["5V"]]},{title:"Shield IIC",pins:[null,["im","\u2212"],["ip","+"]]}],links:[["b+","12V","red"],["b-","GND","black"],["GND","im","black"],["5V","ip","red"]]},switch:{label:"Holder red wire to one switch tab, new red wire from the other tab",cols:[{title:"Holder",pins:[["hr","red wire"]]},{title:"Switch",pins:[["ta","tab 1"],["tb","tab 2"]]},{title:"New wire",pins:[null,["nr","red","to 12V"]]}],links:[["hr","ta","red"],["tb","nr","red"]]},servobat:{label:"AA pack red wire to the blue terminal VCC, black to GND, with the SEL cap off",cols:[{title:"4 \xD7 AA pack",pins:[["ar","red","+"],["ab","black","\u2212"]]},{title:"Blue terminal",pins:[["VCC"],["GND"]]}],links:[["ar","VCC","red"],["ab","GND","black"]]}};function fn(e){let o=e.cols.length,r=o===3?96:122,n=32,s=26,i=24,u=(360-r*o)/(o-1),w=Math.max(...e.cols.map(V=>V.pins.length)),x=s+w*n,S={},H=[];return e.cols.forEach((V,$)=>{let _=$*(r+u);H.push(`<text x="${_+r/2}" y="14" text-anchor="middle" class="ct">${V.title}</text>`),V.pins.forEach((B,ie)=>{if(!B)return;let[A,ee=A,z]=B,Y=s+ie*n;S[A]={ci:$,x:_,y:Y+i/2},H.push(`<rect x="${_+.7}" y="${Y}" width="${r-1.4}" height="${i}" rx="7" class="pp${z==="jumper on"?" pj":""}"/>`),H.push(`<text x="${_+10}" y="${Y+16.5}" class="pl">${ee}</text>`),z&&H.push(`<text x="${_+r-9}" y="${Y+16}" text-anchor="end" class="ps">${z}</text>`)})}),e.links.forEach(([V,$,_])=>{let B=S[V],ie=S[$];if(!B||!ie)return;B.ci>ie.ci&&([B,ie]=[ie,B]);let A=B.x+r,ee=ie.x,z=(A+ee)/2,Y=`M ${A} ${B.y} C ${z} ${B.y}, ${z} ${ie.y}, ${ee} ${ie.y}`;H.push(`<path d="${Y}" class="wu"/><path d="${Y}" class="wr" stroke="${Pt[_]}"/>`),H.push(`<circle cx="${A}" cy="${B.y}" r="3.3" fill="${Pt[_]}"/><circle cx="${ee}" cy="${ie.y}" r="3.3" fill="${Pt[_]}"/>`)}),`<svg viewBox="0 0 360 ${x}" role="img" aria-label="${e.label}">${H.join("")}</svg>`}function wn(e=[]){let n=+(E.w*4.5+28).toFixed(1),s=+(E.h*4.5+10*2).toFixed(1),i=y=>+(14+y*4.5).toFixed(1),u=y=>+(10+y*4.5).toFixed(1),w=new Set(e),x=(y,O)=>w.has(y+"*")||O==="S"&&w.has(y),S=y=>w.has(y)||w.has(y+"*"),H="#161616",V="#ef5a1c",$="#b8400e",_="#8a8a84",B="#f2f1ec",ie="#4b4b46",A=[],ee=(y,O,X,{size:oe=8.5,anchor:ce="middle",color:xe=ie,weight:Re=600}={})=>`<text x="${i(y)}" y="${u(O)}" text-anchor="${ce}" font-size="${oe}" font-weight="${Re}" fill="${xe}" font-family="IBM Plex Mono, monospace">${X}</text>`,z=(y,O,X,oe,ce,xe=H,Re)=>`<rect x="${i(y)}" y="${u(O)}" width="${+((X-y)*4.5).toFixed(1)}" height="${+((oe-O)*4.5).toFixed(1)}" rx="3" fill="${ce}" stroke="${xe}" stroke-width="1.2"${Re?` stroke-dasharray="${Re}"`:""}/>`,Y=(y,O,X,oe)=>`<rect x="${+(i(y)-3.2).toFixed(1)}" y="${+(u(O)-3.2).toFixed(1)}" width="6.4" height="6.4" rx="1.3" fill="${X?V:oe?"#b9b9b2":H}"/>`,De=(y,O,X,oe,ce=8)=>ee(y,O,X,{size:ce,color:oe?$:ie,weight:oe?700:600});A.push(`<rect x="14" y="10" width="${+(E.w*4.5).toFixed(1)}" height="${+(E.h*4.5).toFixed(1)}" rx="9" fill="#ffffff" stroke="${H}" stroke-width="1.6"/>`),A.push(z(10.1,3,41.6,12.7,B,_,"3 3"),z(43.1,3,62.2,12.7,B,_,"3 3"),ee(25.85,9,"LCD",{color:_}),ee(52.65,9,"LCD",{color:_}));let Ae=E.rowsD;E.blocks.forEach(y=>{A.push(z(y[0][1]-1.7,Ae.G-1.7,y[3][1]+1.7,Ae.S+1.7,B)),y.forEach(([O,X])=>{["G","V","S"].forEach(oe=>A.push(Y(X,Ae[oe],x(O,oe)))),A.push(De(X,Ae.S+4.8,O==="AREF"?"AR":O==="GND"?"G":O.slice(1),S(O)))})}),["G","V","S"].forEach(y=>A.push(ee(1.9,Ae[y]+.9,y,{size:8})));let Ie=E.rowsA,Ce=Object.entries(E.colA);A.push(z(Ce[0][1]-1.7,Ie.G-1.7,Ce[5][1]+1.7,Ie.S+1.7,B)),Ce.forEach(([y,O])=>{["G","V","S"].forEach(X=>A.push(Y(O,Ie[X],x(y,X)))),A.push(De(O,Ie.S+4.8,y,S(y),7.5))}),["G","V","S"].forEach(y=>A.push(ee(15.9,Ie[y]+.9,y,{size:8}))),[["UART",E.uart],["IIC",E.iic]].forEach(([y,O])=>{A.push(z(O.pins[0][1]-1.7,O.v-1.7,O.pins[3][1]+1.7,O.v+1.7,B)),O.pins.forEach(([X,oe])=>{let ce=y==="IIC"&&w.has("IIC"+X);A.push(Y(oe,O.v,ce),De(oe,O.v-2.7,X==="-"?"\u2212":X,ce,7))}),A.push(De(O.pins[3][1]+2.6,O.v+.9,y,y==="IIC"&&(w.has("IIC+")||w.has("IIC-")),7).replace('text-anchor="middle"','text-anchor="start"'))}),A.push(z(59.3,26.6,62.1,41.8,B,_),z(64.6,26,67.4,41.4,B));for(let y=0;y<6;y++)A.push(Y(66,27.3+y*2.54,!1,!0));A.push(ee(63.4,24.2,"BT",{size:7,color:_})),A.push(`<circle cx="${i(E.reset[0])}" cy="${u(E.reset[1])}" r="6.5" fill="${H}"/>`,ee(E.reset[0],E.reset[1]-4,"RESET",{size:6.5}));let we=w.has("SEL");A.push(z(E.sel[0]-2.5,E.sel[1]-1.5,E.sel[0]+2.5,E.sel[1]+1.5,we?V:"#e9dfc8",we?$:H),De(E.sel[0]+4.3,E.sel[1]+.9,"SEL",we,7.5).replace('text-anchor="middle"','text-anchor="start"'));let ge=w.has("TERM"),me={size:6.5,anchor:"start",color:ge?$:_,weight:ge?700:600};A.push(z(1.6,45,11.6,55.2,"#2f6fe0"),ee(13.2,48.3,"GND",me),ee(13.2,53.2,"VCC",me)),ge&&A.push(`<rect x="${i(.4)}" y="${u(43.8)}" width="${+(12.4*4.5).toFixed(1)}" height="${+(12.6*4.5).toFixed(1)}" rx="5" fill="none" stroke="${V}" stroke-width="2.4"/>`),[["RESET",24.7],["3V3",28.1],["5V",31.5],["GND",35.6],["VIN",40]].forEach(([y,O])=>A.push(`<circle cx="${i(O)}" cy="${u(50.4)}" r="2.6" fill="none" stroke="${_}" stroke-width="1.2"/>`)),A.push(ee(32.4,47.2,"POWER: pads only",{size:6.5,color:_}));for(let y=0;y<6;y++)A.push(Y(19.9+y*3.14,53.6,!1,!0));for(let y=0;y<4;y++)A.push(Y(53.6+y*3.14,53.6,!1,!0));return`<svg viewBox="0 0 ${n} ${s}" role="img" aria-label="Sensor Shield v5.0 map with this step's pins highlighted">${A.join("")}</svg>`}Object.assign(Ne,{r2bottom:{name:"printed bottom deck",make:()=>Mo(),view:[-30,55]},r2top:{name:"printed top deck",make:()=>Io(),view:[-30,55]},r2caster:{name:"printed caster post",make:()=>Ro(!1),view:[-40,20]},r2shelf:{name:"printed probe shelf",make:()=>Oo(),view:[-140,25]},r2spacer:{name:"printed 5 mm spacer",make:()=>No(),view:[-40,40]},ball16:{name:"16 mm caster ball",make:()=>M(K(new a.SphereGeometry(8,28,18),"steel")),view:[-30,30]}});var gn=[{group:"Printed",items:[["r2bottom",1,"Bottom deck"],["r2top",1,"Top deck"],["r2caster",1,"Caster post"],["r2shelf",1,"Probe shelf"],["r2spacer",4,"Spacer 5 mm (2 spare)"],["ball16",1,"16 mm ball, printed or steel"]]},{group:"Electronics",items:[["uno",1,"Arduino UNO"],["unocase",1,"Clear UNO case"],["shield5",1,"Sensor Shield v5.0"],["l298n",1,"L298N driver"],["us",1,"HC-SR04 sensor"],["servo",1,"SG90 servo + arms"],["irboard",1,"4-channel IR board"],["irprobe",4,"IR probe"],["rocker",1,"Rocker switch"]]},{group:"From the 4WD kit",items:[["motor",2,"TT gear motor"],["wheel",2,"Wheel"],["tbracket",4,"T-bracket"],["standoff30",4,"Standoff M3 \xD7 30"],["M3x10",16,"M3 \xD7 10 screw"],["M3x30",4,"M3 \xD7 30 screw"],["M3x12",2,"M3 \xD7 12 screw"],["nutM3",14,"M3 nut"]]},{group:"Power",items:[["holder",1,"2 \xD7 18650 holder"],["cells",2,"18650 cell, 3.7 V"]]},{group:"Wires and tools",items:[["cable3ff",4,"3-pin F\u2013F cable"],["jumperFF",14,"Jumper F\u2013F"],["jumperFM",2,"Jumper M\u2013F"],["usb",1,"USB cable"],["screwdriver",1,"Screwdriver"],["gluegun",1,"Glue gun"],["solder",1,"Soldering iron"]]}];Object.assign(Ao,{motors2:{label:"Left motor to OUT1 and OUT2, right motor to OUT3 and OUT4",cols:[{title:"Left motor",pins:[["lr","red"],["lb","black"]]},{title:"L298N",pins:[["OUT1"],["OUT2"],["OUT3"],["OUT4"]]},{title:"Right motor",pins:[null,null,["rb","black"],["rr","red"]]}],links:[["lr","OUT1","red"],["lb","OUT2","black"],["OUT3","rb","black"],["OUT4","rr","red"]]}});var I=null;var se={r2wd:{id:"r2wd",name:"3D-printed 2WD",sub:"Printed 2WD \xB7 L298N \xB7 sensor shield \xB7 IR probes",heading:"Build the 2WD smart car",blurb:"A 3D-printed two-deck chassis with two motors and a ball caster, using the 4WD kit's motors and electronics with the same pins and wiring.",facts:[["4\xBD h","printing"],["2\u20133 h","build"],["2 \xD7 18650","cells"]],note:"Unofficial guide. The printed parts are the R2WD files after a fit check: the probe shelf and the caster post are redesigned (v2). Pins, wiring and the sketch follow the 4WD + L298N build, with 2WD tuning.",root:D,build:qr,steps:an,inventory:gn,pinmap:pn,board:wn,invNote:"Counts are what this build uses. The 4WD kit has 8 M3 nuts; this build needs 14.",coverCam:{t:[0,60,0],d:860,az:-36,el:22},setPower(e,t){let o=this.refs.rocker;if(o){if(!e||!t){o.rotation.z=e?.2:-.2;return}o.rotation.z=-.2,Te(380,r=>{o.rotation.z=Zo(-.2,.2,tt(r))},null,650)}},onStep(e,t){G.position.y=0,e.id==="r-join"&&t&&Te(1300,o=>{G.position.y=40*Math.sin(Math.PI*o)},()=>{G.position.y=0},150)},parts:[],refs:{}}};window.CAR4WD_KITS&&Object.keys(se).forEach(e=>{window.CAR4WD_KITS.includes(e)||delete se[e]});Object.values(se).forEach(e=>{e.index=Object.fromEntries(e.steps.map((t,o)=>[t.id,o]))});var b=e=>document.getElementById(e),Ve=b("viewport"),oo=b("gl"),J=null,$t=null,it=null,le=null,q=null,et=de.get("mode","line")==="color"?"color":"line",Q=0,ae=!0,te=[],Co={},mn=new a.Vector3(0,1,0),bn=new a.Vector3(0,0,1);function yn(){try{J=new a.WebGLRenderer({canvas:oo,antialias:!1,alpha:!1,powerPreference:"high-performance"})}catch{J=null}if(!J||!J.capabilities.isWebGL2){let e=document.createElement("div");return e.className="nogl",e.textContent="This device cannot show the 3D view. The step instructions below still work.",Ve.appendChild(e),J=null,!1}return J.outputColorSpace=a.SRGBColorSpace,$t=new ct(J),it=new a.Scene,le=new a.PerspectiveCamera(24,1,8,4e3),le.position.set(500,260,-360),io(it),Object.values(se).forEach(e=>{Ye=e.parts,fe=e.refs,e.build(),e.root.visible=!1,it.add(e.root),e.parts.forEach(t=>{t.obj.userData.part=t}),kn(e.parts)}),q=new Yo(le,oo),q.enableDamping=!0,q.dampingFactor=.09,q.rotateSpeed=.8,q.minDistance=90,q.maxDistance=1400,q.autoRotateSpeed=.7,q.addEventListener("change",Me),q.addEventListener("start",()=>{q.autoRotate=!1,b("hint").hidden=!0}),new ResizeObserver(ot).observe(Ve),!0}function xn(e){I=se[e]||Object.values(se)[0],Ye=I.parts,fe=I.refs,te=I.steps,Co=I.index,J&&Object.values(se).forEach(t=>{t.root.visible=t===I})}function En(){return Math.min(2,Math.max(1.5,window.devicePixelRatio||1))}function ot(){if(!J)return;let e=Math.max(1,Ve.clientWidth),t=Math.max(1,Ve.clientHeight),o=En();J.setPixelRatio(o),J.setSize(e,t,!1),$t.setSize(e,t,o),le.aspect=e/t,ae?le.setViewOffset(e,t,0,-vn(t),e,t):le.clearViewOffset(),le.updateProjectionMatrix(),ae&&I&&pt(I.coverCam,!1),Me()}function vn(e){let t=Ve.getBoundingClientRect(),o=document.querySelector(".cover .headline h1").getBoundingClientRect(),r=document.querySelector(".cover .foot").getBoundingClientRect(),n=Math.max(o.bottom,t.top),s=Math.min(r.top,t.bottom);return s>n?(n+s)/2-t.top-e/2:0}var At=!0,Ct=!1;function Me(){At=!0,!Ct&&J&&(Ct=!0,requestAnimationFrame(Lo))}function Lo(e){let t=ir(e),o=q.update();(At||t||o||q.autoRotate)&&($t.render(it,le,{inkMix:et==="color"?.85:1}),Uo(),At=!1),t||o||q.autoRotate||Ge.size?requestAnimationFrame(Lo):Ct=!1}function zt(e,t){let o=r=>{r!==e.obj&&r.userData.part||(r.isMesh&&t(r),r.children.forEach(o))};o(e.obj)}function Lt(e,t){zt(e,o=>{o.userData.state=t,o.material=wt(o.userData.kind,et,t)})}function kn(e){e.forEach(t=>zt(t,o=>{if(o.userData.kind!=="clear"||o.userData.xrayEdges)return;let r=new a.LineSegments(new a.EdgesGeometry(o.geometry,25),new a.LineBasicMaterial({color:2898496,transparent:!0,opacity:.75}));r.layers.set(ao),r.visible=!1,o.add(r),o.userData.xrayEdges=r}))}var Sn=()=>Object.values(se).flatMap(e=>e.parts);function Ot(e){et=e,de.set("mode",e),b("modeLine").setAttribute("aria-pressed",String(e==="line")),b("modeColor").setAttribute("aria-pressed",String(e==="color")),J&&(Sn().forEach(t=>zt(t,o=>{o.material=wt(o.userData.kind,et,o.userData.state||"base"),o.userData.kind==="clear"&&(o.layers.set(e==="color"?qo:Gt),o.userData.xrayEdges&&(o.userData.xrayEdges.visible=e==="color"))})),Me())}var Se=e=>Co[e];function Ho(e){return new a.Vector3(...e.hold.offset)}function Tn(e,t,o){return o||!e.hold?e.final.pos.clone():t<Se(e.hold.until)?e.final.pos.clone().add(Ho(e)):e.final.pos.clone()}function Mn(e,t,o){if(o)return!e.only&&!e.noPreview;let r=Se(e.step);return!(t<r||e.only&&t!==r||e.hide&&t>=Se(e.hide.from)&&(e.hide.until===void 0||t<Se(e.hide.until)))}function In(e){let t=[];return e.obj.traverse(o=>{o.isMesh&&o.geometry.type==="TubeGeometry"&&t.push(o)}),t}function Rn(e){let t=[];return e.obj.children.forEach(o=>{o.isMesh&&o.geometry.type==="BoxGeometry"&&t.push(o)}),t}function lt(e,t){In(e).forEach(o=>{let r=o.geometry.index.count;o.geometry.setDrawRange(0,t>=1?r:Math.floor(r*t/6)*6)}),Rn(e).forEach(o=>{o.visible=!!o.userData.keep||t>.97})}function bt(e,t){lr();let o=te[e],r=!!o.preview||ae;for(let s of Ye){let i=Mn(s,e,r);s.obj.visible=i,s.guide&&(s.guide.visible=!1),s.obj.quaternion.copy(s.final.quat),s.obj.scale.copy(s.final.scale);let u=Tn(s,e,r);s.obj.position.copy(u),s.grow&&lt(s,1);let w=!r&&Se(s.step)===e,x=!r&&s.hold&&Se(s.hold.until)===e;if(Lt(s,(w||x)&&!s.plain?"new":"base"),s.anim==="peel"&&i&&!r){t&&!Be?Dn(s,u):s.obj.visible=!1;continue}if(!(!i||r||!t||Be)){if(w)s.grow?On(s):s.pop?Nn(s):s.from&&Pn(s,u),s.guide&&!s.hold&&(s.guide.visible=!0);else if(x){let S=s.final.pos.clone().add(Ho(s));s.obj.position.copy(S),Te(s.dur,H=>{s.obj.position.lerpVectors(S,s.final.pos,tt(H))},null,s.holdDelay??s.delay)}}}let n=t&&!Be&&!ae;I.setPower&&I.setPower(!!o.power&&!ae,n),I.onStep&&I.onStep(o,n),Me()}function Pn(e,t){let o=t.clone().add(e.from);e.obj.position.copy(o);let r=e.final.quat.clone(),n=new a.Quaternion;Te(e.dur,s=>{let i=tt(s);e.obj.position.lerpVectors(o,t,i),e.spin&&(n.setFromAxisAngle(mn,(1-i)*Math.PI*6),e.obj.quaternion.copy(r).multiply(n))},()=>{e.obj.position.copy(t),e.obj.quaternion.copy(r)},e.delay)}function On(e){lt(e,0),Te(e.dur,t=>lt(e,so(t)),()=>lt(e,1),e.delay)}function Nn(e){let t=e.final.scale.clone();e.obj.scale.copy(t).multiplyScalar(.001),Te(420,o=>{e.obj.scale.copy(t).multiplyScalar(Math.max(.001,so(o)))},()=>e.obj.scale.copy(t),e.delay)}function Dn(e,t){e.obj.visible=!0;let o=e.final.quat.clone(),r=new a.Quaternion;Te(1300,n=>{let s=tt(n);e.obj.position.set(t.x+40*s,t.y+70*s,t.z),r.setFromAxisAngle(bn,.9*s),e.obj.quaternion.copy(o).multiply(r)},()=>{e.obj.visible=!1,e.obj.position.copy(t),e.obj.quaternion.copy(o),Me()},500+e.delay)}function An(e){let t=le?le.aspect:1.4,o=e.d;t<1.25&&(o*=Math.pow(1.25/Math.max(t,.5),.75));let r=e.az*Oe,n=e.el*Oe,s=new a.Vector3(...e.t);return{pos:new a.Vector3(s.x+o*Math.cos(n)*Math.cos(r),s.y+o*Math.sin(n),s.z+o*Math.cos(n)*Math.sin(r)),t:s}}var Nt=null;function pt(e,t){if(!le)return;let{pos:o,t:r}=An(e);if(Nt&&(Nt.dead=!0),!t||Be){le.position.copy(o),q.target.copy(r),q.update(),Me();return}let n=le.position.clone(),s=q.target.clone();Nt=Te(900,i=>{let u=tt(i);le.position.lerpVectors(n,o,u),q.target.lerpVectors(s,r,u)}),Me()}var Ht=[],ro=b("tags");function Cn(e){if(typeof e=="string")return fe.ports&&fe.ports[e]?fe.ports[e].clone().add(new a.Vector3(0,4,0)):null;if(e.ref&&e.ref.startsWith("motor:")){let t=fe.motors&&fe.motors[e.ref.slice(6)];return t?t.clone():null}return e.ref?fe.points&&fe.points[e.ref]?fe.points[e.ref].clone():null:e.at?new a.Vector3(...e.at):null}function _o(e){ro.innerHTML="",Ht=(e||[]).map(t=>{let o=Cn(t);if(!o)return null;let r=document.createElement("div");return r.className="tag",r.textContent=typeof t=="string"?t:t.text,ro.appendChild(r),{el:r,pos:o}}).filter(Boolean),Uo()}var Xe=new a.Vector3;function Uo(){if(!le||!Ht.length)return;let e=Ve.clientWidth,t=Ve.clientHeight;Ht.forEach(({el:o,pos:r})=>{Xe.copy(r).project(le);let n=Xe.z<1&&Math.abs(Xe.x)<1.1&&Math.abs(Xe.y)<1.1;o.style.display=n?"":"none",o.style.left=((Xe.x+1)/2*e).toFixed(1)+"px",o.style.top=((1-Xe.y)/2*t).toFixed(1)+"px"})}function Ln(e){if(!J)return;let t=Q,o=Ye.filter(n=>n.hw===e&&n.obj.visible&&(Se(n.step)===t||n.hold&&Se(n.hold.until)===t)),r=o.length?o:Ye.filter(n=>n.hw===e&&n.obj.visible);r.forEach(n=>Lt(n,"flash")),Me(),Te(700,()=>{},()=>{r.forEach(n=>Lt(n,Se(n.step)===Q&&!te[Q].preview?"new":"base")),Me()})}var Je=new Map,at=168,ye=null,ht=null,Qe=null,He=null;function Hn(){try{let e=document.createElement("canvas");if(ye=new a.WebGLRenderer({canvas:e,antialias:!1,preserveDrawingBuffer:!0}),!ye.capabilities.isWebGL2){ye=null;return}ye.outputColorSpace=a.SRGBColorSpace,ye.setPixelRatio(1),ye.setSize(at,at,!1),ht=new ct(ye),ht.setSize(at,at,1),ht.comp.uniforms.thick.value=1.35,Qe=new a.Scene,io(Qe),He=new a.PerspectiveCamera(20,1,1,6e3)}catch{ye=null}}var _n=/^(M\d|pillar|standoff|hornscrew|centerscrew)/;function Un(e){if(Je.has(e))return Je.get(e);if(!ye||!Ne[e])return null;let t=Ne[e],o=t.make();o.traverse(S=>{S.isMesh&&(S.material=wt(S.userData.kind,"line","base"))}),Qe.add(o),o.updateMatrixWorld(!0);let r=new a.Box3().setFromObject(o),n=r.getCenter(new a.Vector3),s=r.getSize(new a.Vector3).length()/2;_n.test(e)&&(s=23);let[i,u]=t.view,w=s/Math.sin(10*Oe)*1.04;He.position.set(n.x+w*Math.cos(u*Oe)*Math.cos(i*Oe),n.y+w*Math.sin(u*Oe),n.z+w*Math.cos(u*Oe)*Math.sin(i*Oe)),He.near=Math.max(.5,w-s*3),He.far=w+s*3,He.updateProjectionMatrix(),He.lookAt(n),ht.render(Qe,He,{background:new a.Color("#ffffff")});let x=ye.domElement.toDataURL("image/png");return Qe.remove(o),o.traverse(S=>{S.isMesh&&S.geometry.dispose()}),Je.set(e,x),x}function Bn(e){let t=[...e.querySelectorAll("[data-thumb]")],o=()=>{let r=t.shift();if(!r)return;let n=Un(r.dataset.thumb);if(n){let s=new Image;s.alt="",s.src=n,r.replaceWith(s)}setTimeout(o,0)};o()}var Bo=e=>Je.has(e)?`<img alt="" src="${Je.get(e)}">`:`<span class="ph" data-thumb="${e}">${Ne[e]&&Ne[e].name||e}</span>`,Gn={ok:"\u2713",bad:"\u2715",warn:"!",info:"i"},Go=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");function Fo(e){if(e==null||typeof e=="number"&&!I.video)return"";let t=typeof e=="number"?{id:I.video.id,t:e}:e;return`<a class="vid" href="${`https://www.youtube.com/watch?v=${t.id}`}" target="_blank" rel="noopener"><i aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M3.3 2.2l4.5 2.8-4.5 2.8z"/></svg></i>${t.label||"Watch the video"}</a>`}function Fn(e){let t=Ne[e.hw]&&Ne[e.hw].name||e.hw;return`<button type="button" class="callout" data-hw="${e.hw}" aria-label="${e.n} ${t}">${Bo(e.hw)}<span class="n">${e.n}</span>${e.c?`<span class="c">${e.c}</span>`:""}</button>`}function Vn(e){return`<div class="tip ${e.type}"><span class="g" aria-hidden="true">${Gn[e.type]||"i"}</span><p>${e.text}</p>${e.svg||""}</div>`}function Wn(){return`<div class="helper">${en}<p>Stuck on a step? Ask a teacher or a friend to check it with you before you go on.</p></div>`}function $n(){let e=I.pinmap;return`<div class="tablewrap"><table class="pinmap"><thead><tr>${e.head.map(t=>`<th>${t}</th>`).join("")}</tr></thead><tbody>${e.rows.map(t=>`<tr>${t.map(o=>`<td>${o}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`+(e.note?`<p class="say">${e.note}</p>`:"")}function zn(e,t){return`<div class="codebox"><div class="codebar"><span>${t||"Arduino sketch"}</span><button type="button" class="copy" data-copy>Copy</button></div><pre tabindex="0"><code>${Go(e)}</code></pre></div>`}function jn(e){let t=e.closest(".codebox").querySelector("code"),o=n=>{e.textContent=n,setTimeout(()=>{e.textContent="Copy"},1800)},r=()=>{let n=document.createRange();n.selectNodeContents(t);let s=getSelection();s.removeAllRanges(),s.addRange(n),o("Press Ctrl+C")};try{navigator.clipboard.writeText(t.textContent).then(()=>o("Copied"),r)}catch{r()}}function Xn(e){return`<div class="fixes">${e.map(t=>`<div class="fix"><h3>${t.title}</h3><p>${t.text}</p>${t.code?`<code class="snip">${Go(t.code)}</code>`:""}${Fo(t.video)}</div>`).join("")}</div>`}var Ue={};function Vo(){let e=I.inventory.flatMap(t=>t.items);return[e.filter(([t])=>Ue[t]).length,e.length]}function Kn(){let[e,t]=Vo();return`<div class="inv-head"><h3>In the box</h3><span class="count" id="invCount">${e} of ${t} found</span></div>`+I.inventory.map(o=>`<div class="inv-head"><span class="count">${o.group}</span></div><div class="inv">${o.items.map(([r,n,s])=>`<button type="button" data-inv="${r}" aria-pressed="${Ue[r]?"true":"false"}">${Bo(r)}<span class="n">${n}x</span><span class="c">${s}</span></button>`).join("")}</div>`).join("")+`<p class="note">${I.invNote||"Screw counts are what this build uses or what the kit lists. Your bag may hold a few spares."}</p>`}function _t(e){let t=te[e],o=[];o.push(`<div class="eyebrow"><span class="chip">${t.chapter}</span><span>step ${e+1} of ${te.length}</span></div>`),o.push(`<h2 class="title">${t.title}</h2>`),t.callouts&&o.push(`<div class="callouts">${t.callouts.map(Fn).join("")}</div>`),o.push(`<p class="say">${t.say}</p>`),t.video!=null&&o.push(Fo(t.video)),t.ol&&o.push(`<ol class="olist">${t.ol.map(n=>`<li>${n}</li>`).join("")}</ol>`),t.ext&&o.push(`<div class="ext">${t.ext.map(([n,s])=>`<a href="${s}" target="_blank" rel="noopener"><span>${n}</span><span aria-hidden="true">\u2197</span></a>`).join("")}</div>`),t.code&&o.push(zn(t.code,t.codeName)),t.links&&o.push(`<div class="links">${t.links.map(([n,s])=>`<div class="link"><span>${n}</span><span class="port hot">${s}</span></div>`).join("")}</div>`),t.board&&I.board&&o.push(`<div class="boardmap">${I.board(t.board)}</div>`),t.diagram&&o.push(`<div class="chart">${fn(Ao[t.diagram])}</div>`),t.tips&&o.push(`<div class="tips">${t.tips.map(Vn).join("")}</div>`),t.fixes&&o.push(Xn(t.fixes)),t.inventory&&o.push(Kn()),t.pinmap&&o.push($n()),t.helper&&o.push(Wn());let r=b("sheetInner");r.innerHTML=o.join(""),r.querySelectorAll(".callout").forEach(n=>n.addEventListener("click",()=>Ln(n.dataset.hw))),r.querySelectorAll("[data-copy]").forEach(n=>n.addEventListener("click",()=>jn(n))),r.querySelectorAll("[data-inv]").forEach(n=>n.addEventListener("click",()=>{let s=n.dataset.inv;Ue[s]=!Ue[s],n.setAttribute("aria-pressed",String(!!Ue[s])),de.set(I.id+".inv",Ue);let[i,u]=Vo(),w=b("invCount");w&&(w.textContent=`${i} of ${u} found`)})),Bn(r)}function Yn(e,t){let o=b("sheetInner");if(!t||Be){_t(e),b("sheet").scrollTop=0;return}o.classList.add(t>0?"out-l":"out-r"),setTimeout(()=>{_t(e),b("sheet").scrollTop=0,o.style.transition="none",o.classList.remove("out-l","out-r"),o.classList.add(t>0?"out-r":"out-l"),o.offsetWidth,o.style.transition="",o.classList.remove("out-l","out-r")},170)}function rt(e,t={}){e=ft(e,0,te.length-1);let o=t.animate===!1?0:Math.sign(e-Q);Q=e,de.set(I.id+".step",e),de.set(I.id+".max",Math.max(de.get(I.id+".max",0),e));let r=te[e];b("badgeNum").textContent=String(e+1),b("badge").classList.toggle("wide",e+1>=10),b("chapLbl").textContent=`${r.chapter} \xB7 ${r.title}`,b("countLbl").textContent=`${e+1} / ${te.length}`,b("trackFill").style.width=`${(e+1)/te.length*100}%`,b("prev").disabled=e===0,b("next").disabled=e===te.length-1,b("nextLbl").textContent=e===te.length-1?"Done":"Next",Yn(e,o),J&&(bt(e,t.animate!==!1),pt(r.cam,t.animate!==!1),q.autoRotate=!!r.auto&&!Be,_o(r.tags)),Wo()}var Ut=()=>{ae||rt(Q+1)},Bt=()=>{ae||rt(Q-1)};function Wo(){let e=de.get(I.id+".max",0),t=Object.keys(se).length<2?"":`<li class="kitswitch" role="group" aria-label="Kit">${Object.values(se).map(r=>`<button type="button" data-kit="${r.id}" aria-pressed="${r===I}">${r.name}</button>`).join("")}</li>`,o="";te.forEach((r,n)=>{r.chapter!==o&&(o=r.chapter,t+=`<li class="ch">${o}</li>`),t+=`<li><button type="button" data-go="${n}"${n===Q&&!ae?' aria-current="step"':""}><span class="num">${n+1}</span><span>${r.title}</span><span class="done">${n<e&&n!==Q?"\u2713":""}</span></button></li>`}),b("toc").innerHTML=t}function Zn(){Wo(),b("drawer").hidden=!1;let e=b("toc").querySelector("[aria-current]");(e||b("closeToc")).focus(),e&&e.scrollIntoView({block:"center"})}function qe(){b("drawer").hidden=!0,b("openToc").focus()}function jt(e){xn(e),de.set("kit",I.id),Ue=de.get(I.id+".inv",{}),b("brandSub").textContent=I.sub}function qn(e){se[e]!==I&&(jt(e),Q=-1,rt(de.get(I.id+".step",0),{animate:!0}))}function $o(){document.querySelectorAll(".kitcard").forEach(o=>o.setAttribute("aria-checked",String(o.dataset.kit===I.id))),b("coverTitle").textContent=I.heading||"Build the 4WD smart car",b("coverBlurb").textContent=I.blurb,b("facts").innerHTML=[[String(te.length),"steps"],...I.facts].map(([o,r])=>`<span><b>${o}</b> ${r}</span>`).join(""),b("coverNote").textContent=I.note;let e=de.get(I.id+".step",0),t=b("resume");e>0&&e<te.length?(t.hidden=!1,t.textContent=`Resume at step ${e+1} \xB7 ${te[e].title}`,t.dataset.step=e):t.hidden=!0}function Jn(){ae=!0,b("cover").hidden=!1,b("app").classList.add("covered"),$o(),J&&(bt(0,!1),ot(),q.autoRotate=!Be,_o([]))}function Dt(e){se[e]!==I&&(jt(e),Q=0,$o(),J&&(bt(0,!1),ot()))}function Ke(e=0){ae=!1,b("cover").hidden=!0,b("app").classList.remove("covered"),ot(),Q=-1,rt(e,{animate:!0})}function Qn(){let e=b("slide"),t=b("knob"),o=b("slideFill"),r=0,n=0,s=!1,i=!1,u=()=>e.clientWidth-t.offsetWidth-8,w=S=>{t.style.transform=`translateX(${S}px)`,o.style.width=`${S+27}px`};t.addEventListener("pointerdown",S=>{s=!0,i=!1,r=S.clientX,n=0,t.setPointerCapture(S.pointerId),t.style.transition="none",o.style.transition="none"}),t.addEventListener("pointermove",S=>{s&&(n=ft(S.clientX-r,0,u()),n>6&&(i=!0),w(n))});let x=()=>{s&&(s=!1,t.style.transition=o.style.transition="transform .25s ease, width .25s ease",n>u()*.6?(w(u()),setTimeout(()=>{Ke(0),w(0)},180)):w(0))};t.addEventListener("pointerup",x),t.addEventListener("pointercancel",x),t.addEventListener("click",S=>{if(i){S.preventDefault();return}Ke(0)}),b("resume").addEventListener("click",()=>Ke(Number(b("resume").dataset.step)||0))}function es(){let e=b("sheet"),t=0,o=0,r=0,n=!1;e.addEventListener("pointerdown",s=>{s.pointerType==="mouse"||s.target.closest(".callouts, .boardmap, .chart, .tablewrap, .codebox, code")||(n=!0,t=s.clientX,o=s.clientY,r=performance.now())}),e.addEventListener("pointerup",s=>{if(!n)return;n=!1;let i=s.clientX-t,u=s.clientY-o;Math.abs(i)>50&&Math.abs(i)>Math.abs(u)*1.4&&performance.now()-r<800&&(i<0?Ut:Bt)()}),e.addEventListener("pointercancel",()=>{n=!1}),window.addEventListener("keydown",s=>{if(!(s.target.closest&&s.target.closest("input, textarea"))){if(!b("drawer").hidden){s.key==="Escape"&&qe();return}if(ae){s.key==="Enter"&&!s.target.closest("button, a")&&(s.preventDefault(),Ke(0));return}(s.key==="ArrowRight"||s.key==="PageDown")&&(s.preventDefault(),Ut()),(s.key==="ArrowLeft"||s.key==="PageUp")&&(s.preventDefault(),Bt())}})}function no(e){yn()&&Hn(),document.querySelectorAll(".kitcard").forEach(r=>{se[r.dataset.kit]||r.remove()}),b("kits").hidden=Object.keys(se).length<2;let o=(location.hash||"").slice(1);jt(e.kit||(se[o]?o:de.get("kit",Object.keys(se)[0]))),Ot(et),b("hint").textContent=window.matchMedia("(pointer: coarse)").matches?"drag to turn \xB7 pinch to zoom":"drag to turn \xB7 scroll to zoom",b("next").addEventListener("click",Ut),b("prev").addEventListener("click",Bt),b("openToc").addEventListener("click",Zn),b("closeToc").addEventListener("click",qe),b("scrim").addEventListener("click",qe),b("toc").addEventListener("click",r=>{let n=r.target.closest("[data-kit]");if(n){qe(),ae?Dt(n.dataset.kit):qn(n.dataset.kit);return}let s=r.target.closest("[data-go]");s&&(qe(),ae?Ke(Number(s.dataset.go)):rt(Number(s.dataset.go)))}),b("kits").addEventListener("click",r=>{let n=r.target.closest(".kitcard");n&&Dt(n.dataset.kit)}),b("kits").addEventListener("keydown",r=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(r.key))return;r.preventDefault();let n=Object.keys(se),s=n.indexOf(I.id),i=(s+(r.key==="ArrowRight"||r.key==="ArrowDown"?1:n.length-1))%n.length;Dt(n[i]),document.querySelector(`.kitcard[data-kit="${n[i]}"]`).focus()}),b("modeLine").addEventListener("click",()=>Ot("line")),b("modeColor").addEventListener("click",()=>Ot("color")),b("replay").addEventListener("click",()=>{J&&!ae&&(bt(Q,!0),pt(te[Q].cam,!0))}),b("resetView").addEventListener("click",()=>{J&&pt(ae?I.coverCam:te[Q].cam,!0)}),Qn(),es(),document.fonts&&document.fonts.ready.then(()=>{ae&&ot()}),Q=ft(Number(e.step??0)||0,0,te.length-1),_t(Q),e.cover===!1?Ke(Q):Jn()}window.claude?.hot?.snapshot?.(()=>({step:Q,cover:ae,kit:I&&I.id}));window.claude?.hot?.ready?window.claude.hot.ready(no):no(window.claude?.hot?.data??{});
