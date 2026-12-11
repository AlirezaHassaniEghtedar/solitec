import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
type Point = [number, number];
const metal = (
  color: T.ColorRepresentation,
  roughness = 0.37,
  metalness = 0.71,
) => new T.MeshStandardMaterial({ color, roughness, metalness });
function surface(points: Point[], height: number, bevel = 0.012) {
  const shape = new T.Shape();
  points.forEach(([x, z], i) =>
    i ? shape.lineTo(x, -z) : shape.moveTo(x, -z),
  );
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}
function decal(
  text: string,
  sub: string,
  wide: number,
  height: number,
  light = false,
) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = light ? "#eff6ff" : "#becdd7";
  g.save();
  g.font = "bold italic 150px Arial";
  g.translate(20, 8);
  g.scale(Math.min(1.85, 930 / g.measureText(text).width), 1);
  g.fillText(text, 0, 140);
  g.restore();
  g.fillStyle = light ? "#a2d8ff" : "#aab8ca";
  g.font = "bold 55px Consolas, monospace";
  g.fillText(sub, 26, 215, 967);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    toneMapped: false,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(wide, height), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
export function createHardware() {
  const root = new T.Group(),
    lid = new T.Group(),
    fins = new T.Group(),
    pad = new T.Group(),
    board = new T.Group(),
    screws = new T.Group();
  root.name = "SSD-M2-2280";
  board.name = "PCB";
  pad.name = "ThermalPad";
  lid.name = "HeatSink";
  fins.name = "HeatFins";
  screws.name = "Screws";
  root.add(board, pad, lid, fins, screws);
  const pcb = metal("#122b31", 0.59, 0.18),
    edge = metal("#6c7765", 0.68, 0.22),
    nickel = metal("#b4c0ca", 0.27, 0.86),
    chip = metal("#19212a", 0.66, 0.18),
    ink = metal("#a7bcac", 0.7, 0.01),
    rim = metal("#566271", 0.31, 0.82),
    black = metal("#101923", 0.51, 0.61),
    blue = metal("#1675aa", 0.32, 0.65),
    copper = metal("#335547", 0.53, 0.41),
    ceramic = metal("#a88f6a", 0.61, 0.25);
  const gold = new T.MeshPhysicalMaterial({
    color: "#efb54e",
    roughness: 0.24,
    metalness: 0.92,
    clearcoat: 0.22,
    clearcoatRoughness: 0.38,
  });
  const top = new T.MeshPhysicalMaterial({
    color: "#3b434d",
    roughness: 0.4,
    metalness: 0.82,
    clearcoat: 0.1,
    clearcoatRoughness: 0.45,
  });
  const padMat = new T.MeshPhysicalMaterial({
    color: "#8fbfc8",
    roughness: 0.88,
    metalness: 0.02,
    clearcoat: 0.05,
    clearcoatRoughness: 0.7,
  });
  function add(
    group: T.Group,
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }
  function box(
    group: T.Group,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    return add(
      group,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      mat,
      x,
      y,
      z,
    );
  }
  function cylinder(
    group: T.Group,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    return add(group, new T.CylinderGeometry(r, r, h, 24), mat, x, y, z);
  }
  const outline: Point[] = [
    [-4, -1.04],
    [-3.54, -1.04],
    [-3.54, -1.1],
    [3.84, -1.1],
    [4, -0.94],
    [4, -0.25],
  ];
  for (let i = 0; i <= 16; i++) {
    const a = -Math.PI / 2 - (i * Math.PI) / 16;
    outline.push([4 + 0.25 * Math.cos(a), 0.25 * Math.sin(a)]);
  }
  outline.push(
    [4, 0.93],
    [3.84, 1.1],
    [-3.52, 1.1],
    [-3.52, 0.98],
    [-4, 0.98],
    [-4, 0.57],
    [-3.64, 0.57],
    [-3.64, 0.45],
    [-4, 0.45],
  );
  add(board, surface(outline, 0.075, 0.003), pcb, 0, -0.045, 0);
  box(board, edge, 0.1, -0.01, 1.093, 7.23, 0.018, 0.015);
  for (let i = 0; i < 32; i++) {
    const z = -0.99 + i * 0.062;
    if (z > 0.41 && z < 0.63) continue;
    box(board, gold, -3.824, 0.042, z, 0.339, 0.014, 0.045, 0.006);
    box(board, gold, -3.824, -0.05, z, 0.339, 0.011, 0.045);
  }
  const ring = new T.RingGeometry(0.256, 0.374, 32, 1, Math.PI / 2, Math.PI);
  ring.rotateX(-Math.PI / 2);
  add(board, ring, gold, 4, 0.036, 0);
  for (let i = 0; i < 19; i++) {
    const z = -0.9 + i * 0.096;
    const bend = -3.3 + i * 0.011;
    const line = new T.Shape();
    line.moveTo(-3.63, -z);
    line.lineTo(bend, -z);
    line.lineTo(bend + 0.27, -z * 0.7);
    line.lineTo(-2.78, -z * 0.7);
    const points = line.getPoints(5);
    for (let j = 1; j < points.length; j++) {
      const p = points[j - 1],
        q = points[j],
        m = box(
          board,
          copper,
          (p.x + q.x) / 2,
          0.038,
          -(p.y + q.y) / 2,
          p.distanceTo(q),
          0.003,
          0.011,
        );
      m.rotation.y = Math.atan2(q.y - p.y, q.x - p.x);
    }
  }
  for (const [x, z, w, d, title, sub] of [
    [-2.02, 0, 1.03, 1.06, "CTRL", "NVMe  /  CT-04"],
    [-0.35, 0, 1.4, 1.46, "NAND", "3D FLASH  /  A"],
    [1.43, 0, 1.4, 1.46, "NAND", "3D FLASH  /  B"],
  ] as const) {
    box(board, black, x, 0.1, z, w + 0.06, 0.125, d + 0.06, 0.026);
    box(board, chip, x, 0.18, z, w, 0.1, d, 0.035);
    const label = decal(title, sub, w * 0.78, 0.46);
    label.position.set(x, 0.235, z);
    board.add(label);
    for (let i = 0; i < 10; i++)
      for (const sign of [-1, 1])
        box(
          board,
          nickel,
          x - w * 0.42 + i * w * 0.095,
          0.077,
          sign * (d / 2 + 0.028),
          0.045,
          0.034,
          0.068,
        );
  }
  for (let i = 0; i < 53; i++) {
    const x = -3.1 + (i % 25) * 0.266,
      z = i < 25 ? -0.91 : i < 50 ? 0.91 : -0.54;
    const w = i % 3 === 0 ? 0.15 : 0.095;
    box(
      board,
      i % 4 === 0 ? chip : ceramic,
      x,
      0.085,
      z,
      w,
      0.075,
      0.066,
      0.009,
    );
    for (const sign of [-1, 1])
      box(board, nickel, x + sign * w * 0.45, 0.083, z, 0.022, 0.079, 0.074);
  }
  for (let i = 0; i < 19; i++) {
    const x = -3.1 + (i % 12) * 0.52,
      z = i < 12 ? 1 : -1;
    const via = new T.RingGeometry(0.021, 0.036, 10);
    via.rotateX(-Math.PI / 2);
    add(board, via, gold, x, 0.041, z);
  }
  for (let i = 0; i < 10; i++)
    box(
      board,
      ink,
      2.5 + i * 0.044,
      0.041,
      0.39,
      0.018,
      0.006,
      0.28 - 0.018 * (i % 4),
    );
  const padShape: Point[] = [
    [-2.81, -0.81],
    [2.75, -0.81],
    [2.88, -0.68],
    [2.88, 0.72],
    [2.76, 0.84],
    [-2.81, 0.84],
  ];
  add(pad, surface(padShape, 0.073, 0.022), padMat, 0, 0.251, 0);
  const body: Point[] = [
    [-3.43, -0.78],
    [-3.18, -1.024],
    [3.04, -1.024],
    [3.43, -0.68],
    [3.43, 0.74],
    [3.18, 1.025],
    [-3.12, 1.025],
    [-3.43, 0.72],
  ];
  add(lid, surface(body, 0.15, 0.033), black, 0, 0.357, 0);
  add(lid, surface(body, 0.053, 0.019), rim, 0, 0.485, 0);
  add(lid, surface(body, 0.079, 0.021), top, 0, 0.547, 0);
  // The thin top plate stays on the lid. The raised fins are their own group so the
  // story can lift them off the plate and label them separately.
  const flute: Point[] = [
    [-3.31, -0.66],
    [-3.09, -0.921],
    [-0.06, -0.921],
    [-0.87, 0.92],
    [-3.05, 0.92],
    [-3.31, 0.66],
  ];
  add(lid, surface(flute, 0.089, 0.023), top, 0, 0.642, 0);
  for (let i = 0; i < 13; i++) {
    const x = -0.76 + i * 0.249;
    const end = Math.min(x + 0.81, 3.19);
    const fp: Point[] = [
      [x, 0.905],
      [x + 0.125, 0.905],
      [end + 0.12, -0.9],
      [end, -0.9],
    ];
    add(fins, surface(fp, 0.121, 0.016), i % 5 === 0 ? rim : top, 0, 0.63, 0);
  }
  // Map a brushed finish in physical model coordinates so the grain follows the machining.
  const grain = document.createElement("canvas");
  grain.width = 512;
  grain.height = 256;
  const gc = grain.getContext("2d")!;
  gc.fillStyle = "#a4a9b2";
  gc.fillRect(0, 0, 512, 256);
  let seed = 2280;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 3400; i++) {
    const shade = 80 + Math.floor(rand() * 140);
    gc.strokeStyle = "rgba(" + shade + "," + shade + "," + shade + ",0.24)";
    gc.beginPath();
    const x = rand() * 512,
      y = rand() * 256;
    gc.moveTo(x, y);
    gc.lineTo(x + rand() * 95, y);
    gc.stroke();
  }
  const grainTex = new T.CanvasTexture(grain);
  grainTex.wrapS = grainTex.wrapT = T.RepeatWrapping;
  grainTex.repeat.set(0.5, 1.55);
  grainTex.colorSpace = T.SRGBColorSpace;
  top.map = grainTex;
  top.roughness = 0.38;
  top.color.set("#3b434d");
  top.metalness = 0.78;
  const logo = decal("Silotec", "M.2 2280    /    NVMe", 2.45, 0.83, true);
  logo.position.set(-1.9, 0.759, -0.044);
  lid.add(logo);
  for (let i = 0; i < 3; i++) {
    const slash: Point[] = [
      [-2.93 + i * 0.132, 0.66],
      [-2.846 + i * 0.132, 0.66],
      [-2.74 + i * 0.132, 0.43],
      [-2.824 + i * 0.132, 0.43],
    ];
    add(lid, surface(slash, 0.003, 0.001), blue, 0, 0.761, 0);
  }
  box(lid, blue, -0.1, 0.542, 1.042, 5.85, 0.038, 0.022, 0.008);
  box(lid, nickel, -0.1, 0.436, 1.036, 5.9, 0.014, 0.014);
  for (const [x, z] of [
    [-3.08, -0.7],
    [-3.08, 0.7],
    [3.06, -0.64],
    [3.06, 0.65],
  ]) {
    const head = cylinder(screws, black, x, 0.681, z, 0.099, 0.08);
    head.name = "ScrewHead";
    const washer = cylinder(screws, nickel, x, 0.733, z, 0.065, 0.033);
    washer.name = "ScrewWasher";
    const slot = box(screws, chip, x, 0.751, z, 0.079, 0.005, 0.014);
    slot.name = "ScrewSlot";
    slot.rotation.y = 0.62;
  }
  for (const [name, x, y, z] of [
    ["Controller", -2.02, 0.18, 0],
    ["NAND", 0.54, 0.18, 0],
    ["M2Connector", -3.82, 0.042, 0],
    ["GoldContacts", -3.82, 0.02, 0],
  ] as const) {
    const marker = new T.Object3D();
    marker.name = name;
    marker.position.set(x, y, z);
    board.add(marker);
  }
  // Combine static geometry by material per moving part. Named anchors and screws stay separate.
  for (const group of [board, pad, lid, fins]) {
    const buckets = new Map<T.Material, T.BufferGeometry[]>();
    for (const child of [...group.children]) {
      if (!(child instanceof T.Mesh) || child.material.transparent) continue;
      child.updateMatrix();
      const g = child.geometry.index
        ? child.geometry.toNonIndexed()
        : child.geometry.clone();
      g.applyMatrix4(child.matrix);
      if (!buckets.has(child.material)) buckets.set(child.material, []);
      buckets.get(child.material)!.push(g);
      group.remove(child);
      child.geometry.dispose();
    }
    for (const [mat, geos] of buckets) {
      const merged = mergeGeometries(geos);
      const mesh = new T.Mesh(merged, mat);
      mesh.name = group.name;
      group.add(mesh);
      geos.forEach((g) => g.dispose());
    }
  }
  return {
    root,
    board,
    pad,
    lid,
    fins,
    screws,
    dispose() {
      const mats = new Set<T.Material>();
      root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          mats.add(o.material);
        }
      });
      for (const m of mats) {
        if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
        m.dispose();
      }
    },
  };
}
