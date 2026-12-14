// three.js scene for build_race3d.py. __R__ is replaced with the data. Pure function of time: render(t).
import * as THREE from "three";
const R = __R__;
const V100 = 100 / 3.6;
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
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color("#86b2e6");
scene.fog = new THREE.Fog("#a9c8ec", 70, 320);
const cam = new THREE.PerspectiveCamera(55, 1080 / 1920, 0.1, 800);
scene.add(new THREE.HemisphereLight("#d7e8ff", "#46552f", 1.25));
const sun = new THREE.DirectionalLight("#fff0d2", 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 });
sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);
const hash = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const std = (c, r = 0.6, m = 0) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const box = (w, h, d, mat) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const tex = (draw, w = 512, h = 512) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// ground, road, markings, start line
const grass = new THREE.Mesh(new THREE.PlaneGeometry(600, 2000), std("#4f7a35", 1));
grass.rotation.x = -Math.PI / 2;
grass.position.z = -700;
grass.receiveShadow = true;
scene.add(grass);
const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 2000), std("#2b2d33", 0.9));
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.01, -700);
road.receiveShadow = true;
scene.add(road);
const white = std("#f2f2f2", 0.5);
const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.02, 3), white, 3 * 300);
let n = 0;
const m4 = new THREE.Matrix4();
for (const x of [-3, 0, 3])
  for (let i = 0; i < 300; i++) {
    m4.makeTranslation(x, 0.02, 20 - i * 6.5);
    dashes.setMatrixAt(n++, m4);
  }
scene.add(dashes);
for (const x of [-6.6, 6.6]) {
  const e = box(0.25, 0.03, 2000, white);
  e.position.set(x, 0.02, -700);
  scene.add(e);
}
const chk = tex(
  (g, w, h) => {
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 2; j++) {
        g.fillStyle = (i + j) % 2 ? "#111" : "#fff";
        g.fillRect((i * w) / 16, (j * h) / 2, w / 16, h / 2);
      }
  },
  512,
  64,
);
const start = new THREE.Mesh(
  new THREE.PlaneGeometry(13.2, 1.1),
  new THREE.MeshStandardMaterial({ map: chk, roughness: 0.8 }),
);
start.rotation.x = -Math.PI / 2;
start.position.set(0, 0.025, -2.9);
scene.add(start);
// trees
const trunks = new THREE.InstancedMesh(
  new THREE.CylinderGeometry(0.25, 0.35, 2, 6),
  std("#6b4a2b"),
  400,
);
const crowns = new THREE.InstancedMesh(
  new THREE.ConeGeometry(2.2, 5.5, 7),
  std("#2f6b34", 0.9),
  400,
);
crowns.castShadow = true;
for (let i = 0; i < 400; i++) {
  const side = i % 2 ? 1 : -1,
    x = side * (14 + hash(i) * 40),
    z = 60 - (i >> 1) * 7 - hash(i + 9) * 4,
    s = 0.8 + hash(i + 3) * 0.7;
  m4.compose(new THREE.Vector3(x, s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
  trunks.setMatrixAt(i, m4);
  m4.compose(
    new THREE.Vector3(x, 2 * s + 2.4 * s, z),
    new THREE.Quaternion(),
    new THREE.Vector3(s, s, s),
  );
  crowns.setMatrixAt(i, m4);
}
scene.add(trunks, crowns);
// crowd: simple figures that jump when the race starts
const fans = [];
for (let i = 0; i < 18; i++) {
  const g = new THREE.Group(),
    side = i % 2 ? 1 : -1;
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.3, 0.75, 4, 10),
    std(["#e84a5f", "#2a9df4", "#f5c518", "#7bd389", "#ffffff", "#ff8c42"][i % 6]),
  );
  body.position.y = 0.75;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), std("#e8b58f"));
  head.position.y = 1.55;
  head.castShadow = true;
  g.add(body, head);
  g.position.set(side * (8.4 + hash(i + 40) * 2.2), 0, 6 - (i >> 1) * 2.1 - hash(i + 41));
  g.rotation.y = side > 0 ? -Math.PI / 2.3 : Math.PI / 2.3;
  scene.add(g);
  fans.push({ g, ph: hash(i + 77) * 6 });
}

// cars
function car(c, i) {
  const g = new THREE.Group(),
    paint = std(c.color, 0.42, 0.35),
    glass = new THREE.MeshStandardMaterial({
      color: "#1b2533",
      roughness: 0.15,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85,
    });
  const body = new THREE.Group();
  g.add(body);
  const low = c.shape === "coupe",
    L = 4.6;
  const b = box(1.95, low ? 0.5 : 0.6, L, paint);
  b.position.y = low ? 0.58 : 0.63;
  body.add(b);
  const cab = {
    hatch: [1.62, 0.55, 2.3, 0.45],
    sedan: [1.66, 0.52, 2.5, 0.2],
    coupe: [1.6, 0.44, 2.0, 0.55],
  }[c.shape] || [1.66, 0.52, 2.5, 0.2];
  const k = box(cab[0], cab[1], cab[2], glass);
  k.position.set(0, b.position.y + 0.3 + cab[1] / 2, cab[3]);
  body.add(k);
  const roof = box(cab[0] - 0.04, 0.06, cab[2] - 0.5, paint);
  roof.position.set(0, k.position.y + cab[1] / 2, cab[3] + 0.05);
  body.add(roof);
  if (low) {
    const sp = box(1.8, 0.08, 0.35, paint);
    sp.position.set(0, 1.12, 2.15);
    body.add(sp);
  }
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 16, 12),
    std(i % 2 ? "#ffffff" : "#222222", 0.4),
  );
  head.position.set(-0.42, k.position.y + 0.02, cab[3] + 0.1);
  body.add(head);
  for (const x of [-0.65, 0.65]) {
    const hl = box(
      0.42,
      0.12,
      0.05,
      new THREE.MeshStandardMaterial({
        color: "#fff",
        emissive: "#fff6d8",
        emissiveIntensity: 1.5,
      }),
    );
    hl.position.set(x, b.position.y + 0.1, -L / 2 - 0.01);
    body.add(hl);
    const tl = box(
      0.42,
      0.1,
      0.05,
      new THREE.MeshStandardMaterial({
        color: "#a00",
        emissive: "#ff1a1a",
        emissiveIntensity: 1.2,
      }),
    );
    tl.position.set(x, b.position.y + 0.12, L / 2 + 0.01);
    body.add(tl);
  }
  const wheels = [];
  for (const [x, z] of [
    [-0.9, -1.45],
    [0.9, -1.45],
    [-0.9, 1.45],
    [0.9, 1.45],
  ]) {
    const p = new THREE.Group();
    p.position.set(x, 0.36, z);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 20), std("#111", 0.8));
    w.rotation.z = Math.PI / 2;
    w.castShadow = true;
    const rim = box(0.31, 0.12, 0.5, std("#c9ccd2", 0.3, 0.8));
    p.add(w, rim);
    g.add(p);
    wheels.push(p);
  }
  g.position.x = R.X[i];
  scene.add(g);
  let cover = null;
  if (c.covered) {
    const q = tex((x, w, h) => {
      x.fillStyle = "#8d939b";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#FFD21F";
      x.font = "bold 380px sans-serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("?", w / 2, h / 2 + 20);
    });
    const cm = new THREE.MeshStandardMaterial({
      color: "#9aa0a8",
      roughness: 1,
      transparent: true,
    });
    const qm = new THREE.MeshStandardMaterial({ map: q, roughness: 1, transparent: true });
    cover = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.55, 4.95), [qm, cm, qm, cm, cm, qm]);
    cover.castShadow = true;
    cover.position.y = 0.8;
    g.add(cover);
  }
  const label = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex(
        (x, w, h) => {
          x.fillStyle = "#0E0F12";
          x.beginPath();
          x.roundRect(8, 8, w - 16, h - 16, 40);
          x.fill();
          x.fillStyle = c.covered ? "#FF3B30" : "#FFD21F";
          x.font = "bold 120px sans-serif";
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText(c.name, w / 2, h / 2 + 6);
        },
        640,
        200,
      ),
      transparent: true,
    }),
  );
  label.scale.set(3.2, 1, 1);
  label.position.y = 3.2;
  g.add(label);
  return { g, body, wheels, cover, label, T: c.T, x: R.X[i] };
}
const cars = R.cars.map(car);

// motion: constant acceleration to 100 km/h, then cruise; reset for the loop frame
const raceT = (t) => (t >= R.loop ? 0 : Math.max(0, t - R.race));
function dist(c, tr) {
  const a = V100 / c.T;
  return tr < c.T ? 0.5 * a * tr * tr : 0.5 * a * c.T * c.T + V100 * (tr - c.T);
}
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
function pose(s, t) {
  const [t0, kind, k] = s,
    t1 = (R.shots[R.shots.indexOf(s) + 1] || [t0 + 8])[0],
    u = Math.min(1, Math.max(0, (t - t0) / Math.max(0.1, t1 - t0)));
  const zc = -dist(cars[R.C], raceT(t)),
    x = R.X[k];
  if (kind === "hook") return [lerp3([3, 6.5, -19], [2.5, 5.5, -16.5], u), [0, 2.2, 0]];
  if (kind === "car")
    return [
      lerp3([x + (x > 0 ? -3 : 3), 3.6, -10.5], [x + (x > 0 ? -2.4 : 2.4), 3.2, -9], u),
      [x, 1.6, 0],
    ];
  if (kind === "cover")
    return [lerp3([x + (x > 0 ? -3 : 3), 3.6, -10], [x + (x > 0 ? -2 : 2), 3, -8], u), [x, 1.7, 0]];
  if (kind === "race")
    return [
      [R.X[R.C] * 0.35, 9 - u * 2, zc + 20],
      [R.X[R.C] * 0.2, 2, zc - 4],
    ];
  if (kind === "payoff")
    return [
      [x + 4.5, 2.6, zc - 12 + u * 2],
      [x, 1.6, zc],
    ];
  if (kind === "cta") {
    const zm = cars.reduce((a, c) => a - dist(c, raceT(t)), 0) / cars.length;
    return [
      [0, 18 + u * 3, zm + 15],
      [0, 0, zm - 3],
    ];
  }
  return [
    [10, 6, -17],
    [0, 2.2, 0],
  ];
}
function render(t) {
  const tr = raceT(t);
  cars.forEach((c) => {
    const d = dist(c, tr);
    c.g.position.z = -d;
    c.wheels.forEach((w) => (w.rotation.x = -d / 0.36));
    const accel = tr > 0 && tr < c.T ? 1 : 0;
    c.body.rotation.x = -0.035 * accel; // squat under launch
    if (c.cover) {
      const u = Math.min(1, Math.max(0, (t - R.reveal) / 0.9)) * (t < R.loop ? 1 : 0);
      c.cover.position.set(Math.sign(c.x || 1) * u * 6, 0.8 + u * 9, u * 4);
      c.cover.rotation.set(-u * 1.2, 0, Math.sign(c.x || 1) * u * 0.8);
      c.cover.material.forEach((m) => (m.opacity = 1 - u));
      c.cover.visible = u < 1;
    }
    c.label.visible = t >= R.shots.find((s) => s[1] === "cta")[0] && t < R.loop;
  });
  fans.forEach((f) => (f.g.position.y = tr > 0 ? Math.abs(Math.sin(tr * 8 + f.ph)) * 0.45 : 0));
  let i = 0;
  while (i + 1 < R.shots.length && t >= R.shots[i + 1][0]) i++;
  let [p, l] = pose(R.shots[i], t);
  const b = (t - R.shots[i][0]) / 0.45;
  if (
    (i > 0 && b < 1 && R.shots[i][1] !== R.shots[i - 1][1]) ||
    (i > 0 && b < 1 && R.shots[i][2] !== R.shots[i - 1][2])
  ) {
    const [pp, pl] = pose(R.shots[i - 1], t),
      u = ease(Math.max(0, b));
    p = lerp3(pp, p, u);
    l = lerp3(pl, l, u);
  }
  cam.position.set(...p);
  cam.lookAt(...l);
  sun.position.set(l[0] - 25, 45, l[2] + 25);
  sun.target.position.set(l[0], 0, l[2]);
  renderer.render(scene, cam);
}
window.addEventListener("hf-seek", (e) => render(e.detail.time));
render(0);
if (window.__raceReady) window.__raceReady();
