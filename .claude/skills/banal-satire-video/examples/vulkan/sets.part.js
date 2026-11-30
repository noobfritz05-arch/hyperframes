  // ================= VULKAN-KAFFEE =================
  const skyVolc = new THREE.Color(0x6a2a1e);
  const skyHome = new THREE.Color(0xd8ecf8);

  // mug with coffee; origin at the handle grip. Returns {g, cup, coffee}
  function makeMug(col) {
    const g = new THREE.Group();
    const cup = new THREE.Group();
    cup.position.set(-0.09, 0, 0); // cup body sits left of the handle
    g.add(cup);
    cyl(0.07, 0.06, 0.16, 14, col || 0xf4f1ea, 0, 0, 0, cup);
    const coffee = cyl(0.062, 0.062, 0.01, 14, 0x4a2a14, 0, 0.07, 0, cup);
    add(new THREE.TorusGeometry(0.04, 0.012, 6, 12), mat(col || 0xf4f1ea), 0.07, 0, 0, cup);
    scene.add(g);
    return { g, cup, coffee };
  }

  // ---------------- VOLCANO (x = 0) ----------------
  const volc = new THREE.Group();
  scene.add(volc);
  box(44, 0.06, 60, 0x3a2a24, 0, -0.03, 0, volc); // must not reach the next set at x = 30
  const RIM_Y = 6.0;
  add(new THREE.CylinderGeometry(3.2, 13, RIM_Y, 16, 1, true), mat(0x4a3a34, { side: THREE.DoubleSide }), 0, RIM_Y / 2, 0, volc);
  add(new THREE.RingGeometry(2.4, 3.2, 16), mat(0x3a2e2a, { side: THREE.DoubleSide }), 0, RIM_Y, 0, volc, -Math.PI / 2, 0, 0);
  const lavaM = new THREE.MeshStandardMaterial({ color: 0xff4a00, emissive: 0xff2a00, emissiveIntensity: 0.9, roughness: 0.6, flatShading: true });
  const lava = add(new THREE.CircleGeometry(2.45, 16), lavaM, 0, RIM_Y - 0.5, 0, volc, -Math.PI / 2, 0, 0);
  add(new THREE.CylinderGeometry(2.45, 2.45, 0.5, 16, 1, true), mat(0x2a1e1a, { side: THREE.DoubleSide }), 0, RIM_Y - 0.25, 0, volc);
  // lava blobs bubbling
  const bubbles = [];
  for (let i = 0; i < 8; i++) bubbles.push(ico(0.18, 0, lavaM, 0, 0, 0, scene));
  // rocks on the slope + a flat rock ledge on the rim where he stands
  for (let i = 0; i < 14; i++) {
    const a = hash(i + 600) * Math.PI * 2, r = 5 + hash(i + 601) * 6;
    dode(0.4 + hash(i + 602) * 0.5, mat(0x2e2420), Math.cos(a) * r, (1 - (r - 3.2) / 9.8) * RIM_Y * 0.9, Math.sin(a) * r, volc);
  }
  const LEDGE_TOP = RIM_Y + 0.2;
  box(1.8, 0.5, 1.6, 0x3a302c, 0, RIM_Y - 0.05, 3.6, volc);
  // warning sign on the ledge
  box(0.06, 1.0, 0.06, 0x7a5532, 0.75, LEDGE_TOP + 0.5, 4.2, volc);
  propSign(0.6, 0.45, propLabel(["HEISS!"], "#f2c14e", "#111111", 512, 380), 0.75, LEDGE_TOP + 0.9, 4.24, volc);
  // smoke above the crater
  const smoke = [];
  for (let i = 0; i < 14; i++) smoke.push(ico(0.35 + hash(i + 610) * 0.35, 1, mat(0x9a8f8a, { transparent: true, opacity: 0.55 }), 0, 0, 0, scene));
  // the long pole with the mug on a wire
  const pole = new THREE.Group();
  scene.add(pole);
  const POLE_L = 2.7;
  cyl(0.025, 0.025, POLE_L, 8, 0x8a8a8a, 0, POLE_L / 2, 0, pole); // along local +y
  const tipM = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, emissive: 0xff3a00, emissiveIntensity: 0, flatShading: true });
  cyl(0.03, 0.03, 0.5, 8, tipM, 0, POLE_L - 0.25, 0, pole);
  const wire = cyl(0.006, 0.006, 0.42, 4, 0x444444, 0, 0, 0, scene);
  const volcMug = makeMug(0xf4f1ea);
  const melt = [];
  for (let i = 0; i < 8; i++) melt.push(ico(0.03, 0, mat(0xf4f1ea), 0, 0, 0, scene));

  // ---------------- KITCHEN (x = 30) ----------------
  const KX = 30;
  const kit = new THREE.Group();
  kit.position.x = KX;
  scene.add(kit);
  const WALL_Z = -2.5;
  for (let i = 0; i < 14; i++) for (let j = 0; j < 12; j++) box(0.5, 0.06, 0.5, (i + j) % 2 ? 0xe9e4da : 0xcfc8bb, -3.25 + i * 0.5, -0.03, -2.25 + j * 0.5, kit);
  box(7, 3.2, 0.2, 0xf1e6cf, 0, 1.6, WALL_Z - 0.1, kit);
  box(0.2, 3.2, 6, 0xe8dcc4, -3.3, 1.6, 0.5, kit);
  // tiles behind the counter
  for (let i = 0; i < 18; i++) for (let j = 0; j < 4; j++) box(0.27, 0.13, 0.01, (i + j) % 3 ? 0xffffff : 0xd8ecf8, -2.4 + i * 0.28, 1.05 + j * 0.14, WALL_Z + 0.005, kit);
  // counter with drawers, upper cabinets, fridge, window, set dressing
  const COUNTER_TOP = 0.95, COUNTER_FRONT = WALL_Z + 0.65;
  box(5.0, 0.9, 0.65, 0x6f8fb8, -0.2, 0.45, WALL_Z + 0.325, kit);
  box(5.06, 0.05, 0.7, 0xf4f1ea, -0.2, COUNTER_TOP - 0.025, WALL_Z + 0.35, kit);
  for (let i = 0; i < 6; i++) {
    box(0.78, 0.38, 0.02, 0x7f9fc8, -2.3 + i * 0.83, 0.62, COUNTER_FRONT + 0.01, kit);
    box(0.2, 0.03, 0.03, 0xd9d9d9, -2.3 + i * 0.83, 0.72, COUNTER_FRONT + 0.03, kit);
  }
  for (let i = 0; i < 4; i++) box(0.95, 0.75, 0.4, 0x6f8fb8, -2.2 + i * 1.0, 2.35, WALL_Z + 0.2, kit);
  box(0.9, 2.0, 0.7, 0xe8e8e8, 2.85, 1.0, WALL_Z + 0.35, kit);
  box(0.04, 0.5, 0.04, 0x9a9a9a, 2.48, 1.3, WALL_Z + 0.72, kit);
  propClock(kit, -0.6, 2.95, WALL_Z).userData.set(7, 30);
  propPlant(kit, -2.9, -1.2, 0.9);
  propFrame(kit, -3.18, 1.8, -0.4, 0.6, 0.45, 2, Math.PI / 2);
  propRug(kit, 0.2, 0.4, 2.0, 1.4, 0xc96f5a, 0xf2d9a0);
  // things on the counter
  cyl(0.06, 0.06, 0.25, 8, 0xe05a4f, -1.9, COUNTER_TOP + 0.125, -2.2, kit);
  box(0.3, 0.2, 0.2, 0x333333, -1.3, COUNTER_TOP + 0.1, -2.25, kit); // toaster
  for (let i = 0; i < 3; i++) ico(0.07, 0, mat([0xf2c14e, 0xe05a4f, 0x4caf50][i]), -0.6 + i * 0.12, COUNTER_TOP + 0.07, -2.0, kit);
  // microwave: door hinged on the left, keypad on the right
  const MW = new THREE.Group();
  MW.position.set(0.7, COUNTER_TOP, -2.15);
  kit.add(MW);
  box(0.72, 0.42, 0.46, 0xd9d9d9, 0, 0.21, 0, MW);
  const mwInM = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xffd27a, emissiveIntensity: 0, flatShading: true });
  box(0.46, 0.34, 0.01, mwInM, -0.08, 0.21, -0.2, MW); // inner back wall glows
  box(0.04, 0.42, 0.46, 0xd9d9d9, -0.34, 0.21, 0, MW);
  box(0.04, 0.42, 0.46, 0xd9d9d9, 0.18, 0.21, 0, MW);
  const plate = cyl(0.17, 0.17, 0.015, 14, mat(0xffffff, { transparent: true, opacity: 0.6 }), -0.08, 0.03, 0, MW);
  const door = new THREE.Group();
  door.position.set(-0.36, 0, 0.235);
  MW.add(door);
  for (const [w, h, x, y] of [[0.52, 0.07, 0.26, 0.035], [0.52, 0.07, 0.26, 0.385], [0.06, 0.42, 0.03, 0.21], [0.06, 0.42, 0.49, 0.21]]) box(w, h, 0.03, 0x2b2b2b, x, y, 0, door);
  box(0.4, 0.28, 0.035, mat(0x222222, { transparent: true, opacity: 0.12 }), 0.26, 0.21, 0, door);
  box(0.03, 0.3, 0.04, 0xbfbfbf, 0.47, 0.21, 0.03, door);
  box(0.16, 0.36, 0.01, 0x2b2b2b, 0.27, 0.21, 0.231, MW);
  const mwDisplay = propSign(0.12, 0.05, propLabel(["0:30"], "#0a2a0a", "#4ade80", 256, 110), 0.27, 0.34, 0.237, MW);
  const mwBtn = box(0.06, 0.05, 0.02, 0x4ade80, 0.27, 0.12, 0.238, MW);
  const btnPt = new THREE.Vector3(KX + 0.7 + 0.27, COUNTER_TOP + 0.12, -2.15 + 0.25);
  const kitMug = makeMug(0xe05a4f);
  // steam and the "cold" snowflake
  const steamK = [];
  for (let i = 0; i < 8; i++) steamK.push(ico(0.035, 0, mat(0xffffff, { transparent: true, opacity: 0.6 }), 0, 0, 0, scene));
  const flake = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), new THREE.MeshBasicMaterial({ map: propLabel(["❄"], "rgba(0,0,0,0)", "#7fd0ff", 256, 256), transparent: true }));
  scene.add(flake);

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, skyVolc, skyHome, RIM_Y, LEDGE_TOP, lavaM, bubbles, smoke, pole, POLE_L, tipM, wire, volcMug, melt, KX, WALL_Z, COUNTER_TOP, COUNTER_FRONT, MW, door, plate, mwInM, mwBtn, btnPt, kitMug, steamK, flake, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
