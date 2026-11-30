  // ================= KRAN-HAUS =================
  scene.background = new THREE.Color(0xa9d6f5);
  // ground stays within x ±14 (see learnings: overlapping floors flicker)
  const yard = new THREE.Group();
  scene.add(yard);
  box(28, 0.06, 26, propSpeckleMat(0x7cb85a, 0.06), 0, -0.03, 0, yard);
  box(28, 0.03, 4.0, propSpeckleMat(0x55595e, 0.12), 0, 0.0, 8.6, yard); // street
  box(28, 0.1, 1.4, propSpeckleMat(0xb9b4aa, 0.1), 0, 0.05, 5.9, yard); // sidewalk (top 0.1)
  box(1.4, 0.02, 3.2, 0xc9c4ba, 0, 0.01, 4.0, yard); // garden path to the door
  box(6.4, 0.3, 5.4, propSpeckleMat(0x9a9a9a, 0.12), 0, 0.15, 0, yard); // foundation (top 0.3)
  const FOUND = 0.3;
  // neighbours, trees, fence, mailbox
  for (const hx of [-11, 11]) {
    box(5, 4, 4, hx < 0 ? 0xd7e3ec : 0xf0d9c8, hx, 2, -1, yard);
    add(new THREE.ConeGeometry(3.8, 1.6, 4), mat(0x8a5a4a), hx, 4.8, -1, yard, 0, Math.PI / 4, 0);
  }
  propTree(yard, -6.2, -0.6, 1.2);
  propTree(yard, 6.2, -2.0, 1.4);
  for (let i = 0; i < 12; i++) box(0.12, 0.8, 0.06, 0xf4f1ea, -7 + i * 0.5, 0.4, 5.2, yard);
  box(5.5, 0.06, 0.06, 0xf4f1ea, -4.25, 0.65, 5.2, yard);
  for (let i = 0; i < 5; i++) ico(0.45, 0, mat(0x4f9a45), 2.4 + i * 0.9, 0.4, 5.3, yard); // low hedge on the right
  box(0.3, 0.3, 0.25, 0x2b5fb8, -2.6, 1.1, 5.4, yard);
  box(0.06, 0.95, 0.06, 0x555555, -2.6, 0.48, 5.4, yard);

  // ---------------- THE HOUSE (lifts as a whole, floor and furniture included) ----------------
  const house = new THREE.Group();
  house.position.y = FOUND;
  scene.add(house);
  const wallM = propSpeckleMat(0xf1e2c6, 0.05);
  box(6, 0.2, 5, propWoodMat(0xc99d68, 4), 0, 0.1, 0, house); // floor
  box(6, 3, 0.2, wallM, 0, 1.6, -2.4, house); // back
  box(0.2, 3, 5, wallM, -2.9, 1.6, 0, house);
  box(0.2, 3, 5, wallM, 2.9, 1.6, 0, house);
  // front wall with a door opening (x -0.5..0.5, 2.1 m high)
  box(2.5, 3, 0.2, wallM, -1.75, 1.6, 2.4, house);
  box(2.5, 3, 0.2, wallM, 1.75, 1.6, 2.4, house);
  box(1.0, 0.8, 0.2, wallM, 0, 2.7, 2.4, house);
  for (const wx of [-1.9, 1.9]) {
    box(1.0, 1.0, 0.05, 0x9fd3f2, wx, 1.8, 2.52, house);
    box(1.1, 0.08, 0.14, 0xffffff, wx, 1.27, 2.55, house);
    box(0.06, 1.0, 0.06, 0xffffff, wx, 1.8, 2.54, house);
  }
  // gable roof
  const roof = new THREE.Group();
  roof.position.y = 3.1;
  house.add(roof);
  for (const s of [-1, 1]) {
    const r = box(3.6, 0.15, 5.6, 0xb5543c, s * 1.55, 0.85, 0, roof);
    r.rotation.z = -s * 0.56;
  }
  const gable = new THREE.Shape();
  gable.moveTo(-3, 0); gable.lineTo(3, 0); gable.lineTo(0, 1.8); gable.lineTo(-3, 0);
  for (const z of [-2.45, 2.45]) {
    const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), new THREE.MeshStandardMaterial({ color: 0xf1e2c6, side: THREE.DoubleSide, flatShading: true }));
    gm.position.set(0, 0, z);
    roof.add(gm);
  }
  box(0.5, 0.9, 0.5, 0x8a5a4a, 1.6, 1.4, -1, roof); // chimney
  // door: hinge on the left edge of the opening, opens inwards (rotation.y > 0)
  const door = new THREE.Group();
  door.position.set(-0.5, 0.2, 2.47);
  house.add(door);
  box(1.0, 2.1, 0.06, 0x7a4a2e, 0.5, 1.05, 0, door);
  box(0.8, 0.06, 0.07, 0x6a3a22, 0.5, 1.6, 0, door);
  box(0.8, 0.06, 0.07, 0x6a3a22, 0.5, 0.6, 0, door);
  const handle = box(0.12, 0.03, 0.06, 0xd9b26a, 0.85, 1.0, 0.06, door);
  const handlePt = new THREE.Object3D();
  handlePt.position.set(0.85, 1.0, 0.12);
  door.add(handlePt);
  box(0.7, 0.02, 0.18, 0x6f8fb8, 0, FOUND + 0.01, 2.6, yard); // doormat on the foundation edge
  // furniture: inside the house, origin at the bottom; tumbles out of the door in shot 4
  const furn = [];
  const piece = (build, lx, lz, rest) => {
    const g = new THREE.Group();
    build(g);
    g.position.set(lx, 0.2, lz);
    house.add(g);
    furn.push({ g, home: new THREE.Vector3(lx, 0.2, lz), rest });
  };
  piece((g) => { box(0.8, 0.42, 0.75, 0x5a7fb8, 0, 0.21, 0, g); box(0.8, 0.5, 0.16, 0x4f72a8, 0, 0.62, -0.3, g); box(0.14, 0.3, 0.75, 0x4f72a8, -0.33, 0.55, 0, g); box(0.14, 0.3, 0.75, 0x4f72a8, 0.33, 0.55, 0, g); }, -1.6, -1.6, { x: -2.2, z: 4.6, ry: 0.4, h: 0 });
  piece((g) => { g.scale.setScalar(0.85); box(1.0, 0.06, 0.7, 0x9a6b45, 0, 0.72, 0, g); for (const [x, z] of [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]]) box(0.06, 0.72, 0.06, 0x7a5532, x, 0.36, z, g); }, 1.2, -0.6, { x: 1.4, z: 7.6, ry: -0.6, h: 0 });
  piece((g) => { box(0.9, 0.55, 0.08, 0x1a1a1a, 0, 0.6, 0, g); box(0.3, 0.32, 0.2, 0x333333, 0, 0.16, 0, g); }, 0.6, -2.2, { x: -0.6, z: 6.9, ry: 0.9, h: 0 });
  piece((g) => propFloorLamp(g, 0, 0), 2.4, -2.0, { x: -2.9, z: 4.5, ry: 0, h: 0.25, rz: Math.PI / 2 });
  piece((g) => propPlant(g, 0, 0, 0.9), -2.5, 1.6, { x: -3.6, z: 7.3, ry: 0, h: 0 });
  piece((g) => { box(0.45, 0.05, 0.45, 0xb08458, 0, 0.45, 0, g); box(0.45, 0.5, 0.05, 0xb08458, 0, 0.7, -0.2, g); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(0.04, 0.45, 0.04, 0x7a5532, x, 0.225, z, g); }, 1.9, 0.4, { x: 2.4, z: 7.9, ry: 1.2, h: 0 });
  piece((g) => { g.scale.setScalar(0.85); propShelf(g, 0, 0, 0); }, -1.0, -2.1, { x: -1.5, z: 3.3, ry: 0, h: 0.43, rz: -Math.PI / 2 });
  const rugG = new THREE.Group();
  rugG.position.y = 0.2;
  house.add(rugG);
  propRug(rugG, 0, 0, 2.6, 1.8, 0xc96f5a, 0xf2d9a0);
  propFrame(house, 0.8, 1.9, -2.29, 0.6, 0.45, 1);
  propClock(house, -1.0, 2.3, -2.29);

  // ---------------- TOWER CRANE ----------------
  const crane = new THREE.Group();
  crane.position.set(-7.5, 0, -2.0);
  scene.add(crane);
  const yel = mat(0xf2c14e);
  box(1.6, 0.6, 1.6, 0x777777, 0, 0.3, 0, crane);
  const MAST_H = 15;
  for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) box(0.12, MAST_H, 0.12, yel, x, MAST_H / 2 + 0.6, z, crane);
  for (let i = 0; i < 15; i++) {
    const y = 1.1 + i * 1.0;
    box(0.95, 0.06, 0.06, yel, 0, y, 0.45, crane); box(0.95, 0.06, 0.06, yel, 0, y, -0.45, crane);
    box(0.06, 0.06, 0.95, yel, 0.45, y, 0, crane); box(0.06, 0.06, 0.95, yel, -0.45, y, 0, crane);
  }
  const JIB_Y = MAST_H + 0.9;
  box(1.4, 1.1, 1.4, 0xd9d9d9, 0, JIB_Y - 0.3, 0, crane); // cab
  box(16, 0.5, 0.7, yel, 5.5, JIB_Y + 0.4, 0, crane); // jib along +x
  box(4, 0.5, 0.7, yel, -3.5, JIB_Y + 0.4, 0, crane);
  box(1.4, 1.2, 1.0, 0x777777, -4.8, JIB_Y - 0.2, 0, crane); // counterweight
  const trolley = box(0.8, 0.4, 0.9, 0x555555, 7.5, JIB_Y, 0, crane);
  const HOOK = new THREE.Vector3(0, -7.5 + 0, 0); // set each frame
  const hookBlock = box(0.5, 0.6, 0.5, 0xe0352b, 0, 0, 0, scene);
  // cables: thin cylinders between two points
  const cableM = mat(0x222222);
  const cables = [];
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), cableM);
    scene.add(c);
    cables.push(c);
  }
  const UPV = new THREE.Vector3(0, 1, 0);
  const setCable = (c, a, b) => {
    const d = b.clone().sub(a);
    c.position.copy(a).add(b).multiplyScalar(0.5);
    c.scale.set(1, d.length(), 1);
    c.quaternion.setFromUnitVectors(UPV, d.normalize());
  };
  // lifting points on the roof (house local)
  const liftPts = [new THREE.Vector3(-2.6, 3.4, -2.2), new THREE.Vector3(2.6, 3.4, -2.2), new THREE.Vector3(-2.6, 3.4, 2.2), new THREE.Vector3(2.6, 3.4, 2.2)];

  // ---------------- props: remote control, phone, big key, locksmith van ----------------
  const remote = new THREE.Group();
  box(0.1, 0.16, 0.04, 0x333333, 0, 0, 0, remote);
  box(0.02, 0.02, 0.01, 0xe0352b, 0, 0.03, 0.025, remote);
  cyl(0.006, 0.006, 0.22, 4, 0x111111, 0.03, 0.19, 0, remote);
  scene.add(remote);
  const phone = propPhone();
  const bigKey = new THREE.Group();
  add(new THREE.TorusGeometry(0.06, 0.018, 6, 14), mat(0xd9b26a), 0, 0.07, 0, bigKey);
  box(0.025, 0.22, 0.02, 0xd9b26a, 0, -0.1, 0, bigKey);
  box(0.06, 0.03, 0.02, 0xd9b26a, 0.03, -0.17, 0, bigKey);
  box(0.045, 0.03, 0.02, 0xd9b26a, 0.025, -0.12, 0, bigKey);
  scene.add(bigKey);
  const van = propTruck(0xffffff, 0xf2c14e, propLabel(["SCHLÜSSEL", "DIENST"], "#ffffff", "#1f3b6e", 1024, 420));
  van.g.scale.setScalar(0.85);
  scene.add(van.g);

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);
  const smith = makeChar(0xf2c14e, 0x2b3b5a, false, 0x2a1a10);
  scene.add(smith);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, smith, house, door, handlePt, furn, FOUND, crane, trolley, JIB_Y, hookBlock, cables, setCable, liftPts, remote, phone, bigKey, van, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
