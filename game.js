import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const $=id=>document.getElementById(id);
const COLORS=["#7c83ff","#ff8fbd","#7de0b4","#ffc66e","#80c9ff","#c69bff"];
const POWER_DEFS=[
 {id:"giant",name:"Giant",icon:"⬆",desc:"Become bigger"},
 {id:"speed",name:"Speed",icon:"⚡",desc:"Move faster"},
 {id:"jump",name:"Super Jump",icon:"↟",desc:"Jump higher"},
 {id:"fly",name:"Fly",icon:"✦",desc:"Float above the city"},
 {id:"trail",name:"Rainbow",icon:"🌈",desc:"Leave a rainbow trail"}
];
let config=JSON.parse(localStorage.getItem("blob-config")||"{}");
let profile=JSON.parse(localStorage.getItem("blob-profile")||"{}");
let owned=JSON.parse(localStorage.getItem("blob-owned-powers")||'["giant","speed","jump","fly","trail"]');
let active=new Set(JSON.parse(localStorage.getItem("blob-active-powers")||"[]"));
let playerId=localStorage.getItem("blob-player-id")||crypto.randomUUID();
localStorage.setItem("blob-player-id",playerId);
let name=profile.name||"Blob", color=profile.color||COLORS[0];
let supa=null,channel=null,connected=false,remote=new Map(),lastBroadcast=0;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x080f25);scene.fog=new THREE.Fog(0x080f25,65,190);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,300);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;$("game").appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x7188c9,0x18223d,1.15));
const sun=new THREE.DirectionalLight(0x9db8ff,1.05);sun.position.set(-35,55,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const cityGlow=new THREE.PointLight(0x416dff,32,115);cityGlow.position.set(0,22,0);scene.add(cityGlow);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ground= new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat("#18243a"));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
function box(x,y,z,sx,sy,sz,color,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
function cylinder(x,y,z,r,h,color){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),mat(color));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function makeCity(){
 // Compact neon-lit downtown skyline with a central plaza and a broad grid of streets.
 const roadMat="#202b40", laneMat="#f7c96a";
 for(const x of [-40,0,40]){
   box(x,.025,0,9,.05,150,roadMat,false);
   for(let z=-68;z<=68;z+=12)box(x,.06,z,.16,.025,4.6,laneMat,false);
 }
 for(const z of [-40,0,40]){
   box(0,.026,z,150,.05,9,roadMat,false);
   for(let x=-68;x<=68;x+=12)box(x,.06,z,4.6,.025,.16,laneMat,false);
 }
 // Buildings in varied silhouettes; glowing windows face the streets.
 const lots=[
  [-22,-22,13,35,16], [22,-22,15,48,16], [-62,-22,14,29,17], [62,-22,13,42,16],
  [-22,22,15,44,16], [22,22,14,31,16], [-62,22,13,52,16], [62,22,14,34,16],
  [-22,-62,15,28,16], [22,-62,14,57,16], [-22,62,15,38,16], [22,62,14,47,16]
 ];
 const facades=["#34445f","#3d4564","#293b58","#4a4664","#344d65","#414b68"];
 lots.forEach(([bx,bz,w,h,d],i)=>{
   const base=facades[i%facades.length];
   box(bx,h/2,bz,w,h,d,base);
   box(bx,h+.35,bz,w+.6,.7,d+.6,"#53617b",false);
   // stepped rooftop crowns and antenna details
   box(bx,h+.9,bz,w*.55,.45,d*.55,"#222f49",false);
   if(i%3===0){
     cylinder(bx,h+2,bz,.12,2.2,"#a8c9ff");
     const beacon=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),new THREE.MeshBasicMaterial({color:"#ff527c"}));
     beacon.position.set(bx,h+3.2,bz);scene.add(beacon);
   }
   const windowMat=mat(i%2?"#ffd98a":"#8fdcff",.28);
   for(let yy=2.5;yy<h-1;yy+=3.1){
     for(let xx=-w/2+1.4;xx<w/2-0.5;xx+=2.6){
       if(Math.random()>.18){
         const win=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.45,.09),windowMat);
         win.position.set(bx+xx,yy,bz-d/2-.07);scene.add(win);
       }
     }
   }
   // A few blue/purple illuminated vertical facade strips.
   if(i%2===0){
     const strip=new THREE.Mesh(new THREE.BoxGeometry(.22,h*.82,.12),new THREE.MeshBasicMaterial({color:"#5b8dff"}));
     strip.position.set(bx-w*.38,h*.5,bz-d/2-.12);scene.add(strip);
   }
 });
 // Central park/plaza.
 box(0,.08,0,29,.12,29,"#284c50",false);
 box(0,.15,0,12,.12,12,"#64718a",false);
 cylinder(0,.42,0,3.3,.65,"#a8b8ce");
 cylinder(0,.78,0,2.55,.12,"#43bfe9");
 cylinder(0,1.05,0,.35,.65,"#dcebf0");
 for(const [x,z,rot] of [[-8,0,0],[8,0,Math.PI],[0,-8,Math.PI/2],[0,8,-Math.PI/2]]){
   const bench=box(x,.55,z,2.6,.18,.65,"#80583f",false);bench.rotation.y=rot;
 }
 for(const [x,z] of [[-12,-12],[12,-12],[-12,12],[12,12],[-32,-32],[32,-32],[-32,32],[32,32]]){
   cylinder(x,1.15,z,.38,2.3,"#70513f");
   const crown=new THREE.Mesh(new THREE.SphereGeometry(1.9,12,10),mat("#246c65"));
   crown.position.set(x,3.1,z);crown.castShadow=true;scene.add(crown);
 }
 // Warm street lamps add pools of light around intersections.
 for(const x of [-52,-28,-8,8,28,52])for(const z of [-52,-28,-8,8,28,52]){
   cylinder(x,1.65,z,.1,3.3,"#202d45");
   const bulb=new THREE.Mesh(new THREE.SphereGeometry(.2,8,8),new THREE.MeshBasicMaterial({color:"#ffe3a1"}));
   bulb.position.set(x,3.35,z);scene.add(bulb);
   const lamp=new THREE.PointLight(0xffc978,1.15,10);lamp.position.set(x,3.2,z);scene.add(lamp);
 }
}
makeCity();

function makeBlob(col){
 const g=new THREE.Group();
 const green= new THREE.MeshStandardMaterial({color:"#65ed00",roughness:.22,metalness:.02});
 const rimMat=new THREE.MeshStandardMaterial({color:"#087b22",roughness:.3});
 const bodyGeo=new THREE.SphereGeometry(.78,40,28,0,Math.PI*2,0,Math.PI*.78);
 const body=new THREE.Mesh(bodyGeo,green);
 body.scale.set(1.22,.88,1.02);body.position.y=.69;body.castShadow=true;body.receiveShadow=true;g.add(body);
 // Slightly larger dark-green silhouette underneath gives the blob its bold cartoon outline.
 const rim=new THREE.Mesh(new THREE.SphereGeometry(.8,40,28,0,Math.PI*2,0,Math.PI*.8),rimMat);
 rim.scale.set(1.25,.87,1.05);rim.position.set(0,.64,0);rim.castShadow=true;g.add(rim);
 // Bright green front/body sits just above the outline.
 const face=new THREE.Mesh(new THREE.SphereGeometry(.76,40,28,0,Math.PI*2,0,Math.PI*.78),green);
 face.scale.set(1.2,.88,1);face.position.set(0,.72,.025);face.castShadow=true;g.add(face);
 // Two big oval black eyes with crisp white glints.
 const black=new THREE.MeshStandardMaterial({color:"#050608",roughness:.18});
 const white=new THREE.MeshBasicMaterial({color:"#ffffff"});
 for(const x of [-.31,.31]){
   const eye=new THREE.Mesh(new THREE.SphereGeometry(.115,20,16),black);
   eye.scale.set(.78,1.42,.48);eye.position.set(x,.88,.79);g.add(eye);
   const shine=new THREE.Mesh(new THREE.SphereGeometry(.045,12,10),white);
   shine.position.set(x-.025,.94,.835);g.add(shine);
 }
 // Soft glossy highlights on the upper-left surface.
 const shineMat=new THREE.MeshBasicMaterial({color:"#d5ff9b",transparent:true,opacity:.58});
 const shine=new THREE.Mesh(new THREE.SphereGeometry(.16,16,12),shineMat);
 shine.scale.set(.55,1.8,.12);shine.position.set(-.63,1.02,.52);shine.rotation.z=-.42;g.add(shine);
 const glint=new THREE.Mesh(new THREE.SphereGeometry(.055,12,10),new THREE.MeshBasicMaterial({color:"#efffd0"}));
 glint.position.set(-.18,1.35,.35);g.add(glint);
 return g;
}
const player=makeBlob(color);scene.add(player);player.position.set(5,0,10);
const nameSprite=(txt)=>{const c=document.createElement("canvas");c.width=256;c.height=64;const x=c.getContext("2d");x.fillStyle="#132238cc";x.beginPath();x.roundRect(8,7,240,50,18);x.fill();x.font="bold 25px system-ui";x.textAlign="center";x.fillStyle="white";x.fillText(txt.slice(0,16),128,40);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(2.6,.65,1);s.position.y=2.2;return s};
const myLabel=nameSprite(name);player.add(myLabel);
function addRemote(p){if(remote.has(p.id))return;const obj=makeBlob(p.color||"#ff8fbd");obj.add(nameSprite(p.name||"Blob"));scene.add(obj);remote.set(p.id,{obj,x:p.x,z:p.z,seen:Date.now(),color:p.color})}
function removeRemote(id){const p=remote.get(id);if(p){scene.remove(p.obj);remote.delete(id)}}
function applyProfile(){$("playerName").textContent=name;$("myBlob").style.color=color;localStorage.setItem("blob-profile",JSON.stringify({name,color}))}
function saveOwned(){localStorage.setItem("blob-owned-powers",JSON.stringify(owned));localStorage.setItem("blob-active-powers",JSON.stringify([...active]))}
function renderPowers(){
 const root=$("powerList");root.innerHTML="";
 POWER_DEFS.forEach(p=>{
   const b=document.createElement("button");b.className="power"+(active.has(p.id)?" active":"");b.disabled=!owned.includes(p.id);
   b.textContent=(active.has(p.id)?"✓ ":"")+p.icon+" "+p.name;
   b.title=owned.includes(p.id)?p.desc:"Not owned";
   b.onclick=()=>{if(!owned.includes(p.id))return;if(active.has(p.id))active.delete(p.id);else active.add(p.id);saveOwned();renderPowers();toast(p.name+(active.has(p.id)?" ON":" OFF"))};
   root.appendChild(b);
 });
}
renderPowers();
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>$("toast").classList.remove("show"),1700)}
function saveConnection(){config={url:$("supabaseUrl").value.trim(),key:$("supabaseKey").value.trim()};localStorage.setItem("blob-config",JSON.stringify(config));$("connectionMessage").textContent="Saved on this device."}
$("supabaseUrl").value=config.url||"";$("supabaseKey").value=config.key||"";
$("saveConnection").onclick=saveConnection;
$("menuButton").onclick=()=>$("menu").classList.toggle("hidden");$("closeMenu").onclick=()=>$("menu").classList.add("hidden");
$("nickname").value=name;$("blobColor").value=color;
$("saveProfile").onclick=()=>{name=$("nickname").value.trim().slice(0,16)||"Blob";color=$("blobColor").value;player.children[0].material.color.set(color);player.remove(myLabel);player.add(nameSprite(name));applyProfile();toast("Profile saved")};
$("startName").value=name;
$("enterButton").onclick=()=>{name=$("startName").value.trim().slice(0,16)||"Blob";applyProfile();$("nickname").value=name;$("welcome").classList.add("hidden");connectGlobal()};

async function connectGlobal(){
 if(!config.url||!config.key){$("menu").classList.remove("hidden");toast("Add the game owner's Supabase connection in the menu");return}
 if(!window.supabase){toast("Multiplayer library did not load");return}
 try{
  supa=window.supabase.createClient(config.url,config.key);
  channel=supa.channel("blob-hangout-global-v1",{config:{broadcast:{self:false},presence:{key:playerId}}});
  channel.on("broadcast",{event:"player"},({payload:p})=>{if(!p||p.id===playerId)return;if(p.kind==="leave"){removeRemote(p.id);updateCount();return}if(!remote.has(p.id))addRemote(p);const r=remote.get(p.id);r.x=p.x;r.z=p.z;r.seen=Date.now();r.color=p.color});
  channel.on("presence",{event:"sync"},()=>{const state=channel.presenceState();for(const [id,arr] of Object.entries(state)){if(id===playerId)continue;const p=arr[0];if(p&&p.x!==undefined){if(!remote.has(id))addRemote({id,...p});const r=remote.get(id);r.x=p.x;r.z=p.z;r.seen=Date.now()}}updateCount()});
  const status=await new Promise(resolve=>channel.subscribe(s=>{if(s==="SUBSCRIBED")resolve("ok");if(s==="CHANNEL_ERROR"||s==="TIMED_OUT")resolve(s)}));
  if(status!=="ok"){toast("Couldn't connect. Check Supabase settings.");return}
  connected=true;await channel.track({name,color,x:player.position.x,z:player.position.z});toast("Connected to GLOBAL CITY");setInterval(()=>{if(connected)channel.track({name,color,x:player.position.x,z:player.position.z})},5000);
 }catch(e){console.error(e);toast("Multiplayer connection failed")}
}
function updateCount(){$("onlineCount").textContent=(remote.size+1)+" here"}
function broadcast(kind="move"){
 if(!connected||!channel)return;
 channel.send({type:"broadcast",event:"player",payload:{kind,id:playerId,name,color,x:player.position.x,z:player.position.z}});
}
function leaveBeacon(){if(connected&&channel)broadcast("leave")}
window.addEventListener("pagehide",leaveBeacon);

// Mobile joystick + keyboard controls
const input={x:0,y:0,jump:false,fly:false};let joyPointer=null;
const joy=$("joystick"),stick=$("stick");
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=31,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}input.x=dx/max;input.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
joy.addEventListener("pointerdown",e=>{joyPointer=e.pointerId;joy.setPointerCapture(joyPointer);joyMove(e)});
joy.addEventListener("pointermove",e=>{if(e.pointerId===joyPointer)joyMove(e)});
function joyEnd(){joyPointer=null;input.x=0;input.y=0;stick.style.transform="translate(0,0)"}
joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
const keys={};window.addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true});window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false});
$("jumpButton").onclick=()=>{input.jump=true};$("flyButton").onclick=()=>{if(owned.includes("fly")){active.has("fly")?active.delete("fly"):active.add("fly");saveOwned();renderPowers();toast("Fly "+(active.has("fly")?"ON":"OFF"))}};
let vy=0,groundY=0,camAngle=0,camDistance=8,last=performance.now(),sendAt=0;
const trailBits=[];
function addTrailBit(){
 const hue=(performance.now()/4)%360;
 const m=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(`hsl(${hue},95%,65%)`),transparent:true,opacity:.9}));
 m.position.set(player.position.x,player.position.y+.45,player.position.z);scene.add(m);trailBits.push({mesh:m,life:1});
}
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 let ix=input.x,iz=input.y;
 if(keys.w||keys.arrowup)iz-=1;if(keys.s||keys.arrowdown)iz+=1;if(keys.a||keys.arrowleft)ix-=1;if(keys.d||keys.arrowright)ix+=1;
 const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
 const forward=new THREE.Vector3(Math.sin(camAngle),0,Math.cos(camAngle));
 const right=new THREE.Vector3(forward.z,0,-forward.x);
 const move=new THREE.Vector3().addScaledVector(right,ix).addScaledVector(forward,iz);
 const speed=active.has("speed")?10:5.2;
 if(move.lengthSq()>0){move.normalize();player.position.addScaledVector(move,speed*dt);player.rotation.y=Math.atan2(move.x,move.z)}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-62,62);player.position.z=THREE.MathUtils.clamp(player.position.z,-62,62);
 const flying=active.has("fly"),jumpPower=active.has("jump")?10:6;
 if(input.jump&&!flying&&player.position.y<=.01)vy=jumpPower;
 input.jump=false;
 if(flying){player.position.y=2.5+Math.sin(now*.003)*.25;vy=0}
 else{vy-=22*dt;player.position.y+=vy*dt;if(player.position.y<0){player.position.y=0;vy=0}}
 const scale=active.has("giant")?1.65:1;player.scale.setScalar(scale);
 player.children[0].scale.y=1.05;
 camera.position.set(player.position.x-Math.sin(camAngle)*camDistance,player.position.y+4.2,player.position.z-Math.cos(camAngle)*camDistance);
 camera.lookAt(player.position.x,player.position.y+1.1,player.position.z);
 for(const r of remote.values()){r.obj.position.x=THREE.MathUtils.damp(r.obj.position.x,r.x,8,dt);r.obj.position.z=THREE.MathUtils.damp(r.obj.position.z,r.z,8,dt);r.obj.position.y=Math.sin(now*.003+r.x)*.04}
 if(active.has("trail") && move.lengthSq()>0 && Math.random()<.7)addTrailBit();
 for(let i=trailBits.length-1;i>=0;i--){const b=trailBits[i];b.life-=dt*1.25;b.mesh.material.opacity=Math.max(0,b.life);b.mesh.scale.setScalar(Math.max(.05,b.life));if(b.life<=0){scene.remove(b.mesh);b.mesh.geometry.dispose();b.mesh.material.dispose();trailBits.splice(i,1)}}
 if(now-sendAt>100){broadcast();sendAt=now}
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
renderer.domElement.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")camAngle+=.08});
window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
applyProfile();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
