  // ================= FLIEGE vs ARMEE =================
  scene.background = new THREE.Color(0xa9d6f5);
  const room = new THREE.Group();
  scene.add(room);
  const WALL_Z = -2.5;
  const woodA = propWoodMat(0xc99d68, 21), woodB = propWoodMat(0xbf9260, 22);
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 6, hash(i + 3) > 0.5 ? woodA : woodB, -3.25 + i * 0.5, -0.03, 0.5, room);
  box(30, 0.05, 30, propSpeckleMat(0x86b860, 0.06), 0, -0.07, 0, room); // garden outside (below the floor)
  const wallM = propSpeckleMat(0xeae2f0, 0.035);
  // back wall with a window opening (x 0.2 … 1.4, y 1.0 … 2.2)
  // back wall on a pivot at its outer bottom edge: in shot 4 it falls outwards (away from the room)
  const backPivot = new THREE.Group();
  backPivot.position.set(0, 0, WALL_Z - 0.2);
  room.add(backPivot);
  const back = new THREE.Group();
  back.position.z = -(WALL_Z - 0.2);
  backPivot.add(back);
  box(3.5, 3.2, 0.2, wallM, -1.55, 1.6, WALL_Z - 0.1, back);
  box(2.0, 3.2, 0.2, wallM, 2.4, 1.6, WALL_Z - 0.1, back);
  box(1.2, 1.0, 0.2, wallM, 0.8, 0.5, WALL_Z - 0.1, back);
  box(1.2, 1.0, 0.2, wallM, 0.8, 2.7, WALL_Z - 0.1, back);
  box(1.3, 0.06, 0.26, 0xffffff, 0.8, 1.0, WALL_Z - 0.1, back);
  box(1.3, 0.06, 0.26, 0xffffff, 0.8, 2.2, WALL_Z - 0.1, back);
  const win = propSash(1.15, 1.15, back, 0.23, 1.03, WALL_Z + 0.0);
  // outside behind the window
  box(14, 6, 0.1, 0xbfe4fb, 0.8, 2.7, WALL_Z - 6.0, room);
  propTree(room, 3.6, WALL_Z - 2.2, 1.1);
  // left wall: built from bricks so the tank can burst through it
  const bricks = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) {
    const b = box(0.2, 0.4, 0.5, mat(r % 2 ? 0xe4dcea : 0xeae2f0), -3.35, 0.2 + r * 0.4, -2.35 + c * 0.5 + (r % 2) * 0.25, room);
    bricks.push({ m: b, p0: b.position.clone(), seed: r * 12 + c });
  }
  // furniture: desk + lamp, armchair, shelf, plant, rug, frames, clock (flattened in shot 4)
  const furn = [];
  const piece = (g) => { furn.push(g); return g; };
  const desk = piece(new THREE.Group());
  desk.position.set(-1.6, 0, -2.0);
  room.add(desk);
  box(1.3, 0.05, 0.6, propWoodMat(0x9a6b45, 23), 0, 0.74, 0, desk);
  for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) box(0.05, 0.74, 0.05, 0x7a5532, x, 0.37, z, desk);
  box(0.5, 0.32, 0.03, 0x1a1a1a, 0, 0.94, -0.15, desk);
  const chair = piece(new THREE.Group());
  chair.position.set(2.45, 0, 2.5); // front right: out of every standing spot and the tank's path
  room.add(chair);
  box(0.8, 0.42, 0.75, 0x5a7fb8, 0, 0.21, 0, chair);
  box(0.8, 0.5, 0.16, 0x4f72a8, 0, 0.62, -0.3, chair);
  for (const sx of [-1, 1]) box(0.14, 0.3, 0.75, 0x4f72a8, sx * 0.33, 0.55, 0, chair);
  const shelfG = piece(new THREE.Group());
  room.add(shelfG);
  propShelf(shelfG, 2.9, 0.4, -Math.PI / 2);
  const plantG = piece(new THREE.Group());
  room.add(plantG);
  propPlant(plantG, -2.7, 1.2, 1.0);
  propRug(room, 0.3, 0.4, 2.4, 1.6, 0xc96f5a, 0xf2d9a0);
  const frames = [propFrame(back, -1.3, 1.95, WALL_Z, 0.6, 0.45, 2), propFrame(back, 2.3, 2.0, WALL_Z, 0.45, 0.6, 1)];
  const clock = propClock(back, -0.4, 2.5, WALL_Z);
  // the fly: cartoon-sized so it reads in a portrait frame
  const fly = new THREE.Group();
  scene.add(fly);
  const flyM = mat(0x1a1a1a, { roughness: 0.4 });
  const body = ico(0.03, 1, flyM, 0, 0, 0, fly);
  body.scale.set(1, 0.8, 1.5);
  ico(0.02, 1, flyM, 0, 0.005, 0.04, fly);
  for (const s of [-1, 1]) {
    const e = ico(0.011, 1, mat(0xb0262a, { roughness: 0.3 }), s * 0.012, 0.012, 0.05, fly);
  }
  const wingM = new THREE.MeshStandardMaterial({ color: 0xdfefff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 0.2 });
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.012, 0.02, 0.0);
    fly.add(w);
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), wingM);
    m.scale.set(0.6, 1, 1);
    m.rotation.x = -Math.PI / 2;
    m.position.set(s * 0.025, 0, -0.012);
    w.add(m);
    return w;
  });
  fly.scale.setScalar(1.8);
  // the tank (army green, cartoonish), nose along +x
  const tank = new THREE.Group();
  scene.add(tank);
  const olive = mat(0x5b6b3a), oliveD = mat(0x46542c), tread = mat(0x2b2b2b);
  box(3.0, 0.7, 1.8, olive, 0, 0.75, 0, tank);
  box(0.9, 0.5, 1.8, olive, 1.65, 0.6, 0, tank, 0, 0, -0.5);
  for (const s of [-1, 1]) {
    box(3.4, 0.6, 0.45, tread, 0, 0.32, s * 1.05, tank);
    for (let i = 0; i < 6; i++) cyl(0.22, 0.22, 0.47, 12, oliveD, -1.35 + i * 0.54, 0.3, s * 1.05, tank, Math.PI / 2, 0, 0);
  }
  const turret = new THREE.Group();
  turret.position.set(-0.2, 1.1, 0);
  tank.add(turret);
  cyl(0.75, 0.85, 0.5, 14, olive, 0, 0.25, 0, turret);
  const barrel = new THREE.Group();
  barrel.position.set(0.6, 0.3, 0);
  turret.add(barrel);
  cyl(0.11, 0.13, 2.0, 12, oliveD, 1.0, 0, 0, barrel, 0, 0, Math.PI / 2);
  cyl(0.15, 0.15, 0.25, 12, oliveD, 2.0, 0, 0, barrel, 0, 0, Math.PI / 2);
  propSign(0.5, 0.5, propLabel(["★"], "rgba(0,0,0,0)", "#ffffff", 256, 256), 0, 0.85, 0.91, tank);
  propSign(0.5, 0.5, propLabel(["★"], "rgba(0,0,0,0)", "#ffffff", 256, 256), 0, 0.85, -0.91, tank).rotation.y = Math.PI;
  const dust = propPuffs(16, 0xcfc6b8);
  const muzzleFlash = ico(0.35, 1, new THREE.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0.9 }), 0, 0, 0, scene);

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, rim, setMood, hero, WALL_Z, back, backPivot, win, bricks, furn, desk, chair, shelfG, plantG, frames, clock, fly, wings, tank, turret, barrel, dust, muzzleFlash, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
