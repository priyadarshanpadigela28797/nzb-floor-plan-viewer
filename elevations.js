(function(root){
 'use strict';
 const HEIGHT=21,WIDTH=23;
 function zone(bottom,top,color,label,rough){return {bottom,top,color,label,rough:rough||0.75};}
 function slats(face,x,z,width,height,depth,color,count,axis){return {id:face+'-slats',face,type:'slats',x,z,width,height,depth,color,count,axis};}
 function louvre(face,x,z,width,height,depth,color,count){return {id:face+'-louvre',face,type:'louvre',x,z,width,height,depth,color,count};}
 function bands(face,x,z,width,color,count,gap){return {id:face+'-bands',face,type:'bands',x,z,width,height:0.35,depth:0.09,color,count,gap};}
 function fins(face,x,z,width,color,count,span){return {id:face+'-fins',face,type:'fins',x,z,width,height:0.1,depth:2.2,color,count,span};}
 function glassCorner(face,x,z,width,height){return {id:face+'-glass',face,type:'glass-corner',x,z,width,height,depth:0.12,color:0x9fc9d4};}
 function cove(face,x,z,width,color){return {id:face+'-cove',face,type:'cove',x,z,width,height:0.14,depth:0.16,color};}
 const DESIGNS=[
  {id:'a',name:'Warm Stone & Wood',description:'Ledgestone base, wood-slat first floor, bronze details and a warm LED cove under the balcony.',
   swatches:[{label:'Grey ledgestone',color:0x9a9188},{label:'Wood-look HPL slats',color:0x9c6b41},{label:'Warm render',color:0xe8ded0},{label:'Bronze metalwork',color:0x6e4f31},{label:'LED cove light',color:0xffe2b0}],
   zones:{south:[zone(0,10.5,0x9a9188,'Ledgestone cladding',0.9),zone(10.5,10.75,0xe8ded0,'Floor band'),zone(10.75,21,0xe8ded0,'Warm render')],
          east:[zone(0,10.5,0x9a9188,'Ledgestone piers',0.9),zone(10.5,10.75,0xe8ded0,'Floor band'),zone(10.75,20.8,0x9c6b41,'Wood-slat wall'),zone(20.8,21,0xffe2b0,'LED cove glow',0.4)]},
   elements:[slats('east',11.4,10.9,10.1,9.9,0.06,0x9c6b41,14,'vertical'),cove('east',11.5,10.55,9.9,0xffe2b0),slats('south',0.1,1.5,1.2,7.5,0.06,0x9c6b41,3,'vertical')]},
  {id:'b',name:'Charcoal Metal + Glass',description:'Charcoal metal frame with a full-height glass corner, louvres and a thin white floor band.',
   swatches:[{label:'Charcoal ACP',color:0x3a3f44},{label:'Floating grey box',color:0x565d63},{label:'Clear glazing',color:0x9fc9d4},{label:'White band',color:0xf2f2ee},{label:'Metal louvres',color:0x2c3236}],
   zones:{south:[zone(0,10.5,0x565d63,'Grey base box'),zone(10.5,10.75,0xf2f2ee,'White band'),zone(10.75,21,0x3a3f44,'Charcoal ACP')],
          east:[zone(0,10.5,0x9fc9d4,'Glass corner',0.15),zone(10.5,10.75,0xf2f2ee,'White band'),zone(10.75,21,0x3a3f44,'Charcoal frame')]},
   elements:[glassCorner('east',11.5,0,10,10.4),louvre('east',11.6,11.2,3.2,9.4,0.09,0x2c3236,9),louvre('south',1,11.3,3,9.2,0.09,0x2c3236,8)]},
  {id:'c',name:'Textured White + Stone Bands',description:'Textured white walls with horizontal stone bands, balcony fins and slim dark windows.',
   swatches:[{label:'Textured white',color:0xf0ece2},{label:'Stone band course',color:0x8d857b},{label:'Metal fins',color:0x4c5357},{label:'Dark window frames',color:0x2e363c}],
   zones:{south:[zone(0,10.4,0xf0ece2,'Textured render',0.95),zone(10.4,11,0x8d857b,'Stone band course',0.9),zone(11,21,0xf0ece2,'Textured render',0.95)],
          east:[zone(0,10.4,0xf0ece2,'Textured render',0.95),zone(10.4,11,0x8d857b,'Stone band course',0.9),zone(11,21,0xf0ece2,'Textured render',0.95)]},
   elements:[bands('south',0.2,0.6,9.5,0x8d857b,4,0.9),bands('east',11.4,0.9,10,0x8d857b,4,1.1),fins('east',12,10.9,8.6,0x4c5357,7,0.45)]}
 ];
 function buildFacade(design,box,surface){
  const d=DESIGNS.find(x=>x.id===design);if(!d)return [];
  const built=[];
  for(const face of Object.keys(d.zones))for(const z of d.zones[face]){if(z.top<=z.bottom)continue;built.push(surface(face,z));}
  for(const f of d.elements){
   if(f.type==='slats'){for(let i=0;i<f.count;i++){const off=i*(f.height/f.count);built.push(box(f.x,off,f.z,f.width,f.height/f.count*0.72,f.depth,f.color));}}
   else if(f.type==='louvre'){for(let i=0;i<f.count;i++)built.push(box(f.x+f.width*i/f.count,f.z,f.z===undefined?0:f.z,0.08,f.height,f.depth,f.color));}
   else if(f.type==='bands'){for(let i=0;i<f.count;i++)built.push(box(f.x,f.z+i*(f.height+f.gap),0,f.width,f.height,f.depth,f.color));}
   else if(f.type==='fins'){for(let i=0;i<f.count;i++)built.push(box(f.x+f.width*i/f.count,f.z,0,0.1,f.span,f.depth,f.color));}
   else if(f.type==='glass-corner')built.push(box(f.x,0.2,f.z,f.width,f.height,f.depth,f.color));
   else if(f.type==='cove')built.push(box(f.x,f.z,0,f.width,f.height,f.depth,f.color));
  }
  return built;
 }
 const api={DESIGNS,buildFacade,HEIGHT,WIDTH};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ELEVATIONS=api;
})(typeof globalThis!=='undefined'?globalThis:this);
