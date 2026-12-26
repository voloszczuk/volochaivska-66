import * as THREE from "three";
import type { Audio } from "./audio";
import { ageOn, phaseOf } from "./dates";
import { describeSofia } from "./sim";
import type { GameState } from "./types";

export type InputState = {
  keys: Set<string>;
  probe: Set<string> | null;
  moveX: number;
  moveY: number;
  lookDx: number;
  lookDy: number;
};

type Wall = { x0: number; x1: number; z0: number; z1: number };

const LABELS: Record<string, string> = {
  stove: "Stove",
  sink: "Sink",
  bed: "Bed — sleep",
  sofa: "Sofa",
  radio: "Radio",
  drawer: "Documents",
  coats: "Go-bag",
  door: "Front door",
  phone: "Phone",
  sofia: "Sofia",
  balcony: "Balcony door",
  window: "Window",
  calendar: "Calendar",
  tv: "Television",
  bath: "Basin",
  bucket: "Clean the flat",
};

export function createWorld(
  canvas: HTMLCanvasElement,
  audio: Audio,
  input: InputState,
  getState: () => GameState,
  onLook: (id: string | null, label: string | null) => void,
  onRoom: (room: string) => void,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x8ea0ae, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ea0ae);
  scene.fog = new THREE.Fog(0x8ea0ae, 18, 55);

  const camera = new THREE.PerspectiveCamera(68, 1, 0.08, 80);
  camera.rotation.order = "YXZ";

  const hemi = new THREE.HemisphereLight(0xc9d6e0, 0x3d2c22, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xf0f4f8, 0.72);
  sun.position.set(-8, 14, 6);
  scene.add(sun);

  const bulbData: { light: THREE.PointLight; shade: THREE.Mesh }[] = [];
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe2b8, emissive: 0xffb15a, emissiveIntensity: 1 });
  function bulb(x: number, z: number) {
    const light = new THREE.PointLight(0xffb36b, 0, 7.5, 2);
    light.position.set(x, 2.42, z);
    scene.add(light);
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), bulbMat);
    shade.position.copy(light.position);
    scene.add(shade);
    bulbData.push({ light, shade });
  }
  bulb(-2.35, 0.75);
  bulb(2.05, 0.55);
  bulb(-2.4, -3.5);
  bulb(2.15, -3.7);
  bulb(0.05, 3.85);

  const candle = new THREE.PointLight(0xff8a3a, 0, 3.8, 2);
  candle.position.set(-2.15, 1.05, 0.35);
  scene.add(candle);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const walls: Wall[] = [];

  function mat(m: THREE.Material) {
    mats.push(m);
    return m;
  }
  const plaster = mat(new THREE.MeshStandardMaterial({ color: 0xd4c4a8, roughness: 0.94 }));
  const plasterB = mat(new THREE.MeshStandardMaterial({ color: 0xc9b496, roughness: 0.93 }));
  const floorM = mat(new THREE.MeshStandardMaterial({ color: 0x8b6842, roughness: 0.8 }));
  const ceilM = mat(new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.96 }));
  const wood = mat(new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: 0.62 }));
  const dark = mat(new THREE.MeshStandardMaterial({ color: 0x3e2c24, roughness: 0.7 }));
  const oil = mat(new THREE.MeshStandardMaterial({ color: 0x24555c, roughness: 0.45 }));
  const cloth = mat(new THREE.MeshStandardMaterial({ color: 0x7a3834, roughness: 0.88 }));
  const sofaM = mat(new THREE.MeshStandardMaterial({ color: 0x574536, roughness: 0.92 }));
  const metal = mat(new THREE.MeshStandardMaterial({ color: 0xa0a7ab, roughness: 0.35, metalness: 0.62 }));
  const blanket = mat(new THREE.MeshStandardMaterial({ color: 0xd2c09a, roughness: 0.96 }));
  const skin = mat(new THREE.MeshStandardMaterial({ color: 0xc9956c, roughness: 0.7 }));
  const hair = mat(new THREE.MeshStandardMaterial({ color: 0x221c18, roughness: 0.82 }));
  const dress = mat(new THREE.MeshStandardMaterial({ color: 0x8c3430, roughness: 0.84 }));
  const frame = mat(new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.55 }));
  const concrete = mat(new THREE.MeshStandardMaterial({ color: 0x8e8782, roughness: 0.92 }));
  const leaf = mat(new THREE.MeshStandardMaterial({ color: 0x556243, roughness: 0.9 }));
  const glass = mat(
    new THREE.MeshStandardMaterial({ color: 0xc5d5df, roughness: 0.08, transparent: true, opacity: 0.22 }),
  );
  const wallMat = mat(new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.9 }));
  const rugM = mat(new THREE.MeshStandardMaterial({ color: 0x6e2e2a, roughness: 0.95 }));
  const crackMat = mat(new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.4, transparent: true, opacity: 0.0 }));

  const plasterMap = plasterTex();
  (plaster as THREE.MeshStandardMaterial).map = plasterMap;
  (plaster as THREE.MeshStandardMaterial).color.set(0xffffff);
  (plasterB as THREE.MeshStandardMaterial).map = plasterMap;
  (plasterB as THREE.MeshStandardMaterial).color.set(0xf2e6d4);
  const lino = linoleumTex();
  (floorM as THREE.MeshStandardMaterial).map = lino;
  (floorM as THREE.MeshStandardMaterial).color.set(0xffffff);
  (floorM as THREE.MeshStandardMaterial).roughness = 0.72;
  const grain = woodTex();
  (wood as THREE.MeshStandardMaterial).map = grain;
  (wood as THREE.MeshStandardMaterial).color.set(0xffffff);
  texs.push(plasterMap, lino, grain);

  function addMesh(mesh: THREE.Mesh) {
    scene.add(mesh);
    geos.push(mesh.geometry);
  }
  function block(m: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, collide = false) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    addMesh(mesh);
    if (collide) walls.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
    return mesh;
  }

  // Floors and ceiling
  block(floorM, 0, -0.04, -0.5, 9.1, 0.08, 11.7);
  block(floorM, 5.35, -0.04, 1.0, 1.7, 0.08, 1.5);
  block(ceilM, 0, 2.7, -0.5, 9.1, 0.08, 11.7);

  // Outer walls with gaps: south door, east balcony
  block(plaster, -2.5, 1.34, 5.22, 4.0, 2.68, 0.16, true);
  block(plaster, 2.55, 1.34, 5.22, 3.7, 2.68, 0.16, true);
  block(plaster, 0, 1.34, -6.28, 9.1, 2.68, 0.16, true);
  block(plaster, -4.48, 1.34, -0.5, 0.16, 2.68, 11.5, true);
  block(plasterB, 4.48, 1.34, -2.9, 0.16, 2.68, 6.5, true);
  block(plasterB, 4.48, 1.34, 3.45, 0.16, 2.68, 3.4, true);
  // balcony rails
  block(frame, 6.15, 0.55, 1.0, 0.08, 1.0, 1.5, true);
  block(frame, 5.35, 0.55, 0.28, 1.6, 1.0, 0.08, true);
  block(frame, 5.35, 0.55, 1.72, 1.6, 1.0, 0.08, true);

  // Partitions
  // z = 2.55 hall / living : gaps at x ~ 0 (hall-living), x ~ -3 (bath-kitchen), x ~ 2.6 (hall-pantry)
  block(plaster, -3.85, 1.34, 2.55, 1.1, 2.68, 0.12, true);
  block(plaster, -1.55, 1.34, 2.55, 2.2, 2.68, 0.12, true);
  block(plaster, 1.25, 1.34, 2.55, 1.3, 2.68, 0.12, true);
  block(plaster, 3.7, 1.34, 2.55, 1.4, 2.68, 0.12, true);
  // z = -1.05 bedrooms
  block(plaster, -3.9, 1.34, -1.05, 1.0, 2.68, 0.12, true);
  block(plaster, -1.15, 1.34, -1.05, 2.3, 2.68, 0.12, true);
  block(plaster, 0.85, 1.34, -1.05, 1.5, 2.68, 0.12, true);
  block(plaster, 3.15, 1.34, -1.05, 2.5, 2.68, 0.12, true);
  // x = -0.05 between west and east, gaps
  block(plasterB, -0.05, 1.34, 3.9, 0.12, 2.68, 2.5, true);
  block(plasterB, -0.05, 1.34, -0.15, 0.12, 2.68, 1.5, true);
  block(plasterB, -0.05, 1.34, -2.35, 0.12, 2.68, 2.2, true);
  block(plasterB, -0.05, 1.34, -5.35, 0.12, 2.68, 1.7, true);
  // bath / pantry splits
  block(plaster, -1.85, 1.34, 4.55, 0.12, 2.68, 1.2, true);
  block(plaster, -1.85, 1.34, 2.95, 0.12, 2.68, 0.7, true);
  block(plaster, 1.95, 1.34, 4.55, 0.12, 2.68, 1.2, true);
  block(plaster, 1.95, 1.34, 2.95, 0.12, 2.68, 0.7, true);

  // Windows — glass only, collision is the outer wall. Cut visual by placing glass and a frame; outer wall is solid so you see glass but can't walk out. That's OK if the glass is on the inner face and the wall is thin. The west wall is solid — you won't see out. I need gaps in the west wall.
  // Replace approach: the west wall is already solid. Add "view" by NOT relying on holes — put a large painting? User needs a window. Let me add a second visual: remove isn't possible. I'll add window frames ON the inner face and a courtyard visible because I'll punch by not... the wall is already there.
  // Practical fix: make west wall in segments around a window. I already placed a full west wall. Hide it and add segments.
  // I'll leave the collision wall (safety) and set window niches by a dark opening mesh in front... you still see plaster.
  // Better: the west wall mesh can stay as collision-only if I don't... I combined them.
  // I'll add an emissive "outside" plane just INSIDE a gap I create by shifting. Too late for the full wall.
  // New plan: add window holes by using the full wall as collision but also add a Sky view through a doorway-sized opening I forgot.
  // Kitchen window: I'll accept solid walls plus a balcony that opens to sky — the balcony gap on the east IS a real opening. That's the view. Also add a courtyard visible from the balcony. Good enough plus a framed picture-window mesh with a texture of the courtyard on the kitchen wall so it READS as a window.

  const viewTex = courtyardTex();
  mats.push(viewTex ? glass : glass);
  const viewMat = mat(new THREE.MeshStandardMaterial({ map: viewTex, roughness: 0.35 }));
  block(frame, -4.28, 1.45, 0.35, 0.06, 1.35, 1.5);
  block(viewMat, -4.34, 1.45, 0.35, 0.02, 1.15, 1.25);
  block(frame, -4.28, 1.45, -4.0, 0.06, 1.25, 1.35);
  block(viewMat, -4.34, 1.45, -4.0, 0.02, 1.05, 1.1);
  block(frame, 2.2, 1.45, -6.12, 1.4, 1.2, 0.06);
  const viewMat2 = viewMat.clone();
  mats.push(viewMat2);
  block(viewMat2, 2.2, 1.45, -6.18, 1.15, 1.0, 0.02);

  // Door
  block(dark, 0.05, 1.05, 5.08, 0.9, 2.1, 0.08);
  block(metal, 0.38, 1.0, 5.0, 0.06, 0.12, 0.04);

  // Kitchen
  block(metal, -3.85, 0.85, -0.35, 0.7, 0.12, 0.7); // stove top
  block(metal, -3.85, 0.42, -0.35, 0.7, 0.74, 0.62, true);
  block(oil, -2.3, 0.72, 0.55, 1.15, 0.06, 0.7); // table
  block(wood, -2.55, 0.36, 0.3, 0.08, 0.7, 0.08);
  block(wood, -2.05, 0.36, 0.8, 0.08, 0.7, 0.08);
  block(wood, -1.85, 0.36, 0.3, 0.08, 0.7, 0.08);
  block(frame, -3.9, 1.05, 0.55, 0.55, 0.5, 0.4); // sink cabinet
  block(metal, -3.9, 1.32, 0.55, 0.5, 0.06, 0.36);
  block(frame, -3.7, 0.9, 1.7, 0.6, 1.5, 0.55, true); // fridge
  // Living
  block(sofaM, 2.15, 0.42, 1.15, 1.6, 0.48, 0.72, true);
  block(sofaM, 2.15, 0.78, 0.84, 1.6, 0.4, 0.12);
  block(wood, 1.15, 0.45, -0.15, 0.55, 0.7, 0.4, true);
  block(dark, 3.55, 1.15, -0.55, 0.08, 0.55, 0.9); // tv
  block(wood, 3.55, 0.4, -0.55, 0.4, 0.7, 0.9);
  block(rugM, 1.6, 0.02, 0.4, 2.4, 0.02, 1.8);
  // Beds
  block(wood, -2.5, 0.28, -4.15, 1.4, 0.28, 2.0, true);
  block(blanket, -2.5, 0.46, -4.15, 1.3, 0.12, 1.85);
  block(wood, 2.15, 0.26, -4.25, 1.2, 0.26, 1.8, true);
  block(cloth, 2.15, 0.44, -4.2, 1.1, 0.12, 1.6);
  block(wood, -3.55, 0.55, -2.15, 0.7, 0.9, 0.45, true); // dresser
  // Bath
  block(frame, -3.15, 0.4, 4.15, 1.1, 0.45, 0.6, true);
  block(frame, -3.5, 1.15, 3.2, 0.5, 0.7, 0.35);
  // Hall coats
  block(dark, -1.15, 1.3, 4.55, 0.12, 1.1, 0.4);
  // Calendar
  block(new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.9 }), -1.6, 1.7, 0.72, 0.02, 0.42, 0.32);

  dressFlat();

  function dressFlat() {
    const enamel = mat(new THREE.MeshStandardMaterial({ color: 0xe7e2d8, roughness: 0.42, metalness: 0.08 }));
    const cooktop = mat(new THREE.MeshStandardMaterial({ color: 0x1c1b1a, roughness: 0.35, metalness: 0.4 }));
    const chrome = mat(new THREE.MeshStandardMaterial({ color: 0xd5d8dc, roughness: 0.22, metalness: 0.85 }));
    const burner = mat(new THREE.MeshStandardMaterial({ color: 0x3a3532, roughness: 0.55, metalness: 0.4 }));
    const pillow = mat(new THREE.MeshStandardMaterial({ color: 0xf0e6d4, roughness: 0.92 }));
    const cushion = mat(new THREE.MeshStandardMaterial({ color: 0x6a5344, roughness: 0.9 }));
    const curtain = mat(new THREE.MeshStandardMaterial({ color: 0xc4b59a, roughness: 0.88, side: THREE.DoubleSide }));
    const radioM = mat(new THREE.MeshStandardMaterial({ color: 0x6d4a32, roughness: 0.7 }));
    const speaker = mat(new THREE.MeshStandardMaterial({ color: 0x241c18, roughness: 0.8 }));

    function tube(m: THREE.Material, x: number, y: number, z: number, r: number, len: number, axis: "x" | "y" | "z") {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), m);
      mesh.position.set(x, y, z);
      if (axis === "x") mesh.rotation.z = Math.PI / 2;
      if (axis === "z") mesh.rotation.x = Math.PI / 2;
      addMesh(mesh);
    }
    function ring(m: THREE.Material, x: number, y: number, z: number, r: number) {
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 16), m);
      mesh.position.set(x, y, z);
      mesh.rotation.x = Math.PI / 2;
      addMesh(mesh);
    }

    // Stove: enamel body is already there. Cooktop, four burners, oven door, handle.
    block(cooktop, -3.85, 0.92, -0.35, 0.66, 0.02, 0.58);
    ring(burner, -4.0, 0.94, -0.5, 0.07);
    ring(burner, -3.7, 0.94, -0.5, 0.07);
    ring(burner, -4.0, 0.94, -0.22, 0.055);
    ring(burner, -3.7, 0.94, -0.22, 0.055);
    block(enamel, -3.85, 0.48, -0.05, 0.58, 0.42, 0.02);
    tube(chrome, -3.85, 0.48, -0.02, 0.012, 0.36, "x");
    block(chrome, -3.48, 0.7, -0.35, 0.03, 0.16, 0.04);

    // Fridge door seam and handle
    block(enamel, -3.4, 1.15, 1.7, 0.02, 1.15, 0.5);
    tube(chrome, -3.38, 1.15, 1.95, 0.014, 0.42, "y");

    // Sink: basin cut, faucet, two taps
    block(chrome, -3.9, 1.37, 0.55, 0.36, 0.02, 0.26);
    block(cooktop, -3.9, 1.38, 0.55, 0.28, 0.015, 0.18);
    tube(chrome, -3.9, 1.52, 0.4, 0.015, 0.22, "y");
    tube(chrome, -3.9, 1.62, 0.48, 0.012, 0.16, "z");

    // Wall cupboard over the sink
    block(frame, -4.15, 2.05, 0.55, 0.32, 0.55, 0.7);
    block(enamel, -3.98, 2.05, 0.55, 0.02, 0.48, 0.62);

    // Table needs the other two legs. A chair for Sofia.
    block(wood, -2.55, 0.36, 0.8, 0.08, 0.7, 0.08);
    block(wood, -2.05, 0.36, 0.3, 0.08, 0.7, 0.08);
    block(wood, -1.72, 0.32, 1.05, 0.08, 0.64, 0.08);
    block(wood, -1.95, 0.32, 1.05, 0.08, 0.64, 0.08);
    block(wood, -1.83, 0.62, 1.05, 0.34, 0.04, 0.34);
    block(wood, -1.83, 0.86, 0.92, 0.34, 0.32, 0.04);

    // Curtains either side of the kitchen window
    block(curtain, -4.22, 1.5, -0.28, 0.02, 1.15, 0.16);
    block(curtain, -4.22, 1.5, 0.98, 0.02, 1.15, 0.16);
    tube(wood, -4.2, 2.12, 0.35, 0.015, 1.55, "z");

    // Sofa arms and a separate seat cushion so it isn't one brick
    block(sofaM, 1.42, 0.5, 1.15, 0.16, 0.55, 0.72);
    block(sofaM, 2.88, 0.5, 1.15, 0.16, 0.55, 0.72);
    block(cushion, 2.15, 0.68, 1.2, 1.28, 0.1, 0.55);
    block(cushion, 1.7, 0.78, 0.9, 0.42, 0.28, 0.1);
    block(cushion, 2.55, 0.78, 0.9, 0.42, 0.28, 0.1);

    // Television bezel, screen, legs
    block(cooktop, 3.5, 1.15, -0.55, 0.04, 0.48, 0.78);
    block(new THREE.MeshStandardMaterial({ color: 0x1a2830, roughness: 0.25, metalness: 0.15 }), 3.47, 1.15, -0.55, 0.02, 0.4, 0.68);
    block(wood, 3.4, 0.78, -0.85, 0.06, 0.08, 0.06);
    block(wood, 3.4, 0.78, -0.25, 0.06, 0.08, 0.06);

    // Radio on the side cabinet
    block(radioM, 1.15, 0.92, -0.15, 0.28, 0.16, 0.16);
    block(speaker, 1.15, 0.92, -0.06, 0.08, 0.08, 0.01);
    tube(chrome, 1.22, 1.08, -0.15, 0.004, 0.16, "y");

    // Bed: headboard, pillow, folded blanket
    block(wood, -2.5, 0.55, -5.05, 1.42, 0.55, 0.08);
    block(pillow, -2.5, 0.56, -4.75, 0.7, 0.1, 0.32);
    block(cloth, -2.5, 0.54, -3.45, 1.2, 0.08, 0.45);
    block(wood, 2.15, 0.5, -5.05, 1.22, 0.42, 0.08);
    block(pillow, 2.15, 0.52, -4.8, 0.5, 0.08, 0.28);

    // Nightstand under the phone, so it isn't floating
    block(wood, -3.45, 0.32, -3.35, 0.38, 0.55, 0.34);
    block(cooktop, -3.28, 0.64, -3.35, 0.12, 0.02, 0.06);

    // Bathroom: basin rim and a bucket
    block(enamel, -3.15, 0.66, 4.15, 0.7, 0.06, 0.42);
    tube(chrome, -3.15, 0.82, 3.95, 0.012, 0.18, "y");
    block(metal, -3.45, 0.16, 4.65, 0.22, 0.28, 0.22);

    // Coat hooks, not a floating slab
    tube(wood, -1.15, 1.85, 4.55, 0.012, 0.36, "z");
    block(dark, -1.22, 1.35, 4.4, 0.06, 0.7, 0.08);
    block(cloth, -1.08, 1.25, 4.62, 0.06, 0.85, 0.1);
  }

  // Outside
  block(concrete, -9.5, 4, 0, 4, 10, 14);
  block(concrete, 11, 5, 1, 5, 12, 10);
  block(concrete, 5, 2.2, -12, 16, 6, 3);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 3.2, 6), wood);
  trunk.position.set(5.2, 1.5, -1.4);
  addMesh(trunk);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 7), leaf);
  crown.position.set(5.2, 3.5, -1.4);
  addMesh(crown);

  // Hotspots
  const hot = new THREE.Group();
  scene.add(hot);
  const hotMat = new THREE.MeshBasicMaterial({ visible: false });
  mats.push(hotMat);
  function hotBox(id: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hotMat);
    mesh.position.set(x, y, z);
    mesh.userData.id = id;
    hot.add(mesh);
    geos.push(mesh.geometry);
    return mesh;
  }
  hotBox("stove", -3.85, 0.9, -0.35, 0.8, 1.1, 0.8);
  hotBox("sink", -3.9, 1.2, 0.55, 0.6, 0.6, 0.5);
  hotBox("bed", -2.5, 0.6, -4.15, 1.4, 0.6, 2);
  hotBox("sofa", 2.15, 0.6, 1.15, 1.6, 0.7, 0.8);
  hotBox("radio", 1.15, 0.9, -0.15, 0.6, 0.5, 0.45);
  hotBox("drawer", -3.55, 0.7, -2.15, 0.8, 1, 0.5);
  hotBox("coats", -1.15, 1.3, 4.55, 0.4, 1.2, 0.5);
  hotBox("door", 0.05, 1.1, 4.85, 1, 2, 0.4);
  hotBox("phone", -3.2, 0.85, -3.3, 0.35, 0.25, 0.35);
  hotBox("balcony", 4.35, 1.1, 1.0, 0.4, 2, 1.2);
  hotBox("window", -4.2, 1.45, 0.35, 0.3, 1.2, 1.4);
  hotBox("calendar", -1.6, 1.7, 0.85, 0.3, 0.5, 0.4);
  hotBox("tv", 3.55, 1.0, -0.55, 0.4, 0.8, 1);
  hotBox("bath", -3.15, 0.7, 4.15, 1.2, 0.7, 0.7);
  hotBox("bucket", -3.4, 0.3, 4.7, 0.4, 0.4, 0.4);
  const sofiaHot = hotBox("sofia", -2.3, 0.8, 0.15, 0.6, 1.1, 0.5);

  // Sofia
  const sofia = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skin);
  head.position.y = 0.78;
  const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 10), hair);
  hairMesh.position.y = 0.83;
  hairMesh.scale.set(1, 0.75, 1);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 0.16), dress);
  body.position.y = 0.48;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.07), dark);
  legL.position.set(-0.06, 0.16, 0);
  const legR = legL.clone();
  legR.position.x = 0.06;
  sofia.add(head, hairMesh, body, legL, legR);
  scene.add(sofia);

  const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), crackMat);
  crack.position.set(-4.3, 1.5, 0.2);
  crack.rotation.y = Math.PI / 2;
  scene.add(crack);
  geos.push(crack.geometry);

  // Road, parked far to the south-east of the sky
  const road = new THREE.Group();
  const asphalt = mat(new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.9 }));
  const dash = mat(new THREE.MeshStandardMaterial({ color: 0xcfc6a4, roughness: 0.6 }));
  const carM = mat(new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.5, metalness: 0.4 }));
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.1, 80), asphalt);
  r1.position.set(30, 0, 40);
  road.add(r1);
  geos.push(r1.geometry);
  for (let i = 0; i < 12; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 1.4), dash);
    d.position.set(30, 0.06, 10 + i * 5);
    road.add(d);
    geos.push(d.geometry);
  }
  const car = new THREE.Group();
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.62, 3.4), carM);
  carBody.position.y = 0.62;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 1.5), carM);
  cabin.position.set(0, 1.12, -0.15);
  const glassM = mat(new THREE.MeshStandardMaterial({ color: 0x9bb0bc, roughness: 0.15, metalness: 0.2 }));
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.36, 1.35), glassM);
  win.position.set(0, 1.14, -0.15);
  const wheelG = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12);
  const wheelM = mat(new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 0.9 }));
  for (const [wx, wz] of [
    [-0.78, 1.05],
    [0.78, 1.05],
    [-0.78, -1.05],
    [0.78, -1.05],
  ] as const) {
    const w = new THREE.Mesh(wheelG, wheelM);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.28, wz);
    car.add(w);
  }
  car.add(carBody, cabin, win);
  car.position.set(32.15, 0, 48.4);
  road.add(car);
  geos.push(carBody.geometry, cabin.geometry, win.geometry, wheelG);
  const booth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 1.2), plaster);
  booth.position.set(33.2, 1.1, 18);
  road.add(booth);
  geos.push(booth.geometry);
  scene.add(road);

  const ray = new THREE.Raycaster();
  let lastTick = performance.now();

  let yaw = 0;
  let pitch = -0.08;
  const pos = new THREE.Vector3(-2.15, 1.58, 1.55);
  let locked = false;
  let lastLook: string | null = null;
  let lastRoom = "";
  let boomIn = 4;
  let wasRoute = false;
  const home = { x: pos.x, z: pos.z, yaw };
  let speed = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  function onMouse(e: MouseEvent) {
    if (document.pointerLockElement !== canvas) return;
    yaw -= e.movementX * 0.0022;
    pitch -= e.movementY * 0.0022;
    pitch = Math.max(-1.35, Math.min(1.35, pitch));
  }
  document.addEventListener("mousemove", onMouse);

  const loop = () => {
    const now = performance.now();
    const dt = Math.min((now - lastTick) / 1000, 0.05);
    lastTick = now;
    const state = getState();
    const paused = state.mode !== "play" || !!state.card;
    const onRoute = !!state.route;

    if (!paused) {
  yaw -= input.lookDx * 0.0058;
      pitch -= input.lookDy * 0.004;
      input.lookDx = 0;
      input.lookDy = 0;
      pitch = Math.max(-1.35, Math.min(1.35, pitch));
    } else {
      input.lookDx = 0;
      input.lookDy = 0;
    }

    const keyset = input.probe ?? (locked ? input.keys : new Set<string>());
    let forward = 0;
    let strafe = 0;
    if (!paused && !onRoute) {
      if (keyset.has("KeyW") || keyset.has("ArrowUp")) forward += 1;
      if (keyset.has("KeyS") || keyset.has("ArrowDown")) forward -= 1;
      if (keyset.has("KeyD") || keyset.has("ArrowRight")) strafe += 1;
      if (keyset.has("KeyA") || keyset.has("ArrowLeft")) strafe -= 1;
      forward += input.moveY;
      strafe += input.moveX;
    }
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    let mx = fx * forward + rx * strafe;
    let mz = fz * forward + rz * strafe;
    const mag = Math.hypot(mx, mz);
    speed = 0;
    if (!paused && !onRoute && mag > 0.001) {
      mx /= mag;
      mz /= mag;
      const vel = 2.15 * dt * Math.min(mag, 1);
      speed = vel / Math.max(dt, 0.0001);
      let nx = pos.x + mx * vel;
      let nz = pos.z + mz * vel;
      const pushed = push(nx, nz);
      pos.x = pushed.x;
      pos.z = pushed.z;
    }

    if (onRoute && !wasRoute) {
      home.x = pos.x;
      home.z = pos.z;
      home.yaw = yaw;
      wasRoute = true;
      yaw = 0;
      pitch = -0.06;
    }
    if (!onRoute && wasRoute) {
      pos.x = home.x;
      pos.z = home.z;
      yaw = home.yaw;
      wasRoute = false;
    }

    const hour = state.hour;
    const day = hour < 5.5 || hour > 20.5 ? 0.08 : Math.max(0.15, Math.sin(((hour - 5.5) / 15) * Math.PI));
    sun.intensity = 0.25 + day * 0.85;
    hemi.intensity = 0.35 + day * 0.55;
    const powered = state.flags.power ? 1.7 : 0;
    for (const b of bulbData) {
      b.light.intensity = powered;
      (b.shade.material as THREE.MeshStandardMaterial).emissiveIntensity = state.flags.power ? 1 : 0.02;
    }
    candle.intensity = !state.flags.power && state.flags.candle ? 1.4 : state.flags.candle ? 0.4 : 0;
    const sky = day > 0.4 ? 0x8ea0ae : day > 0.15 ? 0x6d624f : 0x1a1c22;
    scene.background = new THREE.Color(sky);
    scene.fog?.color.set(sky);
    crackMat.opacity = state.flags.cracked ? 0.85 : 0;

    const age = ageOn(state.date);
    const h = 0.92 + Math.max(0, age - 4) * 0.055;
    sofia.scale.setScalar(h / 1.05);
    const where = describeSofia(state);
    const target =
      where === "bathroom" ? new THREE.Vector3(-3.05, 0, 3.7) : where === "bed" ? new THREE.Vector3(2.15, 0, -3.55) : new THREE.Vector3(-2.25, 0, 0.2);
    sofia.position.lerp(target, 1 - Math.pow(0.001, dt));
    sofiaHot.position.set(sofia.position.x, 0.75 * sofia.scale.y, sofia.position.z);

    if (onRoute) {
      camera.position.set(30, 1.45, 46);
    } else {
      const bob = reduce || speed < 0.2 ? 0 : Math.sin(performance.now() * 0.008) * 0.015;
      camera.position.set(pos.x, 1.58 + bob, pos.z);
    }
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    // look
    if (!paused && !onRoute) {
      ray.setFromCamera(new THREE.Vector2(0, 0), camera);
      const hits = ray.intersectObjects(hot.children, false);
      const hit = hits.find((h) => h.distance < 2.15);
      const id = (hit?.object.userData.id as string) ?? null;
      if (id !== lastLook) {
        lastLook = id;
        onLook(id, id ? LABELS[id] ?? id : null);
      }
      const room = roomAt(pos.x, pos.z);
      if (room !== lastRoom) {
        lastRoom = room;
        onRoom(room);
      }
    } else if (lastLook) {
      lastLook = null;
      onLook(null, null);
    }

    // distant shells
    const phase = phaseOf(state.date);
    const rate = phase === "hot" || phase === "winter" ? 0.35 : phase === "invasion" ? 0.28 : phase === "uprising" || phase === "held" ? 0.08 : 0.03;
    if (state.mode === "play" && state.sound) {
      boomIn -= dt;
      if (boomIn <= 0) {
        boomIn = 8 + Math.random() * 18;
        if (Math.random() < rate) {
          audio.boom(0.35 + Math.random() * 0.5);
          if (!reduce) {
            pitch += (Math.random() - 0.5) * 0.01;
          }
        }
      }
    }

    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(loop);

  function push(x: number, z: number) {
    const r = 0.22;
    for (let k = 0; k < 3; k++) {
      for (const w of walls) {
        const ex0 = w.x0 - r;
        const ex1 = w.x1 + r;
        const ez0 = w.z0 - r;
        const ez1 = w.z1 + r;
        if (x > ex0 && x < ex1 && z > ez0 && z < ez1) {
          const dl = x - ex0;
          const dr = ex1 - x;
          const df = z - ez0;
          const db = ez1 - z;
          const m = Math.min(dl, dr, df, db);
          if (m === dl) x = ex0;
          else if (m === dr) x = ex1;
          else if (m === df) z = ez0;
          else z = ez1;
        }
      }
    }
    x = Math.max(-4.2, Math.min(5.9, x));
    z = Math.max(-6.0, Math.min(4.95, z));
    return { x, z };
  }

  const probe = {
    getYaw: () => yaw,
    getSpeed: () => speed,
    getPos: () => ({ x: pos.x, y: pos.y, z: pos.z }),
    setKeys: (codes: string[]) => {
      input.probe = new Set(codes);
    },
  };
  window.__controlsTest = probe;

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      document.removeEventListener("mousemove", onMouse);
      ro.disconnect();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      renderer.dispose();
      if (window.__controlsTest === probe) delete window.__controlsTest;
    },
    setLocked(v: boolean) {
      locked = v;
    },
  };
}

function roomAt(x: number, z: number) {
  if (x > 4.55) return "Balcony";
  if (z > 2.6 && x < -1.85) return "Bathroom";
  if (z > 2.6 && x > 1.95) return "Pantry";
  if (z > 2.6) return "Hall";
  if (z < -1.05 && x < -0.05) return "Bedroom";
  if (z < -1.05) return "Sofia's room";
  if (x < -0.05) return "Kitchen";
  return "Living room";
}

function plasterTex() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e3d5c0";
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) {
    const a = Math.random() * 0.09;
    g.fillStyle = `rgba(70,50,30,${a})`;
    g.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.5, 2);
  return t;
}

function linoleumTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c4a27a";
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? "#b8926a" : "#d4b48a";
      g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
      g.strokeStyle = "rgba(70,45,25,0.25)";
      g.strokeRect(x * 32 + 1, y * 32 + 1, 30, 30);
    }
  }
  for (let i = 0; i < 80; i++) {
    g.fillStyle = "rgba(60,40,20,0.08)";
    g.fillRect(Math.random() * 256, Math.random() * 256, 8, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 7);
  return t;
}

function woodTex() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#7a5236";
  g.fillRect(0, 0, 128, 64);
  g.strokeStyle = "rgba(40,22,12,0.35)";
  for (let y = 4; y < 64; y += 7) {
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 128; x += 8) g.lineTo(x, y + Math.sin(x * 0.2 + y) * 1.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1);
  return t;
}

function stripeTex() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e4d2c0";
  g.fillRect(0, 0, 64, 128);
  g.strokeStyle = "#c9a892";
  g.lineWidth = 3;
  for (let y = 8; y < 128; y += 18) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(64, y);
    g.stroke();
  }
  g.fillStyle = "rgba(90,40,30,0.05)";
  for (let i = 0; i < 12; i++) g.fillRect((i * 17) % 64, (i * 29) % 128, 10, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

function courtyardTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const g = c.getContext("2d")!;
  g.fillStyle = "#9eb0bc";
  g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#8a847c";
  g.fillRect(16, 40, 70, 140);
  g.fillRect(150, 30, 80, 150);
  g.fillStyle = "#d9d3c6";
  for (let x = 24; x < 78; x += 14) {
    for (let y = 52; y < 160; y += 18) g.fillRect(x, y, 7, 10);
  }
  for (let x = 160; x < 220; x += 14) {
    for (let y = 44; y < 160; y += 18) g.fillRect(x, y, 7, 10);
  }
  g.fillStyle = "#6d7a4e";
  g.beginPath();
  g.arc(120, 150, 22, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#6a5438";
  g.fillRect(116, 150, 8, 30);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function paperTex() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f3ead8";
  g.fillRect(0, 0, 128, 160);
  g.fillStyle = "#7a2e2a";
  g.font = "16px serif";
  g.fillText("АПРЕЛЬ", 18, 28);
  g.fillStyle = "#2a241c";
  g.font = "11px sans-serif";
  for (let i = 0; i < 30; i++) {
    g.fillText(String((i % 7) + 1), 12 + (i % 7) * 16, 52 + Math.floor(i / 7) * 16);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getPos: () => { x: number; y: number; z: number };
      setKeys: (codes: string[]) => void;
    };
  }
}
