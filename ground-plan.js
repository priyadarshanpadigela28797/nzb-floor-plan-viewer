(function(root){
 'use strict';
 const GROUND={title:'Ground floor',level:-11,height:10.5,width:21.5,depth:38.75,rooms:[
 {id:'bedroom1',name:'Bedroom 1',x:0,z:0,width:11,depth:13,dimensionLabel:'11′ × 13′',color:0xd1bca3},
 {id:'toilet1',name:'Toilet 1',x:0,z:13.5,width:6,depth:4,dimensionLabel:'6′ × 4′',color:0xa8c6c8},
 {id:'toilet2',name:'Toilet 2',x:15.5,z:0,width:6,depth:4,dimensionLabel:'6′ × 4′',color:0xa8c6c8},
 {id:'bedroom2',name:'Bedroom 2',x:11.5,z:4.5,width:10,depth:11.75,dimensionLabel:'10′ × 11′9″',color:0xc9bca8},
 {id:'hall',name:'Hall',x:0,z:17.5,width:21.5,depth:12,dimensionLabel:'21′6″ × 12′',color:0xd9d4c8},
 {id:'kitchen',name:'Kitchen',x:0,z:30,width:7,depth:8.375,dimensionLabel:'7′ × 8′4½″*',color:0xc3cbb9},
 {id:'pooja',name:'Pooja',x:7.5,z:32.75,width:3.5,depth:6,dimensionLabel:'3′6″ × 6′*',color:0xe2d2b3},
 {id:'sitout',name:'Open parking',x:11,z:30,width:10.5,depth:8.75,dimensionLabel:'10′6″ × 8′9″',color:0xc7c8b7}
 ],columns:[{x:10.875,z:38.75,width:0.75,depth:0.75,height:10.5},{x:21.5,z:38.75,width:0.75,depth:0.75,height:10.5}],walls:[],openings:[],assumptions:[
 'Front-right bay is open parking, as confirmed by the user. No wall or gate is added between its middle/right front pillars. Pillar sections are provisional.',
 'Common ground floor reconstructed from the supplied image; identical beneath all four upper-floor options.',
 '*Kitchen label reads 8′4½″ and pooja reads 3′6″ × 6′; handwritten marks obscure parts. Confirm these two dimensions before construction.',
 'Printed clear room sizes are preserved. Unlabeled corridors, wall thicknesses and offsets are reconstructed; original pillar grid is not surveyed.',
 'Ground level is 11′ below the upper floor. Both floors align to the west/south exterior origin for illustration, not structural coordination.',
 'The source staircase footprint differs from the later confirmed returning stair. The shared exterior stair remains provisional.',
 'Windows, doors and ventilators follow visible source walls. Exact widths, heights, swings and setbacks require a site check.',
 'Furniture and south/west storage are illustrative. No new ground-floor room or upper balcony is inferred from setbacks.'
 ]};
 const w=(id,axis,x,z,length,thickness=0.5)=>GROUND.walls.push({id,axis,x,z,length,thickness});
 w('south','z',-0.375,-0.75,40.25,0.75);w('north','z',21.875,-0.75,40.25,0.75);w('west','x',0,-0.375,21.5,0.75);w('east','x',0,39.125,11.25,0.75);
 w('bed1-side','z',11.25,0,13);w('bed1-bottom','x',0,13.25,11);
 w('wc1-side','z',6.25,13.5,3.75);w('wc1-bottom','x',0,17.25,6.5);
 w('bed2-left','z',11.25,4.5,11.75);w('bed2-bottom','x',11.5,16.5,10);
 w('wc2-left','z',15.25,0,4);w('wc2-bottom','x',11.5,4.25,10);
 w('hall-bottom','x',0,29.75,21.5);w('kitchen-side','z',7.25,30,8.75);
 w('pooja-top','x',7.5,32.5,3.5);w('pooja-side','z',11.25,32.75,6);
 const o=(id,wallId,offset,width,kind='door',sill=0,height=7)=>GROUND.openings.push({id,wallId,offset,width,kind,sill,height});
 o('main-entry','hall-bottom',17.5,3);o('hall-north-entry','north',27.25,2.5);
 o('bed1-door','bed1-bottom',8,2.75);o('bed2-door','bed2-left',8.5,2.75);
 o('wc1-door','wc1-side',0.75,2.25);o('wc2-door','wc2-left',0.75,2.25);
 o('kitchen-entry','hall-bottom',3.75,2.75);o('pooja-entry','pooja-top',0.4,2.5);
 o('bed1-window','south',5,4,'window',3,4);o('bed2-window','north',8,4,'window',3,4);
 o('hall-window-s','south',20,4,'window',3,4);o('hall-window-n','north',20,4,'window',3,4);
 o('kitchen-window','east',2,3,'window',3.5,3.5);o('pooja-window','east',8,2,'window',4,3);
 o('wc1-vent','south',15,1.5,'ventilator',8,1.5);o('wc2-vent','north',2,1.5,'ventilator',8,1.5);
 if(typeof module!=='undefined'&&module.exports)module.exports={GROUND};else root.GROUND=GROUND;
})(typeof globalThis!=='undefined'?globalThis:this);
