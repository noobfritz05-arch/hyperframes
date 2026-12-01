  // ================= WEIHNACHTEN (geeked) =================
  scene.background = new THREE.Color(0x15203f);
  // eyes that can pop onto anything (duck, potato, baubles): white + pupil, scale 0 = closed
  const eyePair = (parent, r, x, y, z, gap) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    const pupils = [];
    for (const s of [-1, 1]) {
      const w = ico(r, 1, mat(0xffffff, { roughness: 0.3 }), s * gap, 0, 0, g);
      w.scale.set(1, 1.1, 0.7);
      pupils.push(ico(r * 0.55, 1, mat(0x111111, { roughness: 0.2 }), s * gap, 0, r * 0.55, g));
    }
    g.userData.pupils = pupils;
    return g;
  };

  // ---------------- DINING ROOM (x = 0) ----------------
  const room = new THREE.Group();
  scene.add(room);
  const woodA = propWoodMat(0xb88a5a, 31), woodB = propWoodMat(0xa97c4e, 32);
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 7, hash(i + 3) > 0.5 ? woodA : woodB, -3.25 + i * 0.5, -0.03, 0, room);
  box(7, 3.2, 0.2, propSpeckleMat(0x7a3b3b, 0.05), 0, 1.6, -3.0, room); // dark red wallpaper
  box(0.2, 3.2, 7, propSpeckleMat(0x6e3434, 0.05), -3.4, 1.6, 0, room);
  box(1.4, 1.2, 0.04, 0x0e1a3a, 1.6, 1.8, -2.88, room); // night window
  for (let i = 0; i < 18; i++) ico(0.02, 0, mat(0xffffff), 1.0 + hash(i) * 1.2, 1.3 + hash(i + 1) * 1.0, -2.85, room);
  box(1.5, 0.08, 0.12, 0xffffff, 1.6, 1.2, -2.86, room);
  propFrame(room, -1.2, 2.0, -2.9, 0.6, 0.45, 0);
  propRug(room, 0, -0.4, 3.6, 2.6, 0x2f6b3a, 0xe8d39a);
  // table with white cloth, plates, candles
  const TABLE_Y = 0.76;
  box(2.6, 0.05, 1.4, 0xf4f1ea, 0, TABLE_Y - 0.025, -0.6, room);
  box(2.64, 0.25, 0.02, 0xf4f1ea, 0, TABLE_Y - 0.15, 0.11, room);
  for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 0.0], [1.2, 0.0]]) box(0.07, TABLE_Y - 0.05, 0.07, 0x6a4a2e, x, (TABLE_Y - 0.05) / 2, z, room);
  const plate = (x, z) => cyl(0.16, 0.14, 0.02, 20, 0xffffff, x, TABLE_Y + 0.01, z, room);
  plate(0, -1.0); plate(-0.95, -0.6); plate(0.95, -0.6);
  for (const x of [-0.55, 0.55]) {
    cyl(0.025, 0.025, 0.22, 8, 0xf4efe0, x, TABLE_Y + 0.11, -0.45, room);
    ico(0.03, 1, new THREE.MeshBasicMaterial({ color: 0xffc85a }), x, TABLE_Y + 0.25, -0.45, room);
  }
  // chairs (seat top SEAT_Y)
  const SEAT_Y = 0.47;
  const chair = (x, z, ry) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    room.add(g);
    box(0.5, 0.05, 0.5, 0x6a4a2e, 0, SEAT_Y - 0.025, 0, g);
    box(0.5, 0.6, 0.05, 0x6a4a2e, 0, SEAT_Y + 0.3, -0.24, g);
    for (const [a, b] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) box(0.04, SEAT_Y, 0.04, 0x5a3a20, a, SEAT_Y / 2, b, g);
  };
  chair(0, -1.55, 0); chair(-1.65, -0.6, Math.PI / 2); chair(1.65, -0.6, -Math.PI / 2);
  // the roast duck on a platter: comes alive (eyes, neck, head turn, beak)
  cyl(0.3, 0.26, 0.03, 24, 0xd9d9d9, 0, TABLE_Y + 0.015, -0.45, room);
  const duck = new THREE.Group();
  duck.position.set(0, TABLE_Y + 0.03, -0.45);
  room.add(duck);
  const roast = mat(0xb5692c, { roughness: 0.45 });
  ico(0.17, 2, roast, 0, 0.1, 0, duck).scale.set(1.25, 0.75, 1);
  for (const s of [-1, 1]) ico(0.06, 1, roast, s * 0.16, 0.06, 0.08, duck).scale.set(1, 0.8, 1.6);
  const neck = new THREE.Group();
  neck.position.set(0, 0.12, 0.13);
  duck.add(neck);
  cyl(0.04, 0.05, 0.16, 10, roast, 0, 0.08, 0, neck);
  const dHead = new THREE.Group();
  dHead.position.set(0, 0.18, 0);
  neck.add(dHead);
  ico(0.07, 2, roast, 0, 0, 0, dHead);
  const beakTop = add(new THREE.ConeGeometry(0.03, 0.08, 8), mat(0xe8a23a), 0, 0.005, 0.09, dHead, Math.PI / 2, 0, 0);
  const beakLow = add(new THREE.ConeGeometry(0.022, 0.06, 8), mat(0xd88a2a), 0, -0.018, 0.08, dHead, Math.PI / 2, 0, 0);
  const duckEyes = eyePair(dHead, 0.025, 0, 0.03, 0.05, 0.035);
  // potatoes on his plate, one comes alive
  const potM = mat(0xd9b46a, { roughness: 0.6 });
  for (const [x, z] of [[-0.06, -0.95], [0.07, -1.02]]) ico(0.045, 1, potM, x, TABLE_Y + 0.05, z, room).scale.set(1.2, 0.85, 1);
  const potato = new THREE.Group();
  room.add(potato);
  ico(0.05, 1, potM, 0, 0.04, 0, potato).scale.set(1.25, 0.85, 1);
  const potEyes = eyePair(potato, 0.016, 0, 0.055, 0.035, 0.022);
  // christmas tree with baubles that get eyes and a wiggling light chain
  const tree = new THREE.Group();
  tree.position.set(-2.3, 0, -2.2);
  room.add(tree);
  cyl(0.25, 0.3, 0.35, 10, 0x8a1f1f, 0, 0.17, 0, tree);
  cyl(0.06, 0.08, 0.4, 8, 0x5a3a20, 0, 0.5, 0, tree);
  for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.95 - i * 0.2, 0.75, 10), mat(0x1f6b33), 0, 0.85 + i * 0.45, 0, tree);
  ico(0.1, 0, new THREE.MeshBasicMaterial({ color: 0xffd23f }), 0, 2.6, 0, tree);
  const baubles = [];
  const bcols = [0xd8261c, 0xf2c14e, 0x2b5fb8, 0xd8261c, 0xf2c14e, 0x2b5fb8, 0xd8261c];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.1, y = 0.95 + (i % 4) * 0.4, r = 0.8 - (i % 4) * 0.18;
    const g = new THREE.Group();
    g.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    tree.add(g);
    ico(0.085, 2, mat(bcols[i], { roughness: 0.25, metalness: 0.3 }), 0, 0, 0, g);
    g.userData.eyes = eyePair(g, 0.022, 0, 0.01, 0.07, 0.03);
    g.lookAt(tree.localToWorld(new THREE.Vector3(Math.sin(a) * 3, y, Math.cos(a) * 3)));
    baubles.push(g);
  }
  const lights = [];
  for (let i = 0; i < 26; i++) lights.push(ico(0.03, 0, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: [0xff5050, 0x50ff70, 0x5090ff, 0xffd050][i % 4], emissiveIntensity: 2 }), 0, 0, 0, tree));
  // santa's hat and beard (for the santa character)
  const santaKit = new THREE.Group();
  add(new THREE.ConeGeometry(0.24, 0.42, 12), mat(0xd8261c), 0, 0.47, -0.02, santaKit, -0.25, 0, 0);
  cyl(0.255, 0.255, 0.08, 16, 0xffffff, 0, 0.3, -0.01, santaKit);
  ico(0.06, 1, mat(0xffffff), 0, 0.68, -0.12, santaKit);
  ico(0.17, 1, mat(0xf4f4f0, { roughness: 0.9 }), 0, -0.07, 0.11, santaKit).scale.set(1, 1.1, 0.7);

  // ---------------- BATHROOM (x = 30) ----------------
  const BX = 30;
  const bath = new THREE.Group();
  bath.position.x = BX;
  scene.add(bath);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) box(0.5, 0.05, 0.5, (i + j) % 2 ? 0xe8eef2 : 0xcdd8e0, -1.75 + i * 0.5, -0.025, -1.75 + j * 0.5, bath);
  const tile = propSpeckleMat(0xdfeaf0, 0.04);
  box(4, 3, 0.2, tile, 0, 1.5, -2.1, bath);
  box(0.2, 3, 4, tile, 2.1, 1.5, 0, bath);
  // left wall with the door (opening z -0.5 … 0.5)
  box(0.2, 3, 1.5, tile, -2.1, 1.5, -1.25, bath);
  box(0.2, 3, 1.5, tile, -2.1, 1.5, 1.25, bath);
  box(0.2, 0.9, 1.0, tile, -2.1, 2.55, 0, bath);
  const bdoor = new THREE.Group();
  bdoor.position.set(-2.02, 0, -0.5);
  bath.add(bdoor);
  box(0.05, 2.1, 1.0, 0xf4f1ea, 0, 1.05, 0.5, bdoor);
  box(0.07, 0.03, 0.12, 0xb0b0b0, 0.04, 1.0, 0.88, bdoor);
  // toilet, sink, mirror, towel, clock
  box(0.4, 0.4, 0.5, 0xffffff, 1.2, 0.2, -1.65, bath);
  box(0.5, 0.45, 0.2, 0xffffff, 1.2, 0.7, -1.95, bath);
  cyl(0.22, 0.18, 0.05, 16, 0xf4f4f4, 1.2, 0.42, -1.6, bath);
  box(0.7, 0.15, 0.45, 0xffffff, -0.8, 0.85, -1.8, bath);
  box(0.6, 0.8, 0.03, mat(0xbfe6ff, { roughness: 0.05, metalness: 0.4 }), -0.8, 1.7, -1.99, bath);
  box(0.4, 0.6, 0.04, 0xd96a5a, 2.0, 1.2, 0.6, bath, 0, -Math.PI / 2, 0);
  const bclock = propClock(bath, 0.4, 2.3, -2.0, 0.26);

  const hero = makeChar(0x2e7d4f, 0x3b4c6e, false); // christmas jumper green
  scene.add(hero);
  const dad = makeChar(0x7a5a8a, 0x3b3b3b, false, 0x3a2a1a);
  scene.add(dad);
  const mom = makeChar(0xd96a8a, 0x3b4c6e, false, 0x8a5a2a);
  scene.add(mom);
  const santa = makeChar(0xd8261c, 0xd8261c, false, 0xf4f4f0);
  scene.add(santa);
  santa.userData.head.add(santaKit);
  (santa.userData.hair || []).forEach((h) => (h.visible = h.position.y < 0.25 ? h.visible : false));

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, rim, setMood, hero, dad, mom, santa, TABLE_Y, SEAT_Y, duck, neck, dHead, beakLow, duckEyes, potato, potEyes, tree, baubles, lights, BX, bdoor, bclock, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
