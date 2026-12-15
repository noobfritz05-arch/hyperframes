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
renderer.toneMappingExposure = 1.8;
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
const hash = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ease = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// ---------- light ----------
const hemi = new THREE.HemisphereLight("#9a8aa0", "#3a2416", 1.4);
scene.add(hemi);
const moon = new THREE.DirectionalLight("#9db8ff", 3.2);
moon.position.set(-7, 4.5, 0.5);
moon.target.position.set(0.5, 0, -1.5);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.bias = -0.0008;
moon.shadow.normalBias = 0.03;
Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
scene.add(moon, moon.target);
const hall = new THREE.PointLight("#ffb466", 2.2, 3.5, 2); // the light behind the door
hall.position.set(0.6, 0.12, -4.35);
scene.add(hall);
const clockGlow = new THREE.PointLight("#ff2a1a", 0.5, 2.5, 2);
scene.add(clockGlow);

// ---------- room (x -3..3, z -4..3, height 2.6) ----------
const plankT = tex(
  (g, w, h) => {
    g.fillStyle = "#6e4c33";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#664630" : "#74513a";
      g.fillRect(i * 32 + 1, 0, 30, h);
      g.fillStyle = "#3d2a1c";
      g.fillRect(i * 32, 0, 2, h);
    }
  },
  256,
  256,
);
const wall = new THREE.MeshStandardMaterial({ map: plankT, roughness: 0.9 });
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
const paneTex = (city) =>
  tex(
    (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "#0b1530");
      gr.addColorStop(1, city ? "#3a2f4a" : "#2c3d62");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#eef2ff";
      g.beginPath();
      g.arc(w * 0.7, h * 0.22, 26, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 40; i++) g.fillRect(hash(i) * w, hash(i + 3) * h * 0.5, 2, 2);
      if (city)
        for (let i = 0; i < 9; i++) {
          const x = i * 58 - 10,
            hh = 90 + hash(i + 20) * 120;
          g.fillStyle = "#0a0c14";
          g.fillRect(x, h - hh, 52, hh);
          g.fillStyle = "#f2b84b";
          for (let k = 0; k < 14; k++)
            if (hash(i * 31 + k) > 0.6)
              g.fillRect(x + 6 + (k % 3) * 15, h - hh + 10 + Math.floor(k / 3) * 22, 8, 10);
        }
      else
        for (let i = 0; i < 14; i++) {
          const x = i * 40 - 10,
            hh = 70 + hash(i + 40) * 90;
          g.fillStyle = "#08101c";
          g.beginPath();
          g.moveTo(x, h);
          g.lineTo(x + 22, h - hh);
          g.lineTo(x + 44, h);
          g.fill();
        }
    },
    512,
    256,
  );
const paneForest = paneTex(false);
const paneCity = paneTex(true);
paneForest.wrapS = paneCity.wrapS = THREE.ClampToEdgeWrapping;
const pane = new THREE.MeshBasicMaterial({ map: paneForest, color: "#aab4cc" });
{
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.1), pane);
  pm.rotation.y = Math.PI / 2;
  pm.position.set(-3.08, 1.45, -0.2);
  scene.add(pm);
}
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
const blanket = box(1.55, 0.3, 1.35, std("#8a2f3c", 0.95), -1.6, 0.8, 1.55);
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
// salt: a jar (before the night) and a line in front of the door
const saltM = std("#f2f2ee", 0.9);
const saltLine = new THREE.Group();
scene.add(saltLine);
const saltBright = new THREE.MeshStandardMaterial({
  color: "#ffffff",
  roughness: 0.9,
  emissive: "#9aa6c0",
  emissiveIntensity: 0.35,
});
box(0.95, 0.02, 0.12, saltBright, 0.6, 0.01, -3.7, saltLine);
for (let i = 0; i < 40; i++)
  box(
    0.02,
    0.012,
    0.02,
    saltBright,
    0.13 + hash(i) * 0.94,
    0.006,
    -3.7 + (hash(i + 50) - 0.5) * 0.3,
    saltLine,
  );
const jar = new THREE.Group();
jar.position.set(2.2, 0.505, 0.3);
scene.add(jar);
const glass = new THREE.MeshStandardMaterial({
  color: "#cfe3ff",
  roughness: 0.1,
  transparent: true,
  opacity: 0.35,
});
const jarG = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 20), glass);
jarG.position.y = 0.1;
jar.add(jarG);
const jarS = new THREE.Mesh(
  new THREE.CylinderGeometry(0.064, 0.064, 0.14, 20),
  std("#ffffff", 0.9, "#55504a"),
);
jarS.position.y = 0.07;
jar.add(jarS);
const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.03, 20), std("#8a6a3a", 0.5));
lid.position.y = 0.215;
jar.add(lid);
const jarLight = new THREE.PointLight("#ffb060", 0, 2.5, 2); // a candle next to the jar
jarLight.position.set(2.0, 0.8, 0.6);
scene.add(jarLight);
// mourning photo + candle on the nightstand (the present)
const memo = new THREE.Group();
memo.position.set(-0.62, 0.5, 0.82);
memo.rotation.y = -0.35;
scene.add(memo);
const photoT = tex(
  (g, w, h) => {
    g.fillStyle = "#c9b9a0";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#3a2e26";
    g.beginPath();
    g.arc(w / 2, h * 0.4, w * 0.2, 0, Math.PI * 2);
    g.fill();
    g.fillRect(w * 0.22, h * 0.62, w * 0.56, h * 0.4);
    g.fillStyle = "#000";
    g.save();
    g.translate(w * 0.82, 0);
    g.rotate(Math.PI / 4);
    g.fillRect(0, -18, 140, 36); // black mourning ribbon
    g.restore();
  },
  128,
  160,
);
box(0.18, 0.23, 0.02, std("#2a1d14", 0.6), 0, 0.115, 0, memo);
const photo = new THREE.Mesh(
  new THREE.PlaneGeometry(0.15, 0.19),
  new THREE.MeshBasicMaterial({ map: photoT, color: "#8a8a8a" }),
);
photo.position.set(0, 0.115, 0.011);
memo.add(photo);
const candle = new THREE.Group();
candle.position.set(-0.3, 0.5, 1.0);
scene.add(candle);
box(0.05, 0.12, 0.05, std("#efe6d2", 0.8), 0, 0.06, 0, candle);
const flame = new THREE.Mesh(
  new THREE.SphereGeometry(0.014, 10, 8),
  new THREE.MeshBasicMaterial({ color: "#ffd27a" }),
);
flame.scale.y = 1.8;
flame.position.y = 0.15;
candle.add(flame);
const candleLight = new THREE.PointLight("#ffa040", 0, 2.2, 2);
candleLight.position.set(-0.3, 0.75, 1.05);
scene.add(candleLight);

function tipM0() {
  return std("#e6eef8", 1);
}
// ---------- exterior set at x 60: farmhouse at the edge of a snowy forest ----------
const X = 60;
const ext = new THREE.Group();
scene.add(ext);
const snowM = std("#c9d6ea", 1);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), snowM);
ground.rotation.x = -Math.PI / 2;
ground.position.set(X, 0, -10);
ground.receiveShadow = true;
ext.add(ground);
const houseM = std("#4a3426", 0.9);
box(8, 3.6, 6, houseM, X, 1.8, -10, ext);
const roofShape = new THREE.Shape();
roofShape.moveTo(-4.6, 0);
roofShape.lineTo(0, 2.8);
roofShape.lineTo(4.6, 0);
roofShape.lineTo(-4.6, 0);
const roof = new THREE.Mesh(
  new THREE.ExtrudeGeometry(roofShape, { depth: 6.8, bevelEnabled: false }),
  std("#e6eef8", 1),
);
roof.position.set(X, 3.6, -13.4);
roof.castShadow = true;
ext.add(roof);
const winLit = std("#000", 1, "#ffb35c");
const winDark = std("#0c1220", 0.4);
box(1.1, 1.0, 0.05, winLit, X - 2.6, 2.0, -6.98, ext);
box(1.1, 1.0, 0.05, winDark, X + 2.6, 2.0, -6.98, ext);
box(1.2, 2.2, 0.06, std("#2a1c12", 0.8), X, 1.1, -6.97, ext); // front door
box(1.6, 0.012, 0.12, saltM, X, 0.012, -6.7, ext); // salt line on the doorstep
box(0.8, 2.2, 0.8, std("#5a4a40", 0.9), X + 2.2, 5.6, -10.5, ext); // chimney
box(0.86, 0.12, 0.86, tipM0(), X + 2.2, 6.75, -10.5, ext);
const frameW = std("#c9b79a", 0.7);
for (const wx of [X - 2.6, X + 2.6]) {
  box(1.3, 0.1, 0.08, frameW, wx, 2.55, -6.95, ext);
  box(1.3, 0.1, 0.08, frameW, wx, 1.45, -6.95, ext);
  box(0.06, 1.0, 0.08, frameW, wx, 2.0, -6.95, ext);
}
box(1.4, 0.1, 0.1, frameW, X, 2.25, -6.94, ext);
for (let i = 0; i < 14; i++)
  box(0.1, 0.9, 0.1, std("#2a1d14", 0.9), X - 9 + i * 1.4, 0.45, -1.5, ext); // fence
box(18.5, 0.08, 0.06, std("#2a1d14", 0.9), X - 0.0, 0.75, -1.5, ext);
const extLight = new THREE.PointLight("#ffb35c", 2.5, 8, 2);
extLight.position.set(X - 2.6, 2.0, -6.2);
ext.add(extLight);
const pineM = std("#16261f", 0.9);
const tipM = std("#dfe8f4", 1);
for (let i = 0; i < 70; i++) {
  const a = hash(i) * Math.PI * 1.25 + Math.PI * 0.9;
  const r = 14 + hash(i + 99) * 22;
  const x = X + Math.cos(a) * r;
  const z = -10 + Math.sin(a) * r * 0.9;
  const h = 6 + hash(i + 7) * 6;
  const tr = new THREE.Mesh(new THREE.ConeGeometry(h * 0.28, h, 7), pineM);
  tr.position.set(x, h / 2, z);
  tr.castShadow = true;
  ext.add(tr);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(h * 0.1, h * 0.25, 7), tipM);
  tip.position.set(x, h * 0.92, z);
  ext.add(tip);
}
const moonBall = new THREE.Mesh(
  new THREE.SphereGeometry(3, 20, 14),
  new THREE.MeshBasicMaterial({ color: "#eef2ff", fog: false }),
);
moonBall.position.set(X - 30, 38, -90);
ext.add(moonBall);
// footprints from the forest to the doorstep, ending exactly at the salt
const printM = new THREE.MeshBasicMaterial({ color: "#3e4a63" });
const prints = [];
for (let i = 0; i < 22; i++) {
  const u = i / 21;
  const x = X + 13 - 13 * u + (i % 2 ? 0.22 : -0.22);
  const z = -2 - 4.55 * u * u - 3 * u * (1 - u);
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), printM);
  f.scale.set(0.75, 1.6, 1);
  f.rotation.x = -Math.PI / 2;
  f.rotation.z = Math.atan2(13, 4.55) * 0.6;
  f.position.set(x, 0.01, z);
  ext.add(f);
  prints.push(f);
}
// snowfall (deterministic)
const flakes = new THREE.BufferGeometry();
const NF = 900;
const fp = new Float32Array(NF * 3);
flakes.setAttribute("position", new THREE.BufferAttribute(fp, 3));
const flakeM = new THREE.PointsMaterial({
  color: "#ffffff",
  size: 0.07,
  transparent: true,
  opacity: 0.9,
});
ext.add(new THREE.Points(flakes, flakeM));
const snowAt = (t) => {
  for (let i = 0; i < NF; i++) {
    fp[i * 3] = X - 14 + hash(i) * 28 + Math.sin(t * 0.6 + i) * 0.3;
    fp[i * 3 + 1] = (((hash(i + 5) * 14 - t * 0.9) % 14) + 14) % 14;
    fp[i * 3 + 2] = -20 + hash(i + 11) * 34;
  }
  flakes.attributes.position.needsUpdate = true;
};
const MOOD = {
  night: { bg: "#0b0a10", fog: "#1a1612", hemi: 2.3, moon: 2.8 },
  ext: { bg: "#0b1426", fog: "#16223a", hemi: 1.6, moon: 2.6 },
  morning: { bg: "#c3cedc", fog: "#c9d2de", hemi: 3.4, moon: 2.4 },
};
// ---------- people: simple stylized figures with big eyes (protagonist, grandma, the dark figure) ----------
const capsule = (r, len, mat) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), mat);
  m.castShadow = true;
  return m;
};
function person(o) {
  const g = new THREE.Group();
  const skinM = std(o.skin || "#e8b896", 0.7);
  const shirtM = std(o.shirt, 0.85);
  const pantsM = std(o.pants || "#2a2f3a", 0.9);
  const hairM = std(o.hair, 0.8);
  const legs = [-0.1, 0.1].map((x) => {
    const l = capsule(0.075, 0.7, pantsM);
    l.position.set(x, 0.43, 0);
    g.add(l);
    return l;
  });
  const torso = capsule(0.19, 0.42, shirtM);
  torso.position.y = 1.08;
  g.add(torso);
  const head = new THREE.Group();
  head.position.y = 1.52;
  g.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), skinM);
  skull.castShadow = true;
  head.add(skull);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairM,
  );
  hair.rotation.x = -0.35;
  hair.position.set(0, 0.02, -0.02);
  head.add(hair);
  if (o.bun) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), hairM);
    bun.position.set(0, 0.12, -0.14);
    head.add(bun);
  }
  const white = new THREE.MeshBasicMaterial({ color: o.eyeColor || "#f4f1ea" });
  const black = new THREE.MeshBasicMaterial({ color: "#111" });
  const pupils = [];
  [-0.06, 0.06].forEach((x) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), white);
    e.position.set(x, 0.02, 0.145);
    e.scale.z = 0.5;
    head.add(e);
    if (!o.noPupils) {
      const pu = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), black);
      pu.position.set(x, 0.02, 0.17);
      head.add(pu);
      pupils.push(pu);
    }
    if (o.glasses) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 6, 20), black);
      ring.position.set(x, 0.02, 0.17);
      head.add(ring);
    }
  });
  const arms = [-1, 1].map((side) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.25, 1.3, 0);
    g.add(sh);
    const a = capsule(0.06, 0.45, shirtM);
    a.position.y = -0.27;
    sh.add(a);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), skinM);
    hand.position.y = -0.55;
    sh.add(hand);
    return sh;
  });
  if (o.scale) g.scale.setScalar(o.scale);
  scene.add(g);
  return { g, head, arms, legs, pupils };
}
const me = person({ shirt: "#3f5f8a", hair: "#5a3a22" });
const oma = person({
  shirt: "#8a2e2e",
  pants: "#3a3030",
  hair: "#d8d8d8",
  bun: true,
  glasses: true,
  scale: 0.92,
});
const shade = person({
  shirt: "#050505",
  pants: "#050505",
  hair: "#050505",
  skin: "#070707",
  eyeColor: "#d9e4ff",
  noPupils: true,
  scale: 1.25,
});
const myPhone = new THREE.Mesh(
  new THREE.BoxGeometry(0.08, 0.15, 0.01),
  new THREE.MeshBasicMaterial({ color: "#cfe0ff" }),
);
scene.add(myPhone);
box(0.6, 0.12, 0.35, std("#e9e6df", 0.95), -1.6, 0.66, 2.62); // pillow
function phoneHands() {
  me.arms.forEach((a, i) => a.rotation.set(-1.45, 0, i ? -0.35 : 0.35));
  me.head.rotation.x = 0.35;
  myPhone.visible = true;
  const v = new THREE.Vector3(0, 1.28, 0.42);
  me.g.updateMatrixWorld();
  me.g.localToWorld(v);
  myPhone.position.copy(v);
  myPhone.quaternion.copy(me.g.quaternion);
  myPhone.rotateX(-0.5);
}
// actor states over time: where the protagonist is and how they stand
function act(t) {
  let st = "hidden";
  let since = 0;
  for (const [k, v] of H.actor || [])
    if (t >= k) {
      st = v;
      since = t - k;
    }
  const g = me.g;
  g.visible = st !== "hidden";
  g.rotation.set(0, 0, 0);
  me.arms.forEach((a) => a.rotation.set(0, 0, 0));
  me.head.rotation.set(0, 0, 0);
  me.legs.forEach((l) => (l.visible = true));
  myPhone.visible = false;
  const breath = Math.sin(t * 2.2) * 0.01;
  if (st === "bed") {
    g.position.set(-1.6, 0.74, 1.05);
    g.rotation.set(-Math.PI / 2, Math.PI, 0, "YXZ");
  } else if (st === "situp" || st === "bedphone") {
    g.position.set(-1.6, -0.12 + breath, 2.3);
    g.rotation.y = Math.PI;
    me.legs.forEach((l) => (l.visible = false));
    if (st === "bedphone") phoneHands();
  } else if (st === "salt") {
    g.position.set(0.45, 0, -2.25);
    g.rotation.y = Math.PI;
    me.arms[0].rotation.z = -0.45 - Math.sin(since * 3) * 0.1;
    me.arms[1].rotation.z = 0.45 + Math.sin(since * 3) * 0.1;
    me.head.rotation.z = Math.sin(since * 2) * 0.08;
  } else if (st === "door") {
    g.position.set(0.85, 0, -3.35);
    g.rotation.y = Math.PI;
    me.arms[0].rotation.set(-1.1, 0, 0.2);
  } else if (st === "phone") {
    g.position.set(0.45, 0, -3.25);
    g.rotation.y = 0; // back to the door, reading
    phoneHands();
  } else if (st === "back") {
    g.position.set(0.15, 0, -2.2 + Math.min(0.6, since * 0.15));
    g.rotation.y = Math.PI;
  }
  me.pupils.forEach((p) => p.scale.setScalar(st === "hidden" || st === "salt" ? 1 : 0.65));
  // grandma hands over the salt; the dark figure waits at the farmhouse door in the hook
  oma.g.visible = on(t, "oma") && t < (B.omaEnd || 0);
  oma.g.position.set(-2.1, 0, -1.6);
  oma.g.rotation.y = 0.9;
  oma.arms.forEach((a) => a.rotation.set(-1.1, 0, 0));
  if (oma.g.visible) {
    const v = new THREE.Vector3(0, 1.02, 0.5);
    oma.g.updateMatrixWorld();
    oma.g.localToWorld(v);
    jar.position.set(v.x, v.y - 0.1, v.z);
  } else jar.position.set(2.2, 0.505, 0.3);
  shade.g.visible = t < (B.shadeEnd || 0);
  shade.g.position.set(X, 0, -6.2);
  shade.g.rotation.y = Math.PI;
}

// a cold phone light that falls on the room while a screen is up
const glow = new THREE.PointLight("#9cc0ff", 0, 6, 1.5);
scene.add(glow);
const fill = new THREE.PointLight("#ffe6cc", 1.1, 5, 1.2); // keeps the subject in front of the camera readable
scene.add(fill);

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
  salt: [
    [1.55, 0.98, -0.35],
    [2.2, 0.62, 0.3],
  ],
  saltline: [
    [0.25, 0.75, -2.55],
    [0.6, 0.02, -3.72],
  ],
  bedface: [
    [-1.05, 1.3, 1.75],
    [-1.6, 0.8, 2.5],
  ],
  situp: [
    [-0.75, 1.45, 0.85],
    [-1.6, 1.3, 2.2],
  ],
  atdoor: [
    [-0.7, 1.55, -2.3],
    [0.7, 1.1, -3.7],
  ],
  handleside: [
    [1.65, 1.35, -3.0],
    [0.9, 1.0, -3.95],
  ],
  phoneface: [
    [0.62, 1.5, -2.3],
    [0.45, 1.35, -3.25],
  ],
  backoff: [
    [-1.3, 1.5, 0.6],
    [0.4, 1.0, -3.8],
  ],
  grandma: [
    [-0.85, 1.45, -0.6],
    [-2.05, 1.25, -1.55],
  ],
  saltme: [
    [0.75, 1.15, -3.85],
    [0.45, 1.05, -2.2],
  ],
  extfigure: [
    [X + 2.4, 1.6, -1.2],
    [X, 1.5, -6.5],
  ],
  candle: [
    [-1.0, 0.86, 1.6],
    [-0.5, 0.62, 0.88],
  ],
  ext: [
    [X + 3, 1.7, 3],
    [X, 2.0, -8],
  ],
  extwide: [
    [X - 9, 3.8, 13],
    [X, 2.2, -9],
  ],
  forest: [
    [X + 7, 1.6, -0.5],
    [X + 17, 3.2, -14],
  ],
  extmorning: [[X + 7, 2.4, 4], [X + 3, 0, -5.5], "morning"],
  footsteps: [[X + 1.3, 1.2, -4.0], [X + 0.2, 0, -6.6], "morning"],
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

const shotAt = (t) => {
  let i = 0;
  while (i + 1 < S.length && t >= S[i + 1][0]) i++;
  return S[i][1];
};
function render(t) {
  act(t);
  shade.head.rotation.y = Math.PI * ease(clamp((t - (B.shadeTurn ?? 999)) / 0.6));
  const [p, l] = camPose(t);
  const pose = POSE[shotAt(t)];
  const mood = MOOD[pose[2] || (pose[0][0] > 30 ? "ext" : "night")];
  const kn = hit(t, H.knocks);
  const sh = kn * 0.01 + hit(t, [H.sting], 0.5) * 0.02;
  cam.position.set(p[0] + Math.sin(t * 91) * sh, p[1] + Math.sin(t * 73) * sh, p[2]);
  cam.lookAt(...l);
  fill.position.set(p[0], p[1] + 0.3, p[2]);
  fill.intensity = pose[0][0] > 30 ? 0.6 : on(t, "lightsout") && !on(t, "present") ? 0.45 : 1.1;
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
  hemi.intensity = mood.hemi * dim;
  moon.intensity = mood.moon * dim;
  scene.background.set(mood.bg);
  scene.fog.color.set(mood.fog);
  // only one set is drawn: the snow ground lies at y 0 like the room floor (z-fighting = flicker)
  ext.visible = pose[0][0] > 30;
  scene.fog.density = pose[0][0] > 30 ? 0.018 : 0.035;
  winLit.emissiveIntensity = mood === MOOD.morning ? 0.2 : 1;
  moon.color.set(mood === MOOD.morning ? "#ffe2c0" : "#9db8ff");
  pane.map = on(t, "present") ? paneCity : paneForest;
  extLight.intensity = mood === MOOD.morning ? 0 : 2.5;
  snowAt(t);
  // story props
  saltLine.visible = on(t, "salt") && !on(t, "present");
  jar.visible = !on(t, "salt") || t < B.salt;
  jarLight.intensity = jar.visible && B.jar !== undefined && t >= B.jar ? 1.6 : 0;
  prints.forEach((f) => (f.visible = on(t, "prints")));
  memo.visible = candle.visible = on(t, "present");
  candleLight.intensity = on(t, "present")
    ? 1.3 + Math.sin(t * 13) * 0.15 + Math.sin(t * 7.3) * 0.1
    : 0;
  flame.scale.y = 1.8 + Math.sin(t * 11) * 0.2;
  // the handle turns by itself; optional door gap with eyes
  handle.rotation.z = on(t, "handle") ? -0.75 * ease(clamp((t - B.handle - 0.5) / 2.5)) : 0;
  if (on(t, "rattle") && t < B.rattle + (H.rattleLen || 4))
    handle.rotation.z =
      -0.45 *
      Math.max(0, Math.sin((t - B.rattle) * 9)) *
      (Math.sin((t - B.rattle) * 2.1) > -0.3 ? 1 : 0);
  if (on(t, "present") && on(t, "handle2"))
    handle.rotation.z = -0.6 * ease(clamp((t - B.handle2) / 1.5));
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
  blanket.position.y = 0.8 + Math.sin(t * 1.6) * 0.004;
  renderer.render(scene, cam);
}
window.addEventListener("hf-seek", (e) => render(e.detail.time));
render(0);
if (window.__horrorReady) window.__horrorReady();
