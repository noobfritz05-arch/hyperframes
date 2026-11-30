  // ---------------- HOUSE (x = 0): living room, front wall faces the street (+z) ----------------
  scene.background = new THREE.Color(0xa9d6f5);
  const house = new THREE.Group();
  scene.add(house);
  const BACK_Z = -2.385; // inner face of the back wall
  const FRONT_Z = 2.5; // inner face of the front wall
  // lawn, sidewalk, street
  box(60, 0.06, 40, 0x7cb85a, 0, -0.03, 0, house);
  box(60, 0.1, 2.0, 0xb9b4aa, 0, 0.05, 7.4, house);
  box(60, 0.04, 6, 0x55595e, 0, -0.01, 11.4, house);
  // room floor (wood planks)
  for (let i = 0; i < 13; i++) box(0.5, 0.06, 5.0, hash(i + 3) > 0.5 ? 0xc99d68 : 0xbf9260, -3.0 + i * 0.5, 0.0, 0.05, house);
  // back wall with a window opening (left part, right part, below, above)
  const wallM = mat(0xece4d4);
  box(2.65, 3.0, 0.2, wallM, -1.775, 1.5, -2.5, house);
  box(2.15, 3.0, 0.2, wallM, 2.025, 1.5, -2.5, house);
  box(1.0, 1.15, 0.2, wallM, 0.45, 0.575, -2.5, house);
  box(1.0, 0.65, 0.2, wallM, 0.45, 2.675, -2.5, house);
  // outside behind the window: sky + tree
  box(6, 4, 0.1, 0xbfe4fb, 0.45, 2, -4.5, house);
  ico(0.9, 0, mat(0x4f9a45), 0.9, 2.0, -3.8, house);
  // window frame (opening x -0.05..0.95, y 1.15..2.35)
  const frameM = mat(0xffffff);
  box(1.08, 0.06, 0.24, frameM, 0.45, 1.15, -2.5, house);
  box(1.08, 0.06, 0.24, frameM, 0.45, 2.35, -2.5, house);
  // sash: hinge on the left edge, opens inwards (towards +z)
  const sash = new THREE.Group();
  sash.position.set(-0.03, 1.18, -2.39);
  house.add(sash);
  box(0.98, 0.05, 0.06, frameM, 0.49, 0.025, 0, sash);
  box(0.98, 0.05, 0.06, frameM, 0.49, 1.115, 0, sash);
  box(0.05, 1.14, 0.06, frameM, 0.025, 0.57, 0, sash);
  box(0.05, 1.14, 0.06, frameM, 0.955, 0.57, 0, sash);
  box(0.9, 1.06, 0.02, mat(0xbfe6ff, { transparent: true, opacity: 0.35, roughness: 0.05 }), 0.49, 0.57, 0, sash);
  const handle = box(0.03, 0.14, 0.05, 0xb0b0b0, 0.9, 0.62, 0.06, sash);
  const handleTip = new THREE.Object3D();
  handleTip.position.set(0.9, 0.58, 0.12);
  sash.add(handleTip);
  // curtains (sway when the window is open)
  const curtains = [];
  for (const cx of [-0.35, 1.25]) {
    const c = new THREE.Group();
    c.position.set(cx, 2.55, -2.28);
    house.add(c);
    for (let f = 0; f < 4; f++) cyl(0.05, 0.05, 1.6, 6, 0xd96a5a, -0.15 + f * 0.1, -0.8, (f % 2) * 0.03, c);
    curtains.push(c);
  }
  // side walls
  box(0.2, 3.0, 5.2, wallM, -3.35, 1.5, 0.05, house);
  box(0.2, 3.0, 5.2, wallM, 3.35, 1.5, 0.05, house);
  // ceiling + upper floor outside + roof
  box(7.0, 0.2, 5.6, 0xf4f1ea, 0, 3.1, 0.05, house);
  const outerM = mat(0xe9c9a3);
  box(7.0, 2.6, 5.6, outerM, 0, 4.5, 0.05, house);
  for (const wx of [-2, 0, 2]) {
    box(0.9, 1.0, 0.06, 0x9fd3f2, wx, 4.5, 2.88, house);
    box(1.0, 0.08, 0.12, 0xffffff, wx, 3.95, 2.9, house);
  }
  add(new THREE.ConeGeometry(5.0, 1.8, 4), mat(0xb5543c), 0, 6.7, 0.05, house, 0, Math.PI / 4, 0);
  // furniture: sofa (left), plant, lamp, rug
  box(2.0, 0.45, 0.85, 0x5a7fb8, -2.0, 0.25, -1.6, house);
  box(2.0, 0.7, 0.2, 0x4f72a8, -2.0, 0.6, -2.0, house);
  box(0.2, 0.6, 0.85, 0x4f72a8, -3.0, 0.4, -1.6, house);
  box(0.2, 0.6, 0.85, 0x4f72a8, -1.0, 0.4, -1.6, house);
  box(2.4, 0.02, 1.6, 0xd9c27a, -0.6, 0.04, 0.2, house);
  cyl(0.2, 0.16, 0.4, 8, 0xa45a3a, 2.7, 0.2, -1.9, house);
  ico(0.42, 0, mat(0x4f9a45), 2.7, 0.75, -1.9, house);
  cyl(0.03, 0.03, 1.5, 6, 0x333333, 2.7, 0.75, 1.4, house);
  add(new THREE.ConeGeometry(0.25, 0.3, 10, 1, true), mat(0xfff0cc, { side: THREE.DoubleSide }), 2.7, 1.6, 1.4, house);
  cyl(0.22, 0.25, 0.02, 10, 0x333333, 2.7, 0.01, 1.4, house);
  // thermometer on the wall (hot!)
  box(0.12, 0.6, 0.03, 0xffffff, -1.2, 1.9, -2.385 + 0.015, house);
  const thermo = box(0.04, 0.5, 0.035, 0xe0352b, -1.2, 1.85, -2.385 + 0.02, house);

  // the FRONT WALL: pivots on its outer bottom edge, falls out onto the lawn
  const front = new THREE.Group();
  front.position.set(0, 0, FRONT_Z + 0.2);
  house.add(front);
  box(7.0, 3.0, 0.2, outerM, 0, 1.5, -0.1, front);
  box(6.6, 2.9, 0.02, wallM, 0, 1.5, -0.205, front); // inner paint
  for (const wx of [-2, 2]) {
    box(0.9, 1.0, 0.04, 0x9fd3f2, wx, 1.75, 0.01, front);
    box(1.0, 0.08, 0.12, 0xffffff, wx, 1.2, 0.03, front);
  }
  box(1.0, 2.1, 0.04, 0x7a5a3a, 0, 1.05, 0.01, front);
  // dust puffs when it lands
  const dust = [];
  for (let i = 0; i < 18; i++) dust.push(ico(0.12 + hash(i + 300) * 0.12, 0, mat(0xd8cfc0, { transparent: true, opacity: 0.8 }), 0, 0, 0, scene));
  // sweat drops
  const sweat = [];
  for (let i = 0; i < 6; i++) sweat.push(ico(0.025, 0, mat(0x8fd3ff, { roughness: 0.1 }), 0, 0, 0, scene));

  // the crowd on the sidewalk (shot 4)
  const crowd = [];
  const crowdCols = [[0xe05a4f, 0x2b3b5a], [0xf2c14e, 0x3b4c6e], [0x4caf50, 0x333333], [0xff8fb8, 0x2b3b5a], [0x8a5fb0, 0x555555], [0x2a9d8f, 0x3b2b2b], [0xf7934c, 0x2b3b5a], [0xffffff, 0x444466]];
  const hairs = [0x2a1a10, 0xd9b26a, 0x5a3420, 0x111111, 0xa0522d, 0x2a1a10, 0xd9b26a, 0x777777];
  for (let i = 0; i < 8; i++) {
    const c = makeChar(crowdCols[i][0], crowdCols[i][1], false, hairs[i]);
    c.position.set(-3.1 + i * 0.88 + (hash(i + 60) - 0.5) * 0.2, 0.1, 7.1 + (i % 2) * 0.55);
    c.rotation.y = Math.PI + (hash(i + 61) - 0.5) * 0.3;
    scene.add(c);
    crowd.push(c);
  }
  // phones and camera flashes for some of them
  const cphones = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    box(0.075, 0.15, 0.012, 0x1a1a1a, 0, 0, 0, p);
    const fl = box(0.05, 0.05, 0.01, mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0 }), 0, 0.05, -0.008, p);
    scene.add(p);
    cphones.push({ p, fl });
  }

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);
  // the same guy caught in his underwear (shot 4)
  const undies = makeChar(0xf4f4f0, 0xd9a27c, false);
  scene.add(undies);
  const shorts = box(0.54, 0.28, 0.4, 0xd94a4a, 0, 0.84, 0, undies);
  for (let i = 0; i < 6; i++) box(0.05, 0.05, 0.01, 0xffffff, -0.2 + i * 0.08, 0.84 + (i % 2) * 0.07, 0.205, undies);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, undies, sash, handleTip, curtains, thermo, front, dust, sweat, crowd, cphones, BACK_Z, FRONT_Z, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
