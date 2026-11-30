  // ================= FERNBEDIENUNG =================
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // living room (x = 0) · house + tower crane outside (x = 120, wide ground)
  const skyDay = new THREE.Color(0xbfe3ff);
  scene.background = skyDay.clone();

  // ---------------- LIVING ROOM (x = 0) ----------------
  const room = new THREE.Group();
  scene.add(room);
  const WALL_Z = -2.5;
  const WX = 0.2, WW = 1.1, WY0 = 1.0, WY1 = 2.3; // window opening in the back wall
  const floorM = propWoodMat(0xc99d68, 3);
  floorM.map.wrapS = floorM.map.wrapT = THREE.RepeatWrapping;
  floorM.map.repeat.set(4, 3);
  box(7.2, 0.06, 6.2, floorM, 0, -0.03, 0.6, room);
  const wallM = propSpeckleMat(0xe9dfcf, 0.05);
  const wallSide = propSpeckleMat(0xdfd2bf, 0.05);
  // back wall with a window hole (4 pieces)
  const wL = WX - WW / 2, wR = WX + WW / 2;
  box(wL + 3.6, 3.2, 0.2, wallM, (-3.6 + wL) / 2, 1.6, WALL_Z - 0.1, room);
  box(3.6 - wR, 3.2, 0.2, wallM, (3.6 + wR) / 2, 1.6, WALL_Z - 0.1, room);
  box(WW, WY0, 0.2, wallM, WX, WY0 / 2, WALL_Z - 0.1, room);
  box(WW, 3.2 - WY1, 0.2, wallM, WX, (3.2 + WY1) / 2, WALL_Z - 0.1, room);
  box(0.2, 3.2, 6.2, wallSide, -3.5, 1.6, 0.6, room);
  box(7.2, 0.12, 0.05, 0xffffff, 0, 0.06, WALL_Z + 0.02, room); // skirting
  // window frame + sill
  box(WW + 0.14, 0.07, 0.14, 0xffffff, WX, WY1 + 0.03, WALL_Z - 0.02, room);
  box(WW + 0.2, 0.06, 0.24, 0xffffff, WX, WY0 - 0.02, WALL_Z + 0.02, room);
  box(0.07, WY1 - WY0, 0.14, 0xffffff, wL - 0.03, (WY0 + WY1) / 2, WALL_Z - 0.02, room);
  box(0.07, WY1 - WY0, 0.14, 0xffffff, wR + 0.03, (WY0 + WY1) / 2, WALL_Z - 0.02, room);
  // garden outside the window (a backdrop picture + a real tree)
  const gardenTex = propTextTex(512, 384, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 384);
    gr.addColorStop(0, "#8fcdf5");
    gr.addColorStop(1, "#d8f0ff");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 384);
    g.fillStyle = "#ffffff";
    for (const [x, y, r] of [[90, 70, 26], [125, 62, 32], [160, 74, 22], [380, 110, 20], [410, 100, 28]]) {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#7cc26a";
    g.fillRect(0, 280, 512, 104);
    g.fillStyle = "#5aa84e";
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(30 + i * 60, 270, 34 + hash(i) * 20, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#e9e2d0";
    for (let i = 0; i < 26; i++) g.fillRect(i * 20, 300, 8, 40);
    g.fillRect(0, 310, 512, 6);
  });
  propSign(9, 6.75, gardenTex, WX, 2.0, -7, room);
  propTree(room, WX + 1.6, -4.6, 1.0);

  // curtains: vertical strips (they get shredded by the drone)
  const curtainM = mat(0xc8553d);
  const curtainM2 = mat(0xb54a34);
  const strips = [];
  const CUR_TOP = 2.48, CUR_H = 2.3;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = WX + side * (WW / 2 + 0.05 - i * 0.1) + (side < 0 ? 0 : 0);
      const s = box(0.105, CUR_H, 0.035, i % 2 ? curtainM : curtainM2, x, CUR_TOP - CUR_H / 2, WALL_Z + 0.13 + (i % 2) * 0.03, room);
      s.userData.base = s.position.clone();
      s.userData.side = side;
      s.userData.i = i;
      strips.push(s);
    }
  }
  const rod = new THREE.Group();
  rod.position.set(WX, CUR_TOP + 0.04, WALL_Z + 0.14);
  room.add(rod);
  cyl(0.022, 0.022, WW + 1.6, 8, 0x3a2a1e, 0, 0, 0, rod, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) ico(0.05, 0, 0x3a2a1e, s * (WW / 2 + 0.8), 0, 0, rod);

  // sofa against the back wall
  const SX = -1.4, SEAT_Y = 0.45;
  const sofaM = mat(0x4f6d8a);
  const sofaM2 = mat(0x5d7c9b);
  box(2.0, 0.32, 0.95, sofaM, SX, 0.2, -1.97, room); // base
  for (const fx of [-0.9, 0.9]) for (const fz of [-1.55, -2.38]) box(0.07, 0.06, 0.07, 0x3a2a1e, SX + fx, 0.03, fz, room);
  box(0.96, 0.1, 0.8, sofaM2, SX - 0.49, SEAT_Y - 0.05, -1.9, room); // seat cushions
  box(0.96, 0.1, 0.8, sofaM2, SX + 0.49, SEAT_Y - 0.05, -1.9, room);
  box(2.0, 0.6, 0.22, sofaM, SX, 0.66, -2.36, room); // backrest
  box(0.94, 0.42, 0.14, sofaM2, SX - 0.49, 0.72, -2.2, room, -0.12, 0, 0);
  box(0.94, 0.42, 0.14, sofaM2, SX + 0.49, 0.72, -2.2, room, -0.12, 0, 0);
  for (const ax of [-1.1, 1.1]) box(0.22, 0.6, 0.98, sofaM, SX + ax, 0.36, -1.97, room); // armrests
  box(0.34, 0.3, 0.12, 0xf2c14e, SX - 0.78, 0.62, -2.08, room, -0.25, 0.3, 0.15); // throw pillow
  // the remote under his butt (only shown from the reveal on)
  const remoteB = propRemote();
  remoteB.position.set(-1.2, SEAT_Y + 0.012, -1.78);
  remoteB.rotation.y = 0.5;
  room.add(remoteB);

  // sideboard with TV, vase and the other remote
  const SBX = 1.95, SB_TOP = 0.62, SBZ = -2.24;
  const sbWood = propWoodMat(0x8a5a3a, 7);
  box(1.9, 0.56, 0.45, sbWood, SBX, 0.3, SBZ, room);
  box(1.96, 0.04, 0.48, 0x6e4528, SBX, SB_TOP - 0.02, SBZ, room);
  for (let i = 0; i < 3; i++) {
    box(0.6, 0.44, 0.02, 0x9a6a48, SBX - 0.62 + i * 0.62, 0.32, SBZ + 0.235, room);
    box(0.08, 0.02, 0.03, 0xd9b26a, SBX - 0.62 + i * 0.62, 0.45, SBZ + 0.25, room);
  }
  for (const fx of [-0.88, 0.88]) box(0.05, 0.04, 0.05, 0x3a2a1e, SBX + fx, 0.02, SBZ, room);
  // TV
  const TVX = 2.35;
  box(0.36, 0.03, 0.2, 0x222222, TVX, SB_TOP + 0.015, SBZ - 0.03, room);
  box(0.06, 0.16, 0.04, 0x222222, TVX, SB_TOP + 0.1, SBZ - 0.05, room);
  box(1.14, 0.68, 0.05, 0x161616, TVX, SB_TOP + 0.52, SBZ - 0.05, room);
  const tvTex = propTextTex(512, 300, (g) => {
    const gr = g.createLinearGradient(0, 0, 512, 300);
    gr.addColorStop(0, "#2b5fb8");
    gr.addColorStop(1, "#8a5fb0");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 300);
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.fillRect(222, 110, 22, 80);
    g.fillRect(268, 110, 22, 80);
    g.font = "bold 34px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("Weiterschauen?", 256, 250);
  });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.6), new THREE.MeshBasicMaterial({ map: tvTex }));
  tvScreen.position.set(TVX, SB_TOP + 0.52, SBZ - 0.02);
  room.add(tvScreen);
  // vase (pivot at its bottom front edge so it can tip forward off the sideboard)
  const VASE = V3(1.28, SB_TOP, SBZ + 0.05);
  const vase = new THREE.Group();
  vase.position.copy(VASE);
  room.add(vase);
  const vaseGeo = new THREE.LatheGeometry([[0.0, 0], [0.08, 0], [0.11, 0.06], [0.12, 0.14], [0.09, 0.24], [0.05, 0.3], [0.06, 0.34], [0.0, 0.34]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
  const vaseBody = add(vaseGeo, mat(0x2a9d8f, { roughness: 0.35 }), 0, 0, 0, vase);
  add(new THREE.TorusGeometry(0.115, 0.012, 5, 14), mat(0xf4f1ea), 0, 0.14, 0, vase, Math.PI / 2, 0, 0);
  for (let i = 0; i < 3; i++) {
    const st = cyl(0.008, 0.008, 0.3, 4, 0x3f9a45, (i - 1) * 0.04, 0.45, 0, vase, 0, 0, (i - 1) * 0.3);
    ico(0.045, 0, [0xf2c14e, 0xe05a4f, 0xffffff][i], (i - 1) * 0.09, 0.6, 0, vase);
  }
  // shards on the floor after the crash
  const shards = [];
  for (let i = 0; i < 12; i++) {
    const s = add(new THREE.TetrahedronGeometry(0.035 + hash(i + 40) * 0.035, 0), i % 3 ? mat(0x2a9d8f, { roughness: 0.35 }) : mat(0xf4f1ea), 0, 0, 0, room);
    shards.push(s);
  }
  const flowersDown = [];
  for (let i = 0; i < 3; i++) flowersDown.push(ico(0.045, 0, [0xf2c14e, 0xe05a4f, 0xffffff][i], 0, 0, 0, room));
  const REMOTE_A = V3(1.68, SB_TOP + 0.012, SBZ + 0.08);
  const remoteA = propRemote();
  remoteA.position.copy(REMOTE_A);
  remoteA.rotation.y = -0.3;
  room.add(remoteA);
  // glowing "here it is" ring (follows whichever remote is the target)
  const ringTex = propTextTex(256, 256, (g) => {
    g.strokeStyle = "#ffe14d";
    g.lineWidth = 18;
    g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,225,77,0.35)";
    g.lineWidth = 34;
    g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke();
  });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  room.add(ring);
  // "2 METER" measuring arrow over the floor
  const meterTex = propTextTex(1024, 200, (g) => {
    g.strokeStyle = "#ffffff";
    g.fillStyle = "#ffffff";
    g.lineWidth = 12;
    g.setLineDash([36, 22]);
    g.beginPath(); g.moveTo(60, 150); g.lineTo(964, 150); g.stroke();
    g.setLineDash([]);
    g.beginPath(); g.moveTo(20, 150); g.lineTo(80, 115); g.lineTo(80, 185); g.fill();
    g.beginPath(); g.moveTo(1004, 150); g.lineTo(944, 115); g.lineTo(944, 185); g.fill();
    g.font = "900 96px Outfit, sans-serif";
    g.textAlign = "center";
    g.lineWidth = 14;
    g.strokeStyle = "#1a1a1a";
    g.strokeText("2 METER", 512, 100);
    g.fillStyle = "#ffe14d";
    g.fillText("2 METER", 512, 100);
  });
  const meter = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.51), new THREE.MeshBasicMaterial({ map: meterTex, transparent: true, depthWrite: false }));
  room.add(meter);

  // coffee table with a chips bowl, rug, plant, lamp, frames, clock, shelf
  propRug(room, -1.0, -0.4, 2.6, 1.8, 0xc96f5a, 0xe8c9a0);
  const tableWood = propWoodMat(0xb08458, 11);
  box(1.1, 0.05, 0.6, tableWood, -1.2, 0.38, -0.35, room);
  for (const fx of [-0.5, 0.5]) for (const fz of [-0.6, -0.1]) box(0.05, 0.36, 0.05, 0x6e4528, -1.2 + fx, 0.18, -0.35 + fz * 0.9 + 0.3, room);
  cyl(0.17, 0.11, 0.08, 10, 0xf4f1ea, -1.45, 0.44, -0.35, room);
  for (let i = 0; i < 7; i++) box(0.06, 0.012, 0.05, 0xf2c14e, -1.45 + (hash(i + 70) - 0.5) * 0.2, 0.49, -0.35 + (hash(i + 71) - 0.5) * 0.18, room, hash(i) * 0.6, hash(i + 1) * 3, 0);
  cyl(0.04, 0.04, 0.13, 8, 0xe05a4f, -0.95, 0.47, -0.3, room); // can
  propPlant(room, -3.0, -2.1, 1.1);
  propFloorLamp(room, -3.05, -0.9).userData.on(0.6);
  propFrame(room, SX - 0.45, 1.75, WALL_Z, 0.55, 0.42, 0);
  propFrame(room, SX + 0.4, 1.85, WALL_Z, 0.42, 0.55, 2);
  propClock(room, 2.9, 2.35, WALL_Z).userData.set(15, 20);
  propShelf(room, 3.3, 0.6, -Math.PI / 2);
  box(0.2, 3.2, 6.2, wallSide, 3.6, 1.6, 0.6, room); // right wall behind the shelf

  // crane hook block (shared by the outside and the room shots)
  const hook = propHook();
  scene.add(hook);
  const cable = cyl(0.012, 0.012, 1, 5, 0x2b2b2b, 0, 0, 0, scene);

  // ---------------- HOUSE + CRANE (x = 120) ----------------
  const HX = 120;
  const out = new THREE.Group();
  out.position.x = HX;
  scene.add(out);
  const grassM = propSpeckleMat(0x7cba5f, 0.06);
  grassM.map.repeat.set(20, 20);
  box(120, 0.06, 90, grassM, 0, -0.03, -20, out);
  box(2.2, 0.03, 12, propSpeckleMat(0xb9b2a6, 0.08), 0, 0.0, 6, out); // path
  // house: walls 7 x 3.2 x 6, gable roof that the crane lifts
  const houseM = propSpeckleMat(0xf1e3c6, 0.05);
  box(7, 3.2, 6, houseM, 0, 1.6, -3, out);
  box(7.1, 0.25, 6.1, 0xd8c8a8, 0, 0.12, -3, out);
  const winM = mat(0x8fcdf5, { roughness: 0.2 });
  for (const wx of [-2.3, 2.3]) {
    box(1.1, 1.0, 0.06, winM, wx, 1.75, 0.02, out);
    box(1.22, 0.08, 0.1, 0xffffff, wx, 1.22, 0.04, out);
    box(0.06, 1.0, 0.08, 0xffffff, wx, 1.75, 0.04, out);
  }
  box(1.0, 2.0, 0.06, 0x9a5a3a, 0, 1.0, 0.02, out);
  ico(0.05, 0, 0xd9b26a, 0.35, 1.0, 0.07, out);
  const roof = new THREE.Group();
  roof.position.set(0, 3.2, -3);
  out.add(roof);
  const roofM = mat(0xb5443a);
  const slope = Math.atan2(1.8, 3.6);
  const rl = Math.hypot(3.6, 1.8) + 0.25;
  box(rl, 0.14, 6.6, roofM, -1.8, 0.9, 0, roof, 0, 0, slope);
  box(rl, 0.14, 6.6, roofM, 1.8, 0.9, 0, roof, 0, 0, -slope);
  const gable = new THREE.Shape();
  gable.moveTo(-3.5, 0);
  gable.lineTo(3.5, 0);
  gable.lineTo(0, 1.75);
  gable.lineTo(-3.5, 0);
  const gGeo = new THREE.ExtrudeGeometry(gable, { depth: 0.12, bevelEnabled: false });
  add(gGeo, houseM, 0, 0, 2.88, roof);
  add(gGeo, houseM, 0, 0, -3.0, roof);
  box(0.6, 1.0, 0.6, 0x8a4a3a, 1.6, 1.4, -1.2, roof); // chimney
  const ROOF_LIFT = V3(HX, 3.2 + 1.85, -3); // ridge point where the hook ropes meet
  // tower crane
  const CR = V3(9.5, 0, -6); // tower base (local)
  const craneM = mat(0xf2b705);
  const tower = new THREE.Group();
  tower.position.copy(CR);
  out.add(tower);
  box(1.6, 0.6, 1.6, 0x9a9a9a, 0, 0.3, 0, tower);
  const TOWER_H = 15;
  for (const [cx, cz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) box(0.1, TOWER_H, 0.1, craneM, cx, TOWER_H / 2, cz, tower);
  for (let i = 0; i < 15; i++) {
    for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const br = new THREE.Group();
      br.rotation.y = r;
      br.position.y = 0.5 + i;
      tower.add(br);
      box(0.06, 1.15, 0.06, craneM, 0, 0.5, 0.4, br, 0, 0, i % 2 ? 0.68 : -0.68);
    }
  }
  const slew = new THREE.Group(); // rotates the jib
  slew.position.set(CR.x, TOWER_H, CR.z);
  out.add(slew);
  box(1.2, 0.5, 1.2, craneM, 0, 0.25, 0, slew);
  box(0.9, 0.8, 0.9, 0xf4f1ea, 0.7, -0.3, 0.75, slew); // cab
  box(0.7, 0.4, 0.05, winM, 0.7, -0.2, 1.21, slew);
  const JIB = 16;
  box(JIB, 0.1, 0.1, craneM, -JIB / 2, 0.55, 0.3, slew);
  box(JIB, 0.1, 0.1, craneM, -JIB / 2, 0.55, -0.3, slew);
  box(JIB, 0.1, 0.1, craneM, -JIB / 2, 1.2, 0, slew);
  for (let i = 0; i < 16; i++) box(0.06, 0.75, 0.06, craneM, -0.5 - i, 0.88, 0, slew, 0, 0, i % 2 ? 0.7 : -0.7);
  box(6, 0.1, 0.5, craneM, 3, 0.55, 0, slew); // counter jib
  box(1.4, 1.0, 0.9, 0x8a8a8a, 5.2, 0.1, 0, slew); // counterweight
  add(new THREE.ConeGeometry(0.35, 2.4, 4), craneM, 0, 1.7, 0, slew);
  const trolley = box(0.6, 0.25, 0.7, 0x555555, -8, 0.35, 0, slew);
  const ropes = [];
  for (let i = 0; i < 4; i++) ropes.push(cyl(0.015, 0.015, 1, 4, 0x2b2b2b, 0, 0, 0, scene));
  for (let i = 0; i < 8; i++) propTree(out, -14 + hash(i + 120) * 28 + (i % 2 ? 0 : 0), -12 - hash(i + 121) * 10, 1 + hash(i + 122) * 0.6);
  propTree(out, -6, 1, 1.3);
  propTree(out, 6.5, 3, 1.1);
  for (let i = 0; i < 18; i++) box(0.08, 0.7, 0.08, 0xf4f1ea, -9 + i, 0.35, 4, out);
  box(18, 0.07, 0.04, 0xf4f1ea, 0, 0.55, 4, out);
  const dust = propPuffs(14, 0xd8cfc0);
  const tiles = [];
  for (let i = 0; i < 10; i++) tiles.push(box(0.3, 0.04, 0.22, roofM, 0, 0, 0, scene));

  // a leek (der Lauch) for the last word
  const leek = new THREE.Group();
  leek.scale.setScalar(1.15);
  scene.add(leek);
  cyl(0.05, 0.055, 0.5, 8, 0xf4f1ea, 0, 0, 0, leek);
  cyl(0.055, 0.05, 0.12, 8, 0xd8e6b0, 0, 0.3, 0, leek);
  for (let i = 0; i < 4; i++) box(0.05, 0.42, 0.02, i % 2 ? 0x3f9a45 : 0x5aa84e, (i - 1.5) * 0.025, 0.55, 0, leek, 0, i * 0.8, (i - 1.5) * 0.25);
  for (let i = 0; i < 5; i++) box(0.006, 0.06, 0.006, 0xe8dcc0, (i - 2) * 0.015, -0.28, 0, leek);

  // ---------------- the telescopic grabber and the drone ----------------
  const grab = new THREE.Group(); // origin at the grip, extends along local +z
  scene.add(grab);
  const grabSeg = [];
  for (let i = 0; i < 4; i++) {
    const s = cyl(0.03 - i * 0.005, 0.03 - i * 0.005, 1, 7, i % 2 ? 0xb8bec6 : 0x9aa3ad, 0, 0, 0, grab, Math.PI / 2, 0, 0);
    grabSeg.push(s);
  }
  box(0.05, 0.12, 0.08, 0x2b2b2b, 0, -0.04, 0.02, grab); // trigger grip
  const claw = new THREE.Group();
  grab.add(claw);
  box(0.12, 0.03, 0.04, 0xe05a4f, 0, 0, 0, claw);
  for (const s of [-1, 1]) box(0.025, 0.025, 0.12, 0xe05a4f, s * 0.06, 0, 0.06, claw, 0, s * 0.35, 0);

  const drone = new THREE.Group();
  drone.scale.setScalar(1.8);
  scene.add(drone);
  box(0.26, 0.08, 0.26, 0x2b2b2b, 0, 0, 0, drone);
  box(0.18, 0.04, 0.18, 0xe05a4f, 0, 0.05, 0, drone);
  ico(0.035, 1, mat(0x111111, { roughness: 0.2 }), 0, -0.05, 0.12, drone);
  const rotors = [];
  for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    box(0.26, 0.025, 0.025, 0x2b2b2b, ax * 0.13, 0.02, az * 0.13, drone, 0, ax * az > 0 ? -Math.PI / 4 : Math.PI / 4, 0);
    cyl(0.025, 0.025, 0.06, 6, 0x555555, ax * 0.21, 0.04, az * 0.21, drone);
    const r = new THREE.Group();
    r.position.set(ax * 0.21, 0.08, az * 0.21);
    drone.add(r);
    box(0.24, 0.006, 0.03, 0xdddddd, 0, 0, 0, r);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2;
    r.add(disc);
    rotors.push(r);
  }
  const ledM = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x4ade80, emissiveIntensity: 1.5 });
  ico(0.02, 0, ledM, 0, 0, -0.135, drone);
  // controller in his hands for the drone shot
  const pad = new THREE.Group();
  scene.add(pad);
  box(0.22, 0.04, 0.12, 0x2b2b2b, 0, 0, 0, pad);
  for (const s of [-1, 1]) cyl(0.012, 0.012, 0.05, 6, 0x555555, s * 0.06, 0.04, 0, pad);
  cyl(0.004, 0.004, 0.18, 4, 0x888888, 0.09, 0.1, -0.05, pad);

  const hero = makeChar(0xf2c14e, 0x3b4c6e, true, 0x3a2414); // hoodie + beanie
  scene.add(hero);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, rim, setMood, hero, skyDay, WALL_Z, WX, WW, strips, rod, CUR_TOP, CUR_H, SX, SEAT_Y, remoteA, remoteB, REMOTE_A, ring, meter, VASE, vase, shards, flowersDown, SB_TOP, SBZ, hook, cable, HX, out, roof, ROOF_LIFT, slew, trolley, TOWER_H, CR, JIB, ropes, dust, tiles, leek, grab, grabSeg, claw, drone, rotors, pad, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
