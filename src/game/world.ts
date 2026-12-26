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
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(0x8ea0ae, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ea0ae);
  scene.fog = new THREE.Fog(0x8ea0ae, 18, 55);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.08, 80);
  camera.rotation.order = "YXZ";

  const hemi = new THREE.HemisphereLight(0xc9d6e0, 0x3d2c22, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 0.9);
  sun.position.set(-6.2, 1.7, 0.45);
  sun.target.position.set(-1.2, 1.1, 0.45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 0.4;
  sun.shadow.camera.far = 16;
  sun.shadow.camera.left = -5;
  sun.shadow.camera.right = 5;
  sun.shadow.camera.top = 4;
  sun.shadow.camera.bottom = -4;
  sun.shadow.bias = -0.001;
  scene.add(sun);
  scene.add(sun.target);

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

  function photo(url: string, rx = 1, ry = 1) {
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    texs.push(t);
    return t;
  }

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

  (plaster as THREE.MeshStandardMaterial).color.set(0xe4d8c6);
  (plaster as THREE.MeshStandardMaterial).map = null;
  (plasterB as THREE.MeshStandardMaterial).color.set(0xd8cbb8);
  (plasterB as THREE.MeshStandardMaterial).map = null;
  (floorM as THREE.MeshStandardMaterial).map = photo("/tex/floor.jpg", 5, 6);
  (floorM as THREE.MeshStandardMaterial).color.set(0xffffff);
  (floorM as THREE.MeshStandardMaterial).roughness = 0.86;
  (wood as THREE.MeshStandardMaterial).color.set(0x6d4a32);
  (wood as THREE.MeshStandardMaterial).map = null;
  (wood as THREE.MeshStandardMaterial).roughness = 0.74;

  function addMesh(mesh: THREE.Mesh) {
    scene.add(mesh);
    geos.push(mesh.geometry);
  }
  function block(m: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, collide = false, shadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    addMesh(mesh);
    if (collide) walls.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
    return mesh;
  }

  // Closed flat. Every wall runs corner to corner except a doorway.
  const X0 = -4.4;
  const X1 = 4.4;
  const Z0 = -6.2;
  const Z1 = 5.14;
  const WH = 2.56;
  const WY = WH / 2;
  block(floorM, 0, -0.04, -0.55, 9.0, 0.08, 11.5);
  block(floorM, 5.35, -0.04, 1.05, 1.8, 0.08, 1.6);
  block(ceilM, 0, 2.6, -0.55, 9.05, 0.08, 11.55, false, false);

  function wallX(x: number, z0: number, z1: number) {
    block(plaster, x, WY, (z0 + z1) / 2, 0.12, WH, Math.abs(z1 - z0), true);
  }
  function wallZ(z: number, x0: number, x1: number) {
    block(plaster, (x0 + x1) / 2, WY, z, Math.abs(x1 - x0), WH, 0.12, true);
  }
  function sillX(x: number, z0: number, z1: number) {
    const z = (z0 + z1) / 2;
    const d = Math.abs(z1 - z0);
    block(plaster, x, 0.42, z, 0.12, 0.84, d, true);
    block(plaster, x, 2.32, z, 0.12, 0.48, d, true);
  }
  function sillZ(z: number, x0: number, x1: number) {
    const x = (x0 + x1) / 2;
    const w = Math.abs(x1 - x0);
    block(plaster, x, 0.42, z, w, 0.84, 0.12, true);
    block(plaster, x, 2.32, z, w, 0.48, 0.12, true);
  }
  function doorHeadZ(z: number, x0: number, x1: number) {
    block(plaster, (x0 + x1) / 2, 2.3, z, Math.abs(x1 - x0), 0.52, 0.12, false, false);
  }
  function doorHeadX(x: number, z0: number, z1: number) {
    block(plaster, x, 2.3, (z0 + z1) / 2, 0.12, 0.52, Math.abs(z1 - z0), false, false);
  }
  function trimZ(z: number, x: number) {
    block(frame, x - 0.46, 1.02, z, 0.06, 2.04, 0.18, false, false);
    block(frame, x + 0.46, 1.02, z, 0.06, 2.04, 0.18, false, false);
    block(frame, x, 2.06, z, 0.98, 0.08, 0.18, false, false);
  }
  function trimX(x: number, z: number) {
    block(frame, x, 1.02, z - 0.46, 0.18, 2.04, 0.06, false, false);
    block(frame, x, 1.02, z + 0.46, 0.18, 2.04, 0.06, false, false);
    block(frame, x, 2.06, z, 0.18, 0.08, 0.98, false, false);
  }

  // Outer shell
  wallX(X0, Z0, -5.15);
  sillX(X0, -5.15, -3.55);
  wallX(X0, -3.55, -0.15);
  sillX(X0, -0.15, 1.25);
  wallX(X0, 1.25, Z1);
  wallZ(Z0, X0, 1.15);
  sillZ(Z0, 1.15, 2.55);
  wallZ(Z0, 2.55, X1);
  wallX(X1, Z0, 0.4);
  wallX(X1, 1.7, Z1);
  doorHeadX(X1, 0.4, 1.7);
  wallZ(Z1, X0, -0.42);
  wallZ(Z1, 0.42, X1);
  doorHeadZ(Z1, -0.42, 0.42);

  // Hall / kitchen+living
  wallZ(2.55, X0, -1.25);
  doorHeadZ(2.55, -1.25, -0.4);
  wallZ(2.55, -0.4, 0.5);
  doorHeadZ(2.55, 0.5, 1.35);
  wallZ(2.55, 1.35, X1);
  trimZ(2.55, -0.825);
  trimZ(2.55, 0.925);

  // Bedrooms
  wallZ(-1.05, X0, -1.2);
  doorHeadZ(-1.05, -1.2, -0.35);
  wallZ(-1.05, -0.35, 0.55);
  doorHeadZ(-1.05, 0.55, 1.4);
  wallZ(-1.05, 1.4, X1);
  trimZ(-1.05, -0.775);
  trimZ(-1.05, 0.975);

  // Between kitchen and living, and between the bedrooms. Not through the hall.
  wallX(-0.05, Z0, -1.05);
  wallX(-0.05, -1.05, 0.2);
  doorHeadX(-0.05, 0.2, 1.1);
  wallX(-0.05, 1.1, 2.55);
  trimX(-0.05, 0.65);

  // Bathroom and pantry, off the hall
  wallX(-1.85, 2.55, 3.3);
  doorHeadX(-1.85, 3.3, 4.15);
  wallX(-1.85, 4.15, Z1);
  trimX(-1.85, 3.72);
  wallX(1.95, 2.55, 3.3);
  doorHeadX(1.95, 3.3, 4.15);
  wallX(1.95, 4.15, Z1);
  trimX(1.95, 3.72);

  // Skirting, so the wall meets the floor
  block(frame, 0, 0.04, Z0 + 0.08, 8.6, 0.08, 0.02, false, false);
  block(frame, 0, 0.04, Z1 - 0.08, 8.6, 0.08, 0.02, false, false);
  block(frame, X0 + 0.08, 0.04, -0.5, 0.02, 0.08, 11.1, false, false);
  block(frame, X1 - 0.08, 0.04, -0.5, 0.02, 0.08, 11.1, false, false);

  const viewTex = photo("/tex/courtyard.jpg");
  const viewMat = mat(new THREE.MeshBasicMaterial({ map: viewTex }));
  block(viewMat, X0 - 0.35, 1.5, 0.55, 0.02, 1.35, 1.45, false, false);
  block(viewMat, X0 - 0.35, 1.5, -4.35, 0.02, 1.25, 1.5, false, false);
  block(viewMat, 1.85, 1.5, Z0 - 0.35, 1.45, 1.2, 0.02, false, false);
  block(glass, X0 + 0.02, 1.5, 0.55, 0.02, 1.15, 1.3, false, false);
  block(glass, X0 + 0.02, 1.5, -4.35, 0.02, 1.05, 1.35, false, false);

  // Front door, shut. You do not walk out of it.
  block(dark, 0, 1.02, Z1 - 0.08, 0.78, 2.02, 0.06, true);
  block(metal, 0.28, 1.0, Z1 - 0.14, 0.04, 0.1, 0.03);

  const enamel = mat(new THREE.MeshStandardMaterial({ color: 0xe8e2d6, roughness: 0.45 }));
  const cooktop = mat(new THREE.MeshStandardMaterial({ color: 0x1a1918, roughness: 0.4, metalness: 0.35 }));
  const chrome = mat(new THREE.MeshStandardMaterial({ color: 0xd7dadf, roughness: 0.2, metalness: 0.85 }));
  const curtain = mat(new THREE.MeshStandardMaterial({ color: 0xcbbfa6, roughness: 0.9, side: THREE.DoubleSide }));
  const pillow = mat(new THREE.MeshStandardMaterial({ color: 0xf3eadc, roughness: 0.92 }));

  // Kitchen, everything on a wall. Table clear of the door.
  block(cooktop, -3.95, 0.46, -0.72, 0.62, 0.9, 0.58, true);
  block(cooktop, -3.95, 0.93, -0.72, 0.58, 0.03, 0.52);
  block(chrome, -3.95, 0.5, -0.42, 0.32, 0.02, 0.02);
  block(enamel, -4.05, 0.95, 1.55, 0.55, 0.9, 0.7, true);
  block(chrome, -3.75, 1.15, 1.55, 0.02, 0.35, 0.02);
  block(enamel, -4.05, 0.85, 2.15, 0.58, 1.5, 0.55, true);
  block(chrome, -3.74, 1.2, 2.15, 0.02, 0.45, 0.02);
  block(frame, -4.12, 1.95, 1.55, 0.32, 0.5, 0.8);
  block(oil, -2.35, 0.74, 0.55, 0.9, 0.05, 0.6);
  block(wood, -2.7, 0.36, 0.32, 0.06, 0.7, 0.06);
  block(wood, -2.7, 0.36, 0.78, 0.06, 0.7, 0.06);
  block(wood, -2.0, 0.36, 0.32, 0.06, 0.7, 0.06);
  block(wood, -2.0, 0.36, 0.78, 0.06, 0.7, 0.06);
  block(wood, -2.35, 0.46, 1.05, 0.36, 0.04, 0.36);
  block(wood, -2.55, 0.24, 1.05, 0.04, 0.46, 0.04);
  block(wood, -2.15, 0.24, 1.05, 0.04, 0.46, 0.04);
  block(wood, -2.35, 0.7, 1.2, 0.36, 0.32, 0.04);
  block(curtain, X0 + 0.12, 1.45, -0.22, 0.02, 1.15, 0.12, false, false);
  block(curtain, X0 + 0.12, 1.45, 1.32, 0.02, 1.15, 0.12, false, false);
  const calMat = mat(new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.9 }));
  block(calMat, -1.55, 1.55, -0.98, 0.28, 0.36, 0.015, false, false);

  // Living room, against the walls
  block(rugM, 2.4, 0.01, 1.15, 2.4, 0.015, 2.2, false, false);
  block(sofaM, 2.6, 0.38, 2.05, 1.65, 0.42, 0.72, true);
  block(sofaM, 2.6, 0.62, 2.32, 1.65, 0.36, 0.14);
  block(sofaM, 1.85, 0.58, 2.05, 0.12, 0.36, 0.72);
  block(sofaM, 3.35, 0.58, 2.05, 0.12, 0.36, 0.72);
  block(wood, 2.15, 0.28, -0.82, 1.1, 0.5, 0.38, true);
  block(dark, 2.15, 0.78, -0.9, 0.9, 0.52, 0.05);
  block(wood, 1.35, 0.55, -0.82, 0.32, 0.16, 0.2);
  block(dark, 1.35, 0.66, -0.7, 0.08, 0.08, 0.02);

  // Beds against walls
  block(wood, -2.7, 0.22, -3.7, 1.05, 0.28, 1.9, true);
  block(blanket, -2.7, 0.4, -3.7, 1.0, 0.08, 1.75);
  block(wood, -2.7, 0.48, -4.6, 1.08, 0.4, 0.06);
  block(pillow, -2.7, 0.48, -4.25, 0.55, 0.08, 0.32);
  block(wood, -3.7, 0.28, -4.55, 0.38, 0.5, 0.34, true);
  block(dark, -3.5, 0.56, -4.55, 0.12, 0.03, 0.06);
  block(wood, -0.48, 0.4, -3.4, 0.38, 0.75, 0.7, true);
  block(wood, 2.3, 0.2, -4.3, 0.95, 0.26, 1.7, true);
  block(cloth, 2.3, 0.36, -4.3, 0.9, 0.08, 1.55);
  block(pillow, 2.3, 0.42, -4.95, 0.45, 0.07, 0.28);
  block(wood, 2.3, 0.42, -5.1, 0.98, 0.32, 0.06);

  // Bathroom, tub on the west wall
  block(enamel, -3.15, 0.28, 4.45, 0.7, 0.42, 1.15, true);
  block(chrome, -3.15, 0.52, 3.95, 0.02, 0.16, 0.02);
  block(metal, -3.55, 0.14, 3.55, 0.22, 0.26, 0.22);

  // Coats on the hall wall, beside the door
  block(dark, -1.15, 1.25, 4.95, 0.08, 0.85, 0.28);
  block(cloth, -0.95, 1.15, 4.95, 0.06, 0.7, 0.22);

  // Balcony rails
  block(frame, 6.15, 0.5, 1.05, 0.06, 0.95, 1.45, true);
  block(frame, 5.3, 0.5, 0.35, 1.6, 0.95, 0.06, true);
  block(frame, 5.3, 0.5, 1.75, 1.6, 0.95, 0.06, true);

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
  hotBox("stove", -3.95, 0.6, -0.72, 0.7, 1.0, 0.7);
  hotBox("sink", -4.0, 1.0, 1.55, 0.6, 0.8, 0.7);
  hotBox("bed", -2.7, 0.5, -3.7, 1.2, 0.6, 1.9);
  hotBox("sofa", 2.6, 0.55, 2.0, 1.7, 0.6, 0.8);
  hotBox("radio", 1.35, 0.65, -0.8, 0.4, 0.4, 0.4);
  hotBox("drawer", -0.48, 0.55, -3.4, 0.5, 0.8, 0.8);
  hotBox("coats", -1.05, 1.2, 4.85, 0.4, 1.0, 0.4);
  hotBox("door", 0, 1.1, 4.85, 1.0, 2.0, 0.4);
  hotBox("phone", -3.55, 0.6, -4.55, 0.4, 0.3, 0.4);
  hotBox("balcony", 4.55, 1.1, 1.05, 0.5, 2.0, 1.2);
  hotBox("window", -4.25, 1.5, 0.55, 0.3, 1.2, 1.4);
  hotBox("calendar", -1.55, 1.55, -0.9, 0.35, 0.45, 0.2);
  hotBox("tv", 2.15, 0.75, -0.85, 1.0, 0.7, 0.4);
  hotBox("bath", -3.15, 0.45, 4.4, 0.8, 0.6, 1.2);
  hotBox("bucket", -3.55, 0.25, 3.55, 0.35, 0.4, 0.35);
  const sofiaHot = hotBox("sofia", -2.35, 0.7, 1.05, 0.5, 1.1, 0.5);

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
      where === "bathroom" ? new THREE.Vector3(-2.5, 0, 3.6) : where === "bed" ? new THREE.Vector3(2.3, 0, -3.5) : new THREE.Vector3(-2.35, 0, 1.05);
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
