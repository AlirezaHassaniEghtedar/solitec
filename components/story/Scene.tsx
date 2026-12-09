'use client';
/* eslint-disable react-hooks/immutability -- R3F owns these imperative Three.js objects. The demand loop mutates their transforms without React renders. */
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {useEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createHardware} from './hardware';
import {ease,handWeight,type Motion} from './motion';
type Props={motion:React.RefObject<Motion>,onReady:()=>void,onFailure:()=>void,anchors:React.RefObject<HTMLDivElement|null>};
function Assembly({motion,onReady,onFailure,anchors}:Props){
 const model=useMemo(()=>createHardware(),[]);const {gl,scene,invalidate}=useThree();const ready=useRef(false);
 useEffect(()=>{const generator=new THREE.PMREMGenerator(gl);const room=new RoomEnvironment();const env=generator.fromScene(room,.025);scene.environment=env.texture;scene.environmentIntensity=.77;room.dispose();generator.dispose();
 const state=motion.current;state.draw=()=>{if(state.visible&&!document.hidden)invalidate()};state.draw();
 const lost=(e:Event)=>{e.preventDefault();onFailure()};gl.domElement.addEventListener('webglcontextlost',lost);
 return ()=>{gl.domElement.removeEventListener('webglcontextlost',lost);state.draw=undefined;scene.environment=null;env.dispose();model.dispose()};},[gl,invalidate,model,motion,onFailure,scene]);
 useFrame(({camera,size})=>{const s=motion.current,p=s.p;
 const open=ease(.15,.402,p)*(1-ease(.65,.89,p)), pad=ease(.22,.41,p)*(1-ease(.64,.82,p));const rotate=ease(0,.4,p);const finish=ease(.66,.88,p);const hand=handWeight(s);
 model.lid.position.set(.28*open,1.70*open,-.30*open);model.pad.position.set(.12*pad,.79*pad,-.12*pad);model.board.position.set(0,-.42*open,.12*open);
 const az=-.36+.23*rotate-.19*finish+s.yaw*hand;const elev=.57-.24*open+.10*finish+s.pitch*hand;
 const ortho=camera as THREE.OrthographicCamera;const aspect=size.width/Math.max(size.height,1);const span=Math.max(9.35/aspect,4.1+1.42*open)*(1+(s.zoom-1)*hand);
 ortho.left=-span*aspect/2;ortho.right=-ortho.left;ortho.top=span/2;ortho.bottom=-ortho.top;ortho.zoom=1;
 const center=.19+.66*open;
 camera.position.set(Math.sin(az)*12*Math.cos(elev),center+12*Math.sin(elev),12*Math.cos(az)*Math.cos(elev));camera.up.set(0,1,0);camera.lookAt(0,center,0);camera.rotateZ(-(aspect<1.95?.32:.12)-.035*open);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(anchors.current){for(const pin of anchors.current.children){const el=pin as HTMLElement;const pos=new THREE.Vector3(Number(el.dataset.x),.235+model.board.position.y,Number(el.dataset.z)+model.board.position.z).project(camera);el.style.left=((pos.x+1)*50)+'%';el.style.top=((1-pos.y)*50)+'%'}}
 if(!ready.current){ready.current=true;requestAnimationFrame(onReady)}
 });return <><ambientLight intensity={.19}/><directionalLight position={[1,5,6]} intensity={1.6} color="#f5f7ff"/><pointLight position={[2,3,-2]} intensity={65} decay={2} color="#6dbaff"/><pointLight position={[-4,2,2]} intensity={22} decay={2} color="#dfedff"/><directionalLight position={[-6,2,-2]} intensity={1.1} color="#328efc"/><primitive object={model.root}/></>
}
export default function Scene(props:Props){return <Canvas orthographic frameloop="demand" dpr={[1,1.65]} camera={{near:.1,far:80}} gl={{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true}}><Assembly {...props}/></Canvas>}
