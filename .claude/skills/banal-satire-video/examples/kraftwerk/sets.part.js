  // ================= KRAFTWERK =================
  const skyDay = new THREE.Color(0xf3c9a0); // dusk
  const skyNight = new THREE.Color(0x0e1630);

  // ---------------- POWER PLANT (x = 0) ----------------
  const plant = new THREE.Group();
  scene.add(plant);
  box(80, 0.06, 60, 0x8a9a6a, 0, -0.03, -10, plant);
  box(6, 0.04, 6, 0x9a9a9a, 0, 0.0, 0.5, plant); // concrete pad
  // control panel with the giant main switch
  const panelM = mat(0x5a6470);
  box(2.6, 1.7, 0.5, panelM, 0, 0.85, -0.25, plant);
  box(2.7, 0.08, 0.6, 0x3a4048, 0, 1.74, -0.25, plant);
  for (let i = 0; i < 3; i++) {
    cyl(0.14, 0.14, 0.04, 16, 0xf4f4f0, -0.9 + i * 0.3, 1.45, 0.02, plant, Math.PI / 2, 0, 0);
    box(0.012, 0.1, 0.01, 0xe0352b, -0.9 + i * 0.3, 1.47, 0.045, plant);
  }
  const panelLights = [];
  for (let i = 0; i < 6; i++) panelLights.push(box(0.07, 0.07, 0.03, new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x4ade80, emissiveIntensity: 1.5 }), 0.5 + (i % 3) * 0.17, 1.45 - Math.floor(i / 3) * 0.17, 0.02, plant));
  propSign(1.1, 0.28, propLabel(["HAUPTSCHALTER"], "#e0352b", "#ffffff", 1024, 260), 0, 0.42, 0.005, plant);
  // lever: pivot on the panel front, rotation.x tilts the handle towards +z (down)
  const lever = new THREE.Group();
  lever.position.set(0, 1.05, 0.05);
  plant.add(lever);
  box(0.16, 0.16, 0.12, 0x2b2b2b, 0, 0, 0, lever);
  cyl(0.035, 0.035, 0.72, 8, 0xd8261c, 0, 0.36, 0, lever);
  cyl(0.04, 0.04, 0.5, 8, 0xf2c14e, 0, 0.72, 0, lever, 0, 0, Math.PI / 2);
  const LEVER_L = 0.72;
  // building + cooling towers + chimney
  box(9, 5, 4, 0xc9c4ba, -1, 2.5, -10, plant);
  box(9.1, 0.4, 4.1, 0x9a9a9a, -1, 5.0, -10, plant);
  const plantWinM = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xffd27a, emissiveIntensity: 1.2 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) box(0.7, 0.6, 0.05, plantWinM, -4.6 + i * 1.2, 1.6 + r * 1.6, -7.97, plant);
  propSign(4.0, 0.9, propLabel(["KRAFTWERK"], "#1f3b6e", "#ffffff", 1024, 230), -1, 4.4, -7.94, plant);
  const towerGeo = new THREE.LatheGeometry([0, 1, 2, 3, 4, 5, 6].map((i) => new THREE.Vector2(2.6 - Math.sin((i / 6) * Math.PI * 0.85) * 1.0, i * 1.5)), 18);
  for (const [tx, tz] of [[-6.5, -17], [3.5, -19]]) add(towerGeo, mat(0xdcd6cc, { side: THREE.DoubleSide }), tx, 0, tz, plant);
  cyl(0.5, 0.7, 12, 10, 0xb5543c, 6.8, 6, -13, plant);
  const steam = [];
  for (let i = 0; i < 24; i++) steam.push(ico(0.9 + hash(i + 400) * 0.6, 1, mat(0xf4f4f4, { transparent: true, opacity: 0.85 }), 0, 0, 0, scene));
  const towerTops = [new THREE.Vector3(-6.5, 9.2, -17), new THREE.Vector3(3.5, 9.2, -19)];
  // pylons with lines towards the city
  for (let i = 0; i < 3; i++) {
    const px = 9 + i * 7;
    cyl(0.12, 0.25, 9, 4, 0x777777, px, 4.5, -6, plant);
    box(3, 0.12, 0.12, 0x777777, px, 8.5, -6, plant);
  }
  propTree(plant, -3.4, 1.4, 1.1);
  propTree(plant, 3.6, -2.2, 1.3);
  box(0.06, 1.0, 0.06, 0x9a9a9a, 2.2, 0.5, 0.9, plant);
  propSign(0.6, 0.6, propLabel(["⚡"], "#f2c14e", "#111111", 256, 256), 2.2, 1.1, 0.94, plant);

  // ---------------- BEDROOM (x = 30) ----------------
  const RX = 30;
  const room = new THREE.Group();
  room.position.x = RX;
  scene.add(room);
  const WALL_Z = -2.5;
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 6, hash(i + 90) > 0.5 ? 0xc99d68 : 0xbf9260, -3.25 + i * 0.5, -0.03, 0.5, room);
  box(7, 3.2, 0.2, 0xdfe6ee, 0, 1.6, WALL_Z - 0.1, room);
  box(0.2, 3.2, 6, 0xd5dce6, -3.3, 1.6, 0.5, room);
  box(7, 0.12, 0.05, 0xffffff, 0, 0.06, WALL_Z + 0.02, room);
  // window with the city at night behind it
  const cityTex = propTextTex(512, 420, (g) => {
    g.fillStyle = "#16224a";
    g.fillRect(0, 0, 512, 420);
    for (let i = 0; i < 12; i++) {
      const bw = 30 + hash(i + 7) * 30, bh = 120 + hash(i + 8) * 220, bx = i * 44 - 10;
      g.fillStyle = "#0b1230";
      g.fillRect(bx, 420 - bh, bw, bh);
      g.fillStyle = "#ffd27a";
      for (let y = 420 - bh + 10; y < 410; y += 22) for (let x = bx + 5; x < bx + bw - 8; x += 12) if (hash(x * 3 + y) > 0.35) g.fillRect(x, y, 6, 9);
    }
    g.fillStyle = "#fffbe0";
    g.beginPath(); g.arc(420, 70, 26, 0, Math.PI * 2); g.fill();
  });
  const winPic = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.06), new THREE.MeshBasicMaterial({ map: cityTex }));
  winPic.position.set(0.7, 1.9, WALL_Z + 0.005);
  room.add(winPic);
  box(1.42, 0.07, 0.12, 0xffffff, 0.7, 2.45, WALL_Z + 0.04, room);
  box(1.42, 0.07, 0.12, 0xffffff, 0.7, 1.35, WALL_Z + 0.04, room);
  box(0.07, 1.16, 0.12, 0xffffff, 0.04, 1.9, WALL_Z + 0.04, room);
  box(0.07, 1.16, 0.12, 0xffffff, 1.36, 1.9, WALL_Z + 0.04, room);
  box(0.04, 1.06, 0.06, 0xffffff, 0.7, 1.9, WALL_Z + 0.03, room);
  // bed along z: top of the mattress at BED_TOP, headboard at the wall
  const BED_X = -1.7, BED_TOP = 0.6;
  box(1.4, 0.4, 2.5, 0x8a6a4a, BED_X, 0.2, -1.2, room);
  box(1.3, 0.2, 2.4, 0xf4f1ea, BED_X, 0.5, -1.2, room);
  box(1.45, 1.1, 0.1, 0x7a5a3a, BED_X, 0.55, WALL_Z + 0.05, room);
  box(0.8, 0.07, 0.42, 0xffffff, BED_X, BED_TOP + 0.035, -2.15, room); // pillow
  const blanket = box(1.36, 0.08, 1.5, 0x5a86c8, BED_X, BED_TOP + 0.6, -0.6, room);
  const blanketSide = box(1.36, 0.62, 0.06, 0x4f78b8, BED_X, BED_TOP + 0.31, 0.13, room);
  for (const sx of [-0.66, 0.66]) box(0.05, 0.62, 1.5, 0x4f78b8, sx, 0, -0.72, blanketSide);
  const blanketFlat = box(1.36, 0.05, 1.45, 0x5a86c8, BED_X, BED_TOP + 0.025, -0.62, room);
  // nightstand with alarm clock, wall clock, frames, shelf, plant, rug, floor lamp
  const ns = propNightstand(room, -0.65, -2.15);
  box(0.16, 0.12, 0.08, 0xe05a4f, -0.65, ns.top + 0.06, -2.15, room);
  const nsClock = propSign(0.11, 0.07, propLabel(["23:58"], "#111111", "#ff5a4a", 256, 160), -0.65, ns.top + 0.065, -2.105, room);
  const wallClock = propClock(room, 2.4, 2.4, WALL_Z);
  wallClock.userData.set(11, 58);
  propFrame(room, BED_X - 0.35, 1.85, WALL_Z, 0.5, 0.4, 0);
  propFrame(room, BED_X + 0.35, 1.95, WALL_Z, 0.4, 0.55, 1);
  propShelf(room, -3.0, 1.3, Math.PI / 2);
  propPlant(room, 2.85, -2.0, 1.0);
  propRug(room, 0.5, 0.2, 2.2, 1.5, 0x6f8fb8, 0xe8e0cc);
  const flamp = propFloorLamp(room, -0.4, 1.5);
  // ceiling lamp (bright in shot 2)
  const bulbM = new THREE.MeshStandardMaterial({ color: 0xfffbe8, emissive: 0xfff2c0, emissiveIntensity: 2.5 });
  cyl(0.01, 0.01, 0.5, 4, 0x333333, -0.8, 2.95, -1.0, room);
  add(new THREE.ConeGeometry(0.32, 0.25, 12, 1, true), mat(0xffffff, { side: THREE.DoubleSide }), -0.8, 2.65, -1.0, room);
  const bulb = ico(0.11, 1, bulbM, -0.8, 2.56, -1.0, room);
  // light switch next to the door
  box(0.14, 0.2, 0.02, 0xffffff, 1.95, 1.25, WALL_Z + 0.01, room);
  const rocker = new THREE.Group();
  rocker.position.set(1.95, 1.25, WALL_Z + 0.025);
  room.add(rocker);
  box(0.07, 0.1, 0.025, 0xf0f0f0, 0, 0, 0, rocker);
  const switchPt = new THREE.Vector3(RX + 1.95, 1.27, WALL_Z + 0.04);
  box(1.0, 2.15, 0.06, 0x9a6b45, 2.8, 1.075, WALL_Z + 0.03, room);
  box(0.06, 0.06, 0.08, 0xd9b26a, 2.42, 1.05, WALL_Z + 0.08, room);
  // Zzz
  const zTex = propTextTex(128, 128, (g) => {
    g.fillStyle = "#ffffff";
    g.font = "bold 110px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("Z", 64, 105);
  });
  const zzz = [];
  for (let i = 0; i < 3; i++) {
    const z = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: zTex, transparent: true }));
    scene.add(z);
    zzz.push(z);
  }

  // ---------------- CITY AT NIGHT (x = 60) ----------------
  const CX = 60;
  const city = new THREE.Group();
  city.position.x = CX;
  scene.add(city);
  box(120, 0.06, 80, 0x1e2a1e, 0, -0.03, -10, city);
  for (const z of [-4, -14, -24]) box(80, 0.03, 2.2, 0x2a2e36, 0, 0.0, z, city);
  const buildings = [];
  const winTex = propTextTex(128, 256, (g) => {
    g.fillStyle = "#000000";
    g.fillRect(0, 0, 128, 256);
    g.fillStyle = "#ffffff";
    for (let y = 10; y < 250; y += 26) for (let x = 10; x < 120; x += 28) g.fillRect(x, y, 16, 14);
  });
  winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
    const h = 3 + hash(row * 9 + i) * 9 + row * 1.5, w = 2.2 + hash(row * 9 + i + 50) * 1.4;
    const x = -18 + i * 4.4 + (hash(row * 9 + i + 30) - 0.5) * 1.2, z = -7 - row * 9.5;
    const t = winTex.clone();
    t.needsUpdate = true;
    t.repeat.set(w / 1.6, h / 3.2);
    const lit = new THREE.MeshStandardMaterial({ color: 0x2a3550, emissive: 0xffd27a, emissiveMap: t, emissiveIntensity: 1.3, flatShading: true });
    const side = mat(0x222c44);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.6), [side, side, side, side, lit, side]);
    b.position.set(x, h / 2, z);
    city.add(b);
    buildings.push({ m: lit, d: Math.hypot(x, z + 30) });
  }
  const lamps = [];
  for (let i = 0; i < 10; i++) {
    const lx = -18 + i * 4.2;
    cyl(0.05, 0.06, 3, 6, 0x555555, lx, 1.5, -2.8, city);
    lamps.push(ico(0.16, 0, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe6a0, emissiveIntensity: 2 }), lx, 3.05, -2.8, city));
  }
  ico(1.2, 1, new THREE.MeshBasicMaterial({ color: 0xfffbe0 }), 10, 22, -60, city);
  const stars = [];
  for (let i = 0; i < 40; i++) stars.push(ico(0.08, 0, new THREE.MeshBasicMaterial({ color: 0xffffff }), -30 + hash(i + 500) * 60, 14 + hash(i + 501) * 14, -50, city));

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, skyDay, skyNight, lever, LEVER_L, panelLights, plantWinM, steam, towerTops, RX, WALL_Z, BED_X, BED_TOP, blanket, blanketSide, blanketFlat, bulbM, rocker, switchPt, zzz, flamp, CX, buildings, lamps, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
