  // ---------------- GARDEN (x = 0), street with the fire truck behind the fence ----------------
  scene.background = new THREE.Color(0xa9d6f5);
  const garden = new THREE.Group();
  scene.add(garden);
  box(40, 0.06, 14, 0x7cb85a, 0, -0.03, 2, garden); // lawn
  // flower bed (soil)
  box(2.6, 0.08, 0.9, 0x6b4a32, -0.4, 0.04, -0.9, garden);
  // wooden fence at the back
  const FENCE_Z = -2.2;
  box(14, 0.08, 0.06, 0xd8b98a, 0, 0.45, FENCE_Z, garden);
  box(14, 0.08, 0.06, 0xd8b98a, 0, 0.95, FENCE_Z, garden);
  for (let i = 0; i < 46; i++) box(0.2, 1.2, 0.04, hash(i + 5) > 0.5 ? 0xe8cfa2 : 0xdcc192, -6.9 + i * 0.3, 0.6, FENCE_Z + 0.05, garden);
  // street behind the fence + houses far away
  box(40, 0.04, 4, 0x55595e, 0, -0.01, -4.6, garden);
  box(40, 0.1, 1.2, 0xb9b4aa, 0, 0.05, -7.2, garden);
  const houseCols = [0xe9c9a3, 0xd7e3ec, 0xf0d9c8, 0xcfe0c5, 0xe9c9a3];
  for (let i = 0; i < 5; i++) {
    const hx = -9 + i * 4.5;
    box(4, 4.5, 3, houseCols[i], hx, 2.25, -9.5, garden);
    add(new THREE.ConeGeometry(3.0, 1.6, 4), mat(0xb5543c), hx, 5.3, -9.5, garden, 0, Math.PI / 4, 0);
    for (const wx of [-1, 1]) box(0.8, 0.9, 0.05, 0x9fd3f2, hx + wx, 2.6, -7.98, garden);
  }
  // trees on the sides
  for (const [tx, tz] of [[-3.6, -1.2], [3.4, -1.4]]) {
    cyl(0.12, 0.16, 1.6, 7, 0x7a5532, tx, 0.8, tz, garden);
    ico(0.9, 0, mat(0x4f9a45), tx, 2.0, tz, garden);
    ico(0.6, 0, mat(0x5aa84e), tx + 0.3, 2.6, tz + 0.1, garden);
  }

  // flowers: stem pivots at the soil, droop (rotation.x) when thirsty
  const flowers = [];
  const petalCols = [0xf25f5c, 0xffd23f, 0xb084f5, 0xff8fb8, 0xf7934c, 0xf25f5c, 0xffd23f];
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Group();
    const p0 = new THREE.Vector3(-1.45 + i * 0.35, 0.08, -0.9 + (i % 2 ? 0.18 : -0.15));
    f.position.copy(p0);
    garden.add(f);
    cyl(0.018, 0.022, 0.6, 6, 0x3f8f3a, 0, 0.3, 0, f);
    const leaf = box(0.16, 0.02, 0.07, 0x4caf50, 0.07, 0.25, 0, f);
    leaf.rotation.z = 0.4;
    const head = new THREE.Group();
    head.position.set(0, 0.62, 0);
    f.add(head);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const p = box(0.1, 0.025, 0.07, petalCols[i], Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08, head);
      p.rotation.y = -a;
    }
    ico(0.045, 0, mat(0x8a5a1a), 0, 0.01, 0, head);
    head.rotation.x = 0.5; // face slightly forward
    flowers.push({ g: f, p0, head, seed: i });
  }
  // garden gnome (washed away in shot 4)
  const gnome = new THREE.Group();
  garden.add(gnome);
  cyl(0.12, 0.15, 0.3, 8, 0x3f6fd0, 0, 0.15, 0, gnome);
  ico(0.09, 0, mat(0xf2c7a0), 0, 0.37, 0, gnome);
  add(new THREE.ConeGeometry(0.11, 0.3, 8), mat(0xe0352b), 0, 0.57, 0, gnome);
  add(new THREE.ConeGeometry(0.08, 0.16, 6), mat(0xffffff), 0, 0.29, 0.06, gnome, 2.6, 0, 0);
  const gnomeP0 = new THREE.Vector3(-1.95, 0, -0.5);
  // watering can (held by the handle on top)
  const can = new THREE.Group();
  scene.add(can);
  cyl(0.13, 0.15, 0.26, 10, 0x4caf50, 0, -0.2, 0, can);
  const spout = cyl(0.025, 0.035, 0.42, 6, 0x4caf50, 0.24, -0.18, 0, can);
  spout.rotation.z = -0.95;
  cyl(0.06, 0.04, 0.04, 8, 0x3d8f40, 0.41, -0.05, 0, can, 0, 0, -0.95);
  const canHandle = add(new THREE.TorusGeometry(0.09, 0.018, 6, 12, Math.PI), mat(0x3d8f40), 0, -0.07, 0, can);
  // can origin = top of the handle (where the hand grips)
  const canTip = new THREE.Object3D();
  canTip.position.set(0.43, -0.04, 0);
  can.add(canTip);
  // water drops (watering can) and big spray (fire hose)
  const dropM = new THREE.MeshStandardMaterial({ color: 0x6cc4ff, roughness: 0.15, transparent: true, opacity: 0.85 });
  const drops = [];
  for (let i = 0; i < 70; i++) {
    const d = new THREE.Mesh(new THREE.IcosahedronGeometry(i < 20 ? 0.018 : 0.07, 0), dropM);
    scene.add(d);
    drops.push(d);
  }
  // phone (shot 3)
  const phone = new THREE.Group();
  scene.add(phone);
  box(0.075, 0.15, 0.012, 0x1a1a1a, 0, 0, 0, phone);
  box(0.065, 0.135, 0.002, 0x5aa9ff, 0, 0, 0.007, phone);

  // ---------------- FIRE TRUCK on the street ----------------
  const truck = new THREE.Group();
  truck.position.set(0.5, 0, -4.6);
  garden.add(truck);
  const red = mat(0xd8261c);
  box(5.6, 1.8, 2.0, red, -0.4, 1.35, 0, truck);
  box(1.4, 1.5, 2.0, red, 3.0, 1.2, 0, truck);
  box(0.06, 0.6, 1.7, mat(0x9fd3f2, { roughness: 0.15 }), 3.72, 1.55, 0, truck);
  box(5.6, 0.12, 2.05, 0xf2f2f2, -0.4, 1.05, 0, truck); // white stripe
  box(7.0, 0.3, 2.0, 0x2b2b2b, 0.3, 0.42, 0, truck);
  const fwheels = [];
  for (const x of [-2.4, -1.2, 2.9]) for (const z of [-1.0, 1.0]) fwheels.push(cyl(0.4, 0.4, 0.3, 14, 0x1a1a1a, x, 0.4, z, truck, Math.PI / 2, 0, 0));
  // ladder on the roof
  for (const z of [-0.35, 0.35]) box(5.0, 0.06, 0.06, 0xc8c8c8, -0.6, 2.35, z, truck);
  for (let i = 0; i < 11; i++) box(0.05, 0.05, 0.7, 0xc8c8c8, -3.0 + i * 0.48, 2.35, 0, truck);
  // blue lights
  const blueM = new THREE.MeshStandardMaterial({ color: 0x2a6bff, emissive: 0x2a6bff, emissiveIntensity: 0 });
  const blues = [box(0.3, 0.14, 0.3, blueM, 2.7, 2.03, -0.6, truck), box(0.3, 0.14, 0.3, blueM, 2.7, 2.03, 0.6, truck)];
  // water cannon on the roof: turret + barrel pointing at the garden (+z)
  const turret = new THREE.Group();
  turret.position.set(1.6, 2.45, 0.2);
  truck.add(turret);
  cyl(0.22, 0.26, 0.25, 10, 0x9a9a9a, 0, 0, 0, turret);
  const barrel = cyl(0.08, 0.11, 0.9, 10, 0xb8b8b8, 0, 0.3, 0.35, turret, 1.0, 0, 0);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.55, 0.72);
  turret.add(muzzle);
  // the jet: a tube along a fixed arc, grown with drawRange
  const jetM = new THREE.MeshStandardMaterial({ color: 0x8fd3ff, roughness: 0.1, transparent: true, opacity: 0.8, emissive: 0x2a7fbf, emissiveIntensity: 0.25 });
  const jet = new THREE.Mesh(new THREE.BufferGeometry(), jetM);
  scene.add(jet);
  function setJet(a, b, peak, radius) {
    const mid = a.clone().lerp(b, 0.5);
    mid.y = Math.max(a.y, b.y) + peak;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    jet.geometry.dispose();
    jet.geometry = new THREE.TubeGeometry(curve, 40, radius, 10, false);
    return curve;
  }
  // flood: water sheet over the lawn
  const flood = new THREE.Mesh(new THREE.BoxGeometry(14, 0.02, 7), new THREE.MeshStandardMaterial({ color: 0x2f8fe0, roughness: 0.08, transparent: true, opacity: 0.62 }));
  flood.position.set(0, 0, 0.8);
  scene.add(flood);
  // soil chunks flying out of the bed
  const clods = [];
  for (let i = 0; i < 14; i++) clods.push(dode(0.05 + hash(i + 200) * 0.05, mat(0x6b4a32), 0, 0, 0, scene));

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, flowers, gnome, gnomeP0, can, canTip, drops, phone, truck, fwheels, blues, muzzle, jet, setJet, flood, clods, FENCE_Z, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
