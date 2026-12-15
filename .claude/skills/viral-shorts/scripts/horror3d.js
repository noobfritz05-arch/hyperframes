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
const hemi = new THREE.HemisphereLight("#4a5f99", "#1a120c", 1.4);
scene.add(hemi);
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
const clockGlow = new THREE.PointLight("#ff2a1a", 0.5, 2.5, 2);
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
const pane = new THREE.MeshBasicMaterial({ color: "#41557f" });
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
// two pale eyes in the dark hallway, seen only through the opened gap (event "dooropen")
const eyeM = new THREE.MeshBasicMaterial({ color: "#fff6e8", transparent: true, fog: false });
const eye = (x, y, z, parent = scene) => {
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 10), eyeM);
  e.position.set(x, y, z);
  parent.add(e);
  return e;
};
const hallEyes = [eye(0.57, 1.55, -4.75), eye(0.71, 1.55, -4.75)];
// bed (camera lies in it), nightstand with clock, chair, wardrobe on the right wall behind you
box(1.5, 0.35, 2.3, std("#2a2018"), -1.6, 0.2, 1.75);
box(1.4, 0.22, 2.2, std("#c9ccd6", 0.95), -1.6, 0.48, 1.75);
const blanket = box(1.5, 0.14, 1.5, std("#5a2430", 0.95), -1.6, 0.62, 2.05);
box(1.5, 0.9, 0.1, std("#2a2018"), -1.6, 0.6, 2.95);
box(0.45, 0.5, 0.4, wood, -0.45, 0.25, 0.9);
const clockC = document.createElement("canvas");
clockC.width = 256;
clockC.height = 128;
const clockT = new THREE.CanvasTexture(clockC);
clockT.colorSpace = THREE.SRGBColorSpace;
let clockShown = "";
const drawClock = (txt) => {
  if (txt === clockShown) return;
  clockShown = txt;
  const g = clockC.getContext("2d");
  g.fillStyle = "#0b0b0b";
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#ff2a1a";
  g.font = "bold 96px monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(txt, 128, 68);
  clockT.needsUpdate = true;
};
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
box(0.45, 0.05, 0.45, wood, 2.2, 0.48, 0.4); // chair with a jacket that looks like someone sitting
box(0.45, 0.6, 0.05, wood, 2.2, 0.8, 0.62);
box(0.38, 0.55, 0.2, std("#1c1f27", 1), 2.2, 0.85, 0.52);
box(0.2, 0.2, 0.2, std("#1c1f27", 1), 2.2, 1.22, 0.54);
const wardM = std("#6b4a33", 0.8);
const wardFill = new THREE.PointLight("#7088cc", 1.6, 4, 1.5); // faint cold light on the wardrobe
wardFill.position.set(1.1, 2.1, 1.3);
scene.add(wardFill);
box(0.04, 2.2, 1.0, std("#0a0806", 1), 3.02, 1.1, 1.9); // dark back panel (hollow inside)
box(0.62, 0.06, 1.04, wardM, 2.74, 2.22, 1.9);
box(0.62, 0.06, 1.04, wardM, 2.74, 0.03, 1.9);
box(0.62, 2.2, 0.04, wardM, 2.74, 1.1, 1.38);
box(0.62, 2.2, 0.04, wardM, 2.74, 1.1, 2.42);
box(0.04, 2.14, 0.5, wardM, 2.44, 1.1, 1.65); // fixed left door
const wDoor = new THREE.Group(); // right door, hinge at z 2.4, opens into the room
wDoor.position.set(2.44, 0, 2.4);
scene.add(wDoor);
box(0.04, 2.14, 0.5, wardM, 0, 1.1, -0.25, wDoor);
box(0.03, 0.14, 0.03, brass, -0.035, 1.1, -0.45, wDoor);
box(0.03, 0.14, 0.03, brass, 2.405, 1.1, 1.85); // knob of the fixed door
const wardEyes = [eye(2.7, 1.62, 1.985), eye(2.7, 1.62, 2.075)];
// a cold phone light that falls on the room while a screen is up
const glow = new THREE.PointLight("#9cc0ff", 0, 6, 1.5);
scene.add(glow);

// ---------- shots: hard cuts (optional blend) with a slow push; poses are [position, look-at] ----------
const POSE = {
  bed: [
    [-1.2, 1.12, 2.25],
    [0.6, 1.0, -4],
  ],
  window: [
    [-1.1, 1.15, 2.1],
    [-3, 1.4, -0.2],
  ],
  low: [
    [0.25, 0.35, -2.55],
    [0.6, 0.05, -4],
  ],
  clock: [
    [-0.8, 0.78, 1.45],
    [-0.45, 0.6, 0.9],
  ],
  door: [
    [-0.3, 1.3, -0.6],
    [0.6, 1.15, -4],
  ],
  handle: [
    [0.45, 1.25, -3.0],
    [0.95, 1.0, -4],
  ],
  gap: [
    [1.55, 1.5, -2.3],
    [1.0, 1.35, -4.35],
  ],
  wardrobe: [
    [-1.15, 1.15, 2.2],
    [2.4, 1.2, 1.9],
  ],
  wardrobeClose: [
    [0.95, 1.35, 1.75],
    [2.44, 1.5, 1.95],
  ],
};
const S = H.shots; // [time, pose, blend seconds]
const shotPose = (i, t) => {
  const [t0, name] = S[i];
  const t1 = i + 1 < S.length ? S[i + 1][0] : H.end;
  let u = clamp((t - t0) / (t1 - t0));
  if (i === S.length - 1 && name === S[0][1]) u = 1 - clamp((t - t0) / (H.loop - t0)); // ends on frame 0
  const [p, l] = POSE[name];
  return [lerp3(p, l, 0.09 * u), l];
};
function camPose(t) {
  let i = 0;
  while (i + 1 < S.length && t >= S[i + 1][0]) i++;
  let [p, l] = shotPose(i, t);
  const bl = S[i][2] || 0;
  if (i > 0 && bl > 0 && t < S[i][0] + bl) {
    const [pp, pl] = shotPose(i - 1, t);
    const u = ease((t - S[i][0]) / bl);
    p = lerp3(pp, p, u);
    l = lerp3(pl, l, u);
  }
  return [p, l];
}
const hit = (t, list, d = 0.18) =>
  list.reduce((a, k) => a + (t >= k && t < k + d ? Math.exp(-(t - k) * 22) : 0), 0);
const B = H.b;
const on = (t, k) => B[k] !== undefined && t >= B[k] && t < H.loop;

function render(t) {
  const [p, l] = camPose(t);
  const kn = hit(t, H.knocks);
  const sh = kn * 0.01 + hit(t, [H.sting], 0.5) * 0.02;
  cam.position.set(p[0] + Math.sin(t * 91) * sh, p[1] + Math.sin(t * 73) * sh, p[2]);
  cam.lookAt(...l);
  // the knocked-on door rattles: the room door first, the wardrobe at the end
  const wk = B.wardrobe !== undefined && t > B.wardrobe;
  door.position.z = wk ? 0 : -kn * 0.01;
  // hallway light (feet shadows in it) dies on "lightsout"
  const lit = t >= H.loop ? 1 : on(t, "lightsout") ? 1 - clamp((t - B.lightsout - 0.8) / 0.5) : 1;
  hall.intensity = 2.2 * lit;
  spillM.opacity = lit;
  slitM.color.setRGB(lit + 0.02, 0.81 * lit + 0.02, 0.54 * lit + 0.02);
  const fv = on(t, "feet") && lit > 0.5;
  feet.forEach((f, i) => {
    f.visible = fv;
    f.position.x = (i ? 0.75 : 0.43) + Math.sin((t - (B.feet || 0)) * 0.7) * 0.03;
  });
  // darkness after the display goes off; some moonlight returns for the final shot
  const dk = on(t, "dark") ? 1 - 0.55 * clamp((t - B.wardrobe) / 1.2) * (wk ? 1 : 0) : 0;
  const dim = 1 - 0.8 * clamp(dk);
  hemi.intensity = 1.4 * dim;
  moon.intensity = 3.2 * dim;
  // the handle turns by itself; optional door gap with eyes
  handle.rotation.z = on(t, "handle") ? -0.75 * ease(clamp((t - B.handle - 0.5) / 2.5)) : 0;
  const du = on(t, "dooropen") ? ease(clamp((t - B.dooropen) / 1.4)) : 0;
  hinge.rotation.y = -0.6 * du;
  hallEyes.forEach((e) => (e.visible = du > 0.9));
  // the wardrobe door creaks open behind you, then the eyes
  const wu = on(t, "wardrobe") ? ease(clamp((t - B.wardrobe - 0.6) / 2.2)) : 0;
  wDoor.rotation.y = -0.85 * wu + (wk ? kn * 0.04 : 0);
  const ev = on(t, "knock") ? clamp((t - B.knock + 0.2) / 0.5) : 0;
  wardEyes.forEach((e) => {
    e.visible = ev > 0;
    e.material.opacity = ev;
  });
  // phone light while a screen is up (not in the dark)
  const g = H.glow.reduce(
    (a, [a0, a1]) => Math.max(a, clamp((t - a0) / 0.3) * clamp((a1 - t) / 0.3)),
    0,
  );
  glow.intensity = 3 * g;
  glow.position.set(p[0], p[1] - 0.2, p[2]);
  // clock time
  drawClock(H.clockTimes.reduce((a, [k, v]) => (t >= k ? v : a), H.clockTimes[0][1]));
  blanket.position.y = 0.62 + Math.sin(t * 1.6) * 0.004;
  renderer.render(scene, cam);
}
window.addEventListener("hf-seek", (e) => render(e.detail.time));
render(0);
if (window.__horrorReady) window.__horrorReady();
