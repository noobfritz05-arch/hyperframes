// three.js POV bedroom for build_horror.py. __H__ is replaced with the data. Pure function of time: render(t).
import * as THREE from "three";
const H = __H__;
const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("three"),
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.6;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color("#05070c");
scene.fog = new THREE.FogExp2("#0a0f1c", 0.035);
const cam = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.05, 60);
const std = (c, r = 0.8, e = null) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: e || "#000" });
const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
};
const tex = (draw, w = 256, h = 128) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// ---------- light ----------
scene.add(new THREE.HemisphereLight("#4a5f99", "#1a120c", 1.4));
const moon = new THREE.DirectionalLight("#9db8ff", 3.2);
moon.position.set(-7, 4.5, 0.5);
moon.target.position.set(0.5, 0, -1.5);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
scene.add(moon, moon.target);
const hall = new THREE.PointLight("#ffb466", 2.2, 3.5, 2); // the light behind the door
hall.position.set(0.6, 0.12, -4.35);
scene.add(hall);
const clockGlow = new THREE.PointLight("#ff2a1a", 1.2, 2.5, 2);
scene.add(clockGlow);

// ---------- room (x -3..3, z -4..3, height 2.6) ----------
const wall = std("#2b3140", 0.95);
const wood = std("#3a2a1e", 0.85);
box(6, 0.05, 7, wood, 0, -0.025, -0.5);
box(6, 0.05, 7, std("#1a1d26", 1), 0, 2.625, -0.5);
box(3.16, 2.6, 0.1, wall, -1.47, 1.3, -4.05); // back wall left of the door
box(1.96, 2.6, 0.1, wall, 2.07, 1.3, -4.05); // right of the door
box(0.96, 0.55, 0.1, wall, 0.6, 2.33, -4.05); // above the door
box(0.1, 2.6, 7, wall, 3.05, 1.3, -0.5);
box(0.1, 2.6, 2.8, wall, -3.05, 1.3, -2.6); // left wall around the window
box(0.1, 2.6, 2.2, wall, -3.05, 1.3, 1.9);
box(0.1, 0.9, 2.0, wall, -3.05, 0.45, -0.2);
box(0.1, 0.6, 2.0, wall, -3.05, 2.3, -0.2);
const pane = new THREE.MeshBasicMaterial({ color: "#7d97c9" });
box(0.02, 1.1, 2.0, pane, -3.1, 1.45, -0.2);
const frameM = std("#141821", 0.7);
box(0.06, 1.1, 0.06, frameM, -3.0, 1.45, -0.2);
box(0.06, 0.06, 2.0, frameM, -3.0, 1.45, -0.2);
// hallway behind the door: dark box with the warm floor light
box(1.4, 0.05, 1.6, std("#3b2c20", 0.9), 0.6, 0, -4.9);
box(1.4, 2.6, 0.1, std("#1c1814", 1), 0.6, 1.3, -5.7);
// door frame + door on a hinge at its left edge
const trim = std("#d8d2c4", 0.6);
box(0.07, 2.1, 0.14, trim, 0.11, 1.05, -4.0);
box(0.07, 2.1, 0.14, trim, 1.09, 1.05, -4.0);
box(1.05, 0.07, 0.14, trim, 0.6, 2.08, -4.0);
const hinge = new THREE.Group();
hinge.position.set(0.15, 0, -4.0);
scene.add(hinge);
const doorM = std("#cfc8b8", 0.55);
const door = box(0.94, 2.02, 0.05, doorM, 0.47, 1.04, 0, hinge);
box(0.7, 0.8, 0.012, std("#bdb5a3", 0.6), 0.45, 1.5, 0.03, hinge);
box(0.7, 0.7, 0.012, std("#bdb5a3", 0.6), 0.45, 0.55, 0.03, hinge);
const handle = new THREE.Group();
handle.position.set(0.8, 1.0, 0.06);
hinge.add(handle);
const brass = new THREE.MeshStandardMaterial({ color: "#c9a25a", metalness: 0.9, roughness: 0.3 });
box(0.05, 0.12, 0.03, brass, 0, 0, 0, handle);
box(0.14, 0.025, 0.035, brass, -0.06, 0, 0.04, handle);
// light spilling under the door + the shadows of two feet in it
const spillT = tex((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "rgba(255,190,110,1)");
  gr.addColorStop(1, "rgba(255,190,110,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
});
const spillM = new THREE.MeshBasicMaterial({ map: spillT, transparent: true, depthWrite: false });
const spill = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.75), spillM);
spill.rotation.x = -Math.PI / 2;
spill.position.set(0.6, 0.004, -3.6);
scene.add(spill);
const slitM = new THREE.MeshBasicMaterial({ color: "#ffcf8a" });
box(0.88, 0.02, 0.02, slitM, 0.6, 0.012, -4.0);
const feetM = new THREE.MeshBasicMaterial({
  color: "#000",
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
});
const feet = [0.43, 0.75].map((x) => {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.5), feetM);
  f.rotation.x = -Math.PI / 2;
  f.position.set(x, 0.006, -3.72);
  scene.add(f);
  return f;
});
// two pale eyes in the dark hallway, seen only through the opened gap
const eyeM = new THREE.MeshBasicMaterial({ color: "#fff6e8", transparent: true, fog: false });
const eyes = [-0.06, 0.06].map((dx) => {
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), eyeM);
  e.position.set(0.64 + dx * 1.2, 1.55, -4.75);
  scene.add(e);
  return e;
});
// bed (camera lies in it), nightstand with clock, wardrobe, chair
box(1.5, 0.35, 2.3, std("#2a2018"), -1.6, 0.2, 1.75);
box(1.4, 0.22, 2.2, std("#c9ccd6", 0.95), -1.6, 0.48, 1.75);
const blanket = box(1.5, 0.14, 1.5, std("#5a2430", 0.95), -1.6, 0.62, 2.05);
box(1.5, 0.9, 0.1, std("#2a2018"), -1.6, 0.6, 2.95);
box(0.45, 0.5, 0.4, wood, -0.45, 0.25, 0.9);
const clockT = tex((g, w, h) => {
  g.fillStyle = "#0b0b0b";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#ff2a1a";
  g.font = "bold 96px monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(H.clock, w / 2, h / 2 + 4);
});
const clock = new THREE.Group();
clock.position.set(-0.45, 0.58, 0.9);
clock.rotation.y = -0.5;
scene.add(clock);
box(0.26, 0.15, 0.1, std("#111"), 0, 0, 0, clock);
const face = new THREE.Mesh(
  new THREE.PlaneGeometry(0.24, 0.12),
  new THREE.MeshBasicMaterial({ map: clockT }),
);
face.position.z = 0.051;
clock.add(face);
clockGlow.position.set(-0.5, 0.75, 1.1);
box(0.9, 2.2, 0.6, std("#241b14", 0.9), 2.6, 1.1, -2.6); // wardrobe
box(0.02, 2.1, 0.02, std("#000"), 2.3, 1.1, -2.6);
box(0.45, 0.05, 0.45, wood, 2.2, 0.48, 0.4); // chair with a jacket that looks like someone sitting
box(0.45, 0.6, 0.05, wood, 2.2, 0.8, 0.62);
box(0.38, 0.55, 0.2, std("#1c1f27", 1), 2.2, 0.85, 0.52);
box(0.2, 0.2, 0.2, std("#1c1f27", 1), 2.2, 1.22, 0.54);
// your hand (POV) that reaches for the handle
const skin = std("#c99b80", 0.7);
const hand = new THREE.Group();
scene.add(hand);
box(0.09, 0.04, 0.1, skin, 0, 0, 0, hand);
const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.45, 12), std("#2a3142", 0.95));
arm.rotation.x = Math.PI / 2;
arm.position.z = 0.27;
hand.add(arm);
for (let i = 0; i < 4; i++) box(0.019, 0.022, 0.075, skin, -0.032 + i * 0.021, -0.008, -0.08, hand);
box(0.02, 0.022, 0.05, skin, 0.055, -0.005, -0.03, hand); // thumb

// ---------- camera path (keyframes: time, position, look-at) ----------
const B = H.b;
const DOOR = [0.6, 1.0, -4];
const LOW = [0.6, 0.25, -3.9];
const HANDLE = [0.95, 1.0, -4];
const GAP = [1.0, 1.35, -4.35];
const P0 = [-1.2, 1.12, 2.25];
const K = [
  [0, P0, DOOR],
  [B.feet - 0.1, [-1.1, 1.1, 2.05], DOOR],
  [B.feet + 1.0, [-1.0, 1.05, 1.9], LOW],
  [B.voice + 0.2, [-0.98, 1.05, 1.85], LOW],
  [B.voice + 1.4, [-0.95, 1.1, 1.8], DOOR],
  [B.stand, [-0.95, 1.1, 1.8], DOOR],
  [B.stand + 2.2, [0.55, 1.55, -2.55], HANDLE],
  [B.silence + 0.6, [0.45, 1.4, -1.95], [0.85, 0.6, -4]],
  [B.climax, [0.5, 1.4, -2.1], [0.9, 0.55, -4]],
  [B.climax + 2.4, [1.55, 1.5, -2.3], GAP],
  [B.cta, [1.6, 1.5, -2.2], GAP],
  [B.cta + 1.6, [-0.6, 1.25, 0.6], DOOR],
  [H.loop, P0, DOOR],
];
function camPose(t) {
  let i = 0;
  while (i + 1 < K.length && t >= K[i + 1][0]) i++;
  if (i + 1 >= K.length) return [K[i][1], K[i][2]];
  const u = ease(clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0])));
  return [lerp3(K[i][1], K[i + 1][1], u), lerp3(K[i][2], K[i + 1][2], u)];
}
const hit = (t, list, d = 0.18) =>
  list.reduce((a, k) => a + (t >= k && t < k + d ? Math.exp(-(t - k) * 22) : 0), 0);

function render(t) {
  const [p, l] = camPose(t);
  const kn = hit(t, H.knocks);
  const sh = kn * 0.012 + hit(t, [H.sting], 0.5) * 0.02;
  cam.position.set(p[0] + Math.sin(t * 91) * sh, p[1] + Math.sin(t * 73) * sh, p[2]);
  // breathing in bed / walking bob while standing up
  const walk = t > B.stand && t < B.stand + 2.2 ? Math.sin((t - B.stand) * 7) * 0.025 : 0;
  cam.position.y += walk;
  cam.lookAt(l[0], l[1] + walk * 0.5, l[2]);
  door.position.z = -kn * 0.01; // the door rattles in its frame on each knock
  // hallway light dies in the silence, comes back for the loop
  const lit = t >= H.loop ? 1 : 1 - clamp((t - B.silence) / 0.6);
  hall.intensity = 2.2 * lit;
  spillM.opacity = lit;
  slitM.color.setRGB(1 * lit + 0.02, 0.81 * lit + 0.02, 0.54 * lit + 0.02);
  const fv = t >= B.feet && t < B.silence && t < H.loop;
  feet.forEach((f, i) => {
    f.visible = fv;
    f.position.x =
      (i ? 0.75 : 0.43) + Math.sin((t - B.feet) * 0.7) * 0.03 * clamp((t - B.feet) / 0.5);
  });
  // the handle turns down slowly, then the door opens a gap; reset at the loop
  const live = t < H.loop;
  const hu = live ? ease(clamp((t - B.climax) / 2.0)) : 0;
  handle.rotation.z = -0.75 * hu;
  const du = live ? ease(clamp((t - B.climax - 1.7) / 1.4)) : 0;
  hinge.rotation.y = -0.6 * du; // opens towards you
  const ev = live && t > B.climax + 2.6;
  eyes.forEach((e) => {
    e.visible = ev;
    e.material.opacity = clamp((t - B.climax - 2.6) / 0.4);
  });
  // your hand rises to the handle on "stand", flinches back when the phone buzzes
  const hin = ease(clamp((t - B.stand - 1.3) / 0.9)) * (1 - ease(clamp((t - B.phone) / 0.35)));
  hand.visible = hin > 0.01;
  hand.position.set(lerp(0.75, 0.9, hin), lerp(0.7, 1.0, hin), lerp(-2.6, -3.87, hin));
  hand.rotation.y = 0.15;
  blanket.position.y = 0.62 + Math.sin(t * 1.6) * 0.004;
  clockGlow.intensity = 1.2;
  renderer.render(scene, cam);
}
window.addEventListener("hf-seek", (e) => render(e.detail.time));
render(0);
if (window.__horrorReady) window.__horrorReady();
