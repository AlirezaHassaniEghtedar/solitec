"use client";
/* eslint-disable react-hooks/immutability -- R3F owns these imperative Three.js objects. The demand loop mutates their transforms without React renders. */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createHardware } from "./hardware";
import { ease, handWeight, type Motion } from "./motion";
type Props = {
  motion: React.RefObject<Motion>;
  onReady: () => void;
  onFailure: () => void;
  anchors: React.RefObject<HTMLDivElement | null>;
};
function Assembly({ motion, onReady, onFailure, anchors }: Props) {
  const model = useMemo(() => createHardware(), []);
  const { gl, scene, invalidate } = useThree();
  const ready = useRef(false);
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = generator.fromScene(room, 0.025);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.77;
    room.dispose();
    generator.dispose();
    const state = motion.current;
    state.draw = () => {
      if (state.visible && !document.hidden) invalidate();
    };
    state.draw();
    const lost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", lost);
      state.draw = undefined;
      scene.environment = null;
      env.dispose();
      model.dispose();
    };
  }, [gl, invalidate, model, motion, onFailure, scene]);
  useFrame(({ camera, size }) => {
    const s = motion.current,
      p = s.p;
    const open = ease(0.15, 0.402, p) * (1 - ease(0.65, 0.89, p)),
      pad = ease(0.22, 0.41, p) * (1 - ease(0.64, 0.82, p));
    const screw = ease(0.08, 0.2, p) * (1 - ease(0.64, 0.86, p));
    const rotate = ease(0, 0.4, p);
    const finish = ease(0.66, 0.88, p);
    const hand = handWeight(s);
    model.lid.position.set(0.28 * open, 1.7 * open, -0.3 * open);
    model.fins.position.set(0.05 * open, 0.6 * open, -0.05 * open);
    model.pad.position.set(0.12 * pad, 0.79 * pad, -0.12 * pad);
    model.board.position.set(0, -0.42 * open, 0.12 * open);
    model.screws.position.copy(model.lid.position);
    model.screws.position.y += 0.29 * screw;
    const az = -0.36 + 0.23 * rotate - 0.19 * finish + s.yaw * hand;
    const elev = 0.57 - 0.24 * open + 0.1 * finish + s.pitch * hand;
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(size.height, 1);
    const span =
      Math.max(9.35 / aspect, 4.1 + 1.42 * open) *
      (1 + (s.zoom - 1) * hand) *
      1.08;
    const distance = 12;
    persp.fov = THREE.MathUtils.radToDeg(2 * Math.atan(span / 2 / distance));
    persp.aspect = aspect;
    const center = 0.19 + 0.66 * open;
    camera.position.set(
      Math.sin(az) * distance * Math.cos(elev),
      center + distance * Math.sin(elev),
      distance * Math.cos(az) * Math.cos(elev),
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(0, center, 0);
    camera.rotateZ(-(aspect < 1.95 ? 0.32 : 0.12) - 0.035 * open);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (anchors.current && p >= 0.15 && p < 0.65) {
      for (const pin of anchors.current.children) {
        const el = pin as HTMLElement;
        const part =
          el.dataset.part === "lid"
            ? model.lid
            : el.dataset.part === "pad"
              ? model.pad
              : el.dataset.part === "fins"
                ? model.fins
                : el.dataset.part === "screws"
                  ? model.screws
                  : model.board;
        const pos = new THREE.Vector3(
          Number(el.dataset.x),
          Number(el.dataset.y),
          Number(el.dataset.z),
        )
          .add(part.position)
          .project(camera);
        el.style.left = (pos.x + 1) * 50 + "%";
        el.style.top = (1 - pos.y) * 50 + "%";
      }
    }
    if (!ready.current) {
      ready.current = true;
      requestAnimationFrame(onReady);
    }
  });
  return (
    <>
      <ambientLight intensity={0.19} />
      <directionalLight position={[1, 5, 6]} intensity={1.6} color="#f5f7ff" />
      <pointLight
        position={[2, 3, -2]}
        intensity={65}
        decay={2}
        color="#6dbaff"
      />
      <pointLight
        position={[-4, 2, 2]}
        intensity={22}
        decay={2}
        color="#dfedff"
      />
      <directionalLight
        position={[-6, 2, -2]}
        intensity={1.1}
        color="#328efc"
      />
      <primitive object={model.root} />
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ fov: 28, near: 0.1, far: 80, position: [2.4, 3.2, 11] }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
        preserveDrawingBuffer: true,
      }}
    >
      <Assembly {...props} />
    </Canvas>
  );
}
