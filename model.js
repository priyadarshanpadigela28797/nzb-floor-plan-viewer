(function(root){
  'use strict';
  function dimension(value){const inches=Math.round(value*12);return Math.floor(inches/12)+'′'+(inches%12?inches%12+'″':'');}
  function makePlan(id){
    const t=id===4?13.25:12.75,wc=id===4?3:4,hall=id===4?21.25:17,pooja=id===4?5+7/12:4+10/12;
    const band=t+0.5,bed=band+wc+0.5,kitchen=bed+12.75,depth=kitchen+8.75,pz=depth-pooja;
    const p={id,title:'NZB Model '+id,source:'assets/verified-model'+id+'.png',height:10.5,floorRise:11,width:21.5,depth,north:[1,0,0],east:[0,0,1],rooms:[],walls:[],openings:[],additions:[],clearances:[],balconies:[],columns:[],unresolved:[]};
    function room(id,name,x,z,width,depth,color,note){p.rooms.push({id,name,x,z,width,depth,color,note,dimensionLabel:dimension(width)+' × '+dimension(depth)});}
    room('theatre','Home theatre',0,0,21.5,t,0xaab8c5,'Screen on south wall; both seating rows face south. Low media storage sits below the screen; proposed acoustic glazing moves to the west wall. North balcony access stays clear.');
    room('toilet1','Toilet 1',0,band,6.5,wc,0xa8c6c8,'South exterior ventilator. Door shown toward the bedroom; offsets and fittings need a site check.');
    room('toilet2','Toilet 2',11.25,band,6,wc,0xa8c6c8,'Internal toilet. Mechanical duct route is unconfirmed; no exterior window or shaft is invented.');
    room('bedroom','Bedroom',0,bed,10.75,12.25,0xd1bca3,'South-wall wardrobe, west-facing headboard and east-wall TV. Window avoids the wardrobe.');
    room('hall','Hall',11.25,bed,10.25,hall,0xd9d4c8,'North windows face the balcony. West storage and TV face the seating. Unresolved front circulation is separate from this printed room.');
    room('kitchen','Kitchen',0,kitchen,7+5/12,8.75,0xc3cbb9,'South-side base cabinets and window; cooking exhaust needs a separate route. Access is through the lobby beside pooja.');
    room('pooja','Pooja',7.75,pz,3,pooja,0xe2d2b3,'Separate room, as printed. Shallow west-side storage and an east window. No TV proposed.');
    const wall=(id,axis,x,z,length,thickness=0.5,exterior=false)=>p.walls.push({id,axis,x,z,length,thickness,exterior});
    const hallEnd=bed+hall,facadeEnd=id===5?hallEnd:depth;
    wall('south','z',-0.375,-0.75,depth+1.5,0.75,true);wall('north','z',21.875,-0.75,facadeEnd+1.5,0.75,true);
    wall('west','x',0,-0.375,21.5,0.75,true);wall('east','x',0,depth+0.375,id===5?11.25:21.5,0.75,true);
    if(id===5)wall('hall-front','x',11.25,hallEnd+0.375,11,0.75,true);
    wall('theatre-bottom','x',0,t+0.25,21.5);
    wall('wc1-side','z',6.75,band,wc);wall('wc1-bottom','x',0,bed-0.25,10.75);
    wall('wc2-left','z',11,band,wc);wall('wc2-right','z',17.5,band,wc);wall('wc2-bottom','x',11.25,bed-0.25,10.25);
    wall('bed-side','z',11,bed,12.25);wall('bed-bottom','x',0,kitchen-0.25,10.75);
    wall('kitchen-side','z',7+7/12,kitchen,8.75,1/3);wall('pooja-top','x',7.75,pz-0.25,3);
    wall('pooja-side','z',11,kitchen,8.75);
    function opening(id,wallId,roomId,offset,width,kind='door',sill=0,height=7){p.openings.push({id,wallId,roomId,offset,width,kind,sill,height,status:kind==='door'?'provisional-source-access':'proposed'});}
    opening('entry',id===5?'hall-front':'east','hall',id===5?6.75:18,3);
    opening('theatre-entry','theatre-bottom','theatre',18.25,2.75);
    opening('hall-passage','wc2-bottom','hall',7,2.75);
    opening('theatre-balcony','north','theatre',5.75,3.5);
    opening('toilet1-door','wc1-bottom','toilet1',3.75,2);
    opening('toilet2-door','wc2-right','toilet2',0.5,2);
    opening('bed-door','bed-side','bedroom',9,2.75);
    opening('lobby-door','pooja-side','kitchen',0.25,2.5);
    opening('kitchen-door','kitchen-side','kitchen',0.25,2.5);
    opening('pooja-door','pooja-side','pooja',pz-kitchen+0.5,2.25);
    opening('bed-window','south','bedroom',bed+1.25,4,'window',3,4);
    opening('kitchen-window','south','kitchen',kitchen+3.75,3,'window',3.5,3.5);
    opening('pooja-window','east','pooja',8.25,2,'window',4,3);
    opening('hall-window1','north','hall',bed+2.25,4,'window',3,4);
    opening('hall-window2','north','hall',bed+10.25,4,'window',3,4);
    opening('theatre-window','west','theatre',4,4,'window',4,3);
    opening('toilet1-vent','south','toilet1',band+1,1.5,'ventilator',8,1.5);
    const add=(id,roomId,x,z,width,depth,height,name)=>p.additions.push({id,roomId,x,z,width,depth,height,name,type:'cupboard',status:'proposed'});
    add('theatre-storage','theatre',0.15,t/2-3,1.5,6,2.5,'Theatre media console · below south-wall screen');
    add('bed-wardrobe','bedroom',0.15,bed+6,2,5.75,7.5,'Bedroom wardrobe · south wall');
    add('hall-console','hall',12,bed+0.2,5,1.4,2.5,'Hall TV console · west wall');
    add('kitchen-base','kitchen',0.15,kitchen+0.25,2,7.75,3,'Kitchen cabinets · south wall');
    add('pooja-storage','pooja',7.85,pz+0.1,2.8,0.7,2.5,'Pooja storage · west wall');
    p.clearances=[{id:'bed-door',x:8.25,z:bed+8.75,width:6,depth:3.5},{id:'wc1-door',x:3.5,z:band+wc-1,width:2.5,depth:4},{id:'hall-entry',x:17.75,z:facadeEnd-3,width:3.5,depth:4},{id:'kitchen-access',x:4.5,z:kitchen,width:9.5,depth:3},{id:'theatre-entry',x:18,z:t-3,width:3.5,depth:7}];
    p.unresolved=[{x:7,z:band,width:3.75,depth:wc,name:'Toilet-band alignment unresolved'}];
    if(id===4)p.unresolved.push({x:11.25,z:bed+hall,width:10.25,depth:depth-bed-hall,name:'Front circulation · extent unresolved'});
    const turnX=-0.75,flightX=turnX+3,run=10*10/12,topX=flightX+run,stairZ=depth+0.75;
    p.balconies=[{id:'west',x:-0.75,z:-3.75,width:27.5,depth:3,name:'West balcony · 3′'},{id:'north',x:22.25,z:-0.75,width:4.5,depth:depth+1.5,name:'North balcony · 4′6″'},{id:'front',x:topX,z:stairZ,width:26.75-topX,depth:7,name:'Front landing / balcony · proposed'}];
    if(id===5){
      p.columns.push({id:'front-right-pillar',x:21.375,z:depth-0.125,width:1,depth:1,height:p.height,status:'reference-position-provisional-section',name:'Front-right balcony pillar · ground-floor alignment; 12″ square assumed'});
      p.balconies.push({id:'hall-balcony',x:11.25,z:hallEnd+0.75,width:11,depth:depth-hallEnd,name:'Model 5 enlarged front balcony · 4′6″ extension'});
      p.rooms.find(r=>r.id==='hall').note='17′ hall ends at its own front wall. The recessed entrance opens onto the larger front balcony, continuous with the north balcony and stair landing.';
    }
    p.stairs={width:3,totalWidth:6,risers:22,rise:0.5,tread:10/12,layout:'U-shaped return: lower flight toward south, upper flight south-to-north',landing:{x:turnX,z:stairZ,y:-5.5,width:3,depth:6},landingX:topX,steps:[
      ...Array.from({length:10},(_,i)=>({flight:'lower',x:topX-(i+1)*10/12,z:stairZ+3,y:-11+(i+1)*0.5,run:10/12})),
      ...Array.from({length:10},(_,i)=>({flight:'upper',x:flightX+i*10/12,z:stairZ,y:-5.5+(i+1)*0.5,run:10/12}))
    ]};
    p.assumptions=[
      'Printed room dimensions are exact in this model; wall alignments, passages and the overall footprint remain a reconstruction.',
      'Amber floor patches flag unresolved dimensions. Toilet-band partitions differ from the raster to retain printed toilet widths.',
      'Floor-to-floor rise: 11′ confirmed. Wall height: 10′6″ and slab thickness: 6″ assumed. Exterior walls: 9″; partitions: 6″ except the kitchen/pooja divider.',
      'Confirmed U-shaped staircase: two nominal 3′ flights within a nominal 6′ stair zone. Allow extra space for rails and separation to retain clear widths.',
      'Lower flight rises toward south to a 3′ turning landing; upper flight returns south-to-north to the front balcony. Exact placement needs a site check.',
      'Provisional steps: 11 rises per flight at 6″, 10 treads per flight at 10″. Total rise: 11′. Landings, headroom and support need professional verification.',
      'The 7′ front strip is an assumption from the ground-floor reference. Only the landing has an upper slab; the stairwell stays open.',
      'North balcony: 4′6″. West balcony: 3′. These are clear conceptual widths; rail edges, structural support, setbacks and permissions need verification.',
      'Door widths, positions and swings are estimates. Balcony access uses the theatre north opening and hall front entrance.',
      'Windows, storage, TV units and furniture are proposals. Toilet 2 needs a confirmed mechanical duct; no exterior window is invented.',
      'Vastu preferences favor south/west storage where practical. They do not override the source layout, access or ventilation safety.',
      'The attached ground-floor image supplies exterior context only. This model does not reconstruct the lower storey.'
    ];
    if(id===5)p.assumptions.push('Model 5: front wall and entrance are recessed to the 17′ hall boundary. The 4′6″ balcony extension is derived from room dimensions and assumed walls, not a separately printed balcony measurement.');
    if(id===5)p.assumptions.push('Balcony pillar follows the ground-floor front-right column line near the main-door area. Its 12″ × 12″ section and 10′6″ visible height are provisional; this is not a structural design.');
    return p;
  }
  function wallParts(wall,openings,height){
    const holes=openings.filter(o=>o.wallId===wall.id).sort((a,b)=>a.offset-b.offset),parts=[];let cursor=0;
    function add(start,length,bottom,h){if(length>0.0001&&h>0.0001)parts.push({start,length,bottom,height:h});}
    for(const o of holes){add(cursor,o.offset-cursor,0,height);add(o.offset,o.width,0,Math.min(height,o.sill));add(o.offset,o.width,o.sill+o.height,height-o.sill-o.height);cursor=o.offset+o.width;}
    add(cursor,wall.length-cursor,0,height);return parts;
  }
  function validatePlan(p){
    const errors=[];
    for(const r of p.rooms)if(!(r.width>0&&r.depth>0))errors.push('Invalid dimensions: '+r.id);
    for(const o of p.openings){const w=p.walls.find(w=>w.id===o.wallId);if(!w||o.offset<0||o.width<=0||o.offset+o.width>w.length+1e-6||o.sill<0||o.sill+o.height>p.height)errors.push('Invalid opening: '+o.id);}
    for(const w of p.walls){const holes=p.openings.filter(o=>o.wallId===w.id).sort((a,b)=>a.offset-b.offset);for(let i=1;i<holes.length;i++)if(holes[i].offset<holes[i-1].offset+holes[i-1].width)errors.push('Overlapping openings: '+w.id);}
    return errors;
  }
  function makeGlassPlan(){
    const p=makePlan(4);p.id=6;p.title='NZB Model 6';p.baseModel=4;
    const hall=p.rooms.find(r=>r.id==='hall'),kitchen=p.rooms.find(r=>r.id==='kitchen'),back=kitchen.z;
    hall.depth=back-0.5-hall.z;hall.dimensionLabel=dimension(hall.width)+' × '+dimension(hall.depth)+' (revised)';
    hall.note='Model 6 revision: solid entrance wall moves back to the second pillar row. Hall size is proposed, not the Model 4 printed size.';
    p.rooms.push({id:'glass-lounge',name:'Glass sitting bay',x:11.25,z:back,width:10.25,depth:8.75,color:0xd9c7aa,dimensionLabel:'10′3″ × 8′9″ (proposed)',note:'Front-right bay between middle/right pillars and first/second rows. Front and north glazing, solid west entrance wall and existing south partition. Outer balconies stay open.'});
    p.walls.find(w=>w.id==='east').length=11.25;
    p.walls.find(w=>w.id==='north').length=back+0.75;
    p.walls.push({id:'lounge-hall',axis:'x',x:11.25,z:back-0.25,length:10.25,thickness:0.5});
    const entry=p.openings.find(o=>o.id==='entry');entry.wallId='lounge-hall';entry.offset=6.75;
    const win=p.openings.find(o=>o.id==='hall-window2');win.offset=hall.z+7.25;win.width=3;
    p.clearances.find(c=>c.id==='hall-entry').z=back-3.5;
    p.clearances.push({id:'glass-front-door',x:11.75,z:p.depth-3,width:3.5,depth:4},{id:'glass-north-door',x:18.25,z:back+3.75,width:4,depth:3.5});
    p.unresolved=p.unresolved.filter(u=>!u.name.startsWith('Front circulation'));
    p.glazing=[{id:'glass-front',roomId:'glass-lounge',axis:'x',x:11.5,z:p.depth+0.375,length:9.875,height:p.height,door:{offset:0.5,width:3,height:7.5}},{id:'glass-north',roomId:'glass-lounge',axis:'z',x:21.875,z:back+0.25,length:8.125,height:p.height,door:{offset:3.75,width:3,height:7.5}}];
    for(const [row,z] of [['front',p.depth+0.375],['second',back-0.25]])for(const [side,x] of [['middle',11],['right',21.875]])p.columns.push({id:row+'-'+side,x:x-0.5,z:z-0.5,width:1,depth:1,height:p.height,status:'reference-position-provisional-section'});
    p.assumptions[0]='Model 6 is an approved design variant of Model 4, not a separate source PDF. The hall and glass bay dimensions are proposed; other room sizes retain Model 4 labels.';
    p.assumptions.push('Second pillar row is reconstructed at the kitchen-front partition. Bay clear size: 10′3″ × 8′9″; revised hall: 10′3″ × 12′3″. Confirm pillar grid on site.');
    p.assumptions.push('Glass enclosure uses framed front/north panels, upper transoms and two 3′ door openings shown open. The south kitchen/pooja wall and west main-door wall remain solid.');
    p.assumptions.push('Roof omitted for interior viewing. A weatherproof enclosure needs designed roofing, safety glass, ventilation, drainage and verified structural support. Pillar sections are 12″ square placeholders.');
    return p;
  }
  function makeModel7(){
    const p=makePlan(5);p.id=7;p.title='NZB Model 7';p.baseModel=5;
    const balcony=p.balconies.find(b=>b.id==='hall-balcony'),back=balcony.z;
    p.rooms.push({id:'glass-lounge',name:'Glass balcony bay',x:11.25,z:back,width:10.25,depth:p.depth-back,color:0xd9c7aa,dimensionLabel:dimension(10.25)+' × '+dimension(p.depth-back)+' (proposed)',note:'Model 5 front balcony enclosed with Model 6-style framed glass and transoms. Existing hall and recessed entrance stay unchanged. Front and north doors are shown open; outer balconies remain open.'});
    p.glazing=[{id:'glass-front',roomId:'glass-lounge',axis:'x',x:11.5,z:p.depth+0.375,length:9.875,height:p.height,door:{offset:0.5,width:3,height:7.5}},{id:'glass-north',roomId:'glass-lounge',axis:'z',x:21.875,z:back+0.125,length:p.depth-back-0.25,height:p.height,door:{offset:0.25,width:3,height:7.5}}];
    for(const [id,x,z] of [['front-middle',11,p.depth+0.375],['rear-middle',11,back-0.375],['rear-right',21.875,back-0.375]])p.columns.push({id,x:x-0.5,z:z-0.5,width:1,depth:1,height:p.height,status:'reference-position-provisional-section'});
    p.clearances.push({id:'glass-front-door',x:11.75,z:back,width:3.5,depth:balcony.depth+1},{id:'glass-north-door',x:18.25,z:back,width:4,depth:balcony.depth});
    p.assumptions[0]='Model 7 is a glass-enclosed balcony variant of Model 5, not a separate source PDF. All original Model 5 room sizes and the recessed entrance remain unchanged.';
    p.assumptions.push('Model 7 uses Model 6-style framed front/north glazing, upper transoms and two 3′ door openings shown open. The north and west outer balconies remain open.');
    p.assumptions.push('Glass bay floor zone: 10′3″ × 3′9″ within the reconstructed front balcony. This is a proposed zone, not a surveyed clear dimension between frames or pillars.');
    p.assumptions.push('Pillars and glazing positions are provisional; 12″ square column sections are placeholders. Roof omitted for viewing. Safety glass, roofing, ventilation, drainage and structural support need professional design.');
    return p;
  }
  const api={PLANS:{4:makePlan(4),5:makePlan(5),6:makeGlassPlan(),7:makeModel7()},wallParts,validatePlan,dimension};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else Object.assign(root,api);
})(typeof globalThis!=='undefined'?globalThis:this);
