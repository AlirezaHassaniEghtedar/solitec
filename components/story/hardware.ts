import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
type Point=[number,number];
const metal=(color:T.ColorRepresentation,roughness=.37,metalness=.71)=>new T.MeshStandardMaterial({color,roughness,metalness});
function surface(points:Point[],height:number,bevel=.012){
 const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:8});geo.rotateX(-Math.PI/2);return geo
}
function decal(text:string,sub:string,wide:number,height:number,light=false){
 const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d')!;
 g.clearRect(0,0,c.width,c.height);g.fillStyle=light?'#eff6ff':'#becdd7';g.save();g.font='bold italic 150px Arial';g.translate(20,8);g.scale(Math.min(1.85,930/g.measureText(text).width),1);g.fillText(text,0,140);g.restore();
 g.fillStyle=light?'#a2d8ff':'#aab8ca';g.font='bold 55px Consolas, monospace';g.fillText(sub,26,215,967);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false});const mesh=new T.Mesh(new T.PlaneGeometry(wide,height),material);mesh.rotation.x=-Math.PI/2;return mesh
}
export function createHardware(){
 const root=new T.Group(),lid=new T.Group(),pad=new T.Group(),board=new T.Group();root.add(board,pad,lid);
 const pcb=metal('#122b31',.59,.18),edge=metal('#6c7765',.68,.22),gold=metal('#efb54e',.28,.83),nickel=metal('#b4c0ca',.27,.86),chip=metal('#19212a',.66,.18),ink=metal('#a7bcac',.7,.01),top=metal('#2d3744',.43,.78),rim=metal('#566271',.31,.82),black=metal('#101923',.51,.61),blue=metal('#1675aa',.32,.65),padMat=metal('#90b7c3',.83,.04),copper=metal('#335547',.53,.41),ceramic=metal('#a88f6a',.61,.25);
 function add(group:T.Group,geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number){const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);group.add(mesh);return mesh}
 function box(group:T.Group,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0){return add(group,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),mat,x,y,z)}
 function cylinder(group:T.Group,mat:T.Material,x:number,y:number,z:number,r:number,h:number){return add(group,new T.CylinderGeometry(r,r,h,24),mat,x,y,z)}
 const outline:Point[]=[[-4,-1.04],[-3.54,-1.04],[-3.54,-1.1],[3.84,-1.1],[4,-.94],[4,-.25]];
 for(let i=0;i<=16;i++){const a=-Math.PI/2-i*Math.PI/16;outline.push([4+.25*Math.cos(a),.25*Math.sin(a)])}
 outline.push([4,.93],[3.84,1.1],[-3.52,1.1],[-3.52,.98],[-4,.98],[-4,.57],[-3.64,.57],[-3.64,.45],[-4,.45]);
 add(board,surface(outline,.075,.003),pcb,0,-.045,0);
 box(board,edge,.1,-.01,1.093,7.23,.018,.015);
 for(let i=0;i<32;i++){const z=-.99+i*.062;if(z>.41&&z<.63)continue;box(board,gold,-3.824,.042,z,.339,.014,.045,.006);box(board,gold,-3.824,-.05,z,.339,.011,.045)}
 const ring=new T.RingGeometry(.256,.374,32,1,Math.PI/2,Math.PI);ring.rotateX(-Math.PI/2);add(board,ring,gold,4,.036,0);
 for(let i=0;i<19;i++){const z=-.90+i*.096;const bend=-3.30+i*.011;const line=new T.Shape();line.moveTo(-3.63,-z);line.lineTo(bend,-z);line.lineTo(bend+.27,-z*.7);line.lineTo(-2.78,-z*.7);const points=line.getPoints(5);for(let j=1;j<points.length;j++){const p=points[j-1],q=points[j],m=box(board,copper,(p.x+q.x)/2,.038,-(p.y+q.y)/2,p.distanceTo(q),.003,.011);m.rotation.y=Math.atan2(q.y-p.y,q.x-p.x)}}
 for(const [x,z,w,d,title,sub] of [[-2.02,0,1.03,1.06,'CTRL','NVMe  /  CT-04'],[-.35,0,1.4,1.46,'NAND','3D FLASH  /  A'],[1.43,0,1.4,1.46,'NAND','3D FLASH  /  B']] as const){
 box(board,black,x,.10,z,w+.06,.125,d+.06,.026);box(board,chip,x,.18,z,w,.10,d,.035);const label=decal(title,sub,w*.78,.46);label.position.set(x,.235,z);board.add(label);
 for(let i=0;i<10;i++)for(const sign of [-1,1])box(board,nickel,x-w*.42+i*w*.095,.077,sign*(d/2+.028),.045,.034,.068)
 }
 for(let i=0;i<53;i++){const x=-3.1+(i%25)*.266,z=i<25?-.91:i<50?.91:-.54;const w=i%3===0?.15:.095;box(board,i%4===0?chip:ceramic,x,.085,z,w,.075,.066,.009);for(const sign of [-1,1])box(board,nickel,x+sign*w*.45,.083,z,.022,.079,.074)}
 for(let i=0;i<19;i++){const x=-3.1+(i%12)*.52,z=i<12?1:-1;const via=new T.RingGeometry(.021,.036,10);via.rotateX(-Math.PI/2);add(board,via,gold,x,.041,z)}
 for(let i=0;i<10;i++)box(board,ink,2.5+i*.044,.041,.39,.018,.006,.28-.018*(i%4));
 const padShape:Point[]=[[-2.81,-.81],[2.75,-.81],[2.88,-.68],[2.88,.72],[2.76,.84],[-2.81,.84]];add(pad,surface(padShape,.073,.022),padMat,0,.251,0);
 const body:Point[]=[[-3.43,-.78],[-3.18,-1.024],[3.04,-1.024],[3.43,-.68],[3.43,.74],[3.18,1.025],[-3.12,1.025],[-3.43,.72]];
 add(lid,surface(body,.15,.033),black,0,.357,0);add(lid,surface(body,.053,.019),rim,0,.485,0);add(lid,surface(body,.079,.021),top,0,.547,0);
 // The thin top plate and the separate raised fins share the heat spreader.
 const flute:Point[]=[[-3.31,-.66],[-3.09,-.921],[-.06,-.921],[-.87,.92],[-3.05,.92],[-3.31,.66]];
 add(lid,surface(flute,.089,.023),top,0,.642,0);
 for(let i=0;i<13;i++){const x=-.76+i*.249;const end=Math.min(x+.81,3.19);const fp:Point[]=[[x,.905],[x+.125,.905],[end+.12,-.90],[end,-.90]];add(lid,surface(fp,.121,.016),i%5===0?rim:top,0,.63,0)}
 // Map a brushed finish in physical model coordinates so the grain follows the machining.
 const grain=document.createElement('canvas');grain.width=512;grain.height=256;const gc=grain.getContext('2d')!;gc.fillStyle='#a4a9b2';gc.fillRect(0,0,512,256);let seed=2280;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<3400;i++){const shade=80+Math.floor(rand()*140);gc.strokeStyle='rgba('+shade+','+shade+','+shade+',0.24)';gc.beginPath();const x=rand()*512,y=rand()*256;gc.moveTo(x,y);gc.lineTo(x+rand()*95,y);gc.stroke()}
 const grainTex=new T.CanvasTexture(grain);grainTex.wrapS=grainTex.wrapT=T.RepeatWrapping;grainTex.repeat.set(.5,1.55);grainTex.colorSpace=T.SRGBColorSpace;
 top.map=grainTex;top.roughness=.38;top.color.set('#3b434d');top.metalness=.78;
 const logo=decal('Silotec','M.2 2280    /    NVMe',2.45,.83,true);logo.position.set(-1.90,.759,-.044);lid.add(logo);
 for(let i=0;i<3;i++){const slash:Point[]=[[-2.93+i*.132,.66],[-2.846+i*.132,.66],[-2.74+i*.132,.43],[-2.824+i*.132,.43]];add(lid,surface(slash,.003,.001),blue,0,.761,0)}
 box(lid,blue,-.10,.542,1.042,5.85,.038,.022,.008);box(lid,nickel,-.1,.436,1.036,5.90,.014,.014);
 for(const [x,z] of [[-3.08,-.70],[-3.08,.70],[3.06,-.64],[3.06,.65]]){cylinder(lid,black,x,.681,z,.099,.08);cylinder(lid,nickel,x,.733,z,.065,.033);const slot=box(lid,chip,x,.751,z,.079,.005,.014);slot.rotation.y=.62}
 // Combine static geometry by material per moving part to keep GPU draw calls bounded.
 for(const group of [board,pad,lid]){const buckets=new Map<T.Material,T.BufferGeometry[]>();for(const child of [...group.children]){const m=child as T.Mesh<T.BufferGeometry,T.Material>;if(m.material.transparent)continue;m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);if(!buckets.has(m.material))buckets.set(m.material,[]);buckets.get(m.material)!.push(g);group.remove(m);m.geometry.dispose()}
 for(const [mat,geos] of buckets){const merged=mergeGeometries(geos);group.add(new T.Mesh(merged,mat));geos.forEach(g=>g.dispose())}}
 return {root,board,pad,lid,dispose(){const mats=new Set<T.Material>();root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();mats.add(o.material)}});for(const m of mats){if('map' in m && m.map instanceof T.Texture)m.map.dispose();m.dispose()}}}
}
