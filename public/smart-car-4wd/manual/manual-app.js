import*as a from"three";import{OrbitControls as Yo}from"three/addons/controls/OrbitControls.js";var _e=Math.PI/180,mt=(e,t,o)=>Math.min(o,Math.max(t,e)),qo=(e,t,o)=>e+(t-e)*o,st=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,ho=e=>1-Math.pow(1-e,3),Ue=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,be={get(e,t){try{let o=localStorage.getItem("car4wd."+e);return o===null?t:JSON.parse(o)}catch{return t}},set(e,t){try{localStorage.setItem("car4wd."+e,JSON.stringify(t))}catch{}}},Ut=0,co=1,Zo=2,Ce={line:{clear:"#ffffff",yellow:"#ffffff",black:"#e2e2dd",blackAcrylic:"#dcdcd6",brass:"#f4f4ef",steel:"#f1f1ec",alu:"#f4f4f0",motorYellow:"#ffffff",can:"#f0f0eb",capWhite:"#ffffff",tire:"#d8d8d2",rim:"#ffffff",pcbBlack:"#e6e6e1",pcbBlue:"#f3f3ef",connector:"#ffffff",header:"#d9d9d3",chip:"#cfcfc9",servo:"#f6f6f2",cell:"#ececE6",gasket:"#d6d6d0",sensorDark:"#d4d4ce",ledClear:"#ffffff",pot:"#f0f0ea",silver:"#f2f2ed",film:"#f6efe2",wireRed:"#d9d9d4",wireBlack:"#cfcfc9",ribbon:"#d6d6d0",horn:"#ffffff",ldr:"#e9e9e4"},color:{clear:"#dfeef5",yellow:"#f4c20d",black:"#26272a",blackAcrylic:"#17181a",brass:"#c9a24d",steel:"#a9afb5",alu:"#b8bec5",motorYellow:"#f6d21b",can:"#c4c8cc",capWhite:"#f1f1ee",tire:"#2a2b2e",rim:"#f5c518",pcbBlack:"#1e2023",pcbBlue:"#1f63b3",connector:"#f2efe6",header:"#1a1a1c",chip:"#2c2d30",servo:"#2b5bd0",cell:"#1d7fe0",gasket:"#202124",sensorDark:"#151517",ledClear:"#e9f4ff",pot:"#2f6fe0",silver:"#c9ced3",film:"#e9c9a0",wireRed:"#d8322a",wireBlack:"#222326",ribbon:"#8a5cc7",horn:"#f3f3f0",ldr:"#c9873a"}},kt=new a.Color("#ef5a1c"),Jo=new a.Color("#ffd9c6"),Qo=new a.Color("#161616"),er=new a.Color("#fbfbf8");function Jt(e){let t=new Uint8Array(e.length*4);e.forEach((r,n)=>{let s=Math.round(r*255);t.set([s,s,s,255],n*4)});let o=new a.DataTexture(t,e.length,1,a.RGBAFormat);return o.minFilter=o.magFilter=a.NearestFilter,o.needsUpdate=!0,o}var tr={line:Jt([.8,.9,1]),color:Jt([.56,.78,.94,1])},Qt=new Map;function bt(e,t,o){let r=e+"|"+t+"|"+o,n=Qt.get(r);if(n)return n;let s=new a.Color(Ce[t][e]||"#ff00ff"),i=s.clone();return o==="new"&&(i=t==="line"?Jo.clone():s.clone().lerp(kt,.42)),o==="flash"&&(i=t==="line"?kt.clone().lerp(new a.Color("#ffffff"),.25):s.clone().lerp(kt,.75)),n=new a.MeshToonMaterial({color:i,gradientMap:tr[t]}),e==="clear"&&t==="color"&&(n.transparent=!0,n.opacity=o==="base"?.32:.55,n.depthWrite=!1,n.side=a.DoubleSide),(e==="ledClear"||e==="glue")&&t==="color"&&(n.transparent=!0,n.opacity=e==="glue"?.7:.85),Qt.set(r,n),n}var or=`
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
}`,ut=class{constructor(t){this.r=t,this.size=new a.Vector2(1,1),this.rtId=new a.WebGLRenderTarget(1,1,{depthBuffer:!0}),this.rtId.depthTexture=new a.DepthTexture(1,1),this.rtId.depthTexture.type=a.UnsignedIntType,this.rtColor=new a.WebGLRenderTarget(1,1,{depthBuffer:!0}),this.idMat=new a.ShaderMaterial({vertexShader:or,fragmentShader:rr,uniforms:{uId:{value:0}},side:a.DoubleSide,blending:a.NoBlending}),this.comp=new a.ShaderMaterial({vertexShader:nr,fragmentShader:sr,depthTest:!1,depthWrite:!1,uniforms:{tColor:{value:this.rtColor.texture},tId:{value:this.rtId.texture},tDepth:{value:this.rtId.depthTexture},texel:{value:new a.Vector2},thick:{value:1},near:{value:1},far:{value:1e3},ink:{value:Qo.clone()},inkMix:{value:1}}}),this.quadScene=new a.Scene,this.quadCam=new a.OrthographicCamera(-1,1,1,-1,0,1),this.quadScene.add(new a.Mesh(new a.PlaneGeometry(2,2),this.comp))}setSize(t,o,r){let n=Math.max(1,Math.floor(t*r)),s=Math.max(1,Math.floor(o*r));n===this.size.x&&s===this.size.y||(this.size.set(n,s),this.rtId.setSize(n,s),this.rtColor.setSize(n,s),this.comp.uniforms.texel.value.set(1/n,1/s),this.comp.uniforms.thick.value=Math.max(1,r*.95))}render(t,o,r={}){let n=this.r,s=n.getClearColor(new a.Color),i=n.getClearAlpha(),d=this.idMat;t.overrideMaterial=d,o.layers.set(Ut),n.setRenderTarget(this.rtId),n.setClearColor(8421631,0),n.clear(!0,!0,!0),n.render(t,o),t.overrideMaterial=null,o.layers.enableAll(),n.setRenderTarget(this.rtColor),n.setClearColor(r.background||er,1),n.clear(!0,!0,!0),n.render(t,o),this.comp.uniforms.near.value=o.near,this.comp.uniforms.far.value=o.far,this.comp.uniforms.inkMix.value=r.inkMix??1,n.setRenderTarget(r.target||null),n.render(this.quadScene,this.quadCam),n.setRenderTarget(null),n.setClearColor(s,i)}};function po(e){e.add(new a.AmbientLight(16777215,.28*Math.PI));let t=new a.DirectionalLight(16777215,.72*Math.PI);t.position.set(220,420,-260),e.add(t)}var St=0;function ar(e,t){return e.userData.kind=t,St=St%250+1,e.userData.pid=(St+2)/255,e.onBeforeRender=(o,r,n,s,i)=>{i&&i.uniforms&&i.uniforms.uId&&(i.uniforms.uId.value=e.userData.pid,i.uniformsNeedUpdate=!0)},e.layers.set(Ut),e}function Z(e,t){let o=new a.Mesh(e,bt(t,"line","base"));return ar(o,t)}var Fe=new Set;function Ne(e,t,o,r=0){let n={start:performance.now()+r,dur:Math.max(1,e),onUpdate:t,onDone:o,dead:!1};return Fe.add(n),n}function ir(e){let t=!1;for(let o of Fe){if(o.dead){Fe.delete(o);continue}if(e<o.start){t=!0;continue}let r=mt((e-o.start)/o.dur,0,1);o.onUpdate(r),r>=1?(Fe.delete(o),o.onDone&&o.onDone()):t=!0}return t}function lr(){for(let e of Fe)e.dead=!0;Fe.clear()}function h(e,t,o,r,n=0,s=0,i=0){let d=Z(new a.BoxGeometry(e,t,o),r);return d.position.set(n,s,i),d}function u(e,t,o,r="y",n=0,s=0,i=0,d=24,p=e){let g=new a.CylinderGeometry(p,e,t,d);r==="x"&&g.rotateZ(-Math.PI/2),r==="z"&&g.rotateX(Math.PI/2);let x=Z(g,o);return x.position.set(n,s,i),x}function M(...e){let t=new a.Group;return e.flat().forEach(o=>o&&t.add(o)),t}var Ge=(e,t)=>new a.Vector2(e,-t);function je(e,t,o){let r=new a.ExtrudeGeometry(e,{depth:t,bevelEnabled:!1,curveSegments:24});return r.rotateX(-Math.PI/2),Z(r,o)}function le(e,t,o,r){let n=new a.Path;return n.moveTo(e,-t),n.lineTo(o,-t),n.lineTo(o,-r),n.lineTo(e,-r),n.closePath(),n}function X(e,t,o){let r=new a.Path;return r.absarc(e,-t,o,0,Math.PI*2,!0),r}function Ft(){let o=Math.atan2(75,46),r=[];for(let s=0;s<=24;s++){let i=-o+2*o*s/24;r.push([37+88*Math.cos(i),88*Math.sin(i)])}r.push([80,75],[80,46],[4.5,46],[4.5,75],[-4.5,75],[-4.5,46],[-80,46],[-80,75]);for(let s=0;s<=24;s++){let i=Math.PI-o+2*o*s/24;r.push([-37+88*Math.cos(i),88*Math.sin(i)])}return r.push([-80,-75],[-80,-46],[-4.5,-46],[-4.5,-75],[4.5,-75],[4.5,-46],[80,-46],[80,-75]),new a.Shape(r.map(([s,i])=>Ge(s,i)))}var uo=[[84,-52],[84,52],[0,-68],[0,68],[-84,-52],[-84,52]],Ot=[["LF",1,-1],["RF",1,1],["LR",-1,-1],["RR",-1,1]],hr=[-13,0,13],cr=18.25,yt=3,dr=cr+yt,pr=40,ur=dr+pr,fr=ur+yt,wr={x:2},gr=fr+10,ds=gr+1.6+9.8,Qe={x:97,z:0};function mr(){let e=Ft();return uo.forEach(([t,o])=>e.holes.push(X(t,o,1.6))),Ot.forEach(([,t,o])=>{[-5,5].forEach(r=>e.holes.push(X(t*62+r,o*21.6,1.6)))}),hr.forEach(t=>{e.holes.push(X(103,t,1.6)),e.holes.push(X(85,t,1.6))}),e.holes.push(le(58,-16,66,16)),e.holes.push(le(-66,-16,-58,16)),[[112,-30],[112,30],[-112,-30],[-112,30],[30,0],[-30,0],[0,-30],[0,30]].forEach(([t,o])=>e.holes.push(X(t,o,1.6))),je(e,yt,"clear")}function br(){let e=Ft();return uo.forEach(([t,o])=>e.holes.push(X(t,o,1.6))),e.holes.push(le(Qe.x-7.5,-12.5,Qe.x+7.5,23)),e.holes.push(le(50,-22,58,22)),e.holes.push(le(-62,-22,-54,22)),Dr().forEach(([t,o])=>e.holes.push(X(t,o,1.6))),[[-88,-26],[-88,26]].forEach(([t,o])=>e.holes.push(X(t,o,1.6))),[[96,-48],[96,48]].forEach(([t,o])=>e.holes.push(X(t,o,1.6))),[[86,-35],[86,-25],[86,25],[86,35]].forEach(([t,o])=>e.holes.push(X(t,o,1.1))),[[Qe.x-12,-14],[Qe.x-12,0],[Qe.x-12,14]].forEach(([t,o])=>e.holes.push(X(t,o,1.6))),[[30,-40],[30,40],[-30,-40],[-30,40],[-110,0]].forEach(([t,o])=>e.holes.push(X(t,o,1.6))),je(e,yt,"yellow")}function yr(){return je(Ft(),.4,"film")}var vr={M3:{hr:2.75,hh:1.9,r:1.45},M2:{hr:1.9,hh:1.4,r:.95},M16:{hr:1.5,hh:1.1,r:.78}};function ge(e,t,o=!1){let r=vr[e],n=new a.LatheGeometry([new a.Vector2(0,0),new a.Vector2(r.hr,0),new a.Vector2(r.hr,r.hh*.45),new a.Vector2(r.hr*.78,r.hh*.92),new a.Vector2(0,r.hh)],20),s=M(Z(n,"steel"),u(r.r,t,"steel","y",0,-t/2,0,14)),i=r.hr*1.2;if(s.add(h(i,.3,.35,"chip",0,r.hh*.98,0),h(.35,.3,i,"chip",0,r.hh*.98,0)),o){let d=e==="M3"?.75:.5;for(let p=-1.2;p>-t+.4;p-=d){let g=Z(new a.TorusGeometry(r.r,.13,4,18),"steel");g.rotation.x=Math.PI/2,g.position.y=p,s.add(g)}}return s.userData.screw={size:e,len:t},s}function qe(e){let t=e==="M3"?5.5:e==="M2"?4:3.2,o=e==="M3"?2.4:e==="M2"?1.6:1.3,r=e==="M3"?1.55:e==="M2"?1.05:.85,n=t/Math.sqrt(3),s=new a.Shape;for(let p=0;p<6;p++){let g=Math.PI/6+p*Math.PI/3;p?s.lineTo(n*Math.cos(g),n*Math.sin(g)):s.moveTo(n*Math.cos(g),n*Math.sin(g))}s.closePath();let i=new a.Path;i.absarc(0,0,r,0,Math.PI*2,!0),s.holes.push(i);let d=new a.ExtrudeGeometry(s,{depth:o,bevelEnabled:!1,curveSegments:16});return d.rotateX(-Math.PI/2),M(Z(d,"steel"))}function xr(e=3){let t=new a.Shape;t.absarc(0,0,3,0,Math.PI*2,!1);let o=new a.Path;o.absarc(0,0,1.65,0,Math.PI*2,!0),t.holes.push(o);let r=new a.ExtrudeGeometry(t,{depth:e,bevelEnabled:!1,curveSegments:20});return r.rotateX(-Math.PI/2),M(Z(r,"gasket"))}function ft(e){let t=5/Math.sqrt(3);return M(u(t,e,"brass","y",0,e/2,0,6))}function fo(){return M(h(16,22.5,8,"alu",0,0,0),u(1.6,8.2,"chip","z",0,7.5,0,12),u(1.6,8.2,"chip","z",0,-7.5,0,12))}function wo(){let e=new a.Group;e.add(h(37,22.5,18.8,"motorYellow",7.5,0,0)),e.add(h(6,7,3,"motorYellow",-14,0,0));let t=u(10,23,"can","x",37.5,0,0,28);return t.scale.z=.8,e.add(t),e.add(u(8.5,4,"capWhite","x",51,0,0,24)),e.add(u(3,1.6,"capWhite","x",53.8,0,0,16)),e.add(h(1.2,3,1.6,"steel",53.6,6.2,0),h(1.2,3,1.6,"steel",53.6,-6.2,0)),e.add(u(2.7,36,"capWhite","z",0,0,0,16)),e}function Er(e=!0){let t=wo(),o={motor:t,block:null,screws:[],nuts:[]};if(e){let r=fo();r.position.set(20,0,-9.4-4),t.add(r),o.block=r,[7.5,-7.5].forEach(n=>{let s=ge("M3",30);s.rotation.x=Math.PI/2,s.position.set(20,n,9.4+.01),t.add(s),o.screws.push(s);let i=qe("M3");i.rotation.x=-Math.PI/2,i.position.set(20,n,-17.4),t.add(i),o.nuts.push(i)})}return o}function go(){let e=[[22.5,-12],[28.5,-13],[31.4,-11.6],[32.5,-8],[32.5,8],[31.4,11.6],[28.5,13],[22.5,12]].map(([s,i])=>new a.Vector2(s,i));e.push(new a.Vector2(22.5,-12));let t=new a.LatheGeometry(e,56);t.rotateX(Math.PI/2);let o=M(Z(t,"tire")),r=[[22.6,-10],[19.5,-10],[19.5,9],[22.6,9]].map(([s,i])=>new a.Vector2(s,i));r.push(new a.Vector2(22.6,-10));let n=new a.LatheGeometry(r,48);n.rotateX(Math.PI/2),o.add(Z(n,"rim")),o.add(u(6.5,14,"rim","z",0,0,0,24));for(let s=0;s<5;s++){let i=s*(Math.PI*2/5),d=h(14,5.2,3,"rim",0,0,5.5);d.position.set(Math.cos(i)*12.8,Math.sin(i)*12.8,5.5),d.rotation.z=i,o.add(d)}return o.add(h(4,1.6,.4,"chip",0,0,7.05)),o}function vt(e,t="steel",o=6,r="x"){let n=new a.Group;for(let s=0;s<e;s++){let i=(s-(e-1)/2)*2.54,d=r==="x"?h(o,.64,.64,t,0,0,i):h(.64,o,.64,t,i,0,0);n.add(d)}return n}function kr(){let e=M(h(42,1.6,10.5,"pcbBlack"));e.add(h(10,6.5,5.8,"sensorDark",15.5,-4.05,0)),e.add(u(2.4,2,"ledClear","y",13,-8.3,-1.4,14),u(2.4,2,"sensorDark","y",18,-8.3,1.4,14)),e.add(h(6.5,4.5,6.5,"pot",-1,-3.05,0),u(1.6,1,"pot","y",-1,-5.8,0,12)),e.add(h(5,1.6,4,"chip",-10,-1.6,0)),e.add(h(2.5,2.5,7.6,"header",-19.6,-1.6,0));let t=vt(3,"steel",6.5,"x");return t.position.set(-24,-1.6,0),e.add(t),e.userData.pinEnd=new a.Vector3(-27,-1.6,0),e}function Sr(){let e=M(h(31,1.6,14.5,"pcbBlue"));e.add(u(2.5,6,"ledClear","x",17.5,3.4,-3.2,16),u(2.5,6,"sensorDark","x",17.5,3.4,3.2,16)),e.add(h(6.5,4.5,6.5,"pot",4,3,0),h(1.4,1,3.2,"chip",4,5.6,0)),e.add(h(5,1.5,4,"chip",-3.5,1.55,-3)),e.add(h(2.5,2.5,7.6,"header",-13.2,2.05,0));let t=vt(3,"steel",7,"x");return t.position.set(-17.5,2.05,0),e.add(t),e.userData.pinEnd=new a.Vector3(-21,2.05,0),e}function Tr(){let e=M(h(18.5,1.6,15,"pcbBlack"));e.add(u(.3,6,"steel","y",6,3.8,-1.2,6),u(.3,6,"steel","y",6,3.8,1.2,6)),e.add(u(2.6,1.8,"ldr","y",6,7.4,0,20)),e.add(h(3,1.2,2.2,"chip",-1,1.4,3.5)),e.add(h(2.5,2.5,7.6,"header",-7.5,2.05,0));let t=vt(3,"steel",6.5,"x");return t.position.set(-11.6,2.05,0),e.add(t),e.userData.pinEnd=new a.Vector3(-15,2.05,0),e}function mo(){let e=M(h(1.6,20,45,"pcbBlue"));[-13,13].forEach(o=>{e.add(u(8,12.2,"silver","x",6.9,1,o,32)),e.add(u(6.1,.6,"sensorDark","x",13.1,1,o,28))}),e.add(h(3.4,4.5,11,"silver",2.5,6.4,0)),e.add(h(2.4,2.5,10.2,"header",-2,-8.8,0));let t=vt(4,"steel",7,"y");return t.rotation.y=Math.PI/2,t.position.set(-2,-13,0),e.add(t),e.userData.pinEnd=new a.Vector3(-2,-16.5,0),e}function Ir(){let e=new a.Shape;e.moveTo(-23,0),e.lineTo(23,0),e.lineTo(23,38),e.lineTo(-23,38),e.closePath();let t=new a.Path;t.moveTo(-8,4),t.lineTo(-8,18),t.lineTo(8,18),t.lineTo(8,4),t.closePath(),e.holes.push(t),[[-19.5,34.5],[19.5,34.5],[-19.5,17.5],[19.5,17.5]].forEach(([s,i])=>{let d=new a.Path;d.absarc(s,i,1,0,Math.PI*2,!0),e.holes.push(d)});let o=new a.ExtrudeGeometry(e,{depth:3,bevelEnabled:!1,curveSegments:12});o.rotateY(Math.PI/2);let r=Z(o,"blackAcrylic");r.position.set(-3,0,0);let n=h(26,3,24,"blackAcrylic",-13,1.5,0);return M(r,n)}function bo(){let e=new a.Group;e.add(h(12.2,22.7,22.8,"servo",0,-15.9+22.7/2-2.5+2.5,5.5)),e.add(h(12.2,2.5,32.3,"servo",0,-1.25,5.5)),e.add(u(5.9,4,"servo","y",0,8.8,0,24)),e.add(u(2.6,2.4,"servo","y",0,10.2,7,16)),e.add(u(2.4,3.2,"horn","y",0,12.4,0,16));let t=h(2.8,4,1.2,"ribbon",0,-12,17.5);return e.add(t),e.userData.shaftTop=14,e}function Pr(){return M(u(3.6,3.4,"horn","y",0,1.7,0,18),h(19,1.6,4.6,"horn",-8,.8,0))}function Mr(){let e=new a.Shape;e.moveTo(-17,-20),e.lineTo(17,-20),e.lineTo(17,22),e.lineTo(-17,22),e.closePath();let t=new a.Path;t.moveTo(-6.4,-6.2),t.lineTo(-6.4,17.2),t.lineTo(6.4,17.2),t.lineTo(6.4,-6.2),t.closePath(),e.holes.push(t),[[-12,-14],[-12,0],[-12,14]].forEach(([r,n])=>{let s=new a.Path;s.absarc(r,n,1.6,0,Math.PI*2,!0),e.holes.push(s)});let o=new a.ExtrudeGeometry(e,{depth:3,bevelEnabled:!1,curveSegments:12});return o.rotateX(Math.PI/2),M(Z(o,"blackAcrylic"))}function yo(){let e=M(h(68.6,1.6,53.3,"pcbBlack",0,.8,0)),t=(r,n)=>[r-34.3,n-26.65],o=(r,n,s,i,d,p,g)=>{let[x,V]=t(d,p);e.add(h(r,n,s,i,x,g,V))};return o(16.2,11,12,"silver",1.8,15.5,1.6+5.5),o(13.8,11,9,"header",5.1,45.5,1.6+5.5),o(35.5,4,7.6,"chip",49,36,1.6+2),o(2.5,8.5,25.5,"header",30,2.6,1.6+4.25),o(2.5,8.5,20.3,"header",54,2.6,1.6+4.25),o(2.5,8.5,20.3,"header",37.5,50.7,1.6+4.25),o(2.5,8.5,15.2,"header",57.5,50.7,1.6+4.25),e.children.slice(-4).forEach(r=>{r.rotation.y=Math.PI/2}),o(6,3.5,6,"header",6,3.5,1.6+1.75),o(4,2,2,"ledClear",6,3.5,1.6+3.8),e}function vo(){return[[13.97,50.8],[15.24,2.54],[66.04,45.72],[66.04,17.78]]}function Nr(e,t,o=0){return new a.Vector3(wr.x-(t-26.65),o,e-34.3)}function Dr(){return vo().map(([e,t])=>{let o=Nr(e,t);return[o.x,o.z]})}var Rr={A1:{u:18.8,v:28.1,w:7.5,d:5.8,pins:2,label:"A1"},B1:{u:30.3,v:28.1,w:7.5,d:5.8,pins:2,label:"B1"},A2:{u:18.8,v:35.2,w:7.5,d:5.8,pins:2,label:"A2"},B2:{u:30.3,v:35.2,w:7.5,d:5.8,pins:2,label:"B2"},BAT:{u:12,v:44.6,w:5.8,d:7.5,pins:2,label:"BAT"},P1:{u:42,v:8.6,w:12.5,d:5.8,pins:4,label:"P1"},P3:{u:57.5,v:18.8,w:15,d:5.8,pins:5,label:"P3"},P6:{u:50,v:44.6,w:5.8,d:10,pins:3,label:"P6 \xB7 A1"},P7:{u:59.5,v:44.6,w:5.8,d:10,pins:3,label:"P7 \xB7 A2"}},Cr={D13:20,D12:22.54,D9:25.08,D8:27.62,D7:30.16,A1:32.7,A2:35.24},eo=41,Or={D10:26.4,D11:28.94,A0:31.48,A3:34.02},Tt=51.6,to={u:57.5,v:8.6},lt={u:26.4,v:44.6},oo={u:40.6,v:44.6};function Ar(){let e=M(h(68.6,1.6,53.3,"pcbBlack",0,.8,0)),t=(n,s)=>[n-34.3,s-26.65],o=(n,s,i,d,p,g,x)=>{let[V,P]=t(p,g),j=h(n,s,i,d,V,x,P);return e.add(j),j},r={ports:{}};return Object.entries(Rr).forEach(([n,s])=>{r.ports[n]=o(s.w,6,s.d,"connector",s.u,s.v,1.6+3),o(s.w-1.6,1,s.d-2,"header",s.u,s.v,1.6+6.2)}),e.userData.refs=r,Object.values(Cr).forEach(n=>{for(let s=0;s<3;s++)o(.64,6,.64,"steel",eo+s*2.54,n,1.6+3+2.5)}),o(7.8,2.5,18.3,"header",eo+2.54,27.62,1.6+1.25),Object.values(Or).forEach(n=>{for(let s=0;s<4;s++)o(.64,6,.64,"steel",Tt+s*2.54+(s===3?2.5:0),n,1.6+5.5)}),o(7.8,2.5,10.4,"header",Tt+2.54,30.2,1.6+1.25),o(2.6,2.5,10.4,"header",Tt+10.1,30.2,1.6+1.25),o(10.2,8.5,2.5,"header",to.u,to.v,1.6+4.25),o(8.5,1.4,6.6,"chip",24.4,16.5,1.6+.7),r.pwrBody=o(6.4,3.2,6.4,"connector",lt.u,lt.v,1.6+1.6),r.pwr=o(2.6,2.6,2.6,"pot",lt.u,lt.v-1.2,1.6+4.4),r.irr=o(5.6,4.6,4.4,"sensorDark",oo.u,oo.v,1.6+2.3),o(5,2.4,3,"header",6,4,1.6+1.2),e}function Lr(){let e=M(h(13,27,1.6,"pcbBlue",0,16.5,0));e.add(h(7,6,1.2,"chip",0,11,1.4),h(9,4,.8,"silver",0,21,1.2));for(let t=0;t<4;t++)e.add(h(.64,6,.64,"steel",(t-1.5)*2.54,1,0));return e}function Wt(e=!1){let t=new a.Group;return t.add(h(41,2,77,"black",0,1,0)),t.add(h(2,13,77,"black",-19.5,6.5,0),h(2,13,77,"black",19.5,6.5,0)),t.add(h(41,20,3,"black",0,10,-37),h(41,20,3,"black",0,10,37)),t.add(h(2,9,70,"black",0,6.5,0)),e&&[-9.6,9.6].forEach(o=>{t.add(u(9.2,65,"cell","z",o,11.2,0,28)),t.add(u(3.2,1.6,"silver","z",o,11.2,33.2,16))}),t}function _r(){let e=new a.Group;return[-9.6,9.6].forEach(t=>{e.add(u(9.2,65,"cell","z",t,11.2,0,28)),e.add(u(3.2,1.6,"silver","z",t,11.2,33.2,16))}),e}function Vr(e,t,o={}){let r=new a.CatmullRomCurve3(e.map(p=>p.clone()),!1,"centripetal",.5),n=t.length,s=o.r||.75,i=new a.Group,d=r.computeFrenetFrames(160,!1);if(t.forEach((p,g)=>{let x=(g-(n-1)/2)*s*2.05,V=[];for(let j=0;j<=160;j++){let A=j/160,S=r.getPointAt(A),D=d.binormals[j].clone().multiplyScalar(x);V.push(S.add(D))}let P=new a.CatmullRomCurve3(V);i.add(Z(new a.TubeGeometry(P,120,s,8,!1),p))}),o.endA){let p=h(...o.endA.size,o.endA.kind);p.position.copy(e[0]),i.add(p)}if(o.endB){let p=h(...o.endB.size,o.endB.kind);p.position.copy(e[e.length-1]),i.add(p)}return i}Object.assign(Ce.line,{redPcb:"#f2f2ed",heatsink:"#dadad4",glue:"#fbfbf7",wireGray:"#d5d5cf",wireMagenta:"#d0d0ca",shieldBlue:"#f3f3ef",yellowHdr:"#ffffff",potWhite:"#ffffff",tape:"#4a4a47"});Object.assign(Ce.color,{redPcb:"#c62a2f",heatsink:"#202124",glue:"#eef2ee",wireGray:"#8d9196",wireMagenta:"#c2399b",shieldBlue:"#1d5aa6",yellowHdr:"#f3cf1d",potWhite:"#f2f2ee",tape:"#151517"});var I={BOT_Y:18.25,T:3,PILLAR:30,shaftX:60,motorZ:40,wheelZ:65.4,STANDOFFS:[[100,-50],[100,50],[0,-56],[0,56],[-100,-50],[-100,50]],L298:{x:-20,z:0},UNO:{x:52},SERVO:{x:108},HOLDER:{x:-88}};I.BOT_TOP=I.BOT_Y+I.T;I.TOP_Y=I.BOT_TOP+I.PILLAR;I.TOP_TOP=I.TOP_Y+I.T;function Hr(){let e=[],t=(o,r,n,s)=>{for(let i=s?1:0;i<=14;i++){let d=r+(n-r)*i/14;e.push([o+30.5*Math.cos(d),75*Math.sin(d)])}};return t(97,0,Math.PI/2),e.push([94,75],[94,52],[26,52],[26,62],[-26,62],[-26,52],[-94,52],[-94,75]),t(-97,Math.PI/2,Math.PI),t(-97,Math.PI,1.5*Math.PI,!0),e.push([-94,-75],[-94,-52],[-26,-52],[-26,-62],[26,-62],[26,-52],[94,-52],[94,-75]),t(97,1.5*Math.PI,2*Math.PI),e.pop(),new a.Shape(e.map(([o,r])=>Ge(o,r)))}function It(e,t,o,r){let n=new a.Path;return[[-r,-o],[r,-o],[r,-r],[o,-r],[o,r],[r,r],[r,o],[-r,o],[-r,r],[-o,r],[-o,-r],[-r,-r]].forEach(([s,i],d)=>d?n.lineTo(e+s,-(t+i)):n.moveTo(e+s,-(t+i))),n.closePath(),n}function xo(e){let t=Hr();return I.STANDOFFS.forEach(([o,r])=>t.holes.push(X(o,r,1.6))),t.holes.push(X(-112,0,8)),e?(t.holes.push(le(90.5,-6.6,114.5,6.6)),t.holes.push(X(-4,-32,7),X(-4,32,7)),[[64,44],[64,-44],[-64,44],[-64,-44]].forEach(([o,r])=>t.holes.push(It(o,r,6,2))),t.holes.push(X(112,40,3.5),X(112,-40,3.5))):([-28,-10,10,28].forEach(o=>t.holes.push(X(121,o,1.6))),[-1,1].forEach(o=>[-1,1].forEach(r=>t.holes.push(le(o*40-6.5,r*29.35-1.5,o*40+6.5,r*29.35+1.5)))),t.holes.push(It(64,0,9,2.5),It(-64,0,9,2.5),X(0,0,7)),t.holes.push(le(-18,-20,18,-16),le(-18,16,18,20))),je(t,I.T,"clear")}var Eo=()=>xo(!1),Gr=()=>xo(!0);function ko(e=!0){let t=e?[[-6.4,-5.5],[6.4,-5.5],[6.4,0],[8,0],[8,24.5],[-8,24.5],[-8,0],[-6.4,0]]:[[-8,0],[8,0],[8,24.5],[-8,24.5]],o=new a.Shape(t.map(([n,s])=>new a.Vector2(n,s)));[3.75,18.75].forEach(n=>{let s=new a.Path;s.absarc(0,n,1.6,0,Math.PI*2,!0),o.holes.push(s)});let r=new a.ExtrudeGeometry(o,{depth:2.5,bevelEnabled:!1,curveSegments:12});return r.translate(0,0,-1.25),M(Z(r,"clear"))}var So={IN1:[-18.4,4.94],IN2:[-18.4,7.48],IN3:[-18.4,10.02],IN4:[-18.4,12.56],OUT1:[-5.01,-21.6],OUT2:[-10.09,-21.6],OUT4:[-3.91,21.6],OUT3:[-8.99,21.6],"12V":[-21.6,-12.73],GND:[-21.6,-7.65],"5V":[-21.6,-2.57]};function To(){let e=M(h(43,1.6,43,"redPcb",0,.8,0));[[-18.4,-18.4],[-18.4,18.4],[18.4,-18.4],[18.4,18.4]].forEach(([r,n])=>e.add(u(1.6,1.7,"chip","y",r,.8,n,12))),e.add(h(4.5,20,19.5,"chip",5.5,11.6,0)),e.add(h(2,25,23,"heatsink",8.75,14.1,0));for(let r=0;r<6;r++)e.add(h(11.5,25,1.3,"heatsink",15.5,14.1,-10.85+r*4.34));let t=(r,n,s,i,d)=>{let p=r*5.08;e.add(i?h(p,10,8,"pot",n,6.6,s):h(8,10,p,"pot",n,6.6,s));for(let g=0;g<r;g++){let x=(g-(r-1)/2)*5.08,V=i?n+x:n,P=i?s:s+x;e.add(u(1.7,.6,"steel","y",V,11.9,P,14)),e.add(i?h(3.2,3.2,.4,"chip",V,5.6,s+d*4.05):h(.4,3.2,3.2,"chip",n+d*4.05,5.6,P))}};t(2,-7.55,-17.5,!0,-1),t(2,-6.45,17.5,!0,1),t(3,-17.5,-7.65,!1,-1),e.add(h(2.5,2.5,15.5,"header",-18.4,2.85,8.75)),[2.4,15.1].forEach(r=>e.add(h(2.5,2.5,2.5,"header",-15.9,2.85,r))),[2.4,4.94,7.48,10.02,12.56,15.1].forEach(r=>e.add(h(.64,6,.64,"steel",-18.4,7.1,r))),[2.4,15.1].forEach(r=>e.add(h(.64,6,.64,"steel",-15.9,7.1,r))),e.add(h(2.5,2.5,5,"header",-9,2.85,-7.3));let o=[h(5,6,2.6,"header",-17.15,7.6,2.4),h(5,6,2.6,"header",-17.15,7.6,15.1),h(2.6,6,5,"header",-9,7.6,-7.3)];return o.forEach(r=>e.add(r)),e.userData.caps=o,e.add(u(3.15,11,"chip","y",-12.3,7.1,7.8,18),u(3.15,11,"chip","y",-3.8,7.1,-5.4,18)),e.add(h(6.5,2.3,6,"chip",-3.8,2.75,7.3),h(2,1,1.2,"ledClear",-12,2.1,-14.5)),[13,9.3,5.6,1.9].forEach(r=>[-1,1].forEach(n=>e.add(h(2.4,1.6,4,"chip",r,2.4,n*17.7)))),e}function Io(){let e=M(h(76,1.5,60,"clear",0,.75,0));e.add(h(76,6,1.5,"clear",0,4.5,-29.25),h(76,6,1.5,"clear",0,4.5,29.25)),e.add(h(1.5,6,57,"clear",37.25,4.5,0),h(1.5,2,57,"clear",-37.25,2.5,0)),vo().forEach(([o,r])=>e.add(u(2.4,3,"clear","y",o-34.3,3,r-26.65,14)));let t=yo();return t.position.y=4.5,e.add(t),e}function Po(){let e=M(h(13,11,8.5,"black",0,-5.5,0),h(15,2,10.5,"black",0,1,0)),t=h(11,3,7,"black",0,3.4,0);return t.rotation.z=-.2,e.add(t),t.add(h(1.2,.3,3,"capWhite",-3,1.55,0)),e.add(h(.8,5,3,"steel",-3,-13,0),h(.8,5,3,"steel",3,-13,0)),e.userData.rocker=t,e}function Le(e=3.2,t=1.6,o=3.2){let r=Z(new a.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),"glue");return r.scale.set(e,t,o),M(r)}function Mo(){return M(u(3.6,3.4,"horn","y",0,1.7,0,18),h(32,1.6,4.6,"horn",0,2.6,0))}function ue(e,t,o=.55,r={}){let n=new a.CatmullRomCurve3(e,!1,"centripetal",.5),s=M(Z(new a.TubeGeometry(n,96,o,7,!1),t));return["a","b"].forEach(i=>{if(!r[i])return;let[d,p]=r[i],g=h(p[0],p[1],p[2],"header",d.x,d.y,d.z);i==="a"&&r.keepA&&(g.userData.keep=!0),s.add(g)}),s}function Br(){return M(h(58,22,16,"pot",0,0,0),u(4,14,"steel","x",36,2,0,12,1.6),u(1.2,6,"steel","x",45,2,0,8,.6),h(16,44,13,"pot",-14,-30,0),h(6,18,6,"wireRed",8,-16,0),u(5.5,40,"glue","x",-48,2,0,14))}function Ur(){return M(u(7,70,"black","x",-30,0,0,18),u(4.5,12,"steel","x",11,0,0,16),u(2.2,36,"steel","x",35,0,0,12),u(2.2,10,"steel","x",58,0,0,10,.4))}var T={w:68.6,h:56,rowsD:{G:17.4,V:19.8,S:22.4},rowsA:{G:31.3,V:33.7,S:36.3},blocks:[[["AREF",5],["GND",8],["D13",11],["D12",14]],[["D11",21],["D10",24],["D9",27],["D8",30]],[["D7",36.5],["D6",39.5],["D5",42.5],["D4",45.5]],[["D3",52.2],["D2",55.2],["D1",58.2],["D0",61.2]]],colA:{A0:19.6,A1:22.6,A2:25.6,A3:28.6,A4:31.6,A5:34.6},uart:{v:33,pins:[["TX",43.6],["RX",46.7],["-",49.8],["+",52.9]]},iic:{v:38.7,pins:[["SCL",43.6],["SDA",46.7],["-",49.8],["+",52.9]]},sel:[8.2,42.7],reset:[5.8,34.8],term:[6.75,50]};T.colD=Object.fromEntries(T.blocks.flat());function Fr(e,t="S"){return e.startsWith("IIC")?[T.iic.pins.find(o=>o[0]===e.slice(3))[1],T.iic.v]:/^A\d$/.test(e)?[T.colA[e],T.rowsA[t]]:[T.colD[e],T.rowsD[t]]}function No(){let e=new a.Group,t=(s,i)=>[s-34.3,i-26.65],o=(s,i,d,p,g,x,V)=>{let[P,j]=t(g,x),A=h(s,i,d,p,P,V,j);return e.add(A),A},r=(s,i)=>o(.64,6,.64,"steel",s,i,7.1);o(T.w,1.6,T.h,"shieldBlue",T.w/2,T.h/2,.8),o(48,2.5,2.5,"header",43,2.54,-1.25),o(40,2.5,2.5,"header",45,50.8,-1.25);let n=(s,i)=>{let d=s.map(g=>g[1]),p=Object.values(i);o(d[d.length-1]-d[0]+2.8,2.5,p[2]-p[0]+2.8,"header",(d[0]+d[d.length-1])/2,(p[0]+p[2])/2,2.85),d.forEach(g=>p.forEach(x=>r(g,x)))};T.blocks.forEach(s=>n(s,T.rowsD)),n(Object.entries(T.colA),T.rowsA),[T.uart,T.iic].forEach(s=>{o(12.2,2.5,2.8,"header",48.25,s.v,2.85),s.pins.forEach(([,i])=>r(i,s.v))}),o(2.8,8.5,15.4,"header",60.7,34.2,5.85),o(2.8,2.5,15.4,"header",66,33.6,2.85);for(let s=0;s<6;s++)r(66,27.3+s*2.54);o(31.5,9,9.7,"header",25.85,7.85,6.1),o(19.1,9,9.7,"header",52.65,7.85,6.1),o(6,3.5,6,"header",T.reset[0],T.reset[1],3.35);{let[s,i]=t(...T.reset);e.add(u(1.7,1.2,"chip","y",s,5.7,i,14))}o(2.6,2.5,5.2,"header",T.sel[0],T.sel[1],2.85),e.userData.selCap=o(2.8,5,5.4,"connector",T.sel[0],T.sel[1],5.6),o(9.5,10,10.5,"pot",T.term[0],T.term[1],6.6),[47.5,52.5].forEach(s=>{let[i,d]=t(T.term[0],s);e.add(u(1.7,.6,"steel","y",i,11.9,d,14))}),o(18.6,2.5,2.8,"header",27.75,53.6,2.85);for(let s=0;s<6;s++)r(19.9+s*3.14,53.6);o(12.2,2.5,2.8,"header",58.3,53.6,2.85);for(let s=0;s<4;s++)r(53.6+s*3.14,53.6);return o(1.6,.8,.8,"ledClear",18.4,45.1,2),e}function Do(){let e=M(h(61,2,62,"black",0,1,0));return[-1,1].forEach(t=>e.add(h(1.6,12,62,"black",t*29.7,6,0),h(61,12,1.6,"black",0,6,t*30.2))),[-21.75,-7.25,7.25,21.75].forEach(t=>e.add(u(7.25,50.5,"cell","z",t,9.25,0,20))),e}var wt={inZ:[-15.75,-5.25,5.25,15.75],outZ:[4.25,6.79,9.33,11.87,14.41,16.95]};function Ro(){let e=M(h(40,1.6,42,"redPcb",0,.8,0));return wt.inZ.forEach(t=>{e.add(h(2.5,2.5,7.6,"yellowHdr",18.5,2.85,t)),[-2.54,0,2.54].forEach(o=>e.add(h(6.5,.64,.64,"steel",23,2.85,t+o))),e.add(h(6.5,4.5,6.5,"pot",11,3.85,t),u(2.3,1,"potWhite","y",11,6.6,t,16))}),e.add(h(2.5,2.5,15.24,"yellowHdr",-18.5,2.85,10.6)),wt.outZ.forEach(t=>e.add(h(6.5,.64,.64,"steel",-23,2.85,t))),e.add(h(3.9,1.5,8.7,"chip",0,2.35,0)),[-16,-8,0,8,16].forEach(t=>e.add(h(1.6,.8,1,"ledClear",-11,2,t))),[-18.5,18.5].forEach(t=>e.add(u(1.6,1.7,"chip","y",0,.8,t,12))),e}function Co(){let e=M(h(13,1.6,13,"redPcb",0,.8,0),u(1.6,1.7,"chip","y",0,.8,0,12));return e.add(h(2.5,2.5,7.6,"yellowHdr",-5.2,2.85,0)),[-2.54,0,2.54].forEach(t=>e.add(h(6.5,.64,.64,"steel",-9.7,2.85,t))),[-4.6,4.6].forEach(t=>e.add(h(1.6,.6,3.2,"chip",-1,1.9,t))),[[3.2,"sensorDark"],[-3.2,"ledClear"]].forEach(([t,o])=>{[-1.27,1.27].forEach(r=>e.add(h(3.2,.5,.5,"steel",8.1,.8,t+r),h(.5,5.1,.5,"steel",9.5,-1.75,t+r))),e.add(u(2.9,1,o,"y",9.5,-4.8,t,18),u(2.5,7.6,o,"y",9.5,-9.1,t,18))}),e}Object.assign(Ce.line,{pla:"#f6f6f1"});Object.assign(Ce.color,{pla:"#5aa469"});var W={BOT_Y:43.75,T:3,PILLAR:30,AXLE_Y:32.5,motorZ:46.975,wheelZ:72.375,bracketX:-20,STANDOFFS:[[-62,-48],[-62,48],[50,-55],[50,55]],CASTER_X:-78,SHELF_X:70,IRB_X:48,PROBE_X:95,PROBE_Z:[-27,-9,9,27],MOTOR_HOLES:[[-30,-44],[-30,44]],L298:{x:-35,z:0},UNO:{x:5},HOLDER:{x:-60},SERVO:{x:62},SWITCH:[-30,58],WIRE_HOLES:[[12,46],[-18,-46]]};W.BOT_TOP=W.BOT_Y+W.T;W.TOP_Y=W.BOT_TOP+W.PILLAR;W.TT=2.4;W.TOP_TOP=W.TOP_Y+W.TT;function Wr(){let e=[],t=(r,n,s=40)=>{for(let i=0;i<=s;i++){let d=r+(n-r)*i/s;e.push([90*Math.cos(d),90*Math.sin(d)])}},o=Math.atan2(81.58,38);return t(-o,o),e.push([38,59],[-13.4,59],[-13.4,56.15],[-26.6,56.15],[-26.6,59],[-38,59]),t(Math.PI-o,Math.PI+o),e.push([-38,-59],[-26.6,-59],[-26.6,-56.15],[-13.4,-56.15],[-13.4,-59],[38,-59]),new a.Shape(e.map(([r,n])=>Ge(r,n)))}function $r(){let e=Wr();return[[-78,-11],[-78,11],[70,-37],[70,37],[48,-18.5],[48,18.5],...W.STANDOFFS].forEach(([t,o])=>e.holes.push(X(t,o,1.7))),W.MOTOR_HOLES.forEach(([t,o])=>e.holes.push(X(t,o,5))),e.holes.push(le(78,-28,84,28)),[-1,1].forEach(t=>e.holes.push(le(-26.6,t*34.85,-13.4,t*37.85))),je(e,W.T,"pla")}function jr(){let e=new a.Shape;return e.absarc(0,0,90,0,Math.PI*2,!1),W.STANDOFFS.forEach(([t,o])=>e.holes.push(X(t,o,1.7))),W.WIRE_HOLES.forEach(([t,o])=>e.holes.push(X(t,o,7))),[-72,-66,-60,-54].forEach(t=>e.holes.push(le(t-1.5,-36,t+1.5,36))),e.holes.push(le(-79.5,-35.9,-76.5,35.9),le(-85.5,-23.31,-82.5,23.31)),[24,30,36].forEach(t=>e.holes.push(le(t-1.5,-22,t+1.5,22))),e.holes.push(le(44.5,-6.6,68.5,6.6)),e.holes.push(le(W.SWITCH[0]-6.6,W.SWITCH[1]-4.4,W.SWITCH[0]+6.6,W.SWITCH[1]+4.4)),je(e,W.TT,"pla")}function zr(e=!0){let t=M(h(16,3,32,"pla",0,-1.5,0),u(7.5,21.75,"pla","y",0,-13.875,0,32),u(10.5,3,"pla","y",0,-26.25,0,32,7.5),u(10.5,11,"pla","y",0,-33.25,0,32));return[0,Math.PI/2].forEach(o=>{let r=h(22,8,1.5,"chip",0,-34.75,0);r.rotation.y=o,t.add(r)}),e&&t.add(Kr()),t}function Kr(){let e=Z(new a.SphereGeometry(8,28,18),"steel");return e.position.set(0,-35.75,0),e}function Xr(){let e=new a.Shape([Ge(63,-44),Ge(101.5,-44),Ge(101.5,44),Ge(63,44)]);W.PROBE_Z.forEach(r=>e.holes.push(X(W.PROBE_X,r,1.7)));let t=je(e,3,"pla");t.position.y=18;let o=M(t);return[-1,1].forEach(r=>{o.add(h(14,22.75,12,"pla",70,32.375,r*38));let n=new a.Shape([new a.Vector2(77,21),new a.Vector2(101.5,21),new a.Vector2(101.5,24),new a.Vector2(77,43.75)]),s=new a.ExtrudeGeometry(n,{depth:4,bevelEnabled:!1});s.translate(0,0,r>0?40:-44),o.add(Z(s,"pla")),o.add(h(5.8,2.8,8.4,"chip",70,38.35,r*36.1))}),o}function Yr(){return M(u(4,5,"pla","y",0,2.5,0,24))}Object.assign(Ce.line,{resBody:"#f7f4ec",jumperCap:"#ffffff"});Object.assign(Ce.color,{resBody:"#e8d3a0",jumperCap:"#f1c40f"});var O={W:54,L:66,Z0:-13.5,PITCH:2.54,front:["VIN","GND","D13","D12","D14","D27","D26","D25","D33","D32","D35","D34","VN","VP","EN"],rear:["3V3","GND","D15","D2","D4","RX2","TX2","D5","D18","D19","D21","RX0","TX0","D22","D23"],rows:{G:14,V:16.54,S:19.08},sock:11.43,jack:{x:-18,z:-26.5,y:1.6+5.5},usbIn:{x:15.5,z:-29.4},jump:{x:21.6,z:-19.5},holes:[[-23.5,-29.5],[-23.5,29.5],[23.5,-29.5],[23.5,29.5]],KIT_Y:1.6+8.5};O.col=e=>{let t=O.front.indexOf(e);return t>=0?{bank:1,z:O.Z0+t*O.PITCH}:(t=O.rear.indexOf(e),t>=0?{bank:-1,z:O.Z0+t*O.PITCH}:null)};O.pinLocal=(e,t="S")=>{let o=O.col(e);return[o.bank*O.rows[t],o.z]};O.mid=(O.Z0*2+14*O.PITCH)/2;function $t(){let e=O.Z0-5,t=O.Z0+14*O.PITCH+11,o=(e+t)/2,r=M(h(28,1.6,t-e,"pcbBlack",0,.8,o));return r.add(h(18,.8,25.5,"pcbBlack",0,2,t-12.75)),r.add(h(16,2.6,17.6,"silver",0,3.7,t-25.5+9.8)),r.add(h(9,3.3,7.5,"silver",0,1.6+1.65,e+3.2)),r.add(h(4,1.5,10,"chip",-5.5,2.35,e+13)),r.add(h(6.5,1.8,3.6,"chip",6,2.5,e+12)),[[-9.5,"EN"],[9.5,"BOOT"]].forEach(([n])=>{r.add(h(4.6,1.6,4.6,"steel",n,2.4,e+4.5),u(1.3,1,"chip","y",n,3.7,e+4.5,12))}),r.add(h(1.6,.8,.8,"ledClear",3.5,2,e+17),h(1.6,.8,.8,"ledClear",-3.5,2,e+17)),r.userData.boot=new a.Vector3(9.5,4.2,e+4.5),r.userData.usb=new a.Vector3(0,1.6+1.65,e),r}function Oo(e=!1){let t=M(h(O.W,1.6,O.L,"pcbBlack",0,.8,0));O.holes.forEach(([d,p])=>t.add(u(1.6,1.7,"chip","y",d,.8,p,12)));let o=O.mid,r=14*O.PITCH+2.54;[-1,1].forEach(d=>{t.add(h(2.6,8.5,r,"header",d*O.sock,1.6+4.25,o));let p=O.rows;t.add(h(p.S-p.G+2.6,2.5,r,"header",d*(p.G+p.S)/2,2.85,o));for(let g=0;g<15;g++)["G","V","S"].forEach(x=>t.add(h(.64,6,.64,"steel",d*p[x],7.1,O.Z0+g*O.PITCH)))});let n=O.jack;t.add(h(9,11,14,"header",n.x,n.y,n.z+.5),u(3.1,.6,"chip","z",n.x,n.y,-33.1,18)),t.add(h(6.5,1.8,3.6,"chip",-8,2.5,-27),u(3.15,7,"chip","y",-1.5,5.1,-28,18)),t.add(h(9,3.2,7.4,"silver",O.usbIn.x,3.2,O.usbIn.z));let s=O.jump;t.add(h(2.5,2.5,7.6,"header",s.x,2.85,s.z)),[-2.54,0,2.54].forEach(d=>t.add(h(.64,6,.64,"steel",s.x,7.1,s.z+d)));let i=h(2.8,5,5.4,"jumperCap",s.x,5.6,s.z-1.27);if(t.add(i),t.userData.cap=i,t.add(h(1.6,.8,1,"ledClear",21.6,2,-11.5)),e){let d=$t();d.position.y=O.KIT_Y,t.add(d)}return t}var jt={cols:17,top:8.5,rowZ:e=>3.81+e*2.54};function Ao(){let e=M(h(46.5,8.5,35,"capWhite",0,4.25,0),h(46.5,.4,2.4,"chip",0,8.5,0));for(let t=1;t<=jt.cols;t++)[-1,1].forEach(o=>e.add(h(.9,.3,10.6,"header",(t-9)*2.54,8.55,o*8.89)));return e}var qr=(e,t)=>[(e-9)*2.54,jt.rowZ(t)];function et(e,t=7.62){let o=new a.Group,r=2.2;return o.add(u(1.1,6.2,"resBody","x",t/2,r,0,14)),e.forEach((n,s)=>o.add(u(1.18,.55,n,"x",t/2-1.9+s*1.15,r,0,14))),[0,t].forEach(n=>o.add(h(.5,r+1.5,.5,"steel",n,(r-1.5)/2,0))),o.add(h(t,.5,.5,"steel",t/2,r,0)),o}var Ye={r1k:["wireBrown","wireBlack","wireRed"],r2k:["wireRed","wireBlack","wireRed"],r33k:["wireOrange","wireOrange","wireOrange"],r100k:["wireBrown","wireBlack","wireYellow"]};function Lo(){let e=M(u(2.75,9.5,"silver","z",0,0,4.75,18),h(11,11,20,"black",0,0,-10));return e.add(h(10.5,7.5,7.5,"pot",0,7.5,-15.5)),[-2.5,2.5].forEach(t=>e.add(u(1.5,.6,"steel","y",t,11.4,-15.5,12),h(2.6,2.6,.4,"chip",t,6.6,-19.3))),e}var Zr=new a.Group,Jr=new a.Group;Zr.add(Jr);var Je=[],xe={ports:{},shield:null};function b(e,t,o,r={}){t.add(e);let n={obj:e,step:o,from:r.from?new a.Vector3(...r.from):null,delay:r.delay||0,dur:r.dur||950,spin:!!r.spin,hw:r.hw||null,hold:r.hold||null,hide:r.hide||null,only:!!r.only,anim:r.anim||null,grow:!!r.grow,pop:!!r.pop,holdDelay:r.holdDelay,noPreview:!!r.noPreview,plain:!!r.plain,final:{pos:e.position.clone(),quat:e.quaternion.clone(),scale:e.scale.clone()}};if(n.from&&r.guide!==!1){let s=n.final.pos.clone().add(n.from),i=n.final.pos.clone(),d=new a.BufferGeometry().setFromPoints([s,i]),p=new a.Line(d,new a.LineDashedMaterial({color:1447446,dashSize:2.6,gapSize:2.2,depthWrite:!1,transparent:!0,opacity:.85}));p.computeLineDistances(),p.layers.set(co),p.visible=!1,p.renderOrder=5,t.add(p),n.guide=p}return Je.push(n),n}var G=(e,t,o,r,n=0,s=0,i=0)=>(e.position.set(t,o,r),e.rotation.set(n,s,i),e);var te=new a.Group,K=new a.Group;te.add(K);var _o=I.TOP_TOP+1+17.1+10.1;function Ae(e,t="S"){let[o,r]=Fr(e,t);return new a.Vector3(I.UNO.x+(r-26.65),_o,34.3-o)}function Ke(e){let[t,o]=So[e];return new a.Vector3(I.L298.x+t,I.TOP_TOP+1.5+(/^IN/.test(e)?10.1:5.6),I.L298.z+o)}var Ve=e=>[l(e.x,e.y+1,e.z),[2.6,14,2.6]],ye={boardX:52,probeX:121,probeZ:[-28,-10,10,28]};function Qr(){let e=xe;e.motors={};let{BOT_Y:t,BOT_TOP:o,TOP_Y:r,TOP_TOP:n}=I;b(G(Eo(),0,t,0),te,"g-brackets",{hw:"gplate"});let s={RR:[0,0,0],RF:[0,0,Math.PI],LF:[0,Math.PI,0],LR:[Math.PI,0,0]};Ot.forEach(([f,m,y],R)=>{let _=new a.Group;_.position.set(m*I.shaftX,32.5,y*I.motorZ);let B=wo();B.rotation.set(...s[f]),_.add(B),b(_,te,"g-brackets",{from:[0,60,0],delay:R*110,hold:{offset:[0,46,0],until:"g-motors"},holdDelay:R*140,hw:"motor",guide:!1});let $=-m*20,Q=R*110;[[1,0],[-1,1]].forEach(([ie,Y])=>b(G(ko(ie<0),$,-11.25,y*ie*10.65),_,"g-brackets",{from:[0,0,y*ie*24],delay:450+Q+Y*120,hw:"tbracket",guide:!1})),[-7.5,7.5].forEach((ie,Y)=>{b(G(ge("M3",30),$,ie,y*11.9,y*Math.PI/2),_,"g-brackets",{from:[0,0,y*34],delay:900+Q+Y*90,spin:!0,hw:"M3x30",guide:!1}),b(G(qe("M3"),$,ie,-y*11.9,-y*Math.PI/2),_,"g-brackets",{from:[0,0,-y*18],delay:1150+Q+Y*90,hw:"nutM3",guide:!1})}),e.motors[f]=l(m*30,50,y*I.motorZ),b(G(go(),m*I.shaftX,32.5,y*I.wheelZ,0,y<0?Math.PI:0,0),te,"g-wheels",{from:[0,0,y*46],delay:R*160,hw:"wheel"})}),I.STANDOFFS.forEach(([f,m],y)=>{b(G(ft(I.PILLAR),f,o,m),te,"g-standoffs",{from:[0,40,0],delay:y*90,hw:"standoff30"}),b(G(ge("M3",10),f,t,m,Math.PI),te,"g-standoffs",{from:[0,-30,0],delay:600+y*90,spin:!0,hw:"M3x10"})}),ye.probeZ.forEach((f,m)=>{b(G(Co(),ye.probeX,o,f),te,"g-probes",{from:[0,36,0],delay:m*140,hw:"irprobe"}),b(G(ge("M3",10),ye.probeX,o+1.6,f),te,"g-probes",{from:[0,30,0],delay:650+m*120,spin:!0,hw:"M3x10"}),b(G(qe("M3"),ye.probeX,t-2.4,f),te,"g-probes",{from:[0,-22,0],delay:850+m*120,hw:"nutM3"})}),[[-14,-17],[-14,17],[14,-17],[14,17]].forEach(([f,m],y)=>b(G(Le(3,1.2,3),ye.boardX+f,o,m),te,"g-irboard",{pop:!0,delay:y*90,hw:"gluegun"})),b(G(Ro(),ye.boardX,o+1.2,0),te,"g-irboard",{from:[0,40,0],delay:450,hw:"irboard"});let i=o+1.2+2.85,d=o+2.85;ye.probeZ.forEach((f,m)=>{let y=wt.inZ[m],R=new a.Group;["wireYellow","wireBlack","wireRed"].forEach((_,B)=>{let $=(B-1)*2.54,Q=(1-B)*2.54,ie=[l(85.75,i,y+$),l(90.5,i+3.5,y+$*.6),l(96,d+4,(y+f)/2),l(100.55,d,f+Q)];R.add(...ue(ie,_,.5).children)}),R.add(h(14,2.6,7.8,"header",78.75,i,y),h(14,2.6,7.8,"header",107.55,d,f)),b(R,te,"g-w-probes",{grow:!0,delay:m*220,dur:900,hw:"cable3ff"})}),[["A0","S","wireGreen"],["A3","S","wireBlue"],["A4","S","wireOrange"],["A5","S","wireMagenta"],["A0","G","wireBlack"],["A0","V","wireRed"]].forEach(([f,m,y],R)=>{let _=wt.outZ[R],B=l(-4,r+1.5,29.5+R),$=[l(18.25,i,_),l(8,i+2,_+5),l(-1,36,B.z-1)],Q=[l(25.25,i,_),[14,2.6,2.6]],ie=62+R*1.6;b(ue([...$,B,l(B.x,ie,B.z)],y,.5,{a:Q,b:[l(B.x,ie+7,B.z),[2.6,14,2.6]]}),te,"g-w-irjump",{grow:!0,delay:R*150,dur:900,hw:"jumperFF",hide:{from:"g-w-ir"}});let Y=Ae(f,m),Et=[...$,B,l(-3,70,B.z-2),l(20,104+R,18-R*1.6),l(Y.x-8,Y.y+22,Y.z),l(Y.x,Y.y+8,Y.z)];b(ue(Et,y,.5,{a:Q,b:Ve(Y),keepA:!0}),te,"g-w-ir",{grow:!0,delay:R*160,dur:1100,hw:"jumperFF"})}),b(G(Gr(),0,r,0),K,"g-glue-l298n",{from:[0,50,0],hw:"gplate"});let g=To();b(G(g,I.L298.x,n+1.5,I.L298.z),K,"g-jumpers",{from:[0,40,0],hold:{offset:[0,36,0],until:"g-glue-l298n"},holdDelay:1450,hw:"l298n"}),g.userData.caps.forEach((f,m)=>b(f,g,"g-jumpers",{from:[0,12,0],delay:700+m*180,hw:"l298n",guide:!1})),[[-14,-14],[-14,14],[14,-14],[14,14]].forEach(([f,m],y)=>b(G(Le(),I.L298.x+f,n,I.L298.z+m),K,"g-glue-l298n",{pop:!0,delay:1e3+y*90,hw:"gluegun"})),[[-24,-30],[-24,30],[24,-30],[24,30]].forEach(([f,m],y)=>b(G(Le(3.6,1.2,3.6),I.UNO.x+f,n,m),K,"g-glue-uno",{pop:!0,delay:y*90,hw:"gluegun"}));let x=Io();b(G(x,I.UNO.x,n+1,0,0,Math.PI/2,0),K,"g-glue-uno",{from:[0,40,0],delay:650,hw:"unocase"});let V=G(No(),0,17.1,0);b(V,x,"g-shield",{from:[0,34,0],hw:"shield5"});let P=V.userData.selCap;V.remove(P),b(P,V,"g-shield",{hide:{from:"g-servo-power"},hw:"shield5"}),b(h(2.8,5,5.4,"connector",P.position.x,P.position.y+12,P.position.z),V,"g-servo-power",{only:!0,from:[0,-12,0],delay:300}),I.STANDOFFS.forEach(([f,m],y)=>b(G(ge("M3",10),f,n,m),te,"g-join",{from:[0,34,0],delay:1450+y*90,spin:!0,hw:"M3x10"}));let j=Wt(!1);b(G(j,I.HOLDER.x,n+1,0),K,"g-switch",{from:[0,40,0],hold:{offset:[0,44,0],until:"g-holder"},holdDelay:600,hw:"holder"});let A=Po();b(G(A,0,18,43),j,"g-switch",{from:[0,0,26],delay:500,hw:"rocker"}),e.rocker=A.userData.rocker,b(ue([l(9.6,12,33.5),l(9.6,21,36.5),l(4,23,40),l(-3,12,44),l(-3,6,43)],"wireRed",.6),j,"g-switch",{grow:!0,delay:1e3,dur:700,hw:"rocker"}),b(G(Le(4,2,2.4),0,20,39),j,"g-switch",{pop:!0,delay:1600,hw:"gluegun"}),[[-10,-24],[-10,24]].forEach(([f,m],y)=>b(G(Le(3.4,1.2,3.4),I.HOLDER.x+f,n,m),K,"g-holder",{pop:!0,delay:y*120,hw:"gluegun"})),b(G(_r(),0,0,0),j,"g-power",{from:[0,34,0],hw:"cells"}),b(G(bo(),I.SERVO.x,n+2.5,0,0,-Math.PI/2,0),K,"g-servo",{from:[0,45,0],delay:450,hw:"servo"}),[85.5,119.5].forEach((f,m)=>b(G(Le(2.6,1.8,4),f,n,0),K,"g-servo",{pop:!0,delay:1400+m*120,hw:"gluegun"}));let S={offset:[0,40,0],until:"g-fit"},D=n+2.5+11.8,N=D+3.4+10;b(G(mo(),I.SERVO.x,N,0,Math.PI,0,0),K,"g-sensor",{from:[0,30,0],hold:S,holdDelay:300,hw:"us"}),b(G(Mo(),I.SERVO.x,D,0,0,Math.PI/2,0),K,"g-sensor",{from:[0,-26,0],delay:450,hold:S,holdDelay:300,hw:"horn2"}),b(G(Le(2.2,2.2,12),I.SERVO.x-2.4,D+3.4,0),K,"g-sensor",{pop:!0,delay:1100,hold:S,holdDelay:300,hw:"gluegun"}),Ot.forEach(([f,m,y],R)=>{let _=[-4,y*32];[["wireRed",y<0?"OUT1":"OUT4",38.7],["wireBlack",y<0?"OUT2":"OUT3",26.3]].forEach(([B,$,Q],ie)=>{let Y=Ke($),Et=[l(m*6.6,Q,y*I.motorZ),l(m*3,44+ie*2,y*37),l(_[0]+m*2,r+1.5,_[1]+(ie-.5)*3),l(Y.x,Y.y+7,Y.z+y*10),l(Y.x,Y.y,Y.z+y*3),Y];b(ue(Et,B,.6),K,"g-w-motors",{grow:!0,delay:R*220+ie*120,dur:1e3,hw:"motor"})})}),[["IN1","D4","wireOrange"],["IN2","D5","wireGray"],["IN3","D6","wireGreen"],["IN4","D7","wireMagenta"]].forEach(([f,m,y],R)=>{let _=Ke(f),B=Ae(m),$=[l(_.x,_.y+8,_.z),l(_.x-4,_.y+22+R*2,_.z),l((_.x+B.x)/2,100+R*2.6,(_.z+B.z)/2),l(B.x-10,B.y+24-R,B.z),l(B.x,B.y+8,B.z)];b(ue($,y,.55,{a:Ve(_),b:Ve(B)}),K,"g-w-in",{grow:!0,delay:R*200,dur:1e3,hw:"jumperFF"})});let H=l(I.SERVO.x-17.5,n+2.5-12,0),L=new a.Group;[["wireBrown","G",-1.3],["wireRed","V",0],["wireOrange","S",1.3]].forEach(([f,m,y])=>{let R=Ae("D10",m),_=[l(H.x,H.y,y),l(H.x+1,r+1.5,y),l(H.x-4,n+14,y),l(70,100,6+y),l(R.x+3,R.y+20,R.z+y*.4),l(R.x,R.y+8,R.z)];L.add(...ue(_,f,.5).children)});let U=Ae("D10","V");L.add(h(7.8,14,2.6,"header",U.x,U.y+1,U.z)),b(L,K,"g-w-servo",{grow:!0,dur:1100,hw:"servo"});let Ee=[["VCC",-3.81,"A1","V","wireRed"],["Trig",-1.27,"A1","S","wireGreen"],["Echo",1.27,"A2","S","wireBlue"],["GND",3.81,"A1","G","wireBlack"]];[0,40].forEach(f=>Ee.forEach(([,m,y,R,_],B)=>{let $=l(I.SERVO.x-2,N+16.5+f,m),Q=Ae(y,R),ie=[l($.x,$.y+7.5,$.z),l($.x-2,$.y+18,$.z*1.3),l(92,$.y+10-f*.4,($.z+Q.z)/2),l(Q.x+10,Q.y+26,Q.z),l(Q.x,Q.y+8,Q.z)],Y=ue(ie,_,.55,{a:[l($.x,$.y+.5,$.z),[2.6,14,2.6]],b:Ve(Q)});f?b(Y,K,"g-w-sensor",{grow:!0,delay:B*200,dur:1e3,hw:"jumperFF",hide:{from:"g-fit"},noPreview:!0}):b(Y,K,"g-fit",{hw:"us"})}));let ae=I.HOLDER.x,q=n+1,de=Ke("GND"),Oe=Ke("12V"),ke=Ke("5V"),Se=Ae("IIC+"),v=Ae("IIC-");[["wireBlack",[l(ae-9.6,q+12,33.5),l(ae-9.6,q+22,36.5),l(ae-7,q+14,44),l(ae+10,n+3,46),l(-58,n+3,4),l(de.x-9,de.y,de.z),de],{},.7,"holder"],["wireRed",[l(ae+3,q+6,43),l(ae+3,n+2,43),l(ae+18,n+3,30),l(-56,n+3,-8),l(Oe.x-9,Oe.y,Oe.z),Oe],{},.7,"holder"],["wireRed",[l(ke.x-.4,ke.y+1,ke.z),l(ke.x-7,ke.y+18,ke.z),l(-20,106,-12),l(40,106,-16),l(Se.x-10,Se.y+24,Se.z),l(Se.x,Se.y+8,Se.z)],{b:Ve(Se)},.55,"jumperFM"],["wireBlack",[l(de.x-.4,de.y+1,de.z+.6),l(de.x-6,de.y+15,de.z),l(-14,98,-8),l(44,98,-13),l(v.x-10,v.y+22,v.z),l(v.x,v.y+8,v.z)],{b:Ve(v)},.55,"jumperFM"]].forEach(([f,m,y,R,_],B)=>b(ue(m,f,R,y),K,"g-w-power",{grow:!0,delay:B*260,dur:1e3,hw:_}));let k=l(I.UNO.x+(15.5-26.65),n+1+4.5+1.6+5.5,34.3+6.3),J=()=>{let f=M(h(12,11,16,"silver",k.x,k.y,k.z+8),h(10,9,10,"black",k.x,k.y,k.z+21));return f.add(ue([l(k.x,k.y,k.z+26),l(k.x,k.y+4,k.z+60),l(k.x+10,30,k.z+110),l(k.x+20,2,k.z+170),l(k.x+30,2,k.z+260)],"wireBlue",2)),f};["g-ir-test","g-upload"].forEach(f=>b(J(),K,f,{only:!0,from:[0,0,70],hw:"usb"}));let pe=()=>M(h(200,.3,280,"capWhite",150,.15,0),h(19,.6,280,"tape",165,.45,0));["g-ir-cal","g-ir-test"].forEach(f=>b(pe(),te,f,{only:!0,pop:!0,plain:!0}));let me=[[-320,0],[150,0]];for(let f=1;f<=12;f++){let m=f/12*Math.PI/3;me.push([150+300*Math.sin(m),-300+300*Math.cos(m)])}let ze=M();me.slice(1).forEach(([f,m],y)=>{let[R,_]=me[y],B=Math.hypot(f-R,m-_),$=h(B+1,.6,19,"tape",(f+R)/2,.3,(m+_)/2);$.rotation.y=-Math.atan2(m-_,f-R),ze.add($)}),b(ze,te,"g-line",{only:!0,pop:!0,plain:!0});let we=l(I.HOLDER.x,n+1+20.5,0),Zt=n+1+17.1+5;b(G(Do(),we.x,we.y,we.z),K,"g-servo-power",{only:!0,from:[0,40,0],delay:700,hw:"aa4"}),[["wireRed",I.UNO.x+25.85,6],["wireBlack",I.UNO.x+20.85,-6]].forEach(([f,m,y],R)=>{let _=[l(we.x+y,we.y+4,31),l(we.x+y,we.y+1,40),l(-70,n+6,47),l(-40,n+3,47+R),l(20,n+3,48+R),l(60,n+8,47),l(m,Zt+4,38),l(m,Zt,30.5)];b(ue(_,f,.7),K,"g-servo-power",{only:!0,grow:!0,delay:1500+R*250,dur:1100,hw:"aa4"})});let z=e.points={};["OUT1","OUT2","OUT3","OUT4","12V","GND","5V"].forEach(f=>{let m=Ke(f);z["drv-"+f]=l(m.x,m.y+9,m.z)}),z["drv-L"]=z["drv-OUT1"].clone().lerp(z["drv-OUT2"],.5),z["drv-R"]=z["drv-OUT3"].clone().lerp(z["drv-OUT4"],.5);let Ie=(f,m)=>Ae(f,m).add(l(0,16,0));return z["sh-D4D7"]=Ie("D5").lerp(Ie("D6"),.5),z["sh-D10"]=Ie("D10","V"),z["sh-A1A2"]=Ie("A1","V").lerp(Ie("A2","V"),.5),z["sh-A0"]=Ie("A0","V"),z["sh-A3A5"]=Ie("A4"),z["sh-IIC"]=Ie("IIC+").lerp(Ie("IIC-"),.5),z.sel=l(I.UNO.x+(T.sel[1]-26.65),_o,34.3-T.sel[0]),z.inPins=l(-38.4,78,8.75),z.usb=l(k.x,k.y+10,k.z+12),z.rocker=l(ae,n+26,43),z.servo=l(I.SERVO.x-6,n+18,0),z.sensor=l(I.SERVO.x+6,N+14,0),ye.probeZ.forEach((f,m)=>{z["probe"+m]=l(ye.probeX+9.5,o+5,f)}),z.irKnobs=l(ye.boardX+11,o+11,0),z.irOut=l(ye.boardX-26,o+9,10.6),z.irHole=l(-4,n+14,32),z.term=l(I.UNO.x+23.35,n+1+17.1+3,33.5),z.aaPack=l(we.x,we.y+18,we.z),z.selOff=l(I.UNO.x+(T.sel[1]-26.65),n+1+17.1+5.6+12+6,34.3-T.sel[0]),te}var en=new a.Group,tn=new a.Group;en.add(tn);var ps=W.TOP_TOP+1+17.1+10.1;function on(e){let[t,o]=So[e];return new a.Vector3(W.L298.x+t,W.BOT_TOP+1.5+(/^IN/.test(e)?10.1:5.6),W.L298.z+o)}var rn=new a.Group,nn=new a.Group;rn.add(nn);var w={X:5,Z:0,Y:W.TOP_TOP+2,BB:{x:20,z:-58},ins:["D27","D26","D25","D33"],ir:[["D35","S"],["D34","S"],["VN","S"],["VP","S"],["D35","G"],["3V3","S"]],tapeSteps:["r-ir-cal","e-wifi"],COL:{bat:2,d32:5,gnd:8,d18:11,echo:14},RES:[["r100k",2],["r33k",5],["r2k",8],["r1k",11]]};w.TIP_Y=w.Y+10.1;w.pin=(e,t="S")=>{let[o,r]=O.pinLocal(e,t);return l(w.X+o,w.TIP_Y,w.Z+r)};w.hole=(e,t=3)=>{let[o,r]=qr(e,t);return l(w.BB.x+o,W.TOP_TOP+jt.top,w.BB.z+r)};w.inHole=e=>l(e.x,e.y+7.5,e.z);w.sensor=e=>[w.pin("D19","V"),w.pin("D19","S"),w.inHole(w.hole(w.COL.echo)),w.pin("D19","G")][e];w.plugAt=()=>l(w.X+O.jack.x,w.Y+O.jack.y,w.Z-O.L/2);w.plugEntry=e=>{let t=w.plugAt();return l(t.x+e*2.5,t.y+6.6,t.z-19.3)};w.build=(e,t,o)=>{let{TOP_Y:r,TOP_TOP:n}=W,s=Ve;O.holes.forEach(([S,D],N)=>b(G(Le(3.4,2,3.4),w.X+S,n,w.Z+D),t,"e-board",{pop:!0,delay:N*90,hw:"gluegun"}));let i=Oo(!1);b(G(i,w.X,w.Y,w.Z),t,"e-board",{from:[0,40,0],delay:600,hw:"e32board"});let d=i.userData.cap;i.remove(d),b(d,i,"e-board",{from:[0,12,0],delay:1600,hw:"e32board",guide:!1});let p=$t();b(G(p,0,O.KIT_Y,0),i,"e-esp32",{from:[0,34,0],hw:"esp32"}),b(G(Ao(),w.BB.x,n,w.BB.z),t,"e-breadboard",{from:[0,36,0],hw:"breadboard"}),w.RES.forEach(([S,D],N)=>{let H=w.hole(D,0);b(G(et(Ye[S]),H.x,H.y,H.z),t,"e-breadboard",{from:[0,18,0],delay:900+N*220,hw:S})});let[,g]=W.WIRE_HOLES,x=w.plugAt();[["wireRed","12V",1],["wireBlack","GND",-1]].forEach(([S,D,N],H)=>{let L=on(D),U=l(g[0]-2.5-H*2.6,r+1.5,g[1]-1),Ee=[l(L.x-.4,L.y+1,L.z+(H?.6:-.6)),l(L.x-8,L.y+6,L.z),l(-62,62,-24-H*2),l(-30,64,-42),l(U.x,r-5,U.z)],ae=n+15+H*2;b(ue([...Ee,U,l(U.x,ae,U.z)],S,.6,{b:[l(U.x,ae+7,U.z),[2.6,14,2.6]]}),e,"r-w-drvjump",{grow:!0,delay:700+H*160,dur:900,hw:"jumperMM",hide:{from:"r-w-power"}});let q=w.plugEntry(N),de=[...Ee,U,l(U.x,n+6,U.z-4),l(q.x-N,q.y+3,q.z-9),l(q.x,q.y,q.z-4),q];b(ue(de,S,.6,{a:[l(q.x,q.y,q.z-3.5),[2.6,2.6,7]]}),e,"r-w-power",{grow:!0,delay:800+H*240,dur:1100,hw:"jumperMM"})}),b(G(Lo(),x.x,x.y,x.z),t,"r-w-power",{from:[0,0,-34],hw:"dcplug"});let V=S=>[l(S.x,S.y+8.5,S.z),[2.6,14,2.6]];[["d32",w.pin("D32","S"),"wireYellow"],["gnd",w.pin("D32","G"),"wireBlack"],["d18",w.pin("D18","S"),"wireMagenta"]].forEach(([S,D,N],H)=>{let L=w.hole(w.COL[S]),U=[l(L.x,L.y+15.5,L.z),l(L.x,L.y+26+H*3,L.z+4),l((L.x+D.x)/2,n+42+H*3,(L.z+D.z)/2),l(D.x+(D.x>w.X?10:-10),D.y+22,D.z),l(D.x,D.y+8,D.z)];b(ue(U,N,.5,{a:V(L),b:s(D)}),t,"e-w-divider",{grow:!0,delay:H*260,dur:1e3,hw:"jumperFM"})});{let S=w.plugEntry(1),D=w.hole(w.COL.bat),N=[S,l(S.x,S.y,S.z-4),l(S.x+2,S.y+4,S.z-10),l(-2,n+26,-60),l(D.x,D.y+26,D.z+2),l(D.x,D.y+15.5,D.z)];b(ue(N,"wireRed",.5,{a:[l(S.x,S.y,S.z-3.5),[2.6,2.6,7]],b:V(D)}),t,"e-w-divider",{grow:!0,delay:900,dur:1e3,hw:"jumperMM"})}let P=p.userData.usb.clone().add(l(w.X,w.Y+O.KIT_Y,w.Z)),j=M(h(11,6,14,"silver",P.x,P.y,P.z-7),h(10,7,12,"black",P.x,P.y,P.z-19));j.add(ue([l(P.x,P.y,P.z-25),l(P.x,P.y+6,P.z-46),l(P.x-6,P.y+26,P.z-80),l(P.x-20,40,P.z-150),l(P.x-30,2,P.z-230)],"wireBlue",2)),b(j,t,"e-upload",{only:!0,from:[0,0,-70],hw:"usbc"});let A=(S,D="S")=>w.pin(S,D).add(l(0,16,0));o["e-in"]=A("D26").lerp(A("D25"),.5),o["e-ir"]=A("D34").lerp(A("VN"),.5),o["e-3v3"]=A("3V3"),o["e-d13"]=A("D13","V"),o["e-d19"]=A("D19","V"),o["e-d18"]=A("D18"),o["e-d32"]=A("D32"),o["e-jump"]=l(w.X+O.jump.x,w.Y+14,w.Z+O.jump.z),o["e-dc"]=l(x.x,x.y+16,x.z-10),o["e-boot"]=p.userData.boot.clone().add(l(w.X,w.Y+O.KIT_Y+8,w.Z)),o["e-bb"]=l(w.BB.x,n+22,w.BB.z),o["e-board"]=l(w.X,w.Y+22,w.Z+6),o["e-led"]=l(w.X+21.6,w.Y+8,w.Z-11.5),o.usb=l(P.x,P.y+10,P.z-12),o.holeL=l(g[0],n+10,g[1])};Object.assign(Ce.line,{wireYellow:"#dcdcd6",wireGreen:"#d3d3cd",wireBlue:"#cbcbc5",wireOrange:"#d9d9d3",wireBrown:"#c9c9c3",tie:"#cfcfc9"});Object.assign(Ce.color,{wireYellow:"#f1c40f",wireGreen:"#2e9e4f",wireBlue:"#2b67d6",wireOrange:"#f08a1c",wireBrown:"#7a4a2a",tie:"#1b1b1d"});var l=(e,t,o)=>new a.Vector3(e,t,o),Pe={size:[2.6,7,7.8],kind:"header"},sn={size:[2.6,7,10.4],kind:"header"};var ve=96,ro=44,c=(e,t,o,r,n,s)=>({t:[e,t,o],d:r,az:n,el:s}),ee=e=>`<span class="port">${e}</span>`;var an=`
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
</svg>`,zt=`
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
</svg>`,ln=`
<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#161616" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="22" cy="15" r="7" fill="#fff"/><path d="M22 22v18M22 28l-9 8M22 28l9 6M22 40l-7 16M22 40l7 16"/>
  <path d="M38 8h20v14H46l-5 5v-5h-3z" fill="#fff"/><path d="M46 12.5c0-2 3.5-2 3.5 0 0 1.6-1.8 1.6-1.8 3.2M47.7 18.6v.2"/>
</g></svg>`,us=[{id:"tools",chapter:"Get ready",title:"What you need",preview:!0,auto:!0,cam:c(0,62,0,600,-40,24),say:"Everything is in the box except the batteries. Work on a clear table and tip the screw bag into a tray so nothing rolls away.",callouts:[{hw:"screwdriver",n:"1x",c:"Phillips"},{hw:"cells",n:"2x",c:"18650 3.7 V"},{hw:"tape",n:"1x",c:"tape + pen"}],tips:[{type:"warn",text:"Use two <b>3.7 V 18650</b> Li-ion cells (button top). They are not in the kit. Charge them with a proper 18650 charger."},{type:"info",text:"Allow about two hours. A partner helps with the wiring steps."}],helper:!0},{id:"parts",chapter:"Get ready",title:"Check the parts",preview:!0,auto:!0,inventory:!0,cam:c(0,62,0,600,-10,30),say:"Tap each part as you find it. Missing something? LAFVIN support can replace it."},{id:"print",chapter:"Get ready",title:"Print the parts",preview:!0,auto:!0,print:!0,cam:c(0,62,0,600,-24,28),say:"Start here: print the three upgrade parts first, because the prints take a few hours. The kit also builds without them, so skip this step if you have no printer. The bumpers, the ultrasonic bracket and the cable guides all come with a preview, an STL download and a print guide.",ol:["Open the print studio and pick a part. Turn it around to check the shape.","Download the STL (it comes inside a ZIP, so unzip it first).","Open it in your slicer (Cura, PrusaSlicer, Bambu Studio or OrcaSlicer), slice with the settings in the guide, then print.","Let the parts cool and trim any stringing. Keep them nearby for the chassis, top deck and sensor steps."],tips:[{type:"info",text:"Printers run G-code, not STL, so the slicer step works with every brand. The Print guide tab lists material, layer height, infill and supports."},{type:"ok",text:"Print one cable guide first and test-fit it. Then print the rest."}]},{id:"film",chapter:"Get ready",title:"Peel the film",cam:c(0,86,0,620,-28,30),say:"Both acrylic plates come covered in protective paper. Peel it off <b>both sides</b> of the clear plate and the yellow plate.",callouts:[{hw:"plateB",n:"1x",c:"clear plate"},{hw:"plateT",n:"1x",c:"yellow plate"}],tips:[{type:"ok",text:"Start at a corner with a fingernail. Clean plates make the sensors easier to see later."}]},{id:"trackers",chapter:"Bottom deck",title:"Line sensors",cam:c(92,16,0,270,35,-40),say:"Turn the clear plate over. Fix the three line sensors under the <b>round front edge</b>: screw from the sensor side, a gasket between sensor and plate, a nut on top.",callouts:[{hw:"tracker",n:"3x"},{hw:"M3x12",n:"6x",c:"M3 \xD7 12"},{hw:"gasket",n:"6x",c:"gasket"},{hw:"nutM3",n:"6x",c:"M3 nut"}],tags:[{at:[104,7,-13],text:"L"},{at:[104,7,0],text:"C"},{at:[104,7,13],text:"R"}],tips:[{type:"ok",text:"The black sensors face the floor. Pins point back toward the middle of the car."},{type:"info",text:"L, C and R are as the car sees them, looking forward."}]},{id:"pillars",chapter:"Bottom deck",title:"Six long pillars",cam:c(0,40,0,520,-32,30),say:"Stand the six long brass pillars on the clear plate: two near the front, two on the middle tabs, two near the back. Screw them on from underneath.",callouts:[{hw:"pillar40",n:"6x",c:"M3 \xD7 40"},{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}]},{id:"blocks",chapter:"Bottom deck",title:"Motor blocks",cam:c(0,100,0,470,-32,24),say:"Bolt an aluminium block to each motor: two long screws through the motor and the block, nuts on the far side.",callouts:[{hw:"motor",n:"4x"},{hw:"block",n:"4x",c:"alu block"},{hw:"M3x30",n:"8x",c:"M3 \xD7 30"},{hw:"nutM3",n:"8x",c:"M3 nut"}],tips:[{type:"warn",text:"The block's <b>threaded holes face down</b> toward the plate. That makes two mirror pairs: left-front matches right-rear, right-front matches left-rear."}]},{id:"motors",chapter:"Bottom deck",title:"Motors on the plate",cam:c(0,40,0,520,-36,34),say:"Set each motor on the plate with its shaft pointing out into the wheel gap and its silver end toward the nearest end of the car. Screw up through the plate into the block.",callouts:[{hw:"M3x8",n:"8x",c:"M3 \xD7 8"}],tags:[{ref:"motor:LF",text:"LF"},{ref:"motor:RF",text:"RF"},{ref:"motor:LR",text:"LR"},{ref:"motor:RR",text:"RR"}],tips:[{type:"ok",text:"Put a tape flag on each motor wire now: LF, LR, RF, RR. You will need it when wiring."}]},{id:"wheels",chapter:"Bottom deck",title:"Wheels",cam:c(0,34,0,560,-42,20),say:"Line up the flat in the wheel hole with the flat on the shaft and push straight on. Hold the motor from behind while you push.",callouts:[{hw:"wheel",n:"4x"}],tips:[{type:"ok",text:"Spin each wheel by hand. It should turn freely and not rub the plate."}]},{id:"irmod",chapter:"Top deck",title:"Obstacle sensors",cam:c(80,64+ve,0,350,-24,40),say:'On the yellow plate, fix one IR obstacle sensor at each front corner. The two "eyes" point forward and the blue knob faces up.',callouts:[{hw:"ir",n:"2x"},{hw:"M3x8",n:"2x",c:"M3 \xD7 8"},{hw:"nutM3",n:"2x",c:"M3 nut"}]},{id:"light",chapter:"Top deck",title:"Light sensors",cam:c(80,64+ve,0,330,-32,42),say:"Fix a light sensor just inside each obstacle sensor. A gasket goes under each screw, between the board and the plate.",callouts:[{hw:"light",n:"2x"},{hw:"M2x12",n:"4x",c:"M2 \xD7 12"},{hw:"gasket",n:"4x",c:"gasket"},{hw:"nutM2",n:"4x",c:"M2 nut"}]},{id:"usmount",chapter:"Top deck",title:"Ultrasonic sensor",cam:c(104,108+ve+ro,0,250,-30,14),say:'Screw the HC-SR04 to the front of the black ultrasonic holder: the silver "eyes" face forward, the pins point down, a gasket behind each corner.',callouts:[{hw:"us",n:"1x"},{hw:"usholder",n:"1x",c:"holder"},{hw:"M16x12",n:"4x",c:"M1.6 \xD7 12"},{hw:"gasket",n:"4x",c:"gasket"},{hw:"nutM16",n:"4x",c:"M1.6 nut"}]},{id:"horn",chapter:"Top deck",title:"Servo arm",cam:c(96,84+ve+ro,0,210,-36,-22),say:"From the servo's small bag, take the one-sided arm. Screw it under the holder's foot with the two tiny screws, hub centred under the hole.",callouts:[{hw:"horn",n:"1x",c:"servo arm"},{hw:"hornscrew",n:"2x",c:"tiny screw"}]},{id:"servo",chapter:"Top deck",title:"Servo in its holder",cam:c(96,62+ve,4,260,-38,26),say:"Lower the servo into the flat black holder so its ears rest on the plate and the shaft sits on the car's centre line. Fix the ears with two screws and nuts.",callouts:[{hw:"servo",n:"1x",c:"SG90"},{hw:"servoholder",n:"1x",c:"holder"},{hw:"M2x12",n:"2x",c:"M2 \xD7 12"},{hw:"nutM2",n:"2x",c:"M2 nut"}]},{id:"neck",chapter:"Top deck",title:"Centre, then fit",cam:c(100,92+ve,0,330,-34,16),say:"Find the middle of the servo: turn the shaft gently to one end, then the other, and stop halfway. Press the holder onto the shaft facing <b>straight ahead</b> and fix it with the servo's centre screw.",callouts:[{hw:"centerscrew",n:"1x",c:"centre screw"}],tips:[{type:"ok",text:"Sensor looks straight ahead.",svg:zt},{type:"info",text:"Never force the shaft. If the sensor later looks sideways at 90\xB0, lift the holder off and refit it."}]},{id:"neckplate",chapter:"Top deck",title:"Neck on the deck",cam:c(92,62+ve,0,280,-40,42),say:"Set the servo holder on the front of the yellow plate. The servo body drops through the opening. Fix it with three screws and nuts.",callouts:[{hw:"M3x10",n:"3x",c:"M3 \xD7 10"},{hw:"nutM3",n:"3x",c:"M3 nut"}]},{id:"unopillars",chapter:"Top deck",title:"Board pillars",cam:c(4,64+ve,0,320,-42,42),say:"Screw the four short brass pillars to the middle of the plate from underneath.",callouts:[{hw:"pillar10",n:"4x",c:"M3 \xD7 10"},{hw:"M3x6",n:"4x",c:"M3 \xD7 6"}]},{id:"uno",chapter:"Top deck",title:"Arduino board",cam:c(4,74+ve,0,330,-48,36),say:"Lay the UNO R3 on the pillars with its USB socket facing the <b>left side</b> of the car, so you can reach it later. Screw it down.",callouts:[{hw:"uno",n:"1x",c:"UNO R3"},{hw:"M3x6",n:"4x",c:"M3 \xD7 6"}]},{id:"shield",chapter:"Top deck",title:"Expansion board",cam:c(4,84+ve,0,300,-50,34),say:"Press the expansion board straight down onto the UNO. Push evenly on both ends until every pin is fully in.",callouts:[{hw:"shield",n:"1x",c:"expansion board"}],tips:[{type:"ok",text:"All pins in their sockets, the boards sit level."},{type:"bad",text:"A bent pin, or a row shifted by one hole."}]},{id:"batbox",chapter:"Top deck",title:"Battery box",cam:c(-78,70+ve,0,300,-140,36),say:"Screw the battery box to the back of the yellow plate, its wires on the left side, toward the board.",callouts:[{hw:"batbox",n:"1x",c:"2 \xD7 18650 box"},{hw:"M3x8",n:"2x",c:"M3 \xD7 8"},{hw:"nutM3",n:"2x",c:"M3 nut"}]},{id:"join",chapter:"Join the decks",title:"Join the decks",cam:c(0,86,0,640,-34,20),say:"Pull the motor wires and the line-sensor wires up through the openings. Lower the yellow deck onto the six pillars and screw it down.",callouts:[{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}],tips:[{type:"bad",text:"Do not over-tighten. Acrylic cracks: stop as soon as the screw is snug."}]},{id:"w-motors",chapter:"Wiring",title:"Motors",cam:c(10,66,0,470,-48,40),say:`Switch ${ee("PWR")} to <b>OFF</b> before plugging anything in. Then plug each motor into its socket. The plugs only fit one way.`,links:[["Left front motor","A1"],["Left rear motor","A2"],["Right front motor","B1"],["Right rear motor","B2"]],board:["A1","A2","B1","B2","PWR"],tags:[{ref:"motor:LF",text:"A1"},{ref:"motor:LR",text:"A2"},{ref:"motor:RF",text:"B1"},{ref:"motor:RR",text:"B2"}]},{id:"w-track",chapter:"Wiring",title:"Line sensors",cam:c(46,56,0,420,38,28),say:`Use three 3-pin female\u2013female cables. Plug each sensor onto its pin row: match ${ee("S")} to ${ee("S")}, ${ee("V+")} to ${ee("VCC")}, ${ee("G")} to ${ee("GND")}.`,callouts:[{hw:"cable3ff",n:"3x",c:"3-pin F\u2013F"}],links:[["Left line sensor","D7"],["Centre line sensor","D8"],["Right line sensor","D9"]],board:["D7","D8","D9"],tags:[{at:[100,4,-14],text:"D7"},{at:[100,4,0],text:"D8"},{at:[100,4,14],text:"D9"}]},{id:"w-ir",chapter:"Wiring",title:"Obstacle sensors",cam:c(40,78,0,400,-18,52),say:"Use the two 3-pin cables with one white plug. The white plug goes into the board, the black end onto the sensor: VCC to VCC, GND to GND, OUT to the signal wire.",callouts:[{hw:"cable3xh",n:"2x",c:"3-pin XH\u2013F"}],links:[["Left obstacle sensor","P6 \xB7 A1"],["Right obstacle sensor","P7 \xB7 A2"]],board:["P6","P7"],tags:[{at:[96,72,-48],text:"P6"},{at:[96,72,48],text:"P7"}]},{id:"w-light",chapter:"Wiring",title:"Light sensors",cam:c(40,78,0,400,-24,50),say:`Two more 3-pin female\u2013female cables, onto the ${ee("A0")} and ${ee("A3")} rows of the P4 block. Match ${ee("S")} to ${ee("S")}, the middle pin to ${ee("VCC")}, ${ee("\u2212")} to ${ee("GND")}.`,callouts:[{hw:"cable3ff",n:"2x",c:"3-pin F\u2013F"}],links:[["Left light sensor","A0"],["Right light sensor","A3"]],board:["A0","A3"],tags:[{at:[88,76,-30],text:"A0"},{at:[88,76,30],text:"A3"}]},{id:"w-us",chapter:"Wiring",title:"Ultrasonic sensor",cam:c(64,92,4,340,-52,24),say:`The 4-pin cable: white plug into ${ee("P1")}, black end onto the HC-SR04. VCC to VCC, Trig to D12, Echo to D13, GND to GND.`,callouts:[{hw:"cable4xh",n:"1x",c:"4-pin XH\u2013F"}],links:[["Ultrasonic sensor (HC-SR04)","P1"]],board:["P1"],tags:[{at:[112,126,0],text:"P1"}]},{id:"w-servo",chapter:"Wiring",title:"Servo",cam:c(52,74,14,330,48,36),say:`Plug the servo lead onto the ${ee("D10")} row: <b>orange</b> on S, <b>red</b> on VCC, <b>brown</b> on GND.`,links:[["Servo (SG90)","D10"]],board:["D10"],tags:[{at:[92,78,18],text:"D10"}]},{id:"w-bt",chapter:"Wiring",title:"Bluetooth",cam:c(22,92,20,260,-30,30),say:`Push the Bluetooth module into the ${ee("P2")} socket. Match the labels: VCC to VCC, GND to GND. It can stay in while you upload code.`,callouts:[{hw:"bt",n:"1x",c:"Bluetooth"}],links:[["Bluetooth module","P2"]],board:["P2"],tags:["P2"]},{id:"w-bat",chapter:"Wiring",title:"Battery",cam:c(-50,80,-18,360,-122,40),say:`Check the battery plug first: the <b>red wire must line up with VS</b> on the ${ee("BAT")} socket. Then put in the two cells, flat end on the spring, and plug in.`,callouts:[{hw:"cells",n:"2x",c:"18650"}],links:[["Battery box","BAT"]],board:["BAT","PWR"],tags:[{at:[-88,90,-38],text:"BAT"}],tips:[{type:"warn",text:'If red lands on GND, your box is "Model B". Do not plug it in: ask LAFVIN for a Model A box, or have an adult swap the two pins in the plug.',svg:an}]},{id:"tidy",chapter:"Wiring",title:"Tidy the wires",cam:c(0,76,0,560,-36,34),say:"Bundle loose wires with the three cable ties. Keep every wire clear of the wheels and of the ultrasonic sensor's swing.",callouts:[{hw:"tie",n:"3x",c:"cable tie"},{hw:"tape",n:"1x",c:"tape"}]},{id:"poweron",chapter:"Wiring",title:"Switch on",cam:c(4,86,-12,300,-62,46),final:!0,power:!0,say:`Slide ${ee("PWR")} to <b>ON</b>. The board lights come on and the car is ready for code. Switch off again before you upload a sketch.`,board:["PWR"],tags:["PWR"],pinmap:!0,helper:!0}],hn="SmartCar_2WD_L298N_IR.ino",cn=`/*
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
`,dn="SmartCar_2WD_ESP32.ino",pn=`/*
  Smart car firmware for the "2WD + ESP32" build in the 3D assembly manual:
  the printed 2WD chassis (two motors and a ball caster) with an L298N driver,
  an ESP32 DevKit (30 pins, CH340C, USB-C) on its expansion board, an HC-SR04
  on a servo, four IR line probes, and a battery voltage divider.

  The car makes its own Wi-Fi network. Join it with a phone, tablet or laptop
  and open the car's page to see everything it senses and does, and to drive it.
    Wi-Fi name   SmartCar-2WD
    password     smartcar123
    page         http://192.168.4.1  (most phones open it by themselves)

  Everything it needs comes with the ESP32 board package (esp32 by Espressif,
  version 2 or 3): no extra libraries. Board: "ESP32 Dev Module".

  MODES (buttons on the page)
    Stop    motors off. Waves still work: hold a hand closer than 10 cm in front
            of the sensor, then take it away, and the car starts by itself:
            following a line if tape is under the probes, avoiding obstacles if not.
    Drive   you steer with the joystick. Touching the joystick in any mode takes over.
            "Stop before hitting things" keeps it from driving into walls.
    Avoid   drives forward; when something is closer than 30 cm it backs up,
            looks right and left, and turns toward the side with more room.
    Line    follows black tape and waits while something blocks the way.
  Lifting the car stops Avoid and Line, because the probes no longer see the floor.

  PINS (on the expansion board; signal wires on the S pins; V pins set to 5 V)
    L298N IN1 IN2 IN3 IN4      D27 D26 D25 D33   ENA and ENB keep their jumper caps
    left motor                 OUT1, OUT2
    right motor                OUT3, OUT4
    servo plug                 D13 (G V S)
    HC-SR04 Trig               D19 (VCC on D19 V, GND on D19 G)
    HC-SR04 Echo               D18, through a divider: 1 k\u03A9 from Echo, 2 k\u03A9 to GND
    IR board IN4 IN3 IN2 IN1   D35 D34 VN VP     probes far left to far right
    IR board VCC, GND          3V3, GND          3.3 V, so its outputs suit the ESP32
    battery +                  D32, through a divider: 100 k\u03A9 from +, 33 k\u03A9 to GND
    power                      the expansion board's DC jack, from the driver's 12V and GND

  SERIAL MONITOR at 115200 baud shows the same log as the page.
*/
#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include <Preferences.h>
#include <esp_wifi.h>
#include <stdarg.h>

#ifndef ESP_ARDUINO_VERSION_MAJOR
#define ESP_ARDUINO_VERSION_MAJOR 2
#endif

const char *FIRMWARE = "SmartCar 2WD ESP32 1.0";

// ---------- Wi-Fi ----------
const char *WIFI_NAME     = "SmartCar-2WD";
const char *WIFI_PASSWORD = "smartcar123";    // 8 characters or more
const int   WIFI_CHANNEL  = 6;                // try 1 or 11 if the room's Wi-Fi is busy
const IPAddress CAR_IP(192, 168, 4, 1);

// ---------- pins ----------
const int IN1 = 27, IN2 = 26, IN3 = 25, IN4 = 33;    // L298N inputs; every ESP32 pin can pulse (PWM)
const int SERVO_PIN = 13;
const int TRIG = 19, ECHO = 18;                      // Echo comes through the 1k/2k divider
const int PROBE[4]     = {35, 34, 39, 36};           // far left, left middle, right middle, far right (39 = VN, 36 = VP)
const int PROBE_POS[4] = {-3, -1, 1, 3};             // where each probe sits, about 1 cm per step
const int BATTERY_PIN = 32;                          // battery + through the 100k/33k divider
const int LED_PIN = 2;                               // blue LED on the ESP32: on while a phone is connected

// ---------- tuning ----------
const bool LEFT_INVERT  = false;   // true if the left wheel rolls backward when it should go forward
const bool RIGHT_INVERT = false;   // the same for the right wheel
const int  LINE_BLACK   = HIGH;    // what a probe reads over black tape; set LOW if yours read the other way

// following a line (the same starting values as the UNO 2WD sketch)
const int   LINE_SPEED   = 130;    // speed on a straight line (0..255)
const float KP           = 25.0;   // steer harder the further the line is from the middle
const float KD           = 50.0;   // damping: reacts to how fast the line moves, stops the zig-zag
const int   SEARCH_SPEED = 150;    // spin speed while looking for a lost line
const int   LINE_STOP_CM = 15;     // stop while something is this close, go on when it's gone
const unsigned long LOST_MS   = 2000;   // line out of sight this long: stop
const unsigned long FINISH_MS = 150;    // all four probes black this long: finish box, or lifted

// avoiding obstacles
const bool  LOOK_AROUND  = true;   // false: don't move the servo, turn in steps until the way is clear
const int   CRUISE_SPEED = 150;
const int   TURN_SPEED   = 170;
const int   STOP_CM      = 30;     // this close or closer: back up and turn (25 to 45)
const int   CLEAR_CM     = 50;     // turning in steps: stop turning once this much room is ahead
const unsigned long BACKUP_MS    = 300;
const unsigned long TURN_MS      = 300;   // about a quarter turn; tune on your floor
const unsigned long TURN_STEP_MS = 150;   // one step when LOOK_AROUND is false
const int           MAX_STEPS    = 14;
const unsigned long STUCK_MS     = 2000;  // distance ahead unchanged this long while driving: stuck
const unsigned long LIFT_MS      = 300;   // all four probes black this long: lifted
const unsigned long RAMP_MS      = 120;   // speed changes are spread over this long

// driving from the phone
const int   MIN_DRIVE      = 70;     // the slowest pulse that still turns the wheels
const float TURN_MIX       = 0.6;    // how sharply sideways on the joystick turns the car
const int   REMOTE_STOP_CM = 20;     // "Stop before hitting things" blocks forward this close
const unsigned long CMD_TIMEOUT_MS = 700;   // no word from the phone this long: stop

// servo and ultrasonic sensor
const int SERVO_CENTER = 90;       // straight ahead; fit the sensor while the servo sits here
const int LOOK_RIGHT   = 30;
const int LOOK_LEFT    = 150;
const int SERVO_STEP   = 3;        // the servo moves in small steps, so it never pulls hard on the 5 V
const unsigned long SERVO_STEP_MS = 15;
const unsigned long SERVO_REST_MS = 600;   // after a move the pulses stop and the servo rests
const int WAVE_CM      = 10;       // a hand closer than this, then taken away, starts the car

// battery: two 18650 cells, 8.4 V full, about 6.4 V empty
const float BATTERY_RATIO = (100.0 + 33.0) / 33.0;   // the divider: 100 k\u03A9 over 33 k\u03A9
const float BATTERY_FIX   = 1.00;  // the page reads 0.2 V high? Use 0.97. Low? Use 1.03.
const float BATTERY_LOW   = 6.4;   // below this for 5 s while switched on: stop and warn

const unsigned long LOOP_MS = 20;  // read the probes 50 times a second
const unsigned long PING_MS = 60;  // ping at most this often, so the last echo has died away

// ---------- state ----------
WebServer server(80);
DNSServer dns;
Preferences prefs;

enum Mode { IDLE, REMOTE, AVOID, LINE };
const char *MODE_NAME[] = {"idle", "remote", "avoid", "line"};
Mode mode = IDLE;                 // what the page or a wave asked for
Mode running = IDLE;              // what loop() last started
bool interrupted = false;         // the mode changed: whatever the car is doing ends now

enum Phase { P_WAITING, P_REMOTE, P_BLOCKED, P_DRIVING, P_BACKING, P_LOOK_RIGHT, P_LOOK_LEFT, P_TURNING,
             P_FOLLOWING, P_SEARCHING, P_WAIT_PATH, PHASES };
const char *PHASE_NAME[PHASES] = {"Waiting", "Driven from the phone", "Blocked ahead", "Driving", "Backing up",
  "Looking right", "Looking left", "Turning", "Following the line", "Looking for the line", "Something in the way"};
Phase phase = P_WAITING;

// A note that survives a restart (but not switching off): what the car was doing.
RTC_NOINIT_ATTR uint32_t crumbMagic;
RTC_NOINIT_ATTR uint32_t crumbPhase;
const uint32_t CRUMB_MAGIC = 0x2D3E5A01;

int outL = 0, outR = 0;           // what the motors were last told, -255..255
int cm = 0, cmRange = 250;        // last distance; 0 = nothing within cmRange
int servoNow = SERVO_CENTER, servoGoal = SERVO_CENTER;
bool servoOn = false;
unsigned long servoStepAt = 0, servoMovedAt = 0;
float battery = 0;                // volts; under 3 = switched off or not wired
unsigned long batteryAt = 0, lowSince = 0;
bool batteryWarned = false;

int remL = 0, remR = 0;           // what the phone asks for
unsigned long lastCmd = 0;
bool brakeOn = true;
int blockedPings = 0;

int   seen = 0;                   // how many probes see black, 0..4
float linePos = 0, lastPos = 0;
bool  useProbes = true;           // false when all four probes saw black at the start: a dark floor
bool  turnRightNext = false;
unsigned long lostSince = 0, blackSince = 0, lastPing = 0, lastTurn = 0, stuckSince = 0;
int closePings = 0, handPings = 0, stuckCm = 0;

uint32_t bootCount = 0, brownouts = 0;
uint16_t bootId = 0;
const char *resetText = "";
const char *lastActivity = "";
unsigned long lastService = 0, worstGap = 0, gapShown = 0, gapWindow = 0, ledAt = 0;
int phones = 0;

// ---------- log, shown on the page and in the Serial Monitor ----------
const int LOG_N = 30;
struct LogLine { uint32_t seq; uint32_t ms; char text[80]; };
LogLine logs[LOG_N];
uint32_t logSeq = 0;

void note(const char *fmt, ...) {
  LogLine &L = logs[logSeq % LOG_N];
  va_list ap;
  va_start(ap, fmt);
  vsnprintf(L.text, sizeof L.text, fmt, ap);
  va_end(ap);
  L.ms = millis();
  L.seq = ++logSeq;
  Serial.printf("%8.1f  %s\\n", L.ms / 1000.0, L.text);
}

void setPhase(Phase p) {
  phase = p;
  crumbPhase = p;
  crumbMagic = CRUMB_MAGIC;
}

// ---------- PWM: the ESP32 board package changed these calls in version 3 ----------
const int CH_IN1 = 0, CH_IN2 = 1, CH_IN3 = 2, CH_IN4 = 3, CH_SERVO = 4;
#if ESP_ARDUINO_VERSION_MAJOR >= 3
void pwmPin(int pin, int ch, int freq, int bits) { (void)ch; ledcAttach(pin, freq, bits); }
void pwmOut(int pin, int ch, uint32_t duty)      { (void)ch; ledcWrite(pin, duty); }
#else
void pwmPin(int pin, int ch, int freq, int bits) { ledcSetup(ch, freq, bits); ledcAttachPin(pin, ch); }
void pwmOut(int pin, int ch, uint32_t duty)      { (void)pin; ledcWrite(ch, duty); }
#endif

bool pause(unsigned long ms);

// ---------- motors ----------
// With ENA and ENB capped the driver is always on, and the IN pins alone set each side:
//   IN2 HIGH, IN1 LOW: left wheel forward     IN4 HIGH, IN3 LOW: right wheel forward
//   IN1 HIGH, IN2 LOW: left wheel backward    IN3 HIGH, IN4 LOW: right wheel backward
//   both the same: brake
// One pin of each pair pulses (PWM), the same way as the UNO sketch, so the tuning carries over.

// speed -255..255 for each side; positive = forward
void setMotor(int left, int right) {
  left  = constrain(left, -255, 255);
  right = constrain(right, -255, 255);
  outL = left;
  outR = right;
  if (LEFT_INVERT)  left = -left;
  if (RIGHT_INVERT) right = -right;
  if (left >= 0) { pwmOut(IN1, CH_IN1, 0);   pwmOut(IN2, CH_IN2, left); }
  else           { pwmOut(IN1, CH_IN1, 255); pwmOut(IN2, CH_IN2, 255 + left); }
  if (right >= 0) { pwmOut(IN4, CH_IN4, 255); pwmOut(IN3, CH_IN3, 255 - right); }
  else            { pwmOut(IN4, CH_IN4, 0);   pwmOut(IN3, CH_IN3, -right); }
}
void stopMotors() { setMotor(0, 0); }

// Change speed in ten small steps, so the motors never pull the battery down all at once.
bool rampTo(int left, int right) {
  int l0 = outL, r0 = outR;
  for (int i = 1; i <= 10; i++) {
    setMotor(l0 + (left - l0) * i / 10, r0 + (right - r0) * i / 10);
    if (!pause(RAMP_MS / 10)) return false;
  }
  return true;
}
bool softStop() { return rampTo(0, 0) && pause(100); }

// Turn on the spot: positive speed turns right, negative turns left.
bool spinFor(int speed, unsigned long ms) { return rampTo(speed, -speed) && pause(ms) && softStop(); }

// ---------- ultrasonic sensor ----------
// One ping. Returns the distance in cm, or 0 if nothing answered from within maxCm.
int pingCm(int maxCm) {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, maxCm * 58UL + 2000);   // 58 microseconds per cm, there and back
  cm = us / 58;
  cmRange = maxCm;
  return cm;
}
int pingOrFar() { int d = pingCm(300); return d == 0 ? 300 : d; }

// The middle of three pings throws away one bad echo. -1 if the mode changed meanwhile.
int distanceAhead() {
  int a = pingOrFar(); if (!pause(30)) return -1;
  int b = pingOrFar(); if (!pause(30)) return -1;
  int c = pingOrFar();
  return max(min(a, b), min(max(a, b), c));
}

// ---------- servo ----------
// 50 pulses a second; the pulse length sets the angle, 544 to 2400 microseconds like the Arduino Servo library.
void servoPulse(int angle) {
  uint32_t us = map(angle, 0, 180, 544, 2400);
  pwmOut(SERVO_PIN, CH_SERVO, us * 65536UL / 20000UL);
  servoOn = true;
}
void servoTo(int angle) {
  servoGoal = constrain(angle, 0, 180);
  servoMovedAt = millis();
  if (!servoOn) servoPulse(servoNow);
}
void servoService() {
  unsigned long now = millis();
  if (now - servoStepAt < SERVO_STEP_MS) return;
  servoStepAt = now;
  if (servoNow != servoGoal) {
    servoNow += constrain(servoGoal - servoNow, -SERVO_STEP, SERVO_STEP);
    servoPulse(servoNow);
    servoMovedAt = now;
  } else if (servoOn && now - servoMovedAt > SERVO_REST_MS) {
    pwmOut(SERVO_PIN, CH_SERVO, 0);    // no more pulses: the servo rests and draws almost nothing
    servoOn = false;
  }
}
bool servoArrive(int angle) {
  servoTo(angle);
  while (servoNow != servoGoal) if (!pause(5)) return false;
  return pause(250);                  // let it settle before pinging
}
int lookCm(int angle) { return servoArrive(angle) ? distanceAhead() : -1; }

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

// True once all four probes have seen black for longer than ms: lifted, or the finish box.
bool allBlackFor(unsigned long ms) {
  if (seen < 4) { blackSince = 0; return false; }
  if (blackSince == 0) blackSince = millis();
  return millis() - blackSince > ms;
}

// ---------- battery ----------
void readBattery() {
  if (millis() - batteryAt < 250) return;
  batteryAt = millis();
  uint32_t mv = 0;
  for (int i = 0; i < 8; i++) mv += analogReadMilliVolts(BATTERY_PIN);
  float v = mv / 8.0 / 1000.0 * BATTERY_RATIO * BATTERY_FIX;
  battery = (battery < 3 || v < 3) ? v : battery * 0.8 + v * 0.2;   // smooth, but follow the switch at once

  if (battery > 3 && battery < BATTERY_LOW) { if (lowSince == 0) lowSince = millis(); }
  else lowSince = 0;
  if (lowSince && millis() - lowSince > 5000 && !batteryWarned) {
    batteryWarned = true;
    note("Battery low: %.1f V. Charge the cells.", battery);
    if (mode == AVOID || mode == LINE || mode == REMOTE) { mode = IDLE; interrupted = true; }
  }
  if (battery > BATTERY_LOW + 0.3) batteryWarned = false;
}

// ---------- switching modes ----------
void requestMode(Mode m, const char *why) {
  if (m == mode) return;
  mode = m;
  interrupted = true;
  if (why) note("%s", why);
}

void enterMode(Mode m) {
  blackSince = 0;
  closePings = 0;
  switch (m) {
    case IDLE:
      stopMotors();
      servoTo(SERVO_CENTER);
      handPings = 0;
      setPhase(P_WAITING);
      break;
    case REMOTE:
      blockedPings = 0;
      setPhase(P_REMOTE);
      break;
    case AVOID:
    case LINE:
      servoTo(SERVO_CENTER);
      readLine();
      useProbes = seen < 4;
      if (m == AVOID) {
        if (!useProbes) note("All four probes see black, so the floor is dark: ignoring them.");
        stuckCm = 0;
        stuckSince = millis();
        setPhase(P_DRIVING);
      } else {
        if (seen == 0) note("No line under the probes yet.");
        if (seen == 4) note("All four probes see black: set the car on the line, not on a black patch.");
        lastPos = linePos;
        lostSince = 0;
        setPhase(P_FOLLOWING);
      }
      break;
  }
}

// ---------- Stop: wait for a wave ----------
void idleStep() {
  if (outL || outR) stopMotors();
  if (millis() - lastPing >= PING_MS) {
    lastPing = millis();
    int d = pingCm(250);
    if (d > 0 && d < WAVE_CM) {
      handPings++;
    } else if (handPings >= 2) {
      handPings = 0;
      note("Wave seen: starting in half a second.");
      if (!pause(500)) return;        // give the hand time to get clear
      readLine();
      if (seen > 0 && seen < 4) requestMode(LINE, "Line under the car: following it.");
      else                      requestMode(AVOID, "No line under the car: avoiding obstacles.");
      return;
    } else {
      handPings = 0;
    }
  }
  pause(LOOP_MS);
}

// ---------- Drive: the phone steers ----------
void remoteStep() {
  if (millis() - lastPing >= PING_MS) {
    lastPing = millis();
    int d = pingCm(250);
    blockedPings = (d > 0 && d < REMOTE_STOP_CM) ? blockedPings + 1 : 0;
  }
  if ((remL || remR) && millis() - lastCmd > CMD_TIMEOUT_MS) {
    remL = remR = 0;
    note("No word from the phone: stopped.");
  }
  int l = remL, r = remR;
  bool blocked = brakeOn && blockedPings >= 2 && l + r > 0;
  if (blocked) {                      // keep the turning part, drop the forward part
    int fwd = 0, turn = (l - r) / 2;
    l = fwd + turn;
    r = fwd - turn;
  }
  setPhase(blocked ? P_BLOCKED : P_REMOTE);
  setMotor(l, r);
  pause(LOOP_MS);
}

// ---------- Avoid ----------
// Look both ways and turn toward the side with more room. In a corner, turn round.
bool lookAndTurn(bool cornered) {
  setPhase(P_LOOK_RIGHT);
  int right = lookCm(LOOK_RIGHT);
  if (right < 0) return false;
  setPhase(P_LOOK_LEFT);
  int left = lookCm(LOOK_LEFT);
  if (left < 0) return false;
  if (!servoArrive(SERVO_CENTER)) return false;
  note("Room: %d cm to the left, %d cm to the right.", left, right);

  int toRoom = left > right ? -TURN_SPEED : TURN_SPEED;
  setPhase(P_TURNING);
  if (cornered || (left <= STOP_CM && right <= STOP_CM)) {
    note("Cornered: turning round.");
    return spinFor(toRoom, TURN_MS * 2);
  }
  note(toRoom < 0 ? "Turning left." : "Turning right.");
  return spinFor(toRoom, TURN_MS);
}

// Without looking: turn in short steps until the way ahead is clear.
bool turnUntilClear(bool cornered) {
  setPhase(P_TURNING);
  if (!cornered) turnRightNext = !turnRightNext;    // alternate, unless it's stuck in a corner
  int dir = turnRightNext ? TURN_SPEED : -TURN_SPEED;
  for (int i = 0; i < MAX_STEPS; i++) {
    if (!spinFor(dir, TURN_STEP_MS)) return false;
    int d = distanceAhead();
    if (d < 0) return false;
    if (d >= CLEAR_CM) {
      note("Clear after %d steps: %d cm ahead.", i + 1, d);
      return true;
    }
  }
  note("No clear way found: driving on.");
  return true;
}

void avoid() {
  bool cornered = millis() - lastTurn < 1500;   // back here this soon after a turn: a corner
  setPhase(P_BACKING);
  if (!softStop() || !rampTo(-CRUISE_SPEED, -CRUISE_SPEED) || !pause(BACKUP_MS) || !softStop()) return;
  bool done = LOOK_AROUND ? lookAndTurn(cornered) : turnUntilClear(cornered);
  if (!done) return;
  closePings = 0;
  lastTurn = millis();
  stuckSince = millis();
  setPhase(P_DRIVING);
}

void avoidStep() {
  if (useProbes) {
    readLine();
    if (allBlackFor(LIFT_MS)) { requestMode(IDLE, "All four probes see black: lifted? Stopped."); return; }
  }
  if (millis() - lastPing >= PING_MS) {
    lastPing = millis();
    int d = pingCm(300);
    closePings = (d > 0 && d <= STOP_CM) ? closePings + 1 : 0;
    // Driving, yet the distance ahead stays the same: stuck on something the sensor can't see.
    if (d == 0 || abs(d - stuckCm) > 2) { stuckCm = d; stuckSince = millis(); }
    bool stuck = millis() - stuckSince > STUCK_MS;
    if (stuck || closePings >= 2) {
      if (stuck) note("Distance stayed at %d cm while driving: stuck? Backing out.", d);
      else       note("Something %d cm ahead.", d);
      avoid();
      return;
    }
    if (outL != CRUISE_SPEED || outR != CRUISE_SPEED) {
      setPhase(P_DRIVING);
      if (!rampTo(CRUISE_SPEED, CRUISE_SPEED)) return;
    }
  }
  pause(LOOP_MS);
}

// ---------- Line ----------
bool closeAhead(int limit) {
  if (millis() - lastPing < PING_MS) return closePings >= 2;
  lastPing = millis();
  int d = pingCm(limit);
  closePings = (d > 0 && d <= limit) ? closePings + 1 : 0;
  return closePings >= 2;
}

// Something in the way: stop until it has been gone for about half a second.
bool waitForClearPath() {
  stopMotors();
  setPhase(P_WAIT_PATH);
  note("Something in the way: waiting.");
  int clearPings = 0;
  while (clearPings < 8) {
    if (!pause(PING_MS)) return false;
    int d = pingCm(LINE_STOP_CM + 5);
    clearPings = (d > 0 && d <= LINE_STOP_CM + 5) ? 0 : clearPings + 1;
  }
  closePings = 0;
  note("Clear: going on.");
  setPhase(P_FOLLOWING);
  return true;
}

void lineStep() {
  readLine();

  // All four black: a cross line (drive straight over it), the finish box, or the car was lifted.
  if (seen == 4) {
    if (allBlackFor(FINISH_MS)) { requestMode(IDLE, "All four probes see black: finish box, or lifted. Stopped."); return; }
    setMotor(LINE_SPEED, LINE_SPEED);
    pause(LOOP_MS);
    return;
  }
  blackSince = 0;

  float pos = linePos;
  if (seen == 0) {
    if (lostSince == 0) lostSince = millis();
    if (millis() - lostSince > LOST_MS) { requestMode(IDLE, "Lost the line for 2 seconds: stopped."); return; }
    setPhase(P_SEARCHING);
    if (abs(linePos) >= 2) {
      // it slipped out past an outer probe: spin back toward that side
      if (linePos < 0) setMotor(-SEARCH_SPEED, SEARCH_SPEED);
      else             setMotor(SEARCH_SPEED, -SEARCH_SPEED);
      pause(LOOP_MS);
      return;
    }
    pos = 0;                          // last seen under a middle probe: it's between the two middle probes
  } else {
    lostSince = 0;
    setPhase(P_FOLLOWING);
  }

  if (closeAhead(LINE_STOP_CM)) {
    waitForClearPath();
    return;
  }

  // line to the right (pos > 0): left wheel faster, right wheel slower, so the car turns right
  float correction = KP * pos + KD * (pos - lastPos);
  lastPos = pos;
  setMotor(LINE_SPEED + (int)correction, LINE_SPEED - (int)correction);
  pause(LOOP_MS);
}

// ---------- the page ----------
extern const char PAGE[];

void addJsonText(String &j, const char *s) {
  for (; *s; s++) {
    if (*s == '"' || *s == '\\\\') j += '\\\\';
    if ((uint8_t)*s >= 0x20) j += *s;
  }
}

void handleStatus() {
  uint32_t since = server.hasArg("since") ? strtoul(server.arg("since").c_str(), nullptr, 10) : 0;
  char ir[5];
  for (int i = 0; i < 4; i++) ir[i] = digitalRead(PROBE[i]) == LINE_BLACK ? '1' : '0';
  ir[4] = 0;
  int rssi = 0;
  wifi_sta_list_t list;
  if (esp_wifi_ap_get_sta_list(&list) == ESP_OK && list.num > 0) rssi = list.sta[0].rssi;
  int stopAt = mode == LINE ? LINE_STOP_CM : mode == REMOTE ? REMOTE_STOP_CM : STOP_CM;

  String j;
  j.reserve(2600);
  char buf[256];
  snprintf(buf, sizeof buf, "{\\"id\\":%u,\\"fw\\":\\"%s\\",\\"m\\":\\"%s\\",\\"ph\\":\\"%s\\",\\"l\\":%d,\\"r\\":%d,\\"cm\\":%d,\\"cmr\\":%d,\\"stop\\":%d,",
    (unsigned)bootId, FIRMWARE, MODE_NAME[mode], PHASE_NAME[phase], outL, outR, cm, cmRange, stopAt);
  j += buf;
  snprintf(buf, sizeof buf, "\\"sv\\":%d,\\"ir\\":\\"%s\\",\\"b\\":%.2f,\\"blow\\":%.1f,\\"brk\\":%d,\\"look\\":%d,\\"up\\":%lu,",
    servoNow, ir, battery, BATTERY_LOW, brakeOn ? 1 : 0, LOOK_AROUND ? 1 : 0, (unsigned long)(millis() / 1000));
  j += buf;
  snprintf(buf, sizeof buf, "\\"rr\\":\\"%s\\",\\"rp\\":\\"%s\\",\\"bc\\":%lu,\\"bo\\":%lu,\\"heap\\":%lu,\\"mh\\":%lu,\\"gap\\":%lu,\\"rs\\":%d,\\"cl\\":%d,\\"seq\\":%lu,\\"log\\":[",
    resetText, lastActivity, (unsigned long)bootCount, (unsigned long)brownouts, (unsigned long)ESP.getFreeHeap(),
    (unsigned long)ESP.getMinFreeHeap(), gapShown, rssi, phones, (unsigned long)logSeq);
  j += buf;
  uint32_t first = logSeq > (uint32_t)LOG_N ? logSeq - LOG_N + 1 : 1;
  if (since + 1 > first) first = since + 1;
  for (uint32_t s = first; s <= logSeq; s++) {
    LogLine &L = logs[(s - 1) % LOG_N];
    snprintf(buf, sizeof buf, "%s[%lu,%lu,\\"", s == first ? "" : ",", (unsigned long)L.seq, (unsigned long)L.ms);
    j += buf;
    addJsonText(j, L.text);
    j += "\\"]";
  }
  j += "]}";
  server.sendHeader("Cache-Control", "no-store");
  server.send(200, "application/json", j);
}

// /d?x=..&y=..&s=..   joystick -100..100 each way, speed limit 10..100 %
int toPwm(float v, int top) {
  if (fabsf(v) < 1) return 0;
  int m = MIN_DRIVE + (int)(fabsf(v) / 100.0f * (top - MIN_DRIVE));
  return v > 0 ? m : -m;
}
void handleDrive() {
  int x = constrain(server.arg("x").toInt(), -100, 100);
  int y = constrain(server.arg("y").toInt(), -100, 100);
  int s = server.hasArg("s") ? constrain(server.arg("s").toInt(), 10, 100) : 60;
  if (abs(x) < 6) x = 0;
  if (abs(y) < 6) y = 0;
  float l = y + x * TURN_MIX, r = y - x * TURN_MIX;
  float big = max(fabsf(l), fabsf(r));
  if (big > 100) { l = l * 100 / big; r = r * 100 / big; }
  int top = max(MIN_DRIVE, 255 * s / 100);
  remL = toPwm(l, top);
  remR = toPwm(r, top);
  lastCmd = millis();
  if ((x || y) && mode != REMOTE) requestMode(REMOTE, "The phone took over.");
  server.send(200, "text/plain", "ok");
}

// /m?m=idle|remote|avoid|line
void handleMode() {
  String m = server.arg("m");
  if (m == "idle")        requestMode(IDLE, "Stop pressed.");
  else if (m == "remote") { remL = remR = 0; requestMode(REMOTE, "Drive mode: steer with the joystick."); }
  else if (m == "avoid")  requestMode(AVOID, "Avoid mode.");
  else if (m == "line")   requestMode(LINE, "Line mode.");
  server.send(200, "text/plain", "ok");
}

// /look?a=0..180   turn the sensor while stopped or driven from the phone
void handleLook() {
  if (mode == IDLE || mode == REMOTE) servoTo(server.arg("a").toInt());
  server.send(200, "text/plain", "ok");
}

// /o?brake=0|1
void handleOptions() {
  if (server.hasArg("brake")) {
    brakeOn = server.arg("brake") == "1";
    note(brakeOn ? "Stop before hitting things: on." : "Stop before hitting things: off.");
  }
  server.send(200, "text/plain", "ok");
}

void handlePage() {
  server.sendHeader("Cache-Control", "no-cache");
  server.send_P(200, "text/html", PAGE);
}

// Any other address (a phone checking for internet, say) is sent to the car's page.
void handleOther() {
  server.sendHeader("Location", "http://192.168.4.1/", true);
  server.send(302, "text/plain", "");
}

// ---------- keeping everything going ----------
// Runs the page, the servo, the battery check and the LED. pause() calls it instead of delay(),
// so the page answers while the car drives, and a mode change can end any move at once.
void service() {
  unsigned long now = millis();
  if (lastService) worstGap = max(worstGap, now - lastService);
  lastService = now;
  if (now - gapWindow > 5000) { gapShown = worstGap; worstGap = 0; gapWindow = now; }

  dns.processNextRequest();
  server.handleClient();
  servoService();
  readBattery();

  if (now - ledAt > 500) {
    ledAt = now;
    int n = WiFi.softAPgetStationNum();
    if (n != phones) note(n > phones ? "A phone joined (%d connected)." : "A phone left (%d connected).", n);
    phones = n;
    digitalWrite(LED_PIN, phones > 0 ? HIGH : LOW);
  }
}

// Wait ms, keeping everything going. Returns false as soon as the mode changes.
bool pause(unsigned long ms) {
  unsigned long t0 = millis();
  do {
    service();
    if (interrupted) return false;
    delay(1);
  } while (millis() - t0 < ms);
  return true;
}

const char *resetName(esp_reset_reason_t r) {
  switch (r) {
    case ESP_RST_POWERON:  return "Switched on";
    case ESP_RST_EXT:      return "Reset pin";
    case ESP_RST_SW:       return "Restarted by the code";
    case ESP_RST_PANIC:    return "Crashed (code error)";
    case ESP_RST_INT_WDT:
    case ESP_RST_TASK_WDT:
    case ESP_RST_WDT:      return "Froze (watchdog)";
    case ESP_RST_BROWNOUT: return "Power dipped (brownout)";
    case ESP_RST_DEEPSLEEP: return "Woke from sleep";
    default:               return "Unknown reset";
  }
}

// ---------- main ----------
void setup() {
  pwmPin(IN1, CH_IN1, 1000, 8); pwmPin(IN2, CH_IN2, 1000, 8);
  pwmPin(IN3, CH_IN3, 1000, 8); pwmPin(IN4, CH_IN4, 1000, 8);
  stopMotors();
  pinMode(TRIG, OUTPUT); digitalWrite(TRIG, LOW);
  pinMode(ECHO, INPUT);
  for (int i = 0; i < 4; i++) pinMode(PROBE[i], INPUT);
  pinMode(LED_PIN, OUTPUT);
  pwmPin(SERVO_PIN, CH_SERVO, 50, 16);
  servoPulse(SERVO_CENTER);
  servoMovedAt = millis();
  Serial.begin(115200);

  // Why did it start? After a restart (not after switching on) the note says what it was doing.
  esp_reset_reason_t why = esp_reset_reason();
  resetText = resetName(why);
  if (why != ESP_RST_POWERON && crumbMagic == CRUMB_MAGIC && crumbPhase < PHASES) lastActivity = PHASE_NAME[crumbPhase];
  prefs.begin("car", false);
  bootCount = prefs.getUInt("boots", 0) + 1;
  prefs.putUInt("boots", bootCount);
  brownouts = prefs.getUInt("brownouts", 0);
  if (why == ESP_RST_BROWNOUT) prefs.putUInt("brownouts", ++brownouts);
  bootId = (uint16_t)random(1, 65535);
  setPhase(P_WAITING);

  WiFi.mode(WIFI_AP);
  WiFi.softAPConfig(CAR_IP, CAR_IP, IPAddress(255, 255, 255, 0));
  WiFi.softAP(WIFI_NAME, WIFI_PASSWORD, WIFI_CHANNEL, 0, 4);
  WiFi.setTxPower(WIFI_POWER_11dBm);  // plenty for a room, and gentler on the battery than full power
  dns.start(53, "*", CAR_IP);

  server.on("/", handlePage);
  server.on("/s", handleStatus);
  server.on("/d", handleDrive);
  server.on("/m", handleMode);
  server.on("/look", handleLook);
  server.on("/o", handleOptions);
  server.on("/favicon.ico", [] { server.send(204); });
  server.onNotFound(handleOther);
  server.begin();

  note("%s ready.", FIRMWARE);
  if (*lastActivity) note("Last start: %s, while: %s.", resetText, lastActivity);
  else               note("Last start: %s.", resetText);
  note("Wi-Fi %s, password %s, page http://192.168.4.1", WIFI_NAME, WIFI_PASSWORD);
}

void loop() {
  interrupted = false;
  if (mode != running) {
    running = mode;
    enterMode(mode);
  }
  switch (mode) {
    case IDLE:   idleStep();   break;
    case REMOTE: remoteStep(); break;
    case AVOID:  avoidStep();  break;
    case LINE:   lineStep();   break;
  }
}

// ---------- the page the car serves (HTML, CSS and JavaScript in one) ----------
const char PAGE[] PROGMEM = R"rawpage(<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="format-detection" content="telephone=no">
<title>SmartCar 2WD</title>
<style>
:root{--bg:#f3f2ec;--card:#fff;--ink:#1c1c1a;--mute:#6d6c66;--line:#dddbd2;--soft:#ecebe4;--acc:#e8590c;--ok:#1f8f45;--warn:#b87700;--bad:#d4342b}
@media (prefers-color-scheme:dark){:root{--bg:#121211;--card:#1c1c1a;--ink:#f0efe9;--mute:#9c9b94;--line:#34332f;--soft:#282724;--ok:#3cbf6a;--warn:#e0a630;--bad:#ef5b52}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;padding:10px 16px;background:var(--bg);border-bottom:1px solid var(--line)}
header b{flex:1;font-size:17px;white-space:nowrap}
.chip{display:inline-flex;align-items:center;gap:6px;font-size:13px;padding:4px 10px;border-radius:99px;background:var(--card);border:1px solid var(--line);white-space:nowrap}
.dot{width:8px;height:8px;border-radius:50%;background:var(--bad)}
.dot.ok{background:var(--ok)}
main{max-width:860px;margin:0 auto;padding:12px 16px 32px;display:grid;gap:12px}
@media (min-width:740px){main{grid-template-columns:1fr 1fr}.wide{grid-column:1/-1}}
section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;min-width:0}
h2{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--mute)}
.modes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
button{font:inherit;font-weight:600;color:var(--ink);background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:12px 4px;cursor:pointer}
button.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
#stop{background:var(--bad);border-color:var(--bad);color:#fff}
#stop.on{box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--bad)}
.now{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin-top:12px}
.now b{font-size:22px}
.now span{color:var(--mute);font-size:14px}
.hint{color:var(--mute);font-size:13px;margin:8px 0 0}
.pad{position:relative;width:min(100%,250px);aspect-ratio:1/1;margin:2px auto 12px;border-radius:50%;background:var(--soft);border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
.pad:before,.pad:after{content:"";position:absolute;background:var(--line)}
.pad:before{left:50%;top:12%;bottom:12%;width:1px}
.pad:after{top:50%;left:12%;right:12%;height:1px}
.knob{position:absolute;left:35%;top:35%;width:30%;height:30%;border-radius:50%;background:var(--acc);box-shadow:0 4px 14px rgba(0,0,0,.28);z-index:1;transition:transform .15s}
.pad.held .knob{transition:none}
.row{display:grid;grid-template-columns:64px 1fr 52px;align-items:center;gap:10px;margin:8px 0;font-size:14px}
.row output{text-align:right;color:var(--mute);font-variant-numeric:tabular-nums}
input[type=range]{width:100%;accent-color:var(--acc)}
.check{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:14px}
.check input{width:20px;height:20px;accent-color:var(--acc)}
.lbl{font-size:13px;color:var(--mute)}
.big{font-size:30px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.2}
.bar{position:relative;height:10px;border-radius:5px;background:var(--soft);margin:8px 0 3px}
.bar i{position:absolute;left:0;top:0;bottom:0;background:var(--acc);border-radius:5px}
.bar u{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--bad)}
.scale{display:flex;justify-content:space-between;color:var(--mute);font-size:11px}
.probes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}
.probes div{text-align:center;font-size:11px;color:var(--mute)}
.probes i{display:block;height:28px;border-radius:7px;border:1px solid var(--line);background:#fff;margin-bottom:3px}
.probes i.on{background:#111;border-color:#111}
.wheels{display:grid;grid-template-columns:auto 1fr 36px;gap:8px 10px;align-items:center;font-size:13px;margin-top:6px}
.wheels .v{text-align:right;color:var(--mute);font-variant-numeric:tabular-nums}
.mid{position:relative;height:10px;border-radius:5px;background:var(--soft)}
.mid:before{content:"";position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:var(--mute)}
.mid i{position:absolute;top:0;bottom:0;background:var(--acc);border-radius:5px}
.gap{margin-top:16px}
dl{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;margin:0;font-size:14px}
dt{color:var(--mute)}
dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.good{color:var(--ok)}.warn{color:var(--warn)}.bad{color:var(--bad)}
ol{list-style:none;margin:0;padding:0;max-height:320px;overflow:auto;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace}
li{display:grid;grid-template-columns:58px 1fr;gap:8px;padding:3px 0;border-bottom:1px dashed var(--line)}
li time{color:var(--mute);text-align:right}
li.sep{display:block;text-align:center;color:var(--bad);border-bottom:1px solid var(--bad)}
</style></head>
<body>
<header><b>SmartCar 2WD</b><span class="chip"><span id="dot" class="dot"></span><span id="net">Connecting</span></span><span class="chip" id="bat">Battery</span></header>
<main>
<section class="wide">
<h2>Mode</h2>
<div class="modes">
<button id="stop" data-m="idle">Stop</button>
<button data-m="remote">Drive</button>
<button data-m="avoid">Avoid</button>
<button data-m="line">Line</button>
</div>
<div class="now"><b id="phase">&nbsp;</b><span id="mode"></span></div>
<p class="hint">Touch the joystick to take over in any mode. No phone? Wave a hand in front of the sensor to start.</p>
</section>
<section>
<h2>Drive</h2>
<div class="pad" id="pad"><div class="knob" id="knob"></div></div>
<label class="row">Speed<input type="range" id="speed" min="20" max="100" value="60"><output id="speedv">60%</output></label>
<label class="row">Look<input type="range" id="look" min="0" max="180" value="90"><output id="lookv">ahead</output></label>
<label class="check"><input type="checkbox" id="brake" checked> Stop before hitting things</label>
<p class="hint">On a computer: arrow keys drive, space bar stops.</p>
</section>
<section>
<h2>Sensors</h2>
<div class="lbl">Distance ahead</div>
<div class="big" id="cm">&nbsp;</div>
<div class="bar"><i id="cmbar"></i><u id="cmstop"></u></div>
<div class="scale"><span>0</span><span>50</span><span>100</span><span>150 cm</span></div>
<div class="lbl gap">Line probes: black square = sees black</div>
<div class="probes"><div><i id="p0"></i>far left</div><div><i id="p1"></i>left</div><div><i id="p2"></i>right</div><div><i id="p3"></i>far right</div></div>
<div class="lbl gap">Wheels, forward to the right of the line</div>
<div class="wheels"><span>Left</span><div class="mid"><i id="wl"></i></div><span id="wlv" class="v">0</span><span>Right</span><div class="mid"><i id="wr"></i></div><span id="wrv" class="v">0</span></div>
<div class="lbl gap">Sensor faces</div>
<div><b id="sv">&nbsp;</b></div>
</section>
<section>
<h2>Health</h2>
<dl>
<dt>Battery</dt><dd id="hb">&nbsp;</dd>
<dt>Last start</dt><dd id="hr">&nbsp;</dd>
<dt>Starts so far</dt><dd id="hc">&nbsp;</dd>
<dt>Phone signal</dt><dd id="hs">&nbsp;</dd>
<dt>Phones connected</dt><dd id="hp">&nbsp;</dd>
<dt>Free memory</dt><dd id="hm">&nbsp;</dd>
<dt>Slowest reply</dt><dd id="hg">&nbsp;</dd>
<dt>Running for</dt><dd id="hu">&nbsp;</dd>
<dt>Firmware</dt><dd id="hf">&nbsp;</dd>
</dl>
</section>
<section>
<h2>What the car did</h2>
<ol id="log"></ol>
</section>
</main>
<script>
var $=function(id){return document.getElementById(id)};
var seq=0,boot=null,lastOk=0,st=null,drv={x:0,y:0},timer=null,busy=false,held=false,keys={};
var lookBusy=false,lookWant=null,lookTouched=0,brakeTouched=0;
var MODES={idle:'Stopped',remote:'Drive: you steer',avoid:'Avoid obstacles',line:'Follow the line'};
function get(u){var c=new AbortController(),t=setTimeout(function(){c.abort()},1500);
 return fetch(u,{cache:'no-store',signal:c.signal}).then(function(r){clearTimeout(t);return r.ok?r:null}).catch(function(){clearTimeout(t);return null})}
function poll(){get('/s?since='+seq).then(function(r){return r?r.json():null}).then(function(j){if(j){lastOk=Date.now();show(j)}}).catch(function(){})
 .then(function(){var ok=Date.now()-lastOk<2500;$('dot').className=ok?'dot ok':'dot';$('net').textContent=ok?'Connected':'No signal';setTimeout(poll,300)})}
function pct(v){var c=v/2,t=[[4.2,100],[4.0,80],[3.85,60],[3.75,40],[3.65,20],[3.5,5],[3.3,0]];
 if(c>=4.2)return 100;for(var i=1;i<t.length;i++)if(c>=t[i][0])return Math.round(t[i][1]+(c-t[i][0])/(t[i-1][0]-t[i][0])*(t[i-1][1]-t[i][1]));return 0}
function clock(ms){var s=ms/1000,m=Math.floor(s/60);return m?m+':'+('0'+Math.floor(s%60)).slice(-2):s.toFixed(1)+' s'}
function since(s){var h=Math.floor(s/3600),m=Math.floor(s/60)%60;return (h?h+' h ':'')+(h||m?m+' min ':'')+(s%60)+' s'}
function addLog(ms,text,cls){var li=document.createElement('li');if(cls){li.className=cls;li.textContent=text}else{var t=document.createElement('time');t.textContent=clock(ms);var p=document.createElement('span');p.textContent=text;li.appendChild(t);li.appendChild(p)}
 var ol=$('log');ol.insertBefore(li,ol.firstChild);while(ol.children.length>80)ol.removeChild(ol.lastChild)}
function setMid(el,v){var w=Math.min(Math.abs(v),255)/255*50;el.style.width=w+'%';el.style.left=(v>=0?50:50-w)+'%'}
function faces(a){return a>=85&&a<=95?'straight ahead':a<85?(90-a)+'\xB0 to the right':(a-90)+'\xB0 to the left'}
function show(j){
 if(boot!==j.id){if(boot!==null){addLog(0,'The car restarted','sep');seq=0;boot=j.id;return}boot=j.id}
 st=j;
 document.querySelectorAll('.modes button').forEach(function(b){b.classList.toggle('on',b.dataset.m===j.m)});
 $('phase').textContent=j.ph;$('mode').textContent=MODES[j.m]||j.m;
 $('cm').textContent=j.cm>0?j.cm+' cm':'nothing within '+j.cmr+' cm';
 $('cmbar').style.width=(j.cm>0?Math.min(j.cm,150)/150*100:100)+'%';$('cmbar').style.opacity=j.cm>0?1:.25;
 $('cmstop').style.left=(j.stop/150*100)+'%';
 for(var i=0;i<4;i++)$('p'+i).className=j.ir[i]==='1'?'on':'';
 setMid($('wl'),j.l);setMid($('wr'),j.r);$('wlv').textContent=j.l;$('wrv').textContent=j.r;
 $('sv').textContent=faces(j.sv)+' ('+j.sv+'\xB0)';
 var lk=$('look'),free=j.m==='idle'||j.m==='remote';lk.disabled=!free;
 if(!free||Date.now()-lookTouched>3000){lk.value=180-j.sv;$('lookv').textContent=faces(j.sv).replace('straight ','').replace(' to the',' ')}
 if(Date.now()-brakeTouched>2000)$('brake').checked=!!j.brk;
 var bat=$('bat'),hb=$('hb');
 if(j.b<3){bat.textContent='Battery off';hb.textContent='off, or not wired to D32';hb.className='';bat.className='chip'}
 else{var p=pct(j.b),c=j.b<j.blow?'bad':j.b<6.9?'warn':'good';bat.textContent=j.b.toFixed(1)+' V \xB7 '+p+'%';bat.className='chip '+c;hb.textContent=j.b.toFixed(2)+' V, about '+p+'%';hb.className=c}
 var hr=$('hr');hr.textContent=j.rr+(j.rp?', while '+j.rp.toLowerCase():'');hr.className=/dipped|Crash|Froze/.test(j.rr)?'bad':'';
 $('hc').textContent=j.bc+(j.bo?', '+j.bo+' after power dips':'');
 $('hs').textContent=j.cl?j.rs+' dBm, '+(j.rs>-55?'strong':j.rs>-70?'good':'weak'):'\u2013';
 $('hp').textContent=j.cl;
 $('hm').textContent=Math.round(j.heap/1024)+' KB (lowest '+Math.round(j.mh/1024)+' KB)';
 var hg=$('hg');hg.textContent=j.gap+' ms';hg.className=j.gap>200?'warn':'';
 $('hu').textContent=since(j.up);$('hf').textContent=j.fw;
 j.log.forEach(function(l){if(l[0]>seq){addLog(l[1],l[2]);seq=l[0]}});
}
document.querySelectorAll('.modes button').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('.modes button').forEach(function(o){o.classList.toggle('on',o===b)});get('/m?m='+b.dataset.m)}});
var pad=$('pad'),knob=$('knob');
function send(){if(busy)return;busy=true;get('/d?x='+drv.x+'&y='+drv.y+'&s='+$('speed').value).then(function(){busy=false})}
function startSending(){if(!timer){send();timer=setInterval(send,100)}}
function stopSending(){clearInterval(timer);timer=null;drv={x:0,y:0};get('/d?x=0&y=0');setTimeout(function(){get('/d?x=0&y=0')},200)}
function aim(e){var b=pad.getBoundingClientRect(),R=b.width/2,dx=e.clientX-b.left-R,dy=b.top+R-e.clientY,lim=R*0.68,m=Math.hypot(dx,dy);
 if(m>lim){dx*=lim/m;dy*=lim/m}knob.style.transform='translate('+dx+'px,'+(-dy)+'px)';drv={x:Math.round(dx/lim*100),y:Math.round(dy/lim*100)}}
pad.addEventListener('pointerdown',function(e){pad.setPointerCapture(e.pointerId);held=true;pad.classList.add('held');aim(e);startSending()});
pad.addEventListener('pointermove',function(e){if(held)aim(e)});
function release(){if(!held)return;held=false;pad.classList.remove('held');knob.style.transform='';stopSending()}
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){pad.addEventListener(n,release)});
var KEYS={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
function keyDrive(){var x=0,y=0;for(var k in keys){x+=KEYS[k][0];y+=KEYS[k][1]}drv={x:x*100,y:y*100};if(x||y)startSending();else if(timer)stopSending()}
document.addEventListener('keydown',function(e){if(e.target.tagName==='INPUT'&&e.target.type!=='checkbox')return;
 if(e.code==='Space'){e.preventDefault();get('/m?m=idle');return}
 if(KEYS[e.key]){e.preventDefault();if(!keys[e.key]){keys[e.key]=1;keyDrive()}}});
document.addEventListener('keyup',function(e){if(KEYS[e.key]){delete keys[e.key];keyDrive()}});
window.addEventListener('blur',function(){keys={};if(timer&&!held)stopSending()});
$('speed').oninput=function(){$('speedv').textContent=this.value+'%'};
function sendLook(){if(lookWant===null||lookBusy)return;var a=lookWant;lookWant=null;lookBusy=true;get('/look?a='+a).then(function(){lookBusy=false;sendLook()})}
$('look').oninput=function(){lookTouched=Date.now();var a=180-this.value;$('lookv').textContent=faces(a).replace('straight ','').replace(' to the',' ');lookWant=a;sendLook()};
$('look').ondblclick=function(){this.value=90;this.oninput()};
$('brake').onchange=function(){brakeTouched=Date.now();get('/o?brake='+(this.checked?1:0))};
poll();
<\/script>
</body></html>
)rawpage";
`,un="SmartCar_L298N_IR.ino",fn=`/*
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
`,wn="0X_S7BlKe-M",no={id:"7ADyJrIgcpE",label:"Watch the chassis video"},Pt=()=>({id:wn,label:"Same pins in the video"}),gn=[{id:"g-tools",chapter:"Get ready",title:"What you need",preview:!0,auto:!0,video:48,cam:c(0,58,0,620,-40,24),say:"Most parts come in the 4WD chassis kit. Besides the electronics you need two 18650 cells, a glue gun, and a soldering iron for the power switch.",callouts:[{hw:"screwdriver",n:"1x",c:"Phillips"},{hw:"gluegun",n:"1x",c:"glue gun"},{hw:"solder",n:"1x",c:"soldering iron"},{hw:"cells",n:"2x",c:"18650 3.7 V"}],tips:[{type:"warn",text:"Use two 3.7 V 18650 Li-ion cells, 7 to 10 V in total. A 9 V battery or AA cells can't drive all four motors."},{type:"info",text:"The glue gun and the soldering iron get hot. Do those steps with an adult."}],helper:!0},{id:"g-parts",chapter:"Get ready",title:"Check the parts",preview:!0,auto:!0,inventory:!0,video:48,cam:c(0,58,0,620,-10,30),say:"Tap each part as you find it. Chassis kits differ a little from seller to seller, so compare your screw bag with this list."},{id:"g-print",chapter:"Get ready",title:"Print the parts",preview:!0,auto:!0,print:!0,cam:c(0,62,0,600,-24,28),say:"Start here: print the three upgrade parts first, because the prints take a few hours. The kit also builds without them, so skip this step if you have no printer. The bumpers, the ultrasonic bracket and the cable guides all come with a preview, an STL download and a print guide.",ol:["Open the print studio and pick a part. Turn it around to check the shape.","Download the STL (it comes inside a ZIP, so unzip it first).","Open it in your slicer (Cura, PrusaSlicer, Bambu Studio or OrcaSlicer), slice with the settings in the guide, then print.","Let the parts cool and trim any stringing. Keep them nearby for the chassis, top deck and sensor steps."],tips:[{type:"info",text:"Printers run G-code, not STL, so the slicer step works with every brand. The Print guide tab lists material, layer height, infill and supports."},{type:"ok",text:"Print one cable guide first and test-fit it. Then print the rest."}]},{id:"g-brackets",chapter:"Chassis",title:"Motor brackets",cam:c(0,62,0,600,-32,26),video:no,say:"Hold each motor between two clear T-shaped brackets. Push two M3 \xD7 30 screws through bracket, motor and bracket, then add the nuts.",callouts:[{hw:"motor",n:"4x"},{hw:"tbracket",n:"8x",c:"T-bracket"},{hw:"M3x30",n:"8x",c:"M3 \xD7 30"},{hw:"nutM3",n:"8x",c:"M3 nut"}],tips:[{type:"bad",text:"Don't overtighten. The acrylic cracks easily."},{type:"info",text:"No wires on your motors? Solder a red and a black wire to each one first."}]},{id:"g-motors",chapter:"Chassis",title:"Motors on the plate",cam:c(0,34,0,500,-36,34),video:160,say:"Push the bracket tabs into the slots of one plate. The shafts point outward, and the two motors on each side meet back to back in the middle.",tags:[{ref:"motor:LF",text:"LF"},{ref:"motor:LR",text:"LR"},{ref:"motor:RF",text:"RF"},{ref:"motor:RR",text:"RR"}],tips:[{type:"ok",text:"Label the motor wires with tape now: LF, LR, RF, RR. It makes the wiring easier."}]},{id:"g-standoffs",chapter:"Chassis",title:"Six standoffs",cam:c(0,34,0,520,-30,30),video:no,say:"Screw the six brass standoffs onto the plate with M3 \xD7 10 screws from underneath: one at each corner and one on each side tab.",callouts:[{hw:"standoff30",n:"6x",c:"M3 \xD7 30"},{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}]},{id:"g-wheels",chapter:"Chassis",title:"Wheels",cam:c(0,30,0,560,-42,20),say:"Line up the flat in each wheel hole with the flat on the shaft, then push the wheel straight on. Hold the motor from behind while you push.",callouts:[{hw:"wheel",n:"4x"}],tips:[{type:"ok",text:"Spin each wheel by hand. It should turn freely."},{type:"bad",text:"Don't force a wheel. Too much push can break the bracket or the shaft."}]},{id:"g-probes",chapter:"Line sensors",title:"IR probes",cam:c(114,22,0,280,-30,34),say:"Screw the four IR probes onto the front edge of the lower plate, LEDs over the edge and pins pointing back. Then bend each probe's two LEDs down so they point at the floor.",callouts:[{hw:"irprobe",n:"4x"},{hw:"M3x10",n:"4x",c:"M3 \xD7 10"},{hw:"nutM3",n:"4x",c:"M3 nut"}],tips:[{type:"ok",text:"Put the middle two about 2 cm apart, as wide as your tape, and the outer two about 2 cm further out."},{type:"info",text:"Aim for the LED tips to sit about 1 cm above the floor."}]},{id:"g-irboard",chapter:"Line sensors",title:"IR board",cam:c(72,26,0,320,-34,46),say:"Hot-glue the 4-channel IR board onto the lower plate behind the probes, blue knobs up and its four 3-pin headers facing forward.",callouts:[{hw:"irboard",n:"1x",c:"4-channel IR"},{hw:"gluegun",n:"1x",c:"glue gun"}],tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"info",text:"You'll turn the knobs later through the gap between the plates, so keep the space in front of them clear."}]},{id:"g-w-probes",chapter:"Line sensors",title:"Probe cables",cam:c(92,24,0,260,-48,54),say:"Connect each probe to the header behind it with a 3-pin cable: OUT to IN, GND to GND, VCC to VCC.",links:[["Far-left probe","IN4"],["Left-middle probe","IN3"],["Right-middle probe","IN2"],["Far-right probe","IN1"]],diagram:"probes",callouts:[{hw:"cable3ff",n:"4x",c:"3-pin F\u2013F"}],tags:[{ref:"probe0",text:"IN4"},{ref:"probe1",text:"IN3"},{ref:"probe2",text:"IN2"},{ref:"probe3",text:"IN1"}],tips:[{type:"info",text:"The board numbers its channels IN4 to IN1 from left to right."}]},{id:"g-w-irjump",chapter:"Line sensors",title:"IR board jumpers",cam:c(14,40,14,330,40,36),say:"Push six female-to-female jumpers onto the IR board's 6-pin header now, while you can still reach it. Leave the other ends loose, pointing up through the hole on the right.",callouts:[{hw:"jumperFF",n:"6x",c:"F\u2013F jumper"}],tags:[{ref:"irOut",text:"IN4 IN3 IN2 IN1 GND VCC"}],tips:[{type:"ok",text:"Use six different colors. It makes the shield end easier to get right."}]},{id:"g-jumpers",chapter:"Top deck",title:"Driver jumpers",cam:c(-26,90,4,270,-150,40),video:135,say:"Find the three small jumper caps on the L298N driver: on ENA, on ENB, and beside the power terminal. New boards come with them fitted. Leave all three on.",callouts:[{hw:"l298n",n:"1x",c:"L298N"}],tags:[{ref:"inPins",text:"ENA \xB7 ENB"}],tips:[{type:"info",text:"With ENA and ENB capped, the driver is always on. The sketch sets the speed by switching IN2 and IN3 on and off very fast."}]},{id:"g-glue-l298n",chapter:"Top deck",title:"Glue the driver",cam:c(-12,58,0,430,-140,40),video:170,say:"Rest the second plate on the standoffs so everything lines up. Hot-glue the driver near the back, heatsink facing forward.",callouts:[{hw:"gluegun",n:"1x",c:"glue gun"}]},{id:"g-glue-uno",chapter:"Top deck",title:"Glue the UNO",cam:c(36,60,0,400,-40,42),video:200,say:"Put the UNO in its clear case and glue the case in front of the driver. Turn it so the USB socket faces the car's right side, where you can reach it.",callouts:[{hw:"unocase",n:"1x",c:"UNO + case"}]},{id:"g-shield",chapter:"Top deck",title:"Sensor shield",cam:c(52,76,0,300,-45,44),say:"Press the Sensor Shield v5.0 straight down onto the UNO. Push evenly on both ends until every pin is in its socket.",callouts:[{hw:"shield5",n:"1x",c:"Sensor Shield v5"}],board:["SEL"],tags:[{ref:"sel",text:"SEL"}],tips:[{type:"ok",text:"Each pin now has three: G (ground), V (5 V) and S (signal). Signal wires go on S."},{type:"warn",text:"Leave the SEL jumper on, and never connect anything to the blue screw terminal while it is."}]},{id:"g-join",chapter:"Top deck",title:"Join the decks",cam:c(0,52,0,620,-34,22),video:230,say:"Lift the top plate and feed the motor wires and the six IR jumpers up through the holes beside the driver. Then set the plate back on the standoffs and screw it down.",callouts:[{hw:"M3x10",n:"6x",c:"M3 \xD7 10"}],tips:[{type:"bad",text:"Stop turning as soon as a screw is snug. Acrylic cracks."}]},{id:"g-w-motors",chapter:"Wiring",title:"Motors to the driver",cam:c(-20,62,0,300,-95,58),video:330,say:"Twist each pair of same-colored wires together and clamp it in the driver's screw terminals.",links:[["Left motors, both red wires","OUT1"],["Left motors, both black wires","OUT2"],["Right motors, both black wires","OUT3"],["Right motors, both red wires","OUT4"]],diagram:"motors",tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}]},{id:"g-w-in",chapter:"Wiring",title:"Driver to shield",cam:c(6,76,-4,340,-130,44),video:Pt(395,"6:35"),say:"Connect the driver's four input pins to the S pins of D4 to D7 with female-to-female jumpers. The video plugs these into the UNO; the shield has the same pin numbers.",links:[["IN1","D4"],["IN2","D5"],["IN3","D6"],["IN4","D7"]],diagram:"in",board:["D4","D5","D6","D7"],callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"}],tags:[{ref:"inPins",text:"IN1\u2013IN4"},{ref:"sh-D4D7",text:"D4\u2013D7"}]},{id:"g-switch",chapter:"Wiring",title:"Power switch",cam:c(-86,104,24,280,140,26),video:455,say:"Solder the battery holder's red wire to one tab of the switch and a new red wire to the other tab. Hot-glue the switch to the end of the holder.",callouts:[{hw:"holder",n:"1x",c:"2 \xD7 18650"},{hw:"rocker",n:"1x",c:"switch"},{hw:"solder",n:"1x"}],diagram:"switch",tips:[{type:"warn",text:"Soldering is a job for an adult, or for you with an adult beside you."}]},{id:"g-holder",chapter:"Wiring",title:"Battery holder",cam:c(-80,66,0,330,-145,38),video:510,say:"Glue the battery holder across the back of the top plate, with the switch at the right-hand end.",tags:[{ref:"rocker",text:"switch"}]},{id:"g-servo",chapter:"Wiring",title:"Servo",cam:c(100,62,0,240,-35,30),video:545,say:"Push the servo into the slot at the front so its ears rest on the plate and the shaft points up. Fix it with hot glue.",callouts:[{hw:"servo",n:"1x",c:"SG90"}]},{id:"g-w-servo",chapter:"Wiring",title:"Servo plug",cam:c(70,84,6,300,-38,48),video:Pt(560,"9:20"),say:"Plug the servo's 3-pin plug straight onto the D10 pins: brown on G, red on V, orange on S. No jumpers needed.",links:[["Brown","D10 G"],["Red","D10 V"],["Orange (signal)","D10 S"]],diagram:"servo",board:["D10*"],tags:[{ref:"sh-D10",text:"D10"}]},{id:"g-sensor",chapter:"Wiring",title:"Sensor on its arm",cam:c(106,120,0,230,-30,16),video:600,say:"Hot-glue a servo arm to the HC-SR04 along the edge without pins. The sensor is mounted upside down, so its pins point up. Don't put it on the servo yet.",callouts:[{hw:"us",n:"1x",c:"HC-SR04"},{hw:"horn2",n:"1x",c:"servo arm"}],tips:[{type:"info",text:"You fit the sensor after uploading the code, once the servo has turned to face straight ahead."}]},{id:"g-w-sensor",chapter:"Wiring",title:"Sensor wires",cam:c(82,100,0,350,-45,30),video:Pt(630,"10:30"),say:"Connect the ultrasonic sensor to the A1 and A2 pins with four female-to-female jumpers.",links:[["VCC","A1 V"],["Trig","A1 S"],["Echo","A2 S"],["GND","A1 G"]],diagram:"sensor",board:["A1*","A2"],callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"}],tags:[{ref:"sh-A1A2",text:"A1 \xB7 A2"}]},{id:"g-w-ir",chapter:"Wiring",title:"IR board to shield",cam:c(24,66,14,440,55,28),say:"Plug the loose ends of the six IR jumpers onto the shield. The far-left probe's channel goes to A0, and the power pair shares the A0 row.",links:[["IN4 (far left)","A0 S"],["IN3","A3 S"],["IN2","A4 S"],["IN1 (far right)","A5 S"],["GND","A0 G"],["VCC","A0 V"]],diagram:"irout",board:["A0*","A3","A4","A5"],tags:[{ref:"irHole",text:"IR jumpers"},{ref:"sh-A0",text:"A0"},{ref:"sh-A3A5",text:"A3\u2013A5"}]},{id:"g-w-power",chapter:"Wiring",title:"Power wires",cam:c(-14,76,-6,430,-125,46),say:"Clamp the switch's red wire in the driver's 12V terminal and the holder's black wire in GND. Then run two jumpers from the driver to the shield's IIC header: 5V to +, GND to \u2212.",links:[["Battery red, through the switch","12V"],["Battery black","GND"],["Driver 5V","IIC +"],["Driver GND","IIC \u2212"]],diagram:"power",board:["IIC+","IIC-"],callouts:[{hw:"jumperFM",n:"2x",c:"M\u2013F jumper"}],tags:[{ref:"drv-5V",text:"5V"},{ref:"sh-IIC",text:"IIC + \u2212"}],tips:[{type:"warn",text:"This differs from the video. The shield covers the UNO's VIN pin, so the UNO now runs on the driver's 5V output. Keep the driver's 5V-EN jumper on."},{type:"info",text:"Clamp the male end of each jumper in the driver's screw terminal."}]},{id:"g-power",chapter:"Code and test",title:"Power check",cam:c(-74,70,14,330,-150,38),video:735,power:!0,say:"Put two 18650 cells in the holder, flat end against the spring, and switch on. The lights on the UNO, the shield, the driver and the IR board come on. Switch off again.",callouts:[{hw:"cells",n:"2x",c:"18650"}],tags:[{ref:"rocker",text:"ON"}],tips:[{type:"bad",text:"No lights? Switch off, then check which way the cells face and the wires at the driver's 12V, GND and 5V terminals."}]},{id:"g-ir-cal",chapter:"Code and test",title:"Tune the IR probes",cam:c(104,24,0,340,-24,14),power:!0,say:"Stick a strip of black electrical tape on white paper. Switch on and slide the car slowly across the tape. Turn each blue knob until its LED changes cleanly as its probe crosses the tape.",tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"ok",text:"Tune in the room where the car will run. Lighting changes the readings."},{type:"bad",text:"An LED that never changes means a loose probe cable, or LEDs too far from the floor."}]},{id:"g-upload",chapter:"Code and test",title:"Upload the code",cam:c(40,62,40,400,45,30),video:760,say:"Switch the battery off and connect the USB cable. This sketch follows lines with the IR probes and steers around things with the ultrasonic sensor. It needs no extra library.",ol:["In the Arduino IDE, choose File \u203A New Sketch.","Click Copy on the sketch below, then select everything in the new sketch and paste over it.","Choose Tools \u203A Board \u203A Arduino Uno, then Tools \u203A Port. Not sure which port? Device Manager \u203A Ports (COM & LPT) lists the Arduino.","Click Upload. When it finishes, the servo turns to face straight ahead."],code:fn,codeName:un,callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"warn",text:"Keep the battery switch off while the USB cable is plugged in, so only one supply feeds the shield's 5 V."},{type:"info",text:`Robot Lk's own sketch also runs on this wiring, but it only avoids obstacles and needs the NewPing library. It's on <a href="https://robotlk.com/how-to-build-an-obstacle-avoidance-robot-car-using-arduino/" target="_blank" rel="noopener">his tutorial page</a>.`}]},{id:"g-ir-test",chapter:"Code and test",title:"Check the sensors",cam:c(80,36,20,600,34,20),say:"Leave the USB cable in and open Tools \u203A Serial Monitor at 9600 baud. While the car waits, it prints its four probes, far left to far right, with 1 for black, then the distance the ultrasonic sensor measures. Slide the car slowly across the tape: each digit should flip as its probe crosses. Then point the sensor at your hand: the distance should follow it.",callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"info",text:"A digit that never changes points to that probe's jumper on A0, A3, A4 or A5."},{type:"warn",text:"Digits show 1 over white and 0 over the tape? Your board reads the other way round. Set LINE_BLACK to LOW in the sketch and upload again."},{type:"info",text:"Distance stuck at -- ? Check the sensor's jumpers on A1 and A2."}]},{id:"g-fit",chapter:"Code and test",title:"Fit the sensor",cam:c(104,88,0,250,-30,18),video:865,say:"Once the code runs, the servo turns to its straight-ahead position. Unplug the USB cable, then press the sensor's arm onto the servo shaft with the sensor facing forward.",tips:[{type:"ok",text:"Sensor looks straight ahead.",svg:zt},{type:"bad",text:"Don't turn the servo shaft by hand from now on."}]},{id:"g-test",chapter:"Code and test",title:"Test drive",cam:c(0,58,0,640,-38,24),video:1060,power:!0,auto:!0,pinmap:!0,say:"Put the car on the floor, away from any tape, and switch on. Hold your hand in front of the sensor, closer than 10 cm, then pull it away. The car explores: it drives forward, and when something is closer than 30 cm it backs up, looks right and left, and turns toward the side with more room.",tips:[{type:"ok",text:"Lift the car to stop it. The probes no longer see the floor, so it stops and waits for the next wave."}]},{id:"g-line",chapter:"Code and test",title:"Follow a line",cam:c(40,30,0,560,-24,14),power:!0,auto:!0,say:"Make a loop of black electrical tape on a light, matte floor, with curves no tighter than a dinner plate. Set the car on the tape, facing along it, then switch on and wave. The car follows the line and stops while your hand blocks the way.",tips:[{type:"ok",text:"A black patch about 10 cm long across the tape makes a finish box. The car stops on it."},{type:"info",text:"Tape between the two middle probes at the start? The car explores for a moment, then finds the line and follows it."},{type:"info",text:"If it loses the line for 2 seconds, it explores until it finds a line again."}]},{id:"g-servo-power",chapter:"Code and test",title:"Servo battery",cam:c(-5,66,20,640,58,32),say:"Only if the car restarts whenever the servo moves: give the servo its own 4-AA pack. Switch everything off and pull the SEL cap off the shield. Set the pack on the battery holder, then clamp its red wire in the blue terminal's VCC side and its black wire in GND.",callouts:[{hw:"aa4",n:"1x",c:"4 \xD7 AA holder"},{hw:"aacell",n:"4x",c:"AA 1.5 V"},{hw:"gluegun",n:"1x",c:"or tape"}],diagram:"servobat",board:["SEL","TERM"],tags:[{ref:"selOff",text:"SEL off"},{ref:"term",text:"VCC \xB7 GND"},{ref:"aaPack",text:"4 \xD7 AA"}],tips:[{type:"bad",text:"Never put the SEL cap back while the AA pack is connected. It would join the pack to the UNO's 5 V."},{type:"info",text:"Only the servo's power pins now get the pack's 6 V, which suits a servo. The sensors stay on the UNO's 5 V, and the servo can no longer pull it down."},{type:"ok",text:"Switch the AA pack off with the main battery, or take a cell out if the pack has no switch."}]},{id:"g-trouble",chapter:"Code and test",title:"Fix common problems",cam:c(-20,64,0,340,-95,55),video:900,final:!0,say:"Most problems are fixed by changing one number near the top of the sketch. Change it, then upload again with the battery off.",fixes:[{title:"Wheels turn the wrong way",text:"Swap the two wires of that side at the driver: OUT1 and OUT2 for the left wheels, OUT3 and OUT4 for the right. Or set that side to true in the sketch.",code:"const bool LEFT_INVERT = true;",video:925},{title:"Steers away from the line",text:"Check that the far-left probe goes to A0 and the left motors to OUT1 and OUT2. If the Serial Monitor shows 1 over white floor, change this line.",code:"const int LINE_BLACK = LOW;"},{title:"Runs off the line on curves",text:"Slow it down: try 120 to 150. If it still runs off, raise KP a little. If it zig-zags on straight tape, raise KD.",code:"const int LINE_SPEED = 130;"},{title:"Bumps into things",text:"Make it stop sooner: try 30 to 45.",code:"const int STOP_CM = 40;"},{title:"Spins too far when it turns",text:"Shorten the turn: try 250 to 400.",code:"const unsigned long TURN_MS = 300;"},{title:"Won't start when you wave",text:"Hold your hand closer than 10 cm for a moment, then pull it away. Still nothing? In the Serial Monitor the distance should change as your hand moves. If it stays at --, check the sensor wires on A1 and A2."},{title:"Stops by itself",text:"And waits for a wave? All four probes saw black, from a dark patch or a gap under the car, or the UNO restarted because the cells are low. Charge the cells and try again."},{title:"Restarts when the servo moves",text:"The servo pulls the UNO's 5 V down each time it starts. Give the servo its own battery, as in the Servo battery step."}],tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}],helper:!0}],mn=[{id:"r-tools",chapter:"Get ready",title:"What you need",preview:!0,auto:!0,cam:c(0,62,0,600,-40,24),say:"This car uses two motors, two wheels and the electronics from the 4WD kit, on a 3D-printed chassis with a ball caster. You also need two 18650 cells, a glue gun and a soldering iron. The 16 mm caster ball is printed too, or use a steel one.",callouts:[{hw:"screwdriver",n:"1x",c:"Phillips"},{hw:"gluegun",n:"1x",c:"glue gun"},{hw:"solder",n:"1x",c:"soldering iron"},{hw:"ball16",n:"1x",c:"16 mm ball"},{hw:"cells",n:"2x",c:"18650 3.7 V"}],tips:[{type:"warn",text:"Use two 3.7 V 18650 Li-ion cells, 7 to 10 V in total. A 9 V battery or AA cells can't drive the motors well."},{type:"info",text:"The glue gun and the soldering iron get hot. Do those steps with an adult."}],helper:!0},{id:"r-print",chapter:"Get ready",title:"Print the chassis",preview:!0,cam:c(0,40,0,560,-30,40),say:"Print the two G-code files in the 2WD GCODE folder on the K1 Max, in PLA: the bottom deck with the caster post, probe shelf and four spacers (about 3 hours), then the top deck with the two halves of the caster ball (about 1\xBD hours).",callouts:[{hw:"r2bottom",n:"1x",c:"bottom deck"},{hw:"r2top",n:"1x",c:"top deck"},{hw:"r2caster",n:"1x",c:"caster post"},{hw:"r2shelf",n:"1x",c:"probe shelf"},{hw:"r2spacer",n:"4x",c:"spacer"}],tips:[{type:"ok",text:"Before you build, push one T-bracket into a slot. It should slide in with a light push."},{type:"info",text:"Print_Settings.html in the 2WD Settings folder lists every setting and why."}]},{id:"r-parts",chapter:"Get ready",title:"Check the parts",preview:!0,auto:!0,inventory:!0,cam:c(0,62,0,600,-10,30),say:"Tap each part as you find it. Half of the 4WD kit's motors, wheels and brackets are spare in this build."},{id:"r-brackets",chapter:"Bottom deck",title:"Motor brackets",cam:c(-10,26,0,440,60,-6),say:"Hold each motor between two clear T-shaped brackets, with the narrow tab of each bracket pointing up. Push two M3 \xD7 30 screws through bracket, motor and bracket, then add the nuts.",callouts:[{hw:"motor",n:"2x"},{hw:"tbracket",n:"4x",c:"T-bracket"},{hw:"M3x30",n:"4x",c:"M3 \xD7 30"},{hw:"nutM3",n:"4x",c:"M3 nut"}],tips:[{type:"info",text:"Unlike the 4WD, these motors hang under the deck, so the brackets go on upside down."},{type:"bad",text:"Don't overtighten. The acrylic brackets crack easily."}]},{id:"r-motors",chapter:"Bottom deck",title:"Motors under the deck",cam:c(-16,36,0,420,65,-8),say:"From underneath, push each motor's two bracket tabs up into the slots beside a wheel well, shafts pointing out and the motors toward the back. Put a dab of hot glue over each tab where it pokes through the top.",callouts:[{hw:"gluegun",n:"1x",c:"glue gun"}],tags:[{ref:"motor:L",text:"L"},{ref:"motor:R",text:"R"},{ref:"stems",text:"glue tabs"}],tips:[{type:"ok",text:"Label the motor wires with tape now: L and R."},{type:"info",text:"On the floor, the car's weight pushes the brackets up against the deck. The glue only stops them dropping out when you lift the car."}]},{id:"r-wheels",chapter:"Bottom deck",title:"Wheels",cam:c(0,30,0,520,-42,16),say:"Line up the flat in each wheel hole with the flat on the shaft, then push the wheel straight on. Hold the motor from behind while you push.",callouts:[{hw:"wheel",n:"2x"}],tips:[{type:"ok",text:"Spin each wheel by hand. It should turn freely without rubbing the deck."}]},{id:"r-caster",chapter:"Bottom deck",title:"Ball caster",cam:c(-78,26,0,260,-150,10),say:"Press the 16 mm ball into the caster post until it snaps between the four fingers. Bolt the post under the two holes at the back with M3 \xD7 10 screws from the top and nuts underneath.",callouts:[{hw:"r2caster",n:"1x",c:"caster post"},{hw:"ball16",n:"1x",c:"16 mm ball"},{hw:"M3x10",n:"2x",c:"M3 \xD7 10"},{hw:"nutM3",n:"2x",c:"M3 nut"}],tags:[{ref:"casterBall",text:"16 mm ball"}],tips:[{type:"ok",text:"The ball should spin freely in every direction."},{type:"info",text:"Printed ball: push a 5 mm piece of filament into the hole of one half, glue the two halves together and sand the seam. It slides more than it rolls, so it suits smooth floors. A 16 mm (or 5/8 inch) steel bearing ball rolls better."}]},{id:"r-shelf",chapter:"Bottom deck",title:"Probe shelf",cam:c(84,30,0,300,25,4),say:"Slide an M3 nut into the slot on the inside of each of the shelf's two columns. Hold the shelf under the front of the deck and screw it on with M3 \xD7 10 screws from the top.",callouts:[{hw:"r2shelf",n:"1x",c:"probe shelf"},{hw:"M3x10",n:"2x",c:"M3 \xD7 10"},{hw:"nutM3",n:"2x",c:"M3 nut"}],tags:[{ref:"shelfNut",text:"nut slot"}]},{id:"r-probes",chapter:"Line sensors",title:"IR probes",cam:c(92,22,0,260,40,26),say:"Screw the four IR probes onto the shelf, LEDs over the front edge and pins pointing back. Then bend each probe's two LEDs down so they point at the floor.",callouts:[{hw:"irprobe",n:"4x"},{hw:"M3x10",n:"4x",c:"M3 \xD7 10"},{hw:"nutM3",n:"4x",c:"M3 nut"}],tips:[{type:"info",text:"The holes put the probes 18 mm apart. Aim for the LED tips to sit about 1 cm above the floor."}]},{id:"r-irboard",chapter:"Line sensors",title:"IR board",cam:c(48,52,0,300,-36,44),say:"Set two printed spacers over the two holes at the front of the deck. Put the 4-channel IR board on them, blue knobs up and its four 3-pin headers facing forward, and bolt it down with M3 \xD7 12 screws and nuts.",callouts:[{hw:"irboard",n:"1x",c:"4-channel IR"},{hw:"r2spacer",n:"2x",c:"spacer"},{hw:"M3x12",n:"2x",c:"M3 \xD7 12"},{hw:"nutM3",n:"2x",c:"M3 nut"}],tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"info",text:"No M3 \xD7 12 screws? Hot-glue the board onto the spacers instead."}]},{id:"r-w-probes",chapter:"Line sensors",title:"Probe cables",cam:c(80,36,0,280,50,30),say:"Connect each probe to the header on the board with a 3-pin cable, down through the slot at the front of the deck: OUT to IN, GND to GND, VCC to VCC.",links:[["Far-left probe","IN4"],["Left-middle probe","IN3"],["Right-middle probe","IN2"],["Far-right probe","IN1"]],diagram:"probes",callouts:[{hw:"cable3ff",n:"4x",c:"3-pin F\u2013F"}],tags:[{ref:"slot",text:"front slot"}],tips:[{type:"info",text:"The board numbers its channels IN4 to IN1 from left to right."}]},{id:"r-l298n",chapter:"Between the decks",title:"Driver",cam:c(-35,70,0,260,-140,44),say:"Check that the L298N driver has its three jumper caps: on ENA, on ENB, and beside the power terminal. Hot-glue the driver on the bottom deck between the motors, heatsink facing forward.",callouts:[{hw:"l298n",n:"1x",c:"L298N"},{hw:"gluegun",n:"1x",c:"glue gun"}],tags:[{ref:"inPins",text:"ENA \xB7 ENB"}],tips:[{type:"info",text:"Unlike the 4WD, the driver sits between the decks, right above the motors."}]},{id:"r-w-motors",chapter:"Between the decks",title:"Motors to the driver",cam:c(-40,60,0,300,-120,46),say:"Feed each motor's two wires up through the round hole above it and clamp them in the driver's screw terminals.",links:[["Left motor, red","OUT1"],["Left motor, black","OUT2"],["Right motor, black","OUT3"],["Right motor, red","OUT4"]],diagram:"motors2",tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}]},{id:"r-standoffs",chapter:"Between the decks",title:"Four standoffs",cam:c(0,46,0,520,-30,30),say:"Screw the four brass standoffs onto the bottom deck with M3 \xD7 10 screws from underneath.",callouts:[{hw:"standoff30",n:"4x",c:"M3 \xD7 30"},{hw:"M3x10",n:"4x",c:"M3 \xD7 10"}]},{id:"r-w-irjump",chapter:"Between the decks",title:"IR board jumpers",cam:c(20,70,20,340,40,30),say:"Push six female-to-female jumpers onto the IR board's 6-pin header now, while you can still reach it. Gather the other ends where the top deck's right-hand hole will be.",callouts:[{hw:"jumperFF",n:"6x",c:"F\u2013F jumper"}],tags:[{ref:"irOut",text:"IN4 IN3 IN2 IN1 GND VCC"}],tips:[{type:"ok",text:"Use six different colors. It makes the shield end easier to get right."}]},{id:"r-w-drvjump",chapter:"Between the decks",title:"Driver jumpers",cam:c(-40,70,0,360,-150,34),say:"Push four female-to-female jumpers onto the driver's IN1 to IN4 pins and lead them around the back to the right-hand hole. Clamp the male ends of two more jumpers in the driver's 5V and GND terminals and lead them to the left-hand hole.",callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"},{hw:"jumperFM",n:"2x",c:"M\u2013F jumper"}],tags:[{ref:"inPins",text:"IN1\u2013IN4"},{ref:"drv-5V",text:"5V \xB7 GND"}]},{id:"r-switch",chapter:"Top deck",title:"Power switch",cam:c(-30,84,40,260,130,30),say:"Clip the rocker switch into its cut-out in the top deck, from above. Solder a red wire to each of its two tabs underneath.",callouts:[{hw:"r2top",n:"1x",c:"top deck"},{hw:"rocker",n:"1x",c:"switch"},{hw:"solder",n:"1x"}],tags:[{ref:"rocker",text:"switch"}],tips:[{type:"warn",text:"Soldering is a job for an adult, or for you with an adult beside you."}]},{id:"r-holder",chapter:"Top deck",title:"Battery holder",cam:c(-60,86,10,330,-150,40),say:"Glue the battery holder across the back of the top deck. Feed both of its wires down through the rearmost slot, and solder the red one to one of the switch's wires.",callouts:[{hw:"holder",n:"1x",c:"2 \xD7 18650"}],diagram:"switch",tips:[{type:"info",text:"Zip ties through the slots under the holder hold it too, if you prefer them to glue."}]},{id:"r-uno",chapter:"Top deck",title:"Glue the UNO",cam:c(10,86,0,380,-40,44),say:"Put the UNO in its clear case and glue the case in the middle of the top deck. Turn it so the USB socket faces the car's right side.",callouts:[{hw:"unocase",n:"1x",c:"UNO + case"}]},{id:"r-shield",chapter:"Top deck",title:"Sensor shield",cam:c(10,100,0,300,-45,44),say:"Press the Sensor Shield v5.0 straight down onto the UNO. Push evenly on both ends until every pin is in its socket.",callouts:[{hw:"shield5",n:"1x",c:"Sensor Shield v5"}],board:["SEL"],tags:[{ref:"sel",text:"SEL"}],tips:[{type:"ok",text:"Each pin now has three: G (ground), V (5 V) and S (signal). Signal wires go on S."},{type:"warn",text:"Leave the SEL jumper on, and never connect anything to the blue screw terminal while it is."}]},{id:"r-servo",chapter:"Top deck",title:"Servo",cam:c(56,86,0,240,-35,30),say:"Push the servo into the cut-out at the front so its ears rest on the deck and the shaft points up. Fix it with hot glue.",callouts:[{hw:"servo",n:"1x",c:"SG90"}]},{id:"r-w-battery",chapter:"Top deck",title:"Battery wires",cam:c(-50,62,0,340,-150,8),say:"Lift the top deck a little. Clamp the switch's free red wire in the driver's 12V terminal and the holder's black wire in GND.",links:[["Battery red, through the switch","12V"],["Battery black","GND"]],tags:[{ref:"drv-12V",text:"12V"},{ref:"drv-GND",text:"GND"}],tips:[{type:"info",text:"Do this now: once the top deck is screwed on, the driver's terminals are hard to reach."}]},{id:"r-join",chapter:"Top deck",title:"Join the decks",cam:c(0,64,0,600,-34,22),say:"Feed the six IR jumpers and the four driver jumpers up through the right-hand hole, and the 5V and GND jumpers through the left-hand hole. Then set the top deck on the standoffs and screw it down.",callouts:[{hw:"M3x10",n:"4x",c:"M3 \xD7 10"}],tags:[{ref:"holeR",text:"IR + IN jumpers"},{ref:"holeL",text:"5V \xB7 GND"}],tips:[{type:"bad",text:"Stop turning as soon as a screw is snug, or it strips the printed deck."}]},{id:"r-w-in",chapter:"Wiring",title:"Driver to shield",cam:c(10,100,10,320,-40,44),say:"Plug the four driver jumpers onto the S pins of D4 to D7.",links:[["IN1","D4"],["IN2","D5"],["IN3","D6"],["IN4","D7"]],diagram:"in",board:["D4","D5","D6","D7"],tags:[{ref:"sh-D4D7",text:"D4\u2013D7"}]},{id:"r-w-servo",chapter:"Wiring",title:"Servo plug",cam:c(30,104,6,300,-38,48),say:"Plug the servo's 3-pin plug straight onto the D10 pins: brown on G, red on V, orange on S. No jumpers needed.",links:[["Brown","D10 G"],["Red","D10 V"],["Orange (signal)","D10 S"]],diagram:"servo",board:["D10*"],tags:[{ref:"sh-D10",text:"D10"}]},{id:"r-sensor",chapter:"Wiring",title:"Sensor on its arm",cam:c(62,140,0,230,-30,16),say:"Hot-glue a servo arm to the HC-SR04 along the edge without pins. The sensor is mounted upside down, so its pins point up. Don't put it on the servo yet.",callouts:[{hw:"us",n:"1x",c:"HC-SR04"},{hw:"horn2",n:"1x",c:"servo arm"}],tips:[{type:"info",text:"You fit the sensor after uploading the code, once the servo has turned to face straight ahead."}]},{id:"r-w-sensor",chapter:"Wiring",title:"Sensor wires",cam:c(40,120,0,350,-45,30),say:"Connect the ultrasonic sensor to the A1 and A2 pins with four female-to-female jumpers.",links:[["VCC","A1 V"],["Trig","A1 S"],["Echo","A2 S"],["GND","A1 G"]],diagram:"sensor",board:["A1*","A2"],callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"}],tags:[{ref:"sh-A1A2",text:"A1 \xB7 A2"}]},{id:"r-w-ir",chapter:"Wiring",title:"IR board to shield",cam:c(16,96,20,360,50,34),say:"Plug the six IR jumpers onto the shield. The far-left probe's channel goes to A0, and the power pair shares the A0 row.",links:[["IN4 (far left)","A0 S"],["IN3","A3 S"],["IN2","A4 S"],["IN1 (far right)","A5 S"],["GND","A0 G"],["VCC","A0 V"]],diagram:"irout",board:["A0*","A3","A4","A5"],tags:[{ref:"sh-A0",text:"A0"},{ref:"sh-A3A5",text:"A3\u2013A5"}]},{id:"r-w-power",chapter:"Wiring",title:"Shield power",cam:c(0,100,-14,360,-125,40),say:"Plug the two jumpers from the driver onto the shield's IIC header: 5V to +, GND to \u2212.",links:[["Driver 5V","IIC +"],["Driver GND","IIC \u2212"]],diagram:"power",board:["IIC+","IIC-"],tags:[{ref:"sh-IIC",text:"IIC + \u2212"}],tips:[{type:"warn",text:"The shield covers the UNO's VIN pin, so the UNO runs on the driver's 5V output. Keep the driver's 5V-EN jumper on."}]},{id:"r-power",chapter:"Code and test",title:"Power check",cam:c(-50,90,14,330,-150,38),power:!0,say:"Put two 18650 cells in the holder, flat end against the spring, and switch on. The lights on the UNO, the shield, the driver and the IR board come on. Switch off again.",callouts:[{hw:"cells",n:"2x",c:"18650"}],tags:[{ref:"rocker",text:"ON"}],tips:[{type:"bad",text:"No lights? Switch off, then check which way the cells face and the wires at the driver's 12V, GND and 5V terminals."}]},{id:"r-ir-cal",chapter:"Code and test",title:"Tune the IR probes",cam:c(80,30,0,340,-24,14),power:!0,say:"Stick a strip of black electrical tape on white paper. Switch on and slide the car slowly across the tape. Turn each blue knob until its LED changes cleanly as its probe crosses the tape.",tags:[{ref:"irKnobs",text:"knobs"}],tips:[{type:"ok",text:"Tune in the room where the car will run. Lighting changes the readings."},{type:"bad",text:"An LED that never changes means a loose probe cable, or LEDs too far from the floor."}]},{id:"r-upload",chapter:"Code and test",title:"Upload the code",cam:c(0,82,40,400,45,30),say:"Switch the battery off and connect the USB cable. This sketch is the 4WD sketch with gentler starting values for two wheels and a caster. It follows lines with the IR probes and steers around things with the ultrasonic sensor.",ol:["In the Arduino IDE, choose File \u203A New Sketch.","Click Copy on the sketch below, then select everything in the new sketch and paste over it.","Choose Tools \u203A Board \u203A Arduino Uno, then Tools \u203A Port. Not sure which port? Device Manager \u203A Ports (COM & LPT) lists the Arduino.","Click Upload. When it finishes, the servo turns to face straight ahead."],code:cn,codeName:hn,callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"warn",text:"Keep the battery switch off while the USB cable is plugged in, so only one supply feeds the shield's 5 V."}]},{id:"r-ir-test",chapter:"Code and test",title:"Check the sensors",cam:c(60,46,20,600,34,20),say:"Leave the USB cable in and open Tools \u203A Serial Monitor at 9600 baud. While the car waits, it prints its four probes, far left to far right, with 1 for black, then the distance the ultrasonic sensor measures. Slide the car slowly across the tape: each digit should flip as its probe crosses. Then point the sensor at your hand: the distance should follow it.",callouts:[{hw:"usb",n:"1x",c:"USB cable"}],tags:[{ref:"usb",text:"USB"}],tips:[{type:"info",text:"A digit that never changes points to that probe's jumper on A0, A3, A4 or A5."},{type:"warn",text:"Digits show 1 over white and 0 over the tape? Your board reads the other way round. Set LINE_BLACK to LOW in the sketch and upload again."}]},{id:"r-fit",chapter:"Code and test",title:"Fit the sensor",cam:c(60,106,0,250,-30,18),say:"Once the code runs, the servo turns to its straight-ahead position. Unplug the USB cable, then press the sensor's arm onto the servo shaft with the sensor facing forward.",tips:[{type:"ok",text:"Sensor looks straight ahead.",svg:zt},{type:"bad",text:"Don't turn the servo shaft by hand from now on."}]},{id:"r-test",chapter:"Code and test",title:"Test drive",cam:c(0,62,0,620,-38,24),power:!0,auto:!0,pinmap:!0,say:"Put the car on the floor, away from any tape, and switch on. Hold your hand in front of the sensor, closer than 10 cm, then pull it away. The car explores: it drives forward, and when something is closer than 30 cm it backs up, looks right and left, and turns toward the side with more room.",tips:[{type:"ok",text:"Lift the car to stop it. The probes no longer see the floor, so it stops and waits for the next wave."}]},{id:"r-line",chapter:"Code and test",title:"Follow a line",cam:c(40,34,0,560,-24,14),power:!0,auto:!0,say:"Make a loop of black electrical tape on a light, matte floor, with curves no tighter than a dinner plate. Set the car on the tape, facing along it, then switch on and wave. The car follows the line and stops while your hand blocks the way.",tips:[{type:"ok",text:"A black patch about 10 cm long across the tape makes a finish box. The car stops on it."},{type:"info",text:"If it loses the line for 2 seconds, it explores until it finds a line again."}]},{id:"r-servo-power",chapter:"Code and test",title:"Servo battery",cam:c(-20,86,20,600,58,32),say:"Only if the car restarts whenever the servo moves: give the servo its own 4-AA pack. Switch everything off and pull the SEL cap off the shield. Set the pack on the battery holder, then clamp its red wire in the blue terminal's VCC side and its black wire in GND.",callouts:[{hw:"aa4",n:"1x",c:"4 \xD7 AA holder"},{hw:"aacell",n:"4x",c:"AA 1.5 V"}],diagram:"servobat",board:["SEL","TERM"],tags:[{ref:"selOff",text:"SEL off"},{ref:"term",text:"VCC \xB7 GND"},{ref:"aaPack",text:"4 \xD7 AA"}],tips:[{type:"bad",text:"Never put the SEL cap back while the AA pack is connected. It would join the pack to the UNO's 5 V."},{type:"info",text:"Only the servo's power pins now get the pack's 6 V, which suits a servo. The sensors stay on the UNO's 5 V, and the servo can no longer pull it down."}]},{id:"r-trouble",chapter:"Code and test",title:"Fix common problems",cam:c(-35,62,0,360,-125,12),final:!0,say:"Most problems are fixed by changing one number near the top of the sketch. Change it, then upload again with the battery off.",fixes:[{title:"A wheel turns the wrong way",text:"Swap that motor's two wires at the driver: OUT1 and OUT2 for the left, OUT3 and OUT4 for the right. Or set that side to true in the sketch.",code:"const bool LEFT_INVERT = true;"},{title:"Spins too far when it turns",text:"Two wheels and a caster pivot easily. Shorten the turn: try 200 to 350.",code:"const unsigned long TURN_MS = 250;"},{title:"Zig-zags along the line",text:"Lower KP a little, or raise KD. Slowing down helps too.",code:"const float KP = 20.0;"},{title:"Runs off the line on curves",text:"Slow it down: try 110 to 140. If it still runs off, raise KP a little.",code:"const int LINE_SPEED = 120;"},{title:"Bumps into things",text:"Make it stop sooner: try 30 to 45.",code:"const int STOP_CM = 40;"},{title:"Probes miss the tape",text:"The LEDs may be too far from the floor. Bend them down a little more, then tune the knobs again."},{title:"Stops by itself",text:"And waits for a wave? All four probes saw black, from a dark patch or a gap under the car, or the UNO restarted because the cells are low. Charge the cells and try again."},{title:"Restarts when the servo moves",text:"The servo pulls the UNO's 5 V down each time it starts. Give the servo its own battery, as in the Servo battery step."}],tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}],helper:!0}],F=e=>mn.find(t=>t.id===e),so=(()=>{let e=r=>20+(r-1)*17.5,t=[],o={wireBrown:"#7a4a2a",wireBlack:"#2a2b2e",wireRed:"#d8322a",wireOrange:"#e8730c",wireYellow:"#e2b80c"};t.push('<rect x="6" y="22" width="308" height="100" rx="8" fill="#ffffff" stroke="#161616" stroke-width="1.5"/>'),t.push('<rect x="6" y="94" width="308" height="6" fill="#e4e3dc"/>');for(let r=1;r<=17;r++){for(let n=0;n<5;n++)t.push(`<rect x="${e(r)-2}" y="${32+n*12-2}" width="4" height="4" fill="#b9b9b2"/>`);t.push(`<rect x="${e(r)-2}" y="108" width="4" height="4" fill="#dcdbd4"/>`)}return[["r100k",2,"100 k\u03A9"],["r33k",5,"33 k\u03A9"],["r2k",8,"2 k\u03A9"],["r1k",11,"1 k\u03A9"]].forEach(([r,n,s])=>{let i=e(n),d=e(n+3),p=80;t.push(`<path d="M${i} ${p} H${d}" stroke="#8a8a84" stroke-width="2"/>`),t.push(`<rect x="${i+8}" y="${p-6}" width="${d-i-16}" height="12" rx="6" fill="#f2e3bd" stroke="#161616" stroke-width="1.2"/>`),Ye[r].forEach((g,x)=>t.push(`<rect x="${i+15+x*6}" y="${p-6}" width="3" height="12" fill="${o[g]}"/>`)),t.push(`<circle cx="${i}" cy="${p}" r="2.6" fill="#161616"/><circle cx="${d}" cy="${p}" r="2.6" fill="#161616"/>`),t.push(`<text x="${(i+d)/2}" y="118" text-anchor="middle" font-size="10" font-weight="600" fill="#4b4b46">${s}</text>`)}),[[2,"battery","#d8322a"],[5,"D32","#e2b80c"],[8,"G","#2a2b2e"],[11,"D18","#c2399b"],[14,"Echo","#2b67d6"]].forEach(([r,n,s])=>{t.push(`<path d="M${e(r)} 44 V8" stroke="${s}" stroke-width="3.2" fill="none"/><circle cx="${e(r)}" cy="44" r="4.4" fill="${s}"/>`),t.push(`<text x="${e(r)+5}" y="13" font-size="10.5" font-weight="700" fill="#161616">${n}</text>`),t.push(`<text x="${e(r)}" y="140" text-anchor="middle" font-size="10" font-weight="700" fill="#b8400e">${r}</text>`)}),t.push('<text x="314" y="140" text-anchor="end" font-size="9" fill="#8a8a84">column</text>'),`<svg viewBox="0 0 320 146" role="img" aria-label="Breadboard: 100k from column 2 to 5, 33k from 5 to 8, 2k from 8 to 11, 1k from 11 to 14. Wires: battery plus in 2, D32 in 5, G in 8, D18 in 11, Echo in 14" font-family="IBM Plex Mono, monospace">${t.join("")}</svg>`})(),fs=[{id:"e-tools",chapter:"Get ready",title:"What you need",preview:!0,auto:!0,cam:c(0,62,0,600,-40,24),say:"This is the printed 2WD car with an ESP32 in place of the UNO and its shield. The ESP32 makes its own Wi-Fi network: a phone joins it to drive the car and to see what every sensor reads. Besides the 2WD parts you need the ESP32 and its expansion board, a mini breadboard, four resistors and a DC plug.",callouts:[{hw:"esp32",n:"1x",c:"ESP32 DevKit"},{hw:"e32board",n:"1x",c:"expansion board"},{hw:"breadboard",n:"1x",c:"mini breadboard"},{hw:"dcplug",n:"1x",c:"DC plug"},{hw:"gluegun",n:"1x",c:"glue gun"},{hw:"solder",n:"1x",c:"soldering iron"},{hw:"cells",n:"2x",c:"18650 3.7 V"}],tips:[{type:"info",text:"Get the 30-pin ESP32 DevKit with USB-C (CH340C) and the black expansion board it plugs into. The board has a DC jack and a G, V and S pin beside every ESP32 pin."},{type:"warn",text:"Use two 3.7 V 18650 Li-ion cells, 7 to 10 V in total. A 9 V battery or AA cells can't drive the motors well."},{type:"info",text:"The glue gun and the soldering iron get hot. Do those steps with an adult."}],helper:!0},F("r-print"),F("r-parts"),F("r-brackets"),F("r-motors"),F("r-wheels"),F("r-caster"),F("r-shelf"),F("r-probes"),F("r-irboard"),F("r-w-probes"),F("r-l298n"),F("r-w-motors"),F("r-standoffs"),{...F("r-w-irjump"),tips:[{type:"ok",text:"Use six different colors. It makes the ESP32 end easier to get right."}]},{...F("r-w-drvjump"),say:"Push four female-to-female jumpers onto the driver's IN1 to IN4 pins and lead them around the back to the right-hand hole. Then clamp the male end of a red jumper in the driver's 12V terminal and a black one in GND, and lead them to the left-hand hole.",callouts:[{hw:"jumperFF",n:"4x",c:"F\u2013F jumper"},{hw:"jumperMM",n:"2x",c:"M\u2013M, red + black"}],tags:[{ref:"inPins",text:"IN1\u2013IN4"},{ref:"drv-12V",text:"12V"},{ref:"drv-GND",text:"GND"}],tips:[{type:"info",text:"These two leads will feed the ESP32 board from the battery. The battery wires join them in the same two terminals later. The driver's 5V terminal stays empty."}]},F("r-switch"),F("r-holder"),{id:"e-board",chapter:"Top deck",title:"Glue the expansion board",cam:c(5,86,-6,360,-48,46),say:"Put a dab of hot glue under each corner of the expansion board and press it onto the middle of the top deck, its DC jack on the car's left side. Then check the yellow jumper beside the board's USB port: it must sit on the pair of pins marked 5V.",callouts:[{hw:"e32board",n:"1x",c:"expansion board"},{hw:"gluegun",n:"1x",c:"glue gun"}],board:["JUMP","DC"],tags:[{ref:"e-jump",text:"jumper on 5V"},{ref:"e-dc",text:"DC jack"}],tips:[{type:"warn",text:"The jumper sets every V pin to 5 V or 3.3 V. The servo and the ultrasonic sensor need 5 V. Go by the labels printed beside the jumper on your board."},{type:"info",text:"Glue only the corners, so the board comes off again with a twist."}]},{id:"e-esp32",chapter:"Top deck",title:"Plug in the ESP32",cam:c(5,96,-10,320,-62,48),say:"Press the ESP32 DevKit into the two black sockets, its USB-C port toward the DC jack. Push evenly on both ends until it sits flat.",callouts:[{hw:"esp32",n:"1x",c:"ESP32 DevKit"}],board:["VIN","3V3"],tags:[{ref:"usb",text:"USB-C"}],tips:[{type:"ok",text:"Check the labels: VIN on the ESP32 sits beside VIN on the board, and 3V3 beside 3V3."},{type:"bad",text:"Turned round the wrong way, the ESP32 gets power on the wrong pins. Check before you switch on."}]},F("r-servo"),{...F("r-w-battery"),say:"Lift the top deck a little. Loosen the driver's 12V screw, slide the switch's free red wire in beside the red lead, and tighten. Do the same with the holder's black wire in GND, beside the black lead.",tips:[{type:"ok",text:"Tug each wire gently. Both wires in a terminal must be held tight."},{type:"info",text:"Do this now: once the top deck is screwed on, the driver's terminals are hard to reach."}]},{...F("r-join"),say:"Feed the six IR jumpers and the four driver jumpers up through the right-hand hole, and the red and black leads through the left-hand hole. Then set the top deck on the standoffs and screw it down.",tags:[{ref:"holeR",text:"IR + IN jumpers"},{ref:"holeL",text:"red + black leads"}]},{...F("r-w-in"),title:"Driver to the ESP32",cam:c(14,100,4,320,30,46),say:"Plug the four driver jumpers onto the S pins of D27, D26, D25 and D33, in the front row of pins.",links:[["IN1","D27"],["IN2","D26"],["IN3","D25"],["IN4","D33"]],diagram:"e-in",board:["D27","D26","D25","D33"],tags:[{ref:"e-in",text:"D27 D26 D25 D33"}],tips:[{type:"info",text:"Every ESP32 pin can pulse, so the sketch sets the speed with IN1 to IN4 and the ENA and ENB caps stay on."}]},{...F("r-w-ir"),title:"IR board to the ESP32",cam:c(8,100,4,400,40,48),say:"Plug the six IR jumpers onto the board. The four channels go to D35, D34, VN and VP. The IR board runs on the ESP32's 3.3 V: VCC to the 3V3 pin, GND to the G pin beside D35.",links:[["IN4 (far left)","D35 S"],["IN3","D34 S"],["IN2","VN S"],["IN1 (far right)","VP S"],["GND","D35 G"],["VCC","3V3 S"]],diagram:"e-irout",board:["D35","D34","VN","VP","D35.G","3V3"],tags:[{ref:"e-ir",text:"D35 D34 VN VP"},{ref:"e-3v3",text:"3V3"}],tips:[{type:"warn",text:"VCC goes to 3V3, not to a V pin. On 5 V the IR board would send 5 V into the ESP32, which only takes 3.3 V."},{type:"info",text:"VN and VP are GPIO 39 and 36. On 3.3 V the probes see a little less far, so you tune the knobs again later."}]},{...F("r-w-servo"),cam:c(30,104,-6,300,-30,48),say:"Plug the servo's 3-pin plug straight onto the D13 pins: brown on G, red on V, orange on S.",links:[["Brown","D13 G"],["Red","D13 V"],["Orange (signal)","D13 S"]],diagram:"e-servo",board:["D13*"],tags:[{ref:"e-d13",text:"D13"}]},{...F("r-w-power"),title:"Board power",cam:c(-14,92,-44,280,-140,38),say:"Clamp the red lead in the DC plug's + terminal and the black lead in \u2212. Then push the plug into the expansion board's DC jack.",links:[["Red lead (driver 12V)","plug +"],["Black lead (driver GND)","plug \u2212"],["DC plug","DC jack"]],diagram:"e-power",board:["DC"],callouts:[{hw:"dcplug",n:"1x",c:"5.5 \xD7 2.1 mm plug"}],tags:[{ref:"e-dc",text:"DC plug"},{ref:"holeL",text:"red + black leads"}],tips:[{type:"warn",text:"Red in +, black in \u2212. The other way round, the board stays dark or is damaged."},{type:"info",text:"The board makes its own 5 V and 3.3 V from the battery, so the servo no longer shares the driver's 5 V with the brain of the car. That is what kept restarting the UNO."}]},{id:"e-breadboard",chapter:"Wiring",title:"Breadboard and resistors",cam:c(20,90,-56,240,-60,52),say:"Peel the backing off the mini breadboard and stick it on the deck left of the expansion board. Push the four resistors into the row next to the groove, end to end, each one across three holes: 100 k\u03A9 from column 2 to 5, 33 k\u03A9 from 5 to 8, 2 k\u03A9 from 8 to 11, and 1 k\u03A9 from 11 to 14.",callouts:[{hw:"breadboard",n:"1x",c:"mini breadboard"},{hw:"r100k",n:"1x",c:"100 k\u03A9"},{hw:"r33k",n:"1x",c:"33 k\u03A9"},{hw:"r2k",n:"1x",c:"2 k\u03A9"},{hw:"r1k",n:"1x",c:"1 k\u03A9"}],figure:so,tags:[{ref:"e-bb",text:"breadboard"}],tips:[{type:"info",text:"Color bands: 100 k\u03A9 brown black yellow, 33 k\u03A9 orange orange orange, 2 k\u03A9 red black red, 1 k\u03A9 brown black red. A 2.2 k\u03A9 (red red red) works in place of the 2 k\u03A9."},{type:"info",text:"These are two dividers. The 100k and 33k bring the battery's 8.4 V down to about 2.1 V for D32 to measure. The 1k and 2k bring the sensor's 5 V Echo down to 3.3 V for D18."}]},{id:"e-w-divider",chapter:"Wiring",title:"Divider wires",cam:c(6,96,-26,400,-64,48),say:"Join the breadboard to the board with three male-to-female jumpers: column 5 to the S pin of D32, column 8 to the G pin of D32, and column 11 to the S pin of D18. Then clamp a red male-to-male jumper in the DC plug's + terminal, beside the red lead, and push its other end into column 2.",links:[["Column 5 (100k \xB7 33k)","D32 S"],["Column 8 (33k \xB7 2k)","D32 G"],["Column 11 (2k \xB7 1k)","D18 S"],["DC plug +","Column 2"]],diagram:"e-divider",board:["D32","D32.G","D18"],callouts:[{hw:"jumperFM",n:"3x",c:"M\u2013F jumper"},{hw:"jumperMM",n:"1x",c:"M\u2013M, red"}],tags:[{ref:"e-d32",text:"D32"},{ref:"e-d18",text:"D18"},{ref:"e-dc",text:"plug +"}],figure:so,tips:[{type:"ok",text:"Column 14 stays free for now. The sensor's Echo goes there next."}]},F("r-sensor"),{...F("r-w-sensor"),cam:c(28,112,-18,440,-58,36),say:"Connect the ultrasonic sensor: VCC, Trig and GND to the D19 pins with female-to-female jumpers, and Echo to column 14 of the breadboard with a female-to-male jumper.",links:[["VCC","D19 V"],["Trig","D19 S"],["Echo","Column 14"],["GND","D19 G"]],diagram:"e-sensor",board:["D19*"],callouts:[{hw:"jumperFF",n:"3x",c:"F\u2013F jumper"},{hw:"jumperFM",n:"1x",c:"F\u2013M jumper"}],tags:[{ref:"e-d19",text:"D19"},{ref:"e-bb",text:"Echo: column 14"}],tips:[{type:"bad",text:"Never plug Echo straight onto an ESP32 pin. It sends 5 V; the 1k and 2k on the breadboard bring it down to 3.3 V."}]},{...F("r-power"),say:"Put two 18650 cells in the holder, flat end against the spring, and switch on. The lights on the expansion board, the ESP32, the driver and the IR board come on. Switch off again.",tags:[{ref:"rocker",text:"ON"},{ref:"e-led",text:"power light"}],tips:[{type:"bad",text:"Expansion board dark? Switch off, then check the DC plug: red lead in +, black in \u2212, and the other ends in the driver's 12V and GND."}]},F("r-ir-cal"),{id:"e-upload",chapter:"Code and test",title:"Upload the code",cam:c(0,92,-30,420,-118,34),say:"Switch the battery off and connect the ESP32's USB-C port to the computer. The code makes the car's Wi-Fi network and its page, and drives, avoids obstacles and follows lines. It needs no extra libraries.",ol:['In the Arduino IDE, open Tools \u203A Board \u203A Boards Manager, search for esp32 and install "esp32 by Espressif Systems". Not listed? Add https://espressif.github.io/arduino-esp32/package_esp32_index.json under File \u203A Preferences \u203A Additional boards manager URLs, then search again.',"Choose File \u203A New Sketch. Click Copy on the sketch below, then select everything in the new sketch and paste over it.","Choose Tools \u203A Board \u203A esp32 \u203A ESP32 Dev Module, then Tools \u203A Port. Not sure which port? Device Manager \u203A Ports (COM & LPT) lists it as USB-SERIAL CH340.",'Click Upload. If it stops at "Connecting\u2026", hold the BOOT button on the ESP32 until the upload starts.'],code:pn,codeName:dn,callouts:[{hw:"usbc",n:"1x",c:"USB-C data cable"}],tags:[{ref:"usb",text:"USB-C"},{ref:"e-boot",text:"BOOT"}],tips:[{type:"warn",text:"Some USB-C cables only charge. If no port appears, try another cable."},{type:"info",text:"When the upload finishes, the servo turns to face straight ahead. Tools \u203A Serial Monitor at 115200 baud shows the car's log."}]},F("r-fit"),{id:"e-wifi",chapter:"Code and test",title:"Open the car's page",cam:c(60,46,20,600,34,20),power:!0,say:"Switch on. On a phone, join the Wi-Fi network SmartCar-2WD with the password smartcar123. The car's page opens by itself; if it doesn't, open http://192.168.4.1 in the browser. Check the sensors there: slide the car slowly across the tape and watch the four probe squares, then hold your hand in front of the sensor and watch the distance.",tips:[{type:"ok",text:"The blue light on the ESP32 is on while a phone is connected."},{type:"info",text:"Page won't load? Turn off mobile data for a moment, so the phone talks to the car."},{type:"warn",text:"Squares black over white and white over the tape? Your board reads the other way round. Set LINE_BLACK to LOW in the sketch and upload again."}]},{id:"e-drive",chapter:"Code and test",title:"Drive it",cam:c(0,62,0,620,-38,24),power:!0,auto:!0,say:"Put the car on the floor and tap Drive. Drag the orange knob: up drives forward, down backs up, sideways turns. Let go and the car stops. Speed caps how fast it goes, and Look turns the sensor.",tips:[{type:"ok",text:`With "Stop before hitting things" ticked, it won't drive forward into anything closer than 20 cm. It can still turn and back up.`},{type:"info",text:"If the phone loses the connection, the car stops by itself within a second."},{type:"info",text:"On a computer joined to the car's Wi-Fi, the arrow keys drive and the space bar stops."}]},{...F("r-test"),title:"Avoid obstacles",say:"Tap Avoid. The car drives forward, and when something is closer than 30 cm it backs up, looks right and left, and turns toward the side with more room. Tap Stop to end it, or touch the joystick to take over.",tips:[{type:"ok",text:"No phone? While the car is stopped, hold a hand closer than 10 cm in front of the sensor, then pull it away. It starts by itself."},{type:"ok",text:"Lift the car to stop it. The probes no longer see the floor."}]},{...F("r-line"),say:"Make a loop of black electrical tape on a light, matte floor, with curves no tighter than a dinner plate. Set the car on the tape, facing along it, and tap Line. The car follows the line and waits while your hand blocks the way.",tips:[{type:"ok",text:"A black patch about 10 cm long across the tape makes a finish box. The car stops on it."},{type:"info",text:"If it loses the line for 2 seconds, it stops, and the log on the page says so."}]},{id:"e-health",chapter:"Code and test",title:"Read the page",cam:c(5,96,0,380,-40,50),power:!0,say:'The page shows what the car does right now and what it did before. Under Health, "Last start" says why the ESP32 last started, and what the car was doing at that moment. "What the car did" lists every decision, newest first.',tips:[{type:"bad",text:'"Power dipped (brownout)" means the battery sagged so far that the ESP32 restarted. Charge the cells. If it happens each time the sensor turns, set LOOK_AROUND to false.'},{type:"warn",text:"The battery turns orange below 6.9 V. Below 6.4 V for 5 seconds the car stops and asks you to charge."},{type:"info",text:'"Slowest reply" over 200 ms means the page had to wait for the car. "Phone signal" weaker than \u221270 dBm: come closer.'}]},{id:"e-trouble",chapter:"Code and test",title:"Fix common problems",cam:c(-35,62,0,360,-125,12),final:!0,say:"Most problems are fixed by changing one number near the top of the sketch. Change it, then upload again with the battery off.",fixes:[{title:'Upload stops at "Connecting\u2026"',text:"Hold the BOOT button on the ESP32 until the upload starts. Still stuck? Try another USB-C cable: some only charge."},{title:"No SmartCar-2WD network",text:"Is the expansion board's power light on? Check the DC plug and its leads. Then open the Serial Monitor at 115200 baud over USB: the first lines say whether the code started."},{title:"The page won't open",text:"Type http://192.168.4.1 in full, and turn off mobile data for a moment so the phone talks to the car."},{title:"A wheel turns the wrong way",text:"Swap that motor's two wires at the driver: OUT1 and OUT2 for the left, OUT3 and OUT4 for the right. Or set that side to true in the sketch.",code:"const bool LEFT_INVERT = true;"},{title:"Spins too far when it turns",text:"Two wheels and a caster pivot easily. Shorten the turn: try 200 to 350.",code:"const unsigned long TURN_MS = 250;"},{title:"Hums but won't move in Drive",text:"Raise the slowest pulse that still turns the wheels: try 80 to 100.",code:"const int MIN_DRIVE = 90;"},{title:"Zig-zags along the line",text:"Lower KP a little, or raise KD. Slowing down helps too.",code:"const float KP = 20.0;"},{title:"Bumps into things",text:"Make it stop sooner: try 30 to 45.",code:"const int STOP_CM = 40;"},{title:'Distance always "nothing within"',text:"Check the Echo jumper and the 1k and 2k on the breadboard, VCC on D19 V, and the jumper on 5V."},{title:'Battery reads "off" or wrong',text:"Check the 100k and 33k and the red jumper from the DC plug's + terminal. If it reads a little high or low next to a multimeter, adjust the factor.",code:"const float BATTERY_FIX = 0.97;"},{title:"Last start: power dipped",text:"The battery sagged. Charge the cells. If it happens each time the sensor turns, the car can turn in steps without the servo.",code:"const bool LOOK_AROUND = false;"}],tags:[{ref:"drv-L",text:"OUT1 \xB7 OUT2"},{ref:"drv-R",text:"OUT3 \xB7 OUT4"}],helper:!0}];function We(e,t){let o=[l(-30,0,-10),l(-14,0,12),l(4,0,-12),l(18,0,10),l(30,0,-6)];return Vr(o,e,{r:.9,endA:t[0],endB:t[1]})}function bn(){let e=M(u(6,34,"pot","x",-20,0,0,20),u(4.2,6,"header","x",0,0,0,20),u(1.6,48,"steel","x",27,0,0,12));return e.add(u(1.6,4,"steel","x",53,0,0,4,.3)),e}function yn(){let e=new a.Shape;e.absarc(0,0,16,0,Math.PI*2,!1);let t=new a.Path;t.absarc(0,0,10,0,Math.PI*2,!0),e.holes.push(t);let o=new a.ExtrudeGeometry(e,{depth:15,bevelEnabled:!1,curveSegments:32});return o.rotateX(-Math.PI/2),M(Z(o,"black"))}function vn(){let e=M(h(40,6,86,"black"));for(let t=0;t<4;t++)for(let o=0;o<3;o++)e.add(u(4,1.4,"connector","y",-12+o*12,3.4,4+t*10,16));return e.add(u(5,1.4,"wireRed","y",0,3.4,-22,18)),[[0,-33],[0,-11],[-11,-22],[11,-22]].forEach(([t,o])=>e.add(u(3.2,1.4,"connector","y",t,3.4,o,12))),e}function Vo(){return M(We(["wireBlue"],[{size:[12,8,16],kind:"silver"},{size:[12,4.5,18],kind:"silver"}]))}function xn(){return Er(!1).motor}var De={M3x30:{name:"M3 \xD7 30 screw",make:()=>ge("M3",30,!0),view:[90,8]},M3x12:{name:"M3 \xD7 12 screw",make:()=>ge("M3",12,!0),view:[90,8]},M3x10:{name:"M3 \xD7 10 screw",make:()=>ge("M3",10,!0),view:[90,8]},M3x8:{name:"M3 \xD7 8 screw",make:()=>ge("M3",8,!0),view:[90,8]},M3x6:{name:"M3 \xD7 6 screw",make:()=>ge("M3",6,!0),view:[90,8]},M2x12:{name:"M2 \xD7 12 screw",make:()=>ge("M2",12,!0),view:[90,8]},M16x12:{name:"M1.6 \xD7 12 screw",make:()=>ge("M16",12,!0),view:[90,8]},hornscrew:{name:"tiny arm screw",make:()=>ge("M16",6,!0),view:[90,8]},centerscrew:{name:"servo centre screw",make:()=>ge("M2",5,!0),view:[90,8]},nutM3:{name:"M3 nut",make:()=>qe("M3"),view:[60,50]},nutM2:{name:"M2 nut",make:()=>qe("M2"),view:[60,50]},nutM16:{name:"M1.6 nut",make:()=>qe("M16"),view:[60,50]},gasket:{name:"plastic gasket",make:()=>xr(3),view:[60,40]},pillar40:{name:"brass pillar M3 \xD7 40",make:()=>ft(40),view:[60,12]},pillar10:{name:"brass pillar M3 \xD7 10",make:()=>ft(10),view:[60,20]},block:{name:"aluminium block",make:()=>fo(),view:[40,25]},motor:{name:"TT gear motor",make:xn,view:[-50,28]},wheel:{name:"wheel",make:()=>go(),view:[70,15]},tracker:{name:"line tracking module",make:()=>{let e=kr();return e.rotation.x=Math.PI,M(e)},view:[-55,40]},ir:{name:"IR obstacle module",make:()=>Sr(),view:[-50,38]},light:{name:"light sensor (photoresistor)",make:()=>Tr(),view:[-50,38]},us:{name:"HC-SR04 ultrasonic sensor",make:()=>mo(),view:[-35,14]},usholder:{name:"ultrasonic holder",make:()=>Ir(),view:[-40,18]},servo:{name:"SG90 micro servo",make:()=>bo(),view:[-40,22]},horn:{name:"servo arm",make:()=>Pr(),view:[-40,40]},servoholder:{name:"servo holder plate",make:()=>Mr(),view:[-40,50]},uno:{name:"UNO R3 board",make:()=>yo(),view:[-40,45]},shield:{name:"expansion board",make:()=>Ar(),view:[-40,50]},bt:{name:"Bluetooth module",make:()=>Lr(),view:[-30,15]},batbox:{name:"2 \xD7 18650 battery box",make:()=>Wt(!1),view:[-45,40]},cells:{name:"18650 cell",make:()=>{let e=u(9.2,65,"cell","z",0,0,0,28);return M(e,u(3.2,1.6,"silver","z",0,0,33.2,16))},view:[-50,25]},plateB:{name:"clear bottom plate",make:()=>mr(),view:[-30,55]},plateT:{name:"yellow top plate",make:()=>br(),view:[-30,55]},film:{name:"protective film",make:()=>yr(),view:[-30,55]},cable3ff:{name:"3-pin F\u2013F Dupont cable",make:()=>We(["wireBlack","wireRed","wireYellow"],[Pe,Pe]),view:[0,70]},cable3xh:{name:"3-pin XH to Dupont cable",make:()=>We(["wireRed","wireGreen","wireBlue"],[{size:[5.4,4,9.4],kind:"connector"},Pe]),view:[0,70]},cable4xh:{name:"4-pin XH to Dupont cable",make:()=>We(["wireRed","wireGreen","wireBlue","wireYellow"],[{size:[5.4,4,13.6],kind:"connector"},sn]),view:[0,70]},tie:{name:"cable tie",make:()=>{let e=Z(new a.TorusGeometry(9,1,6,32),"tie");return e.rotation.x=Math.PI/2.4,M(e,h(4,4,4,"tie",0,0,9))},view:[20,35]},tape:{name:"electrical tape",make:yn,view:[30,45]},screwdriver:{name:"Phillips screwdriver",make:bn,view:[-70,30]},remote:{name:"IR remote",make:vn,view:[-30,55]},usb:{name:"USB cable",make:Vo,view:[0,70]}};Object.assign(De,{gplate:{name:"acrylic chassis plate",make:()=>Eo(),view:[-30,55]},tbracket:{name:"T-type motor bracket",make:()=>ko(!0),view:[-35,15]},standoff30:{name:"brass standoff M3 \xD7 30",make:()=>ft(30),view:[60,12]},l298n:{name:"L298N motor driver",make:()=>To(),view:[-150,38]},unocase:{name:"UNO in a clear case",make:()=>Io(),view:[-40,45]},shield5:{name:"Sensor Shield v5.0",make:()=>No(),view:[-40,52]},irboard:{name:"4-channel IR board",make:()=>Ro(),view:[-35,50]},irprobe:{name:"IR probe",make:()=>Co(),view:[-40,30]},holder:{name:"2 \xD7 18650 battery holder",make:()=>Wt(!1),view:[-45,40]},rocker:{name:"rocker switch",make:()=>Po(),view:[-40,28]},horn2:{name:"servo arm",make:()=>Mo(),view:[-40,40]},jumperFF:{name:"jumper wire, female to female",make:()=>We(["wireBlue"],[Pe,Pe]),view:[0,70]},jumperFM:{name:"jumper wire, male to female",make:()=>We(["wireGreen"],[Pe,Pe]),view:[0,70]},jumperMM:{name:"jumper wire, male to male",make:()=>We(["wireOrange"],[Pe,Pe]),view:[0,70]},gluegun:{name:"hot glue gun",make:Br,view:[-90,15]},solder:{name:"soldering iron",make:Ur,view:[-70,30]},aa4:{name:"4 \xD7 AA battery holder",make:()=>Do(),view:[-40,40]},aacell:{name:"AA cell, 1.5 V",make:()=>M(u(7.25,50.5,"cell","z",0,0,0,20)),view:[-30,30]}});var En=[{group:"Electronics",items:[["uno",1,"Arduino UNO"],["unocase",1,"Clear UNO case"],["shield5",1,"Sensor Shield v5.0"],["l298n",1,"L298N driver"],["us",1,"HC-SR04 sensor"],["servo",1,"SG90 servo + arms"],["irboard",1,"4-channel IR board"],["irprobe",4,"IR probe"],["rocker",1,"Rocker switch"]]},{group:"Chassis kit",items:[["gplate",2,"Acrylic plate"],["motor",4,"TT gear motor"],["wheel",4,"Wheel"],["tbracket",8,"T-bracket"],["standoff30",6,"Standoff M3 \xD7 30"],["M3x10",16,"M3 \xD7 10 screw"],["M3x30",8,"M3 \xD7 30 screw"],["nutM3",12,"M3 nut"]]},{group:"Power",items:[["holder",1,"2 \xD7 18650 holder"],["cells",2,"18650 cell, 3.7 V"]]},{group:"Wires and tools",items:[["cable3ff",4,"3-pin F\u2013F cable"],["jumperFF",14,"Jumper F\u2013F"],["jumperFM",2,"Jumper M\u2013F"],["usb",1,"USB cable"],["screwdriver",1,"Screwdriver"],["gluegun",1,"Glue gun"],["solder",1,"Soldering iron"]]}],kn={head:["Part","L298N","Shield pin"],rows:[["Left motors (red, black)","OUT1, OUT2",""],["Right motors (black, red)","OUT3, OUT4",""],["Driver inputs","IN1\u2013IN4","D4\u2013D7 S"],["Motor speed","ENA, ENB capped","D5, D6 pulse"],["Servo plug","","D10 G V S"],["Sensor Trig, Echo","","A1 S, A2 S"],["Sensor VCC, GND","","A1 V, A1 G"],["IR board IN4\u2013IN1","","A0, A3, A4, A5 S"],["IR board VCC, GND","","A0 V, A0 G"],["Battery + (switch), \u2212","12V, GND",""],["UNO power","5V, GND","IIC +, IIC \u2212"]],note:"The sketch uses exactly these pins. Robot Lk's original code uses the same motor, servo and sensor pins, and ignores the IR probes."},Mt={red:"#d8322a",black:"#2a2b2e",brown:"#7a4a2a",orange:"#e8730c",green:"#1f9e4a",blue:"#2b67d6",gray:"#8a8f96",magenta:"#c2399b",yellow:"#e2b80c"},Kt={motors:{label:"Left motors to OUT1 and OUT2, right motors to OUT3 and OUT4",cols:[{title:"Left motors",pins:[["lr","red","\xD72"],["lb","black","\xD72"]]},{title:"L298N",pins:[["OUT1"],["OUT2"],["OUT3"],["OUT4"]]},{title:"Right motors",pins:[null,null,["rb","black","\xD72"],["rr","red","\xD72"]]}],links:[["lr","OUT1","red"],["lb","OUT2","black"],["OUT3","rb","black"],["OUT4","rr","red"]]},in:{label:"Driver inputs IN1 to IN4 go to the S pins of D4 to D7",cols:[{title:"L298N",pins:[["ENA","ENA","jumper on"],["IN1"],["IN2"],["IN3"],["IN4"],["ENB","ENB","jumper on"]]},{title:"Shield",pins:[null,["D4","D4","S"],["D5","D5","S"],["D6","D6","S"],["D7","D7","S"]]}],links:[["IN1","D4","orange"],["IN2","D5","gray"],["IN3","D6","green"],["IN4","D7","magenta"]]},servo:{label:"Servo plug onto D10: brown on G, red on V, orange on S",cols:[{title:"Servo plug",pins:[["sb","brown"],["sr","red"],["so","orange","signal"]]},{title:"Shield D10",pins:[["G"],["V"],["S"]]}],links:[["sb","G","brown"],["sr","V","red"],["so","S","orange"]]},sensor:{label:"Sensor VCC to A1 V, Trig to A1 S, Echo to A2 S, GND to A1 G",cols:[{title:"HC-SR04",pins:[["VCC"],["Trig"],["Echo"],["ug","GND"]]},{title:"Shield",pins:[["a1v","A1","V"],["a1s","A1","S"],["a2s","A2","S"],["a1g","A1","G"]]}],links:[["VCC","a1v","red"],["Trig","a1s","green"],["Echo","a2s","blue"],["ug","a1g","black"]]},probes:{label:"Each probe: OUT to its IN pin on the board, GND to GND, VCC to VCC",cols:[{title:"Each probe",pins:[["po","OUT"],["pg","GND"],["pv","VCC"]]},{title:"IR board",pins:[["bi","IN","IN4\u2026IN1"],["bg","GND"],["bv","VCC"]]}],links:[["po","bi","yellow"],["pg","bg","black"],["pv","bv","red"]]},irout:{label:"IR board IN4, IN3, IN2, IN1 to A0, A3, A4, A5; GND to A0 G; VCC to A0 V",cols:[{title:"IR board",pins:[["i4","IN4"],["i3","IN3"],["i2","IN2"],["i1","IN1"],["ig","GND"],["iv","VCC"]]},{title:"Shield",pins:[["a0s","A0","S"],["a3s","A3","S"],["a4s","A4","S"],["a5s","A5","S"],["a0g","A0","G"],["a0v","A0","V"]]}],links:[["i4","a0s","green"],["i3","a3s","blue"],["i2","a4s","orange"],["i1","a5s","magenta"],["ig","a0g","black"],["iv","a0v","red"]]},power:{label:"Battery to driver 12V and GND; driver 5V and GND to the shield IIC + and \u2212",cols:[{title:"Battery",pins:[["b+","+","via switch"],["b-","\u2212"]]},{title:"L298N",pins:[["12V"],["GND"],["5V"]]},{title:"Shield IIC",pins:[null,["im","\u2212"],["ip","+"]]}],links:[["b+","12V","red"],["b-","GND","black"],["GND","im","black"],["5V","ip","red"]]},switch:{label:"Holder red wire to one switch tab, new red wire from the other tab",cols:[{title:"Holder",pins:[["hr","red wire"]]},{title:"Switch",pins:[["ta","tab 1"],["tb","tab 2"]]},{title:"New wire",pins:[null,["nr","red","to 12V"]]}],links:[["hr","ta","red"],["tb","nr","red"]]},servobat:{label:"AA pack red wire to the blue terminal VCC, black to GND, with the SEL cap off",cols:[{title:"4 \xD7 AA pack",pins:[["ar","red","+"],["ab","black","\u2212"]]},{title:"Blue terminal",pins:[["VCC"],["GND"]]}],links:[["ar","VCC","red"],["ab","GND","black"]]}};function Sn(e){let o=e.cols.length,r=o===3?96:122,n=32,s=26,i=24,d=(360-r*o)/(o-1),p=Math.max(...e.cols.map(P=>P.pins.length)),g=s+p*n,x={},V=[];return e.cols.forEach((P,j)=>{let A=j*(r+d);V.push(`<text x="${A+r/2}" y="14" text-anchor="middle" class="ct">${P.title}</text>`),P.pins.forEach((S,D)=>{if(!S)return;let[N,H=N,L]=S,U=s+D*n;x[N]={ci:j,x:A,y:U+i/2},V.push(`<rect x="${A+.7}" y="${U}" width="${r-1.4}" height="${i}" rx="7" class="pp${L==="jumper on"?" pj":""}"/>`),V.push(`<text x="${A+10}" y="${U+16.5}" class="pl">${H}</text>`),L&&V.push(`<text x="${A+r-9}" y="${U+16}" text-anchor="end" class="ps">${L}</text>`)})}),e.links.forEach(([P,j,A])=>{let S=x[P],D=x[j];if(!S||!D)return;S.ci>D.ci&&([S,D]=[D,S]);let N=S.x+r,H=D.x,L=(N+H)/2,U=`M ${N} ${S.y} C ${L} ${S.y}, ${L} ${D.y}, ${H} ${D.y}`;V.push(`<path d="${U}" class="wu"/><path d="${U}" class="wr" stroke="${Mt[A]}"/>`),V.push(`<circle cx="${N}" cy="${S.y}" r="3.3" fill="${Mt[A]}"/><circle cx="${H}" cy="${D.y}" r="3.3" fill="${Mt[A]}"/>`)}),`<svg viewBox="0 0 360 ${g}" role="img" aria-label="${e.label}">${V.join("")}</svg>`}function Tn(e=[]){let n=+(T.w*4.5+28).toFixed(1),s=+(T.h*4.5+10*2).toFixed(1),i=v=>+(14+v*4.5).toFixed(1),d=v=>+(10+v*4.5).toFixed(1),p=new Set(e),g=(v,k)=>p.has(v+"*")||k==="S"&&p.has(v),x=v=>p.has(v)||p.has(v+"*"),V="#161616",P="#ef5a1c",j="#b8400e",A="#8a8a84",S="#f2f1ec",D="#4b4b46",N=[],H=(v,k,J,{size:pe=8.5,anchor:me="middle",color:ze=D,weight:we=600}={})=>`<text x="${i(v)}" y="${d(k)}" text-anchor="${me}" font-size="${pe}" font-weight="${we}" fill="${ze}" font-family="IBM Plex Mono, monospace">${J}</text>`,L=(v,k,J,pe,me,ze=V,we)=>`<rect x="${i(v)}" y="${d(k)}" width="${+((J-v)*4.5).toFixed(1)}" height="${+((pe-k)*4.5).toFixed(1)}" rx="3" fill="${me}" stroke="${ze}" stroke-width="1.2"${we?` stroke-dasharray="${we}"`:""}/>`,U=(v,k,J,pe)=>`<rect x="${+(i(v)-3.2).toFixed(1)}" y="${+(d(k)-3.2).toFixed(1)}" width="6.4" height="6.4" rx="1.3" fill="${J?P:pe?"#b9b9b2":V}"/>`,Ee=(v,k,J,pe,me=8)=>H(v,k,J,{size:me,color:pe?j:D,weight:pe?700:600});N.push(`<rect x="14" y="10" width="${+(T.w*4.5).toFixed(1)}" height="${+(T.h*4.5).toFixed(1)}" rx="9" fill="#ffffff" stroke="${V}" stroke-width="1.6"/>`),N.push(L(10.1,3,41.6,12.7,S,A,"3 3"),L(43.1,3,62.2,12.7,S,A,"3 3"),H(25.85,9,"LCD",{color:A}),H(52.65,9,"LCD",{color:A}));let ae=T.rowsD;T.blocks.forEach(v=>{N.push(L(v[0][1]-1.7,ae.G-1.7,v[3][1]+1.7,ae.S+1.7,S)),v.forEach(([k,J])=>{["G","V","S"].forEach(pe=>N.push(U(J,ae[pe],g(k,pe)))),N.push(Ee(J,ae.S+4.8,k==="AREF"?"AR":k==="GND"?"G":k.slice(1),x(k)))})}),["G","V","S"].forEach(v=>N.push(H(1.9,ae[v]+.9,v,{size:8})));let q=T.rowsA,de=Object.entries(T.colA);N.push(L(de[0][1]-1.7,q.G-1.7,de[5][1]+1.7,q.S+1.7,S)),de.forEach(([v,k])=>{["G","V","S"].forEach(J=>N.push(U(k,q[J],g(v,J)))),N.push(Ee(k,q.S+4.8,v,x(v),7.5))}),["G","V","S"].forEach(v=>N.push(H(15.9,q[v]+.9,v,{size:8}))),[["UART",T.uart],["IIC",T.iic]].forEach(([v,k])=>{N.push(L(k.pins[0][1]-1.7,k.v-1.7,k.pins[3][1]+1.7,k.v+1.7,S)),k.pins.forEach(([J,pe])=>{let me=v==="IIC"&&p.has("IIC"+J);N.push(U(pe,k.v,me),Ee(pe,k.v-2.7,J==="-"?"\u2212":J,me,7))}),N.push(Ee(k.pins[3][1]+2.6,k.v+.9,v,v==="IIC"&&(p.has("IIC+")||p.has("IIC-")),7).replace('text-anchor="middle"','text-anchor="start"'))}),N.push(L(59.3,26.6,62.1,41.8,S,A),L(64.6,26,67.4,41.4,S));for(let v=0;v<6;v++)N.push(U(66,27.3+v*2.54,!1,!0));N.push(H(63.4,24.2,"BT",{size:7,color:A})),N.push(`<circle cx="${i(T.reset[0])}" cy="${d(T.reset[1])}" r="6.5" fill="${V}"/>`,H(T.reset[0],T.reset[1]-4,"RESET",{size:6.5}));let Oe=p.has("SEL");N.push(L(T.sel[0]-2.5,T.sel[1]-1.5,T.sel[0]+2.5,T.sel[1]+1.5,Oe?P:"#e9dfc8",Oe?j:V),Ee(T.sel[0]+4.3,T.sel[1]+.9,"SEL",Oe,7.5).replace('text-anchor="middle"','text-anchor="start"'));let ke=p.has("TERM"),Se={size:6.5,anchor:"start",color:ke?j:A,weight:ke?700:600};N.push(L(1.6,45,11.6,55.2,"#2f6fe0"),H(13.2,48.3,"GND",Se),H(13.2,53.2,"VCC",Se)),ke&&N.push(`<rect x="${i(.4)}" y="${d(43.8)}" width="${+(12.4*4.5).toFixed(1)}" height="${+(12.6*4.5).toFixed(1)}" rx="5" fill="none" stroke="${P}" stroke-width="2.4"/>`),[["RESET",24.7],["3V3",28.1],["5V",31.5],["GND",35.6],["VIN",40]].forEach(([v,k])=>N.push(`<circle cx="${i(k)}" cy="${d(50.4)}" r="2.6" fill="none" stroke="${A}" stroke-width="1.2"/>`)),N.push(H(32.4,47.2,"POWER: pads only",{size:6.5,color:A}));for(let v=0;v<6;v++)N.push(U(19.9+v*3.14,53.6,!1,!0));for(let v=0;v<4;v++)N.push(U(53.6+v*3.14,53.6,!1,!0));return`<svg viewBox="0 0 ${n} ${s}" role="img" aria-label="Sensor Shield v5.0 map with this step's pins highlighted">${N.join("")}</svg>`}Object.assign(De,{r2bottom:{name:"printed bottom deck",make:()=>$r(),view:[-30,55]},r2top:{name:"printed top deck",make:()=>jr(),view:[-30,55]},r2caster:{name:"printed caster post",make:()=>zr(!1),view:[-40,20]},r2shelf:{name:"printed probe shelf",make:()=>Xr(),view:[-140,25]},r2spacer:{name:"printed 5 mm spacer",make:()=>Yr(),view:[-40,40]},ball16:{name:"16 mm caster ball",make:()=>M(Z(new a.SphereGeometry(8,28,18),"steel")),view:[-30,30]}});var Nt=[{group:"Printed",items:[["r2bottom",1,"Bottom deck"],["r2top",1,"Top deck"],["r2caster",1,"Caster post"],["r2shelf",1,"Probe shelf"],["r2spacer",4,"Spacer 5 mm (2 spare)"],["ball16",1,"16 mm ball, printed or steel"]]},{group:"Electronics",items:[["uno",1,"Arduino UNO"],["unocase",1,"Clear UNO case"],["shield5",1,"Sensor Shield v5.0"],["l298n",1,"L298N driver"],["us",1,"HC-SR04 sensor"],["servo",1,"SG90 servo + arms"],["irboard",1,"4-channel IR board"],["irprobe",4,"IR probe"],["rocker",1,"Rocker switch"]]},{group:"From the 4WD kit",items:[["motor",2,"TT gear motor"],["wheel",2,"Wheel"],["tbracket",4,"T-bracket"],["standoff30",4,"Standoff M3 \xD7 30"],["M3x10",16,"M3 \xD7 10 screw"],["M3x30",4,"M3 \xD7 30 screw"],["M3x12",2,"M3 \xD7 12 screw"],["nutM3",14,"M3 nut"]]},{group:"Power",items:[["holder",1,"2 \xD7 18650 holder"],["cells",2,"18650 cell, 3.7 V"]]},{group:"Wires and tools",items:[["cable3ff",4,"3-pin F\u2013F cable"],["jumperFF",14,"Jumper F\u2013F"],["jumperFM",2,"Jumper M\u2013F"],["usb",1,"USB cable"],["screwdriver",1,"Screwdriver"],["gluegun",1,"Glue gun"],["solder",1,"Soldering iron"]]}];Object.assign(Kt,{motors2:{label:"Left motor to OUT1 and OUT2, right motor to OUT3 and OUT4",cols:[{title:"Left motor",pins:[["lr","red"],["lb","black"]]},{title:"L298N",pins:[["OUT1"],["OUT2"],["OUT3"],["OUT4"]]},{title:"Right motor",pins:[null,null,["rb","black"],["rr","red"]]}],links:[["lr","OUT1","red"],["lb","OUT2","black"],["OUT3","rb","black"],["OUT4","rr","red"]]}});Object.assign(De,{esp32:{name:"ESP32 DevKit, 30 pins, USB-C (CH340C)",make:()=>$t(),view:[-40,48]},e32board:{name:"ESP32 expansion board",make:()=>Oo(!1),view:[-40,52]},breadboard:{name:"mini breadboard, 170 holes",make:()=>Ao(),view:[-35,50]},r100k:{name:"100 k\u03A9 resistor (brown black yellow)",make:()=>et(Ye.r100k),view:[-20,35]},r33k:{name:"33 k\u03A9 resistor (orange orange orange)",make:()=>et(Ye.r33k),view:[-20,35]},r2k:{name:"2 k\u03A9 resistor (red black red)",make:()=>et(Ye.r2k),view:[-20,35]},r1k:{name:"1 k\u03A9 resistor (brown black red)",make:()=>et(Ye.r1k),view:[-20,35]},dcplug:{name:"DC plug 5.5 \xD7 2.1 mm with screw terminals",make:()=>Lo(),view:[-50,30]},usbc:{name:"USB-C data cable",make:Vo,view:[0,70]}});var ws=[Nt[0],{group:"Electronics",items:[["esp32",1,"ESP32 DevKit, USB-C"],["e32board",1,"ESP32 expansion board"],["l298n",1,"L298N driver"],["us",1,"HC-SR04 sensor"],["servo",1,"SG90 servo + arms"],["irboard",1,"4-channel IR board"],["irprobe",4,"IR probe"],["rocker",1,"Rocker switch"],["dcplug",1,"DC plug, screw terminals"]]},{group:"Dividers",items:[["breadboard",1,"Mini breadboard"],["r100k",1,"100 k\u03A9"],["r33k",1,"33 k\u03A9"],["r2k",1,"2 k\u03A9"],["r1k",1,"1 k\u03A9"]]},Nt[2],Nt[3],{group:"Wires and tools",items:[["cable3ff",4,"3-pin F\u2013F cable"],["jumperFF",13,"Jumper F\u2013F"],["jumperFM",4,"Jumper M\u2013F"],["jumperMM",3,"Jumper M\u2013M"],["usbc",1,"USB-C data cable"],["screwdriver",1,"Screwdriver"],["gluegun",1,"Glue gun"],["solder",1,"Soldering iron"]]}];Object.assign(Kt,{"e-in":{label:"Driver inputs IN1 to IN4 go to the S pins of D27, D26, D25 and D33",cols:[{title:"L298N",pins:[["ENA","ENA","jumper on"],["IN1"],["IN2"],["IN3"],["IN4"],["ENB","ENB","jumper on"]]},{title:"ESP32 board",pins:[null,["D27","D27","S"],["D26","D26","S"],["D25","D25","S"],["D33","D33","S"]]}],links:[["IN1","D27","orange"],["IN2","D26","gray"],["IN3","D25","green"],["IN4","D33","magenta"]]},"e-irout":{label:"IR board IN4, IN3, IN2, IN1 to D35, D34, VN, VP; GND to D35 G; VCC to 3V3",cols:[{title:"IR board",pins:[["i4","IN4"],["i3","IN3"],["i2","IN2"],["i1","IN1"],["ig","GND"],["iv","VCC"]]},{title:"ESP32 board",pins:[["d35","D35","S"],["d34","D34","S"],["vn","VN","S"],["vp","VP","S"],["d35g","D35","G"],["v33","3V3","S"]]}],links:[["i4","d35","green"],["i3","d34","blue"],["i2","vn","orange"],["i1","vp","magenta"],["ig","d35g","black"],["iv","v33","red"]]},"e-servo":{label:"Servo plug onto D13: brown on G, red on V, orange on S",cols:[{title:"Servo plug",pins:[["sb","brown"],["sr","red"],["so","orange","signal"]]},{title:"Board D13",pins:[["G"],["V"],["S"]]}],links:[["sb","G","brown"],["sr","V","red"],["so","S","orange"]]},"e-power":{label:"Battery to driver 12V and GND; leads from 12V and GND to the DC plug + and \u2212",cols:[{title:"Battery",pins:[["b+","+","via switch"],["b-","\u2212"]]},{title:"L298N",pins:[["12V"],["GND"]]},{title:"DC plug",pins:[["p+","+","to jack"],["p-","\u2212"]]}],links:[["b+","12V","red"],["b-","GND","black"],["12V","p+","red"],["GND","p-","black"]]},"e-divider":{label:"Breadboard column 2 from the DC plug +, column 5 to D32 S, column 8 to D32 G, column 11 to D18 S",cols:[{title:"Breadboard",pins:[["c2","column 2","100k"],["c5","column 5"],["c8","column 8"],["c11","column 11"]]},{title:"To",pins:[["pp","plug +","battery"],["d32","D32","S"],["g32","D32","G"],["d18","D18","S"]]}],links:[["c2","pp","red"],["c5","d32","yellow"],["c8","g32","black"],["c11","d18","magenta"]]},"e-sensor":{label:"Sensor VCC to D19 V, Trig to D19 S, Echo to breadboard column 14, GND to D19 G",cols:[{title:"HC-SR04",pins:[["VCC"],["Trig"],["Echo"],["ug","GND"]]},{title:"Board",pins:[["d19v","D19","V"],["d19s","D19","S"],["c14","column 14","1k"],["d19g","D19","G"]]}],links:[["VCC","d19v","red"],["Trig","d19s","green"],["Echo","c14","blue"],["ug","d19g","black"]]}});var C=null;var he={l298n:{id:"l298n",name:"4WD chassis + L298N",sub:"4WD + L298N \xB7 sensor shield \xB7 IR probes",blurb:"Generic acrylic chassis and L298N driver, built the way Robot Lk's 2025 video does it, plus a Sensor Shield v5.0 and four IR line probes.",facts:[["2\u20133 h","build"],["glue gun","+ soldering"],["2 \xD7 18650","cells"]],note:`Unofficial guide. Order, layout and pins follow Robot Lk's video "How To Make Arduino Obstacle Avoiding Robot" (2025) and its circuit diagram. The sensor shield, the IR probes, the UNO's 5 V power wiring and the line-following sketch are added on top of it.`,video:{id:"0X_S7BlKe-M"},root:te,build:Qr,steps:gn,inventory:En,pinmap:kn,board:Tn,invNote:"Counts are what this build uses. The chassis kit has 8 M3 nuts; the probes need 4 more.",coverCam:{t:[0,36,0],d:750,az:-36,el:22},setPower(e,t){let o=this.refs.rocker;if(o){if(!e||!t){o.rotation.z=e?.2:-.2;return}o.rotation.z=-.2,Ne(380,r=>{o.rotation.z=qo(-.2,.2,st(r))},null,650)}},onStep(e,t){K.position.y=0,e.id==="g-join"&&t&&Ne(1300,o=>{K.position.y=42*Math.sin(Math.PI*o)},()=>{K.position.y=0},150)},parts:[],refs:{}}};window.CAR4WD_KITS&&Object.keys(he).forEach(e=>{window.CAR4WD_KITS.includes(e)||delete he[e]});Object.values(he).forEach(e=>{e.index=Object.fromEntries(e.steps.map((t,o)=>[t.id,o]))});var E=e=>document.getElementById(e),$e=E("viewport"),ao=E("gl"),re=null,Xt=null,ct=null,fe=null,oe=null,nt=be.get("mode","line")==="color"?"color":"line",ne=0,ce=!0,se=[],Ho={},In=new a.Vector3(0,1,0),Pn=new a.Vector3(0,0,1);function Mn(){try{re=new a.WebGLRenderer({canvas:ao,antialias:!1,alpha:!1,powerPreference:"high-performance"})}catch{re=null}if(!re||!re.capabilities.isWebGL2){let e=document.createElement("div");return e.className="nogl",e.textContent="This device cannot show the 3D view. The step instructions below still work.",$e.appendChild(e),re=null,!1}return re.outputColorSpace=a.SRGBColorSpace,Xt=new ut(re),ct=new a.Scene,fe=new a.PerspectiveCamera(24,1,8,4e3),fe.position.set(500,260,-360),po(ct),Object.values(he).forEach(e=>{Je=e.parts,xe=e.refs,e.build(),e.root.visible=!1,ct.add(e.root),e.parts.forEach(t=>{t.obj.userData.part=t}),Cn(e.parts)}),oe=new Yo(fe,ao),oe.enableDamping=!0,oe.dampingFactor=.09,oe.rotateSpeed=.8,oe.minDistance=90,oe.maxDistance=1400,oe.autoRotateSpeed=.7,oe.addEventListener("change",Re),oe.addEventListener("start",()=>{oe.autoRotate=!1,E("hint").hidden=!0}),new ResizeObserver(at).observe($e),!0}function Nn(e){C=he[e]||Object.values(he)[0],Je=C.parts,xe=C.refs,se=C.steps,Ho=C.index,re&&Object.values(he).forEach(t=>{t.root.visible=t===C})}function Dn(){return Math.min(2,Math.max(1.5,window.devicePixelRatio||1))}function at(){if(!re)return;let e=Math.max(1,$e.clientWidth),t=Math.max(1,$e.clientHeight),o=Dn();re.setPixelRatio(o),re.setSize(e,t,!1),Xt.setSize(e,t,o),fe.aspect=e/t,ce?fe.setViewOffset(e,t,0,-Rn(t),e,t):fe.clearViewOffset(),fe.updateProjectionMatrix(),ce&&C&&gt(C.coverCam,!1),Re()}function Rn(e){let t=$e.getBoundingClientRect(),o=document.querySelector(".cover .headline h1").getBoundingClientRect(),r=document.querySelector(".cover .foot").getBoundingClientRect(),n=Math.max(o.bottom,t.top),s=Math.min(r.top,t.bottom);return s>n?(n+s)/2-t.top-e/2:0}var At=!0,Lt=!1;function Re(){At=!0,!Lt&&re&&(Lt=!0,requestAnimationFrame(Go))}function Go(e){let t=ir(e),o=oe.update();(At||t||o||oe.autoRotate)&&(Xt.render(ct,fe,{inkMix:nt==="color"?.85:1}),Fo(),At=!1),t||o||oe.autoRotate||Fe.size?requestAnimationFrame(Go):Lt=!1}function Yt(e,t){let o=r=>{r!==e.obj&&r.userData.part||(r.isMesh&&t(r),r.children.forEach(o))};o(e.obj)}function _t(e,t){Yt(e,o=>{o.userData.state=t,o.material=bt(o.userData.kind,nt,t)})}function Cn(e){e.forEach(t=>Yt(t,o=>{if(o.userData.kind!=="clear"||o.userData.xrayEdges)return;let r=new a.LineSegments(new a.EdgesGeometry(o.geometry,25),new a.LineBasicMaterial({color:2898496,transparent:!0,opacity:.75}));r.layers.set(co),r.visible=!1,o.add(r),o.userData.xrayEdges=r}))}var On=()=>Object.values(he).flatMap(e=>e.parts);function Dt(e){nt=e,be.set("mode",e),E("modeLine").setAttribute("aria-pressed",String(e==="line")),E("modeColor").setAttribute("aria-pressed",String(e==="color")),re&&(On().forEach(t=>Yt(t,o=>{o.material=bt(o.userData.kind,nt,o.userData.state||"base"),o.userData.kind==="clear"&&(o.layers.set(e==="color"?Zo:Ut),o.userData.xrayEdges&&(o.userData.xrayEdges.visible=e==="color"))})),Re())}var Me=e=>Ho[e];function Bo(e){return new a.Vector3(...e.hold.offset)}function An(e,t,o){return o||!e.hold?e.final.pos.clone():t<Me(e.hold.until)?e.final.pos.clone().add(Bo(e)):e.final.pos.clone()}function Ln(e,t,o){if(o)return!e.only&&!e.noPreview;let r=Me(e.step);return!(t<r||e.only&&t!==r||e.hide&&t>=Me(e.hide.from)&&(e.hide.until===void 0||t<Me(e.hide.until)))}function _n(e){let t=[];return e.obj.traverse(o=>{o.isMesh&&o.geometry.type==="TubeGeometry"&&t.push(o)}),t}function Vn(e){let t=[];return e.obj.children.forEach(o=>{o.isMesh&&o.geometry.type==="BoxGeometry"&&t.push(o)}),t}function dt(e,t){_n(e).forEach(o=>{let r=o.geometry.index.count;o.geometry.setDrawRange(0,t>=1?r:Math.floor(r*t/6)*6)}),Vn(e).forEach(o=>{o.visible=!!o.userData.keep||t>.97})}function xt(e,t){lr();let o=se[e],r=!!o.preview||ce;for(let s of Je){let i=Ln(s,e,r);s.obj.visible=i,s.guide&&(s.guide.visible=!1),s.obj.quaternion.copy(s.final.quat),s.obj.scale.copy(s.final.scale);let d=An(s,e,r);s.obj.position.copy(d),s.grow&&dt(s,1);let p=!r&&Me(s.step)===e,g=!r&&s.hold&&Me(s.hold.until)===e;if(_t(s,(p||g)&&!s.plain?"new":"base"),s.anim==="peel"&&i&&!r){t&&!Ue?Un(s,d):s.obj.visible=!1;continue}if(!(!i||r||!t||Ue)){if(p)s.grow?Gn(s):s.pop?Bn(s):s.from&&Hn(s,d),s.guide&&!s.hold&&(s.guide.visible=!0);else if(g){let x=s.final.pos.clone().add(Bo(s));s.obj.position.copy(x),Ne(s.dur,V=>{s.obj.position.lerpVectors(x,s.final.pos,st(V))},null,s.holdDelay??s.delay)}}}let n=t&&!Ue&&!ce;C.setPower&&C.setPower(!!o.power&&!ce,n),C.onStep&&C.onStep(o,n),Re()}function Hn(e,t){let o=t.clone().add(e.from);e.obj.position.copy(o);let r=e.final.quat.clone(),n=new a.Quaternion;Ne(e.dur,s=>{let i=st(s);e.obj.position.lerpVectors(o,t,i),e.spin&&(n.setFromAxisAngle(In,(1-i)*Math.PI*6),e.obj.quaternion.copy(r).multiply(n))},()=>{e.obj.position.copy(t),e.obj.quaternion.copy(r)},e.delay)}function Gn(e){dt(e,0),Ne(e.dur,t=>dt(e,ho(t)),()=>dt(e,1),e.delay)}function Bn(e){let t=e.final.scale.clone();e.obj.scale.copy(t).multiplyScalar(.001),Ne(420,o=>{e.obj.scale.copy(t).multiplyScalar(Math.max(.001,ho(o)))},()=>e.obj.scale.copy(t),e.delay)}function Un(e,t){e.obj.visible=!0;let o=e.final.quat.clone(),r=new a.Quaternion;Ne(1300,n=>{let s=st(n);e.obj.position.set(t.x+40*s,t.y+70*s,t.z),r.setFromAxisAngle(Pn,.9*s),e.obj.quaternion.copy(o).multiply(r)},()=>{e.obj.visible=!1,e.obj.position.copy(t),e.obj.quaternion.copy(o),Re()},500+e.delay)}function Fn(e){let t=fe?fe.aspect:1.4,o=e.d;t<1.25&&(o*=Math.pow(1.25/Math.max(t,.5),.75));let r=e.az*_e,n=e.el*_e,s=new a.Vector3(...e.t);return{pos:new a.Vector3(s.x+o*Math.cos(n)*Math.cos(r),s.y+o*Math.sin(n),s.z+o*Math.cos(n)*Math.sin(r)),t:s}}var Rt=null;function gt(e,t){if(!fe)return;let{pos:o,t:r}=Fn(e);if(Rt&&(Rt.dead=!0),!t||Ue){fe.position.copy(o),oe.target.copy(r),oe.update(),Re();return}let n=fe.position.clone(),s=oe.target.clone();Rt=Ne(900,i=>{let d=st(i);fe.position.lerpVectors(n,o,d),oe.target.lerpVectors(s,r,d)}),Re()}var Vt=[],io=E("tags");function Wn(e){if(typeof e=="string")return xe.ports&&xe.ports[e]?xe.ports[e].clone().add(new a.Vector3(0,4,0)):null;if(e.ref&&e.ref.startsWith("motor:")){let t=xe.motors&&xe.motors[e.ref.slice(6)];return t?t.clone():null}return e.ref?xe.points&&xe.points[e.ref]?xe.points[e.ref].clone():null:e.at?new a.Vector3(...e.at):null}function Uo(e){io.innerHTML="",Vt=(e||[]).map(t=>{let o=Wn(t);if(!o)return null;let r=document.createElement("div");return r.className="tag",r.textContent=typeof t=="string"?t:t.text,io.appendChild(r),{el:r,pos:o}}).filter(Boolean),Fo()}var Xe=new a.Vector3;function Fo(){if(!fe||!Vt.length)return;let e=$e.clientWidth,t=$e.clientHeight;Vt.forEach(({el:o,pos:r})=>{Xe.copy(r).project(fe);let n=Xe.z<1&&Math.abs(Xe.x)<1.1&&Math.abs(Xe.y)<1.1;o.style.display=n?"":"none",o.style.left=((Xe.x+1)/2*e).toFixed(1)+"px",o.style.top=((1-Xe.y)/2*t).toFixed(1)+"px"})}function $n(e){if(!re)return;let t=ne,o=Je.filter(n=>n.hw===e&&n.obj.visible&&(Me(n.step)===t||n.hold&&Me(n.hold.until)===t)),r=o.length?o:Je.filter(n=>n.hw===e&&n.obj.visible);r.forEach(n=>_t(n,"flash")),Re(),Ne(700,()=>{},()=>{r.forEach(n=>_t(n,Me(n.step)===ne&&!se[ne].preview?"new":"base")),Re()})}var ot=new Map,ht=168,Te=null,pt=null,rt=null,He=null;function jn(){try{let e=document.createElement("canvas");if(Te=new a.WebGLRenderer({canvas:e,antialias:!1,preserveDrawingBuffer:!0}),!Te.capabilities.isWebGL2){Te=null;return}Te.outputColorSpace=a.SRGBColorSpace,Te.setPixelRatio(1),Te.setSize(ht,ht,!1),pt=new ut(Te),pt.setSize(ht,ht,1),pt.comp.uniforms.thick.value=1.35,rt=new a.Scene,po(rt),He=new a.PerspectiveCamera(20,1,1,6e3)}catch{Te=null}}var zn=/^(M\d|pillar|standoff|hornscrew|centerscrew)/;function Kn(e){if(ot.has(e))return ot.get(e);if(!Te||!De[e])return null;let t=De[e],o=t.make();o.traverse(x=>{x.isMesh&&(x.material=bt(x.userData.kind,"line","base"))}),rt.add(o),o.updateMatrixWorld(!0);let r=new a.Box3().setFromObject(o),n=r.getCenter(new a.Vector3),s=r.getSize(new a.Vector3).length()/2;zn.test(e)&&(s=23);let[i,d]=t.view,p=s/Math.sin(10*_e)*1.04;He.position.set(n.x+p*Math.cos(d*_e)*Math.cos(i*_e),n.y+p*Math.sin(d*_e),n.z+p*Math.cos(d*_e)*Math.sin(i*_e)),He.near=Math.max(.5,p-s*3),He.far=p+s*3,He.updateProjectionMatrix(),He.lookAt(n),pt.render(rt,He,{background:new a.Color("#ffffff")});let g=Te.domElement.toDataURL("image/png");return rt.remove(o),o.traverse(x=>{x.isMesh&&x.geometry.dispose()}),ot.set(e,g),g}function Xn(e){let t=[...e.querySelectorAll("[data-thumb]")],o=()=>{let r=t.shift();if(!r)return;let n=Kn(r.dataset.thumb);if(n){let s=new Image;s.alt="",s.src=n,r.replaceWith(s)}setTimeout(o,0)};o()}var Wo=e=>ot.has(e)?`<img alt="" src="${ot.get(e)}">`:`<span class="ph" data-thumb="${e}">${De[e]&&De[e].name||e}</span>`,Yn={ok:"\u2713",bad:"\u2715",warn:"!",info:"i"},$o=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");function jo(e){if(e==null||typeof e=="number"&&!C.video)return"";let t=typeof e=="number"?{id:C.video.id,t:e}:e;return`<a class="vid" href="${`https://www.youtube.com/watch?v=${t.id}`}" target="_blank" rel="noopener"><i aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M3.3 2.2l4.5 2.8-4.5 2.8z"/></svg></i>${t.label||"Watch the video"}</a>`}function qn(e){let t=De[e.hw]&&De[e.hw].name||e.hw;return`<button type="button" class="callout" data-hw="${e.hw}" aria-label="${e.n} ${t}">${Wo(e.hw)}<span class="n">${e.n}</span>${e.c?`<span class="c">${e.c}</span>`:""}</button>`}function Zn(e){return`<div class="tip ${e.type}"><span class="g" aria-hidden="true">${Yn[e.type]||"i"}</span><p>${e.text}</p>${e.svg||""}</div>`}function Jn(){return`<div class="helper">${ln}<p>Stuck on a step? Ask a teacher or a friend to check it with you before you go on.</p></div>`}function Qn(){let e=C.pinmap;return`<div class="tablewrap"><table class="pinmap"><thead><tr>${e.head.map(t=>`<th>${t}</th>`).join("")}</tr></thead><tbody>${e.rows.map(t=>`<tr>${t.map(o=>`<td>${o}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`+(e.note?`<p class="say">${e.note}</p>`:"")}function es(e,t){return`<div class="codebox"><div class="codebar"><span>${t||"Arduino sketch"}</span><button type="button" class="copy" data-copy>Copy</button></div><pre tabindex="0"><code>${$o(e)}</code></pre></div>`}function ts(e){let t=e.closest(".codebox").querySelector("code"),o=n=>{e.textContent=n,setTimeout(()=>{e.textContent="Copy"},1800)},r=()=>{let n=document.createRange();n.selectNodeContents(t);let s=getSelection();s.removeAllRanges(),s.addRange(n),o("Press Ctrl+C")};try{navigator.clipboard.writeText(t.textContent).then(()=>o("Copied"),r)}catch{r()}}function os(e){return`<div class="fixes">${e.map(t=>`<div class="fix"><h3>${t.title}</h3><p>${t.text}</p>${t.code?`<code class="snip">${$o(t.code)}</code>`:""}${jo(t.video)}</div>`).join("")}</div>`}var Be={};function zo(){let e=C.inventory.flatMap(t=>t.items);return[e.filter(([t])=>Be[t]).length,e.length]}function rs(){let[e,t]=zo();return`<div class="inv-head"><h3>In the box</h3><span class="count" id="invCount">${e} of ${t} found</span></div>`+C.inventory.map(o=>`<div class="inv-head"><span class="count">${o.group}</span></div><div class="inv">${o.items.map(([r,n,s])=>`<button type="button" data-inv="${r}" aria-pressed="${Be[r]?"true":"false"}">${Wo(r)}<span class="n">${n}x</span><span class="c">${s}</span></button>`).join("")}</div>`).join("")+`<p class="note">${C.invNote||"Screw counts are what this build uses or what the kit lists. Your bag may hold a few spares."}</p>`}function Ht(e){let t=se[e],o=[];o.push(`<div class="eyebrow"><span class="chip">${t.chapter}</span><span>step ${e+1} of ${se.length}</span></div>`),o.push(`<h2 class="title">${t.title}</h2>`),t.callouts&&o.push(`<div class="callouts">${t.callouts.map(qn).join("")}</div>`),o.push(`<p class="say">${t.say}</p>`),t.video!=null&&o.push(jo(t.video)),t.ol&&o.push(`<ol class="olist">${t.ol.map(n=>`<li>${n}</li>`).join("")}</ol>`),t.ext&&o.push(`<div class="ext">${t.ext.map(([n,s])=>`<a href="${s}" target="_blank" rel="noopener"><span>${n}</span><span aria-hidden="true">\u2197</span></a>`).join("")}</div>`),t.code&&o.push(es(t.code,t.codeName)),t.links&&o.push(`<div class="links">${t.links.map(([n,s])=>`<div class="link"><span>${n}</span><span class="port hot">${s}</span></div>`).join("")}</div>`),t.board&&C.board&&o.push(`<div class="boardmap">${C.board(t.board)}</div>`),t.diagram&&o.push(`<div class="chart">${Sn(Kt[t.diagram])}</div>`),t.print&&o.push('<button type="button" class="pbtn" data-print-step style="margin:4px 0 14px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>Open the 3D print studio</button>'),t.figure&&o.push(`<div class="chart">${t.figure}</div>`),t.tips&&o.push(`<div class="tips">${t.tips.map(Zn).join("")}</div>`),t.fixes&&o.push(os(t.fixes)),t.inventory&&o.push(rs()),t.pinmap&&o.push(Qn()),t.helper&&o.push(Jn());let r=E("sheetInner");r.innerHTML=o.join(""),r.querySelectorAll(".callout").forEach(n=>n.addEventListener("click",()=>$n(n.dataset.hw))),r.querySelectorAll("[data-print-step]").forEach(n=>n.addEventListener("click",()=>window.__studio&&window.__studio.openStudio())),r.querySelectorAll("[data-copy]").forEach(n=>n.addEventListener("click",()=>ts(n))),r.querySelectorAll("[data-inv]").forEach(n=>n.addEventListener("click",()=>{let s=n.dataset.inv;Be[s]=!Be[s],n.setAttribute("aria-pressed",String(!!Be[s])),be.set(C.id+".inv",Be);let[i,d]=zo(),p=E("invCount");p&&(p.textContent=`${i} of ${d} found`)})),Xn(r)}function ns(e,t){let o=E("sheetInner");if(!t||Ue){Ht(e),E("sheet").scrollTop=0;return}o.classList.add(t>0?"out-l":"out-r"),setTimeout(()=>{Ht(e),E("sheet").scrollTop=0,o.style.transition="none",o.classList.remove("out-l","out-r"),o.classList.add(t>0?"out-r":"out-l"),o.offsetWidth,o.style.transition="",o.classList.remove("out-l","out-r")},170)}function it(e,t={}){e=mt(e,0,se.length-1);let o=t.animate===!1?0:Math.sign(e-ne);ne=e,be.set(C.id+".step",e),be.set(C.id+".max",Math.max(be.get(C.id+".max",0),e));let r=se[e];E("badgeNum").textContent=String(e+1),E("badge").classList.toggle("wide",e+1>=10),E("chapLbl").textContent=`${r.chapter} \xB7 ${r.title}`,E("countLbl").textContent=`${e+1} / ${se.length}`,E("trackFill").style.width=`${(e+1)/se.length*100}%`,E("prev").disabled=e===0,E("next").disabled=e===se.length-1,E("nextLbl").textContent=e===se.length-1?"Done":"Next",ns(e,o),re&&(xt(e,t.animate!==!1),gt(r.cam,t.animate!==!1),oe.autoRotate=!!r.auto&&!Ue,Uo(r.tags)),Ko()}var Gt=()=>{ce||it(ne+1)},Bt=()=>{ce||it(ne-1)};function Ko(){let e=be.get(C.id+".max",0),t=Object.keys(he).length<2?"":`<li class="kitswitch" role="group" aria-label="Kit">${Object.values(he).map(r=>`<button type="button" data-kit="${r.id}" aria-pressed="${r===C}">${r.name}</button>`).join("")}</li>`,o="";se.forEach((r,n)=>{r.chapter!==o&&(o=r.chapter,t+=`<li class="ch">${o}</li>`),t+=`<li><button type="button" data-go="${n}"${n===ne&&!ce?' aria-current="step"':""}><span class="num">${n+1}</span><span>${r.title}</span><span class="done">${n<e&&n!==ne?"\u2713":""}</span></button></li>`}),E("toc").innerHTML=t}function ss(){Ko(),E("drawer").hidden=!1;let e=E("toc").querySelector("[aria-current]");(e||E("closeToc")).focus(),e&&e.scrollIntoView({block:"center"})}function tt(){E("drawer").hidden=!0,E("openToc").focus()}function qt(e){Nn(e),be.set("kit",C.id),Be=be.get(C.id+".inv",{}),E("brandSub").textContent=C.sub}function as(e){he[e]!==C&&(qt(e),ne=-1,it(be.get(C.id+".step",0),{animate:!0}))}function Xo(){document.querySelectorAll(".kitcard").forEach(o=>o.setAttribute("aria-checked",String(o.dataset.kit===C.id))),E("coverTitle").textContent=C.heading||"Build the 4WD smart car",E("coverBlurb").textContent=C.blurb,E("facts").innerHTML=[[String(se.length),"steps"],...C.facts].map(([o,r])=>`<span><b>${o}</b> ${r}</span>`).join(""),E("coverNote").textContent=C.note;let e=be.get(C.id+".step",0),t=E("resume");e>0&&e<se.length?(t.hidden=!1,t.textContent=`Resume at step ${e+1} \xB7 ${se[e].title}`,t.dataset.step=e):t.hidden=!0}function is(){ce=!0,E("cover").hidden=!1,E("app").classList.add("covered"),Xo(),re&&(xt(0,!1),at(),oe.autoRotate=!Ue,Uo([]))}function Ct(e){he[e]!==C&&(qt(e),ne=0,Xo(),re&&(xt(0,!1),at()))}function Ze(e=0){ce=!1,E("cover").hidden=!0,E("app").classList.remove("covered"),at(),ne=-1,it(e,{animate:!0})}function ls(){let e=E("slide"),t=E("knob"),o=E("slideFill"),r=0,n=0,s=!1,i=!1,d=()=>e.clientWidth-t.offsetWidth-8,p=x=>{t.style.transform=`translateX(${x}px)`,o.style.width=`${x+27}px`};t.addEventListener("pointerdown",x=>{s=!0,i=!1,r=x.clientX,n=0,t.setPointerCapture(x.pointerId),t.style.transition="none",o.style.transition="none"}),t.addEventListener("pointermove",x=>{s&&(n=mt(x.clientX-r,0,d()),n>6&&(i=!0),p(n))});let g=()=>{s&&(s=!1,t.style.transition=o.style.transition="transform .25s ease, width .25s ease",n>d()*.6?(p(d()),setTimeout(()=>{Ze(0),p(0)},180)):p(0))};t.addEventListener("pointerup",g),t.addEventListener("pointercancel",g),t.addEventListener("click",x=>{if(i){x.preventDefault();return}Ze(0)}),E("resume").addEventListener("click",()=>Ze(Number(E("resume").dataset.step)||0))}function hs(){let e=E("sheet"),t=0,o=0,r=0,n=!1;e.addEventListener("pointerdown",s=>{s.pointerType==="mouse"||s.target.closest(".callouts, .boardmap, .chart, .tablewrap, .codebox, code")||(n=!0,t=s.clientX,o=s.clientY,r=performance.now())}),e.addEventListener("pointerup",s=>{if(!n)return;n=!1;let i=s.clientX-t,d=s.clientY-o;Math.abs(i)>50&&Math.abs(i)>Math.abs(d)*1.4&&performance.now()-r<800&&(i<0?Gt:Bt)()}),e.addEventListener("pointercancel",()=>{n=!1}),window.addEventListener("keydown",s=>{if(!(s.target.closest&&s.target.closest("input, textarea"))){if(!E("drawer").hidden){s.key==="Escape"&&tt();return}if(ce){s.key==="Enter"&&!s.target.closest("button, a")&&(s.preventDefault(),Ze(0));return}(s.key==="ArrowRight"||s.key==="PageDown")&&(s.preventDefault(),Gt()),(s.key==="ArrowLeft"||s.key==="PageUp")&&(s.preventDefault(),Bt())}})}function lo(e){Mn()&&jn(),document.querySelectorAll(".kitcard").forEach(r=>{he[r.dataset.kit]||r.remove()}),E("kits").hidden=Object.keys(he).length<2;let o=(location.hash||"").slice(1);qt(e.kit||(he[o]?o:be.get("kit",Object.keys(he)[0]))),Dt(nt),E("hint").textContent=window.matchMedia("(pointer: coarse)").matches?"drag to turn \xB7 pinch to zoom":"drag to turn \xB7 scroll to zoom",E("next").addEventListener("click",Gt),E("prev").addEventListener("click",Bt),E("openToc").addEventListener("click",ss),E("closeToc").addEventListener("click",tt),E("scrim").addEventListener("click",tt),E("toc").addEventListener("click",r=>{let n=r.target.closest("[data-kit]");if(n){tt(),ce?Ct(n.dataset.kit):as(n.dataset.kit);return}let s=r.target.closest("[data-go]");s&&(tt(),ce?Ze(Number(s.dataset.go)):it(Number(s.dataset.go)))}),E("kits").addEventListener("click",r=>{let n=r.target.closest(".kitcard");n&&Ct(n.dataset.kit)}),E("kits").addEventListener("keydown",r=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(r.key))return;r.preventDefault();let n=Object.keys(he),s=n.indexOf(C.id),i=(s+(r.key==="ArrowRight"||r.key==="ArrowDown"?1:n.length-1))%n.length;Ct(n[i]),document.querySelector(`.kitcard[data-kit="${n[i]}"]`).focus()}),E("modeLine").addEventListener("click",()=>Dt("line")),E("modeColor").addEventListener("click",()=>Dt("color")),E("replay").addEventListener("click",()=>{re&&!ce&&(xt(ne,!0),gt(se[ne].cam,!0))}),E("resetView").addEventListener("click",()=>{re&&gt(ce?C.coverCam:se[ne].cam,!0)}),ls(),hs(),document.fonts&&document.fonts.ready.then(()=>{ce&&at()}),ne=mt(Number(e.step??0)||0,0,se.length-1),Ht(ne),e.cover===!1?Ze(ne):is()}window.claude?.hot?.snapshot?.(()=>({step:ne,cover:ce,kit:C&&C.id}));window.claude?.hot?.ready?window.claude.hot.ready(lo):lo(window.claude?.hot?.data??{});
