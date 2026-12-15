(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  let plan=PLANS[1],selected='theatre',labels=[],floors=[],facadeMeshes=[];
  const state={model:1,floor:'both',elevation:'none',view:'perspective',theta:0.35,phi:0.65,distance:85,labels:true,cupboards:true,vents:true,furniture:true,full:false,autoFit:true};
  function showSource(show){$('source-panel').hidden=!show;$('source-view').setAttribute('aria-pressed',String(show));}
  $('source-view').onclick=()=>showSource($('source-panel').hidden);$('fallback-source').onclick=()=>showSource(true);
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(e){$('fallback').hidden=false;$('fallback-message').textContent='WebGL could not start. Open this file in Chrome with graphics acceleration enabled.';return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  $('canvas-host').append(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xe5e9ec);
  const camera=new THREE.PerspectiveCamera(36,1,0.1,600),target=new THREE.Vector3();
  scene.add(new THREE.HemisphereLight(0xffffff,0x899aa5,2));
  const sun=new THREE.DirectionalLight(0xfff2d8,3);sun.position.set(-20,60,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-50,right:50,top:60,bottom:-50,near:1,far:150});sun.shadow.normalBias=0.035;scene.add(sun,sun.target);
  const fill=new THREE.DirectionalLight(0xc9dfff,1.3);fill.position.set(45,25,-20);scene.add(fill);
  const groups={};for(const name of ['base','walls','cupboards','vents','furniture','stairs','rails','symbols','glass','ground','facade']){groups[name]=new THREE.Group();scene.add(groups[name]);}
  const materials=new Map();
  const glazingMaterial=new THREE.MeshPhysicalMaterial({color:0xb8dee3,transparent:true,opacity:0.22,roughness:0.12,metalness:0,side:THREE.DoubleSide,depthWrite:false});
  function mat(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:0.75}));return materials.get(color);}
  function box(g,x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x+w/2,y+h/2,z+d/2);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
  function line(g,points,color=0x657d8a){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color}));g.add(l);return l;}
  function beam(g,a,b,width,color){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);const m=new THREE.Mesh(new THREE.CylinderGeometry(width,width,delta.length(),8),mat(color));m.position.copy(av.add(bv).multiplyScalar(0.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());g.add(m);}
  function rail(a,b){beam(groups.rails,[a[0],a[1]+3.5,a[2]],[b[0],b[1]+3.5,b[2]],0.055,0x52636c);const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/0.32);for(let i=0;i<=n;i++){const f=i/n,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,z=a[2]+(b[2]-a[2])*f;beam(groups.rails,[x,y,z],[x,y+3.5,z],0.025,0x8e9ba1);}}
  function sprite(text,x,y,z,width){const c=document.createElement('canvas'),ctx=c.getContext('2d');ctx.font='600 40px Arial';c.width=Math.ceil(ctx.measureText(text).width)+40;c.height=76;ctx.font='600 40px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#284d60';ctx.fillText(text,c.width/2,38);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false}));s.position.set(x,y,z);s.scale.set(width,width*c.height/c.width,1);groups.symbols.add(s);}
  function clearScene(){for(const g of Object.values(groups)){g.traverse(o=>{o.geometry?.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose();}});g.clear();}floors=[];labels=[];$('labels').replaceChildren();}
  function cabinet(a){const g=groups.cupboards;box(g,a.x,0.05,a.z,a.width,a.height,a.depth,0xa77b54);box(g,a.x-0.02,a.height+0.05,a.z-0.02,a.width+0.04,0.08,a.depth+0.04,0xd7b991);const alongZ=a.depth>a.width,n=Math.ceil((alongZ?a.depth:a.width)/1.8);for(let i=0;i<n;i++){if(alongZ){const z=a.z+i*a.depth/n;box(g,a.x+a.width,0.2,z+0.035,0.04,a.height-0.25,a.depth/n-0.07,0xbe956d);box(g,a.x+a.width+0.05,a.height*0.55,z+0.15,0.07,0.35,0.04,0x4c5357);}else{const x=a.x+i*a.width/n;box(g,x+0.035,0.2,a.z+a.depth,a.width/n-0.07,a.height-0.25,0.04,0xbe956d);}}}
  function tv(x,z,w){box(groups.cupboards,x,3,z,w,2.4,0.12,0x202c35);box(groups.cupboards,x+0.08,3.08,z+0.13,w-0.16,2.24,0.02,0x455b70);}
  function furnishings(){
    const g=groups.furniture,r=id=>plan.rooms.find(r=>r.id===id),b=r('bedroom'),h=r('hall'),k=r('kitchen'),t=r('theatre'),p=r('pooja');
    box(g,4.25,0.12,b.z+2.7,4.5,0.8,6.25,0x93755d);box(g,4.25,0.92,b.z+2.7,4.5,0.65,6.25,0xf5f2e9);box(g,4.25,0.1,b.z+2.5,4.5,2.8,0.2,0xa68a71);box(g,4.35,1.58,b.z+5,4.3,0.06,3.8,0x7199aa);
    for(const x of [4.5,6.6])box(g,x,1.58,b.z+3,1.8,0.2,1.25,0xfaf8ef);
    box(groups.cupboards,3.5,0.1,b.z+b.depth-0.8,4,1.8,0.65,0xac855f);tv(3.5,b.z+b.depth-0.15,4);
    const screenZ=(t.depth-10.5)/2;
    box(groups.cupboards,0.1,3,screenZ,0.22,5.9,10.5,0x263645);box(groups.cupboards,0.34,3.2,screenZ+0.2,0.03,5.5,10.1,0xc3d1db);
    box(g,7.5,0.06,0.75,9,0.02,t.depth-1.5,0x8795a7);
    for(const x of (plan.finalPlan?[6,15]:[8,13]))for(const z of [1,4,7,10]){box(g,x,0.1,z,1.9,1,2.3,0x50687c);box(g,x+1.35,1.1,z,0.55,1.5,2.3,0x50687c);box(g,x+0.1,1.12,z+0.15,1.2,0.12,2,0x738a9c);}
    tv(plan.finalPlan?15:12.5,h.z+0.15,4.5);box(g,13.2,0.06,h.z+5,6.8,0.03,7,0xb9b5aa);
    if(plan.id===11){
      box(g,17.5,0.1,h.z+7.5,3.5,1.3,2,0x84998e);box(g,17.5,1.1,h.z+9,3.5,1.2,0.5,0x84998e);
      const bay=r('glass-lounge');box(g,13.8,0.06,bay.z+2.2,5.2,0.025,4.7,0xbcae95);
      box(g,16.75,0.1,bay.z+5.75,4.25,1.3,1.7,0xd7c3a2);box(g,16.75,1.1,bay.z+7.05,4.25,1.4,0.4,0xc0a780);
      box(g,15,0.1,bay.z+3.1,2.4,1.2,2,0x916f51);box(g,14.9,1.3,bay.z+3,2.6,0.1,2.2,0xd5b98c);
    }else{box(g,14,0.1,h.z+10,6,1.3,2,0x84998e);box(g,14,1.1,h.z+11.5,6,1.2,0.5,0x84998e);for(const x of [14.2,16.2,18.2])box(g,x,1.4,h.z+10.1,1.6,0.14,1.4,0xb7c5b9);}
    box(g,15.2,0.1,h.z+7,3.5,1.3,2,0x8f735b);box(g,15.1,1.4,h.z+6.9,3.7,0.12,2.2,0xd8c9af);
    box(g,0.3,3.16,k.z+4.25,1.6,0.07,2,0x637b83);box(g,0.48,3.24,k.z+4.45,1.2,0.06,1.6,0xbacbd0);
    box(g,0.3,3.16,k.z+1,1.6,0.07,1.8,0x303b43);for(const z of [k.z+1.25,k.z+2.1])box(g,0.65,3.24,z,0.8,0.03,0.6,0x778389);
    box(g,p.x+0.35,2.7,plan.finalPlan?p.z+p.depth-0.65:p.z+0.18,2.3,0.15,0.5,0xdac6a0);
    for(const original of plan.rooms.filter(r=>r.id.startsWith('toilet'))){const q=plan.finalPlan&&original.id==='toilet2'?{...original,x:original.x+original.width-3.8}:original;box(g,q.x+0.3,0.1,q.z+0.15,1.2,1.3,1.8,0xf6f5ef);box(g,q.x+0.3,1.4,q.z+0.15,1.2,0.7,0.4,0xf6f5ef);box(g,q.x+2,1.8,q.z+0.1,1.3,0.35,1,0xf6f5ef);}
  }
  function windows(){for(const o of plan.openings.filter(o=>o.kind!=='door')){const w=plan.walls.find(w=>w.id===o.wallId),ax=w.axis==='x',x=w.x+(ax?o.offset:0),z=w.z+(ax?0:o.offset);const g=groups.vents;const pane=box(g,x-(ax?0:0.035),o.sill,z-(ax?0.035:0),ax?o.width:0.07,o.height,ax?0.07:o.width,0x76b8c5);pane.material=mat(0x76b8c5);for(const y of [o.sill,o.sill+o.height-0.08])box(g,x-(ax?0:0.12),y,z-(ax?0.12:0),ax?o.width:0.24,0.08,ax?0.24:o.width,0x355d6a);for(const u of [0,o.width/2,o.width-0.08])box(g,x+(ax?u:-0.12),o.sill,z+(ax?-0.12:u),ax?0.08:0.24,o.height,ax?0.24:0.08,0x355d6a);}}
  function rebuildWalls(){groups.walls.children.forEach(o=>o.geometry?.dispose());groups.walls.clear();const height=state.full?plan.height:2.4;for(const w of plan.walls)for(const part of wallParts(w,plan.openings,height)){box(groups.walls,w.x+(w.axis==='x'?part.start:-w.thickness/2),part.bottom,w.z+(w.axis==='z'?part.start:-w.thickness/2),w.axis==='x'?part.length:w.thickness,part.height,w.axis==='z'?part.length:w.thickness,0xf1eee5);}}
  function glassEnclosure(){
    const g=groups.glass,frame=0x705344;
    for(const w of plan.glazing||[]){
      const ax=w.axis==='x',door=w.door;
      function piece(start,bottom,length,height,glass=false){if(length<=0||height<=0)return;const m=box(g,w.x+(ax?start:-0.05),bottom,w.z+(ax?-0.05:start),ax?length:0.1,height,ax?0.1:length,frame);if(glass){m.material=glazingMaterial;m.castShadow=false;}m.userData.glassWall=w.id;return m;}
      const intervals=[[0,door.offset],[door.offset+door.width,w.length]];
      for(const [a,b] of intervals){const n=Math.max(1,Math.ceil((b-a)/3));for(let i=0;i<n;i++){const left=a+(b-a)*i/n,right=a+(b-a)*(i+1)/n;piece(left+0.07,0.12,right-left-0.14,7.8,true);piece(left,0,0.08,w.height);}}
      piece(0,8.15,w.length,w.height-8.25,true);
      for(const y of [8, w.height-0.1])piece(0,y,w.length,0.1);
      for(const x of [0,door.offset,door.offset+door.width,w.length-0.08])piece(x,0,0.08,w.height);
      piece(door.offset,door.height,door.width,0.1);piece(door.offset+0.08,door.height+0.12,door.width-0.16,0.35,true);
      for(const [a,b] of intervals)piece(a,0,b-a,0.1);
      const x=w.x+(ax?door.offset:0),z=w.z+(ax?0:door.offset);line(g,ax?[[x,0.08,z],[x+door.width,0.08,z]]:[[x,0.08,z],[x,0.08,z+door.width]],0x478996);
    }
  }
  function exterior(){const d=plan.depth;
    for(const c of plan.columns){const mesh=box(groups.base,c.x,0,c.z,c.width,c.height,c.depth,0xd4c9b8);mesh.userData.columnId=c.id;}
    for(const b of plan.balconies){box(groups.base,b.x,-0.5,b.z,b.width,0.5,b.depth,0xc4c7c1);for(let z=b.z+1;z<b.z+b.depth;z+=1)line(groups.base,[[b.x,0.015,z],[b.x+b.width,0.015,z]],0xadb4b5);}
    const s=plan.stairs,l=s.landing,end=s.landingX,start=l.x+l.width,z=l.z;
    rail([-0.65,0,-3.65],[26.65,0,-3.65]);rail([-0.65,0,-3.65],[-0.65,0,-0.75]);rail([26.65,0,-3.65],[26.65,0,d+7.65]);rail([end,0,d+7.65],[26.65,0,d+7.65]);
    rail([end,0,z+3],[end,0,d+7.65]);
    for(const step of s.steps){const mesh=box(groups.stairs,step.x,step.y-0.2,step.z,step.run,0.2,s.width,0xc8c9c4);mesh.userData.flight=step.flight;}
    const landing=box(groups.stairs,l.x,l.y-0.25,l.z,l.width,0.25,l.depth,0xc8c9c4);landing.userData.landing=true;
    for(const edge of [z+3,z+6]){rail([end,-10.5,edge],[start,-5.5,edge]);beam(groups.stairs,[end,-10.75,edge],[start,-5.75,edge],0.12,0x78838a);}
    for(const edge of [z,z+3]){rail([start,-5,edge],[end,0,edge]);beam(groups.stairs,[start,-5.25,edge],[end,-0.25,edge],0.12,0x78838a);}
    rail([l.x,l.y,z],[l.x,l.y,z+6]);rail([l.x,l.y,z],[start,l.y,z]);rail([l.x,l.y,z+6],[start,l.y,z+6]);
    box(groups.base,-2,-11.25,d-0.5,30,0.25,10,0xd4dbdd);
    sprite('N →',29,0,d/2,3);sprite('W · 3′ BALCONY',10,0,-4.8,9);sprite('3′ + 3′ RETURN STAIR',5,-5,d+8.8,11);
  }
  function elevationSurface(face,z){
    const specs={south:{x:0,z:plan.depth+0.42,w:plan.width,alongX:true},east:{x:plan.width+0.42,z:0,w:plan.depth,alongX:false},north:{x:0,z:-0.42,w:plan.width,alongX:true},west:{x:-0.42,z:0,w:plan.depth,alongX:false}};
    const s=specs[face]||specs.south;
    const m=box(groups.facade,s.x,GROUND.level+z.bottom,s.z,s.alongX?s.w:0.12,z.top-z.bottom,s.alongX?0.12:s.w,z.color);m.userData.zone=face;return m;
  }
  function buildElevationFacade(){
    groups.facade.traverse(o=>{o.geometry?.dispose();});groups.facade.clear();facadeMeshes=[];
    const id=state.elevation;if(!id||id==='none')return;
    facadeMeshes=ELEVATIONS.buildFacade(id,(x,y,z,w,h,d,color)=>box(groups.facade,x,y,z,w,h,d,color),(face,z)=>elevationSurface(face,z));
  }
  function buildGround(){
    const g=groups.ground;g.position.y=GROUND.level;
    box(g,-0.75,-0.5,-0.75,23,0.5,GROUND.depth+1.5,0xcac5ba);
    for(const r of GROUND.rooms){box(g,r.x,0,r.z,r.width,0.045,r.depth,r.color);}
    for(const c of GROUND.columns){const m=box(g,c.x,0,c.z,c.width,c.height,c.depth,0xd4c9b8);m.userData.parkingPillar=true;}
    for(const w of GROUND.walls)for(const p of wallParts(w,GROUND.openings,state.full?10.5:2.4))box(g,w.x+(w.axis==='x'?p.start:-w.thickness/2),p.bottom,w.z+(w.axis==='z'?p.start:-w.thickness/2),w.axis==='x'?p.length:w.thickness,p.height,w.axis==='z'?p.length:w.thickness,0xe9e5db);
    for(const o of GROUND.openings.filter(o=>o.kind!=='door')){const w=GROUND.walls.find(w=>w.id===o.wallId),a=w.axis==='x';box(g,w.x+(a?o.offset:-0.07),o.sill,w.z+(a?-0.07:o.offset),a?o.width:0.14,o.height,a?0.14:o.width,0x76b8c5);}
    for(const id of ['bedroom1','bedroom2']){const r=GROUND.rooms.find(r=>r.id===id);box(g,r.x+3,0.1,r.z+2,4.5,0.8,6.25,0x96795f);box(g,r.x+3,0.9,r.z+2,4.5,0.6,6.25,0xf1eee6);box(g,r.x+3,0.1,r.z+1.8,4.5,2.4,0.2,0xa68a71);box(g,r.x+3.1,1.51,r.z+4.3,4.3,0.05,3.8,0x789bac);box(g,r.x+0.2,0.1,r.z+0.2,2,7,3.5,0xb38a62);}
    box(g,1,0.1,24,6,1.3,2,0x84998e);box(g,1,1.1,25.5,6,1.3,0.5,0x84998e);box(g,4,0.1,21,3,1.3,2,0xa78865);
    box(g,15,0.1,18,4,2,1.2,0xa77b54);box(g,15,3,17.8,4,2.3,0.12,0x283b49);
    box(g,0.2,0.1,31,2,3,6,0xb38a62);box(g,8,0.1,37.7,2.5,2.5,0.6,0xd3bd91);
    for(const r of GROUND.rooms.filter(r=>r.id.startsWith('toilet'))){box(g,r.x+0.3,0.1,r.z+0.4,1.2,1.4,1.8,0xf6f5ef);}
  }
  function displayRooms(){return state.floor==='ground'?GROUND.rooms:plan.rooms;}
  function build(){clearScene();box(groups.base,-0.75,-0.5,-0.75,23,0.5,plan.depth+1.5,0xd4cec0);
    for(const [i,r] of plan.rooms.entries()){const m=box(groups.base,r.x,0,r.z,r.width,0.04,r.depth,r.color);m.userData.roomId=r.id;floors.push(m);const step=r.id==='bedroom'?0.75:2;for(let x=r.x+step;x<r.x+r.width;x+=step)line(groups.base,[[x,0.045,r.z],[x,0.045,r.z+r.depth]],0xa9aea8);if(r.id!=='bedroom')for(let z=r.z+2;z<r.z+r.depth;z+=2)line(groups.base,[[r.x,0.045,z],[r.x+r.width,0.045,z]],0xb3b6af);
      const el=document.createElement('div');el.className='room-label';el.textContent=i+1;$('labels').append(el);labels.push({el,room:r,n:i+1,point:new THREE.Vector3(r.x+r.width/2,0.4,r.z+r.depth/2)});
    }
    for(const s of plan.privateSpaces||[])box(groups.base,s.x,0.05,s.z,s.width,0.025,s.depth,0xd1bca3);
    for(const u of plan.unresolved.filter(u=>u.depth>0)){box(groups.base,u.x,0.05,u.z,u.width,0.025,u.depth,0xd9b679);for(let z=u.z+0.3;z<u.z+u.depth;z+=0.7)line(groups.base,[[u.x,0.08,z],[u.x+u.width,0.08,z]],0xa78951);}
    for(const a of plan.additions)cabinet(a);furnishings();windows();exterior();glassEnclosure();rebuildWalls();buildGround();buildElevationFacade();
    for(const o of plan.openings.filter(o=>o.kind==='door')){const w=plan.walls.find(w=>w.id===o.wallId),ax=w.axis==='x',x=w.x+(ax?o.offset:0),z=w.z+(ax?0:o.offset),points=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI/2;points.push(ax?[x+o.width*Math.cos(a),0.09,z-o.width*Math.sin(a)]:[x-o.width*Math.sin(a),0.09,z+o.width*Math.cos(a)]);}line(groups.symbols,points,0x97795d);}
  }
  function selectRoom(id){selected=id;const r=displayRooms().find(r=>r.id===id);if(!r)return;$('room-name').textContent=r.name;$('room-dimensions').textContent=r.dimensionLabel;$('room-note').textContent=r.note||'Ground-floor room from the supplied image. Walls, openings and furnishings are a provisional reconstruction.';document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===id)));}
  function populate(){
    $('source-image').src=plan.source;$('source-caption').textContent=plan.sourceLabel?plan.sourceLabel:plan.baseModel?'Model '+plan.baseModel+' source PDF · Model '+plan.id+' is a proposed variant, not a separate drawing':plan.title+' · source PDF · North right, East down';$('schedule-title').textContent=plan.title+(plan.id===11?' · revised hall and proposed glass bay':plan.id===12?' · existing sit-out with proposed glazing':' · printed room dimensions');$('room-list').replaceChildren();
    displayRooms().forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.dataset.room=r.id;const n=document.createElement('b'),name=document.createElement('span'),size=document.createElement('small');n.textContent=i+1;name.textContent=r.name;size.textContent=r.dimensionLabel;b.append(n,name,size);b.onclick=()=>selectRoom(r.id);$('room-list').append(b);});
    $('ventilation-title').textContent=plan.finalPlan?'Both toilets have exterior vents':'Toilet 2 needs a duct';
    $('ventilation-note').textContent=plan.finalPlan?'The final drawings mark V on both exterior toilet walls. Vent sizes, discharge and site clearance need verification.':'The earlier layout has an internal Toilet 2. Its mechanical duct route remains unconfirmed.';
    $('assumptions').replaceChildren();for(const note of (state.floor==='upper'?plan.assumptions:[...GROUND.assumptions,...plan.assumptions])){const li=document.createElement('li');li.textContent=note;$('assumptions').append(li);}
    $('addition-list').replaceChildren();for(const a of plan.additions){const li=document.createElement('li');li.textContent=a.name;$('addition-list').append(li);}
  }
  function positionCamera(){camera.position.set(target.x+state.distance*Math.sin(state.phi)*Math.sin(state.theta),target.y+state.distance*Math.cos(state.phi),target.z+state.distance*Math.sin(state.phi)*Math.cos(state.theta));camera.lookAt(target);camera.updateMatrixWorld();}
  function bounds(){return {min:[-2,-11.25,-5],max:[31,plan.height,plan.depth+10]};}
  function fitCamera(){if(state.elevation!=='none'&&state.view==='perspective'){state.theta=0.02;state.phi=1.45;}let lo=10,hi=300;const b=bounds();for(let i=0;i<24;i++){state.distance=(lo+hi)/2;positionCamera();let fit=true;for(const x of [b.min[0],b.max[0]])for(const y of [b.min[1],b.max[1]])for(const z of [b.min[2],b.max[2]]){const p=new THREE.Vector3(x,y,z).project(camera);if(Math.abs(p.x)>0.88||Math.abs(p.y)>0.84||p.z>1)fit=false;}if(fit)hi=state.distance;else lo=state.distance;}state.distance=hi;}
  function render(){positionCamera();const upper=state.floor!=='ground';groups.facade.visible=state.elevation!=='none';for(const name of ['base','walls','glass'])groups[name].visible=upper;groups.ground.visible=state.floor!=='upper';groups.cupboards.visible=upper&&state.cupboards;groups.vents.visible=upper&&state.vents;groups.furniture.visible=upper&&state.furniture;renderer.render(scene,camera);const w=$('stage').clientWidth,h=$('stage').clientHeight;for(const l of labels){const p=l.point.clone().project(camera);l.el.hidden=state.floor==='ground'||!state.labels||state.full||p.z>1;l.el.style.left=(p.x+1)*w/2+'px';l.el.style.top=(-p.y+1)*h/2+'px';}$('view-caption').querySelector('strong').textContent=plan.title+' · '+state.floor+' · '+(state.full?'Full walls':state.view==='top'?'Plan view':state.view==='stairs'?'Stairs & balconies':'Furnished cutaway');window.floorPlanViewer.state={...state};}
  function setView(mode){showSource(false);state.view=mode;state.theta=mode==='top'?0:mode==='stairs'?0.85:state.elevation!=='none'?Math.PI/2:0.35;state.phi=mode==='top'?0.001:mode==='stairs'?1.05:state.floor==='both'?1.02:0.65;if(mode==='top')groups.facade.visible=false;state.autoFit=true;target.set(12,state.floor==='ground'?-8:state.floor==='both'?-3:mode==='stairs'?-3:0,plan.depth/2+2);if(mode==='top'){state.full=false;$('full-walls').checked=false;rebuildWalls();}fitCamera();render();}
  function setModel(id){plan=PLANS[id];const errors=validatePlan(plan);if(errors.length)throw Error(errors.join('\n'));state.model=Number(id);state.floor='both';$('floor-select').value='both';$('model-select').value=String(id);window.floorPlanViewer.plan=plan;populate();build();selectRoom(state.floor==='ground'?'bedroom1':'theatre');setView('perspective');updateLegend();}
  function captureImage(){
    const oldSize=renderer.getSize(new THREE.Vector2()),oldAspect=camera.aspect,oldDistance=state.distance,oldRatio=renderer.getPixelRatio();
    const out=document.createElement('canvas');out.width=1600;out.height=1500;const ctx=out.getContext('2d');
    try{renderer.setPixelRatio(1);renderer.setSize(1600,1080,false);camera.aspect=1600/1080;camera.updateProjectionMatrix();fitCamera();positionCamera();renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0);
      if(!state.full&&state.floor!=='ground')for(const l of labels){const p=l.point.clone().project(camera),x=(p.x+1)*800,y=(-p.y+1)*540;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#254b60';ctx.textAlign='center';ctx.font='bold 17px Arial';ctx.fillText(l.n,x,y+6);}
      ctx.fillStyle='#f8fafb';ctx.fillRect(0,1080,1600,420);ctx.fillStyle='#203444';ctx.textAlign='left';ctx.font='bold 30px Arial';ctx.fillText(plan.title+' · '+state.floor+' · '+(state.view==='top'?'Plan':'3D concept'),35,1128);ctx.font='18px Arial';ctx.fillText('11′ floor rise · Two 3′ stair flights · North balcony 4′6″ · West balcony 3′ · North → / East ↓ in plan view',35,1164);
      displayRooms().forEach((r,i)=>{const x=35+(i%2)*780,y=1204+Math.floor(i/2)*38;ctx.font='bold 20px Arial';ctx.fillText((i+1)+'. '+r.name,x,y);ctx.font='20px Arial';ctx.fillText(r.dimensionLabel,x+260,y);});
      ctx.font='18px Arial';ctx.fillStyle='#785c2b';ctx.fillText('AMBER: unresolved alignment. U-shaped stairs: two nominal 3′ flights, south turn, northward upper flight.',35,1388);ctx.fillText(plan.id===11?'PLAN 1 GLASS: hall shortened; front-right bay enclosed. Revised dimensions and glass details are proposals.':plan.id===12?'PLAN 2 GLASS: existing sit-out enclosed; original hall and entrance retained. Glass and roof details are provisional.':'Final PDF room sizes retained. Drawing opening locations preserved; exact sizes, furniture and stair details are provisional.',35,1420);ctx.fillText('Concept only. Structural support, stair headroom, railings and ventilation require local professional verification.',35,1452);return out.toDataURL('image/png');
    }finally{renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false);camera.aspect=oldAspect;camera.updateProjectionMatrix();state.distance=oldDistance;render();}
  }
  window.floorPlanViewer={scene,camera,renderer,groups,state:{...state},plan,setModel,setView,selectRoom,captureImage,bounds};
  $('floor-select').onchange=e=>{state.floor=e.target.value;populate();selectRoom(state.floor==='ground'?'bedroom1':'theatre');setView('perspective');if(state.floor==='ground')$('schedule-title').textContent='Ground floor · common to all upper-floor options';};
  function setElevation(id){state.elevation=id;$('elevation-select').value=id;buildElevationFacade();updateLegend();if(id!=='none'){state.view='perspective';state.floor='both';$('floor-select').value='both';state.theta=0.02;state.phi=1.45;state.autoFit=true;target.set(12,-4,plan.depth/2);}render();}
  function updateLegend(){const list=$('legend-list');list.replaceChildren();if(state.elevation==='none'){$('legend-panel').hidden=true;return;}$('legend-panel').hidden=false;const d=ELEVATIONS.DESIGNS.find(x=>x.id===state.elevation);for(const s of d.swatches){const li=document.createElement('li'),sw=document.createElement('i'),tx=document.createElement('span');sw.className='swatch';sw.style.background='#'+s.color.toString(16).padStart(6,'0');tx.textContent=s.label;li.append(sw,tx);list.append(li);}}
  window.floorPlanViewer.setElevation=setElevation;
  $('elevation-select').onchange=e=>setElevation(e.target.value);
  $('model-select').onchange=e=>setModel(e.target.value);$('reset-view').onclick=()=>{state.full=false;$('full-walls').checked=false;rebuildWalls();setView('perspective');};$('top-view').onclick=()=>setView('top');$('stair-view').onclick=()=>setView('stairs');
  $('save-render').onclick=()=>{const a=document.createElement('a');a.download='nzb-model'+state.model+'-'+state.view+'.png';a.href=captureImage();a.click();};
  function zoom(factor){state.autoFit=false;state.distance=Math.max(15,Math.min(300,state.distance*factor));render();}
  $('zoom-in').onclick=()=>zoom(0.85);$('zoom-out').onclick=()=>zoom(1.15);
  for(const [id,key] of [['show-labels','labels'],['show-cupboards','cupboards'],['show-vents','vents'],['show-furniture','furniture'],['full-walls','full']])$(id).onchange=e=>{state[key]=e.target.checked;if(key==='full'){rebuildWalls();groups.ground.traverse(o=>o.geometry?.dispose());groups.ground.clear();buildGround();if(state.view==='top'&&state.full)setView('perspective');}render();};
  const canvas=renderer.domElement,pointers=new Map();let dragged=false,start=null,pinch=0;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});start={x:e.clientX,y:e.clientY};dragged=false;};
  canvas.onpointermove=e=>{const prev=pointers.get(e.pointerId);if(!prev)return;const dx=e.clientX-prev.x,dy=e.clientY-prev.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>4)dragged=true;if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch&&d)zoom(pinch/d);pinch=d;dragged=true;return;}state.autoFit=false;state.theta-=dx*0.006;state.phi=Math.max(0.04,Math.min(1.4,state.phi+dy*0.006));render();};
  canvas.onpointerup=e=>{if(!dragged&&pointers.size===1){const r=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(floors)[0];if(hit)selectRoom(hit.object.userData.roomId);}pointers.delete(e.pointerId);pinch=0;};canvas.onpointercancel=e=>{pointers.delete(e.pointerId);pinch=0;};
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*0.001));},{passive:false});
  $('stage').onkeydown=e=>{if(e.target!==$('stage'))return;if(e.key==='ArrowLeft')state.theta-=0.12;else if(e.key==='ArrowRight')state.theta+=0.12;else if(e.key==='ArrowUp')state.phi=Math.max(0.04,state.phi-0.1);else if(e.key==='ArrowDown')state.phi=Math.min(1.4,state.phi+0.1);else return;e.preventDefault();state.autoFit=false;render();};
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();$('fallback').hidden=false;$('fallback-message').textContent='Graphics context lost. Reload the page.';});
  function resize(){const w=$('stage').clientWidth,h=$('stage').clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();if(state.autoFit)fitCamera();render();}
  setModel(1);new ResizeObserver(resize).observe($('stage'));resize();window.floorPlanViewer.ready=true;
})();
