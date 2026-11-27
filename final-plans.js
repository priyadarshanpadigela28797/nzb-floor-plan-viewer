(function(root){
  'use strict';
  const base=typeof module!=='undefined'&&module.exports?require('./model.js'):root;
  function label(n){let feet=Math.floor(n),inches=Math.round((n-feet)*120)/10;if(inches===12){feet++;inches=0;}return feet+'′'+(inches?inches+'″':'');}
  function makeFinal(id){
    const p=structuredClone(base.PLANS[id===1?4:5]);
    const bed=18,bedDepth=12+3.8/12,hallDepth=id===1?20+8.4/12:16+5.4/12,hallEnd=bed+hallDepth;
    const depth=id===1?bed+bedDepth+0.5+8:hallEnd+0.5+4.25,kz=depth-8,kw=id===1?7+1/12:7+1.5/12,pw=3.5,px=7.5,pd=id===1?4+7.5/12:5+1/12,pz=depth-pd;
    const delta=depth-p.depth;
    p.id=id;p.title='Final Plan '+id;p.source='assets/final-plan'+id+'.png';p.sourceLabel='Final '+id+' / '+id+'a · matching room schedules; cropped source preview';p.finalPlan=true;p.depth=depth;
    p.rooms=[];p.walls=[];p.openings=[];p.additions=[];p.clearances=[];p.unresolved=[];p.columns=[];
    const room=(id,name,x,z,width,depth,color,note)=>p.rooms.push({id,name,x,z,width,depth,color,note,dimensionLabel:label(width)+' × '+label(depth)});
    room('theatre','Home theatre',0,0,21.5,13,0xaab8c5,'Printed 21′6″ × 13′. South-wall screen retained by request; north-wall window and balcony door follow source markings. Central door opens to the toilet passage.');
    room('toilet1','Toilet 1',0,13.5,7+7/12,4,0xa8c6c8,'South exterior ventilator marked V. Door opens eastward on the plan into the central passage, not the bedroom.');
    room('toilet2','Toilet 2',14.625,13.5,6+10.5/12,4,0xa8c6c8,'North exterior ventilator marked V. This revised toilet touches the outside wall; no internal shaft is needed in this concept.');
    room('bedroom','Bedroom',0,bed,11,bedDepth,0xd1bca3,'Printed decimal-inch dimension retained. South window, proposed wardrobe and east-wall TV. Door opens to hall near the kitchen side.');
    room('hall','Hall',11.375,bed,10+1.5/12,hallDepth,0xd9d4c8,id===1?'Long hall with front entrance and north balcony access. Printed 20′8.4″ length retained.':'Shorter 16′5.4″ hall with entrance opening onto the labeled sit-out.');
    room('kitchen','Kitchen',0,kz,kw,8,0xc3cbb9,'Printed kitchen width retained, including the half-inch difference between options. South window above proposed cabinetry.');
    room('pooja','Pooja',px,pz,pw,pd,0xe2d2b3,'Separate pooja room with passage-side door on the west/top wall. Proposed shallow storage avoids that door.');
    if(id===2)room('sitout','Sit-out',11.6875,hallEnd+0.5,9.5,4.25,0xc7c8b7,'Printed 9′6″ × 4′3″ sit-out. Centered in the front-right bay; unlabeled side margins and column sections need site confirmation.');
    const wall=(id,axis,x,z,length,thickness=0.5,exterior=false)=>p.walls.push({id,axis,x,z,length,thickness,exterior});
    const facade=id===1?depth:hallEnd+0.5;
    wall('south','z',-0.375,-0.75,depth+1.5,0.75,true);wall('north','z',21.875,-0.75,facade+0.75,0.75,true);
    wall('west','x',0,-0.375,21.5,0.75,true);wall('east','x',0,depth+0.375,id===1?21.5:11.375,0.75,true);
    if(id===2)wall('hall-front','x',11.375,hallEnd+0.25,10.875,0.5,true);
    wall('theatre-bottom','x',0,13.25,21.5);
    wall('wc1-side','z',7+7/12+0.25,13.5,4);wall('wc2-side','z',14.375,13.5,4);
    wall('wc1-bottom','x',0,17.75,11);wall('wc2-bottom','x',14.125,17.75,7.375);
    wall('bed-side','z',11.1875,18,bedDepth,0.375);wall('bed-bottom','x',0,18+bedDepth+0.25,11);
    const divider=px-kw;wall('kitchen-side','z',kw+divider/2,kz,8,divider);
    wall('pooja-top','x',px,pz-0.25,pw);wall('pooja-side','z',11.1875,kz,8,0.375);
    const open=(id,wallId,roomId,offset,width,kind='door',sill=0,height=7)=>p.openings.push({id,wallId,roomId,offset,width,kind,sill,height,status:kind==='door'?'source-position-provisional-size':'source-marking-provisional-size'});
    open('entry',id===1?'east':'hall-front','hall',id===1?13:1.625,3);
    open('theatre-entry','theatre-bottom','theatre',10.25,3);
    open('theatre-balcony','north','theatre',10,3);
    open('toilet1-door','wc1-side','toilet1',1,2.25);open('toilet2-door','wc2-side','toilet2',1,2.25);
    open('bed-door','bed-side','bedroom',9.25,2.75);
    open('lobby-door','pooja-side','kitchen',0.15,2.5);open('kitchen-door','kitchen-side','kitchen',0.15,2.5);
    open('pooja-door','pooja-top','pooja',0.5,2.25);
    if(id===1)open('hall-balcony','north','hall',depth-2.75,2.75);
    open('bed-window','south','bedroom',bed+2,4,'window',3,4);
    open('kitchen-window','south','kitchen',kz+4,3,'window',3.5,3.5);
    open('hall-window1','north','hall',bed+4,4,'window',3,4);
    open('hall-window2','north','hall',bed+10,3,'window',3,4);
    open('theatre-window','north','theatre',3.5,4,'window',4,3);
    open('toilet1-vent','south','toilet1',15,1.5,'ventilator',8,1.5);
    open('toilet2-vent','north','toilet2',15,1.5,'ventilator',8,1.5);
    const add=(id,roomId,x,z,width,depth,height,name)=>p.additions.push({id,roomId,x,z,width,depth,height,name,type:'cupboard',status:'proposed'});
    add('theatre-storage','theatre',0.15,3.5,1.5,6,2.5,'Theatre console · south-wall screen');
    add('bed-wardrobe','bedroom',0.15,bed+7,2,5,7.5,'Bedroom wardrobe · south wall, beyond window');
    add('hall-console','hall',14.8,bed+0.25,5,1.3,2.5,'Hall TV unit · west side, passage kept open');
    add('kitchen-base','kitchen',0.15,kz+0.15,2,7.7,3,'Kitchen cabinets · south wall');
    add('pooja-storage','pooja',px+0.15,depth-0.8,3.2,0.65,2.5,'Pooja storage · east wall, door kept clear');
    p.clearances=[{id:'bed-door',x:8.5,z:bed+9,width:5.5,depth:3.3},{id:'wc1-door',x:5.6,z:14.25,width:4.7,depth:2.75},{id:'wc2-door',x:12,z:14.25,width:4.7,depth:2.75},{id:'theatre-entry',x:10,z:10,width:3.5,depth:10},{id:'hall-entry',x:12.75,z:(id===1?depth:hallEnd)-3,width:3.5,depth:4},{id:'kitchen-access',x:4.5,z:kz,width:9.5,depth:2.75},{id:'pooja-access',x:7.75,z:pz-2,width:2.75,depth:3}];
    p.unresolved=[{x:8.083333333333334,z:13.5,width:6.041666666666666,depth:4.5,name:'Central passage · width reconstructed'}];
    if(kz>bed+bedDepth+0.5)p.unresolved.push({x:0,z:bed+bedDepth+0.5,width:11,depth:kz-bed-bedDepth-0.5,name:'Alignment strip · not separately dimensioned'});
    for(const b of p.balconies){if(b.id==='north')b.depth=depth+1.5;if(b.id==='front')b.z=depth+0.75;}
    p.balconies=p.balconies.filter(b=>b.id!=='hall-balcony');
    if(id===2)p.balconies.push({id:'sitout-deck',x:11.375,z:hallEnd+0.5,width:10.875,depth:depth+0.75-hallEnd-0.5,name:'Sit-out deck and edge margins'});
    for(const step of p.stairs.steps)step.z+=delta;p.stairs.landing.z+=delta;
    if(id===2)for(const x of [11.1875,21.875])p.columns.push({id:'sitout-pillar-'+x,x:x-0.375,z:depth-0.125,width:0.75,depth:1,height:p.height,status:'provisional-section'});
    p.assumptions=[
      'Final '+id+' and '+id+'a have matching room schedules. The a sheet adds overall plot dimension lines; both represent one layout.',
      'Printed decimal-inch room dimensions are retained without rounding to whole inches. Overall wall alignment is reconstructed, not surveyed.',
      'Exterior walls: 9″ assumed. Internal walls vary from 3¾″ to 6″ to reconcile printed widths. Confirm construction thicknesses.',
      'Door and window positions follow the source markings; opening widths, heights, swings and exact offsets remain provisional.',
      'Both toilets now touch exterior side walls and have V-marked ventilation. No invented internal ventilation shaft is used.',
      'Theatre screen remains on the south wall by user request. Cabinets, TV units and furniture are illustrative additions.',
      'Inherited exterior assumptions: north balcony 4′6″, west balcony 3′, front strip 7′. The south setback is not treated as an approved upper balcony.',
      'Confirmed floor rise: 11′. Assumed wall height: 10′6″ below a 6″ slab. Existing columns and load paths need site verification.',
      'Inherited returning stairs: two nominal 3′ flights, 22 rises of 6″, ten 10″ treads per flight and a south turning landing. Not a construction stair design.',
      'The overall 23′ width shown on the a sheets agrees with 21′6″ plus two assumed 9″ exterior walls. Other plot/setback dimensions do not fix every room alignment.',
      'Amber strips mark reconstructed circulation or dimensional mismatch. No printed room is stretched to fill them.',
      'Public source previews exclude the drawing title blocks. North is right and east is down, as in the source compass.',
      'Concept only. Structural support, setbacks, permits, safety glazing, stair clearances and ventilation need professional checks.'
    ];
    return p;
  }
  const FINAL_PLANS={1:makeFinal(1),2:makeFinal(2)};
  if(typeof module!=='undefined'&&module.exports)module.exports={FINAL_PLANS};else Object.assign(root.PLANS,FINAL_PLANS);
})(typeof globalThis!=='undefined'?globalThis:this);
