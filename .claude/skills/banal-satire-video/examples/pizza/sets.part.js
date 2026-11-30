  // ================= PIZZA =================
  const skyDay = new THREE.Color(0xa9d6f5);
  const skyDusk = new THREE.Color(0xf29a6b);
  const skyNight = new THREE.Color(0x15203f);
  scene.background = skyDay.clone();

  // ---------------- LIVING ROOM (x = 0) with the front door in the back wall ----------------
  const room = new THREE.Group();
  scene.add(room);
  const WALL_Z = -2.5;
  const woodA = propWoodMat(0xc99d68, 11), woodB = propWoodMat(0xbf9260, 12);
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 6, hash(i + 3) > 0.5 ? woodA : woodB, -3.25 + i * 0.5, -0.03, 0.5, room);
  const wallM = propSpeckleMat(0xf0e6d6, 0.035);
  // back wall with a door opening x 1.1 … 2.1, 2.15 m high
  box(4.4, 3.2, 0.2, wallM, -1.1, 1.6, WALL_Z - 0.1, room);
  box(1.2, 3.2, 0.2, wallM, 2.7, 1.6, WALL_Z - 0.1, room);
  box(1.0, 1.05, 0.2, wallM, 1.6, 2.675, WALL_Z - 0.1, room);
  box(0.2, 3.2, 6, propSpeckleMat(0xe7dccb, 0.035), -3.3, 1.6, 0.5, room);
  box(7, 0.12, 0.05, 0xffffff, -0.4, 0.06, WALL_Z + 0.02, room);
  // door frame + door (hinge on the right edge of the opening, opens into the room)
  box(0.08, 2.2, 0.26, 0xffffff, 1.06, 1.1, WALL_Z - 0.1, room);
  box(0.08, 2.2, 0.26, 0xffffff, 2.14, 1.1, WALL_Z - 0.1, room);
  box(1.16, 0.08, 0.26, 0xffffff, 1.6, 2.19, WALL_Z - 0.1, room);
  const door = new THREE.Group();
  door.position.set(1.1, 0, WALL_Z + 0.02); // hinge on the LEFT edge: opens towards the wall, not into the shot
  room.add(door);
  box(1.0, 2.13, 0.06, 0x8a5a3a, 0.5, 1.065, 0, door);
  box(0.12, 0.03, 0.06, 0xd9b26a, 0.88, 1.0, 0.06, door);
  // stairwell behind the door
  box(3, 3, 0.1, 0xd7e3ec, 1.6, 1.5, WALL_Z - 1.6, room);
  box(3, 0.06, 1.6, 0x9a9a9a, 1.6, -0.03, WALL_Z - 0.85, room);
  // sofa, rug, plant, frames, clock, lamp, coffee table with an empty plate
  const sofa = propSofa(room, -1.2, -1.2, 0x5a7fb8, 0x6f8fc8, 2.0);
  const SEAT_Y = sofa.seatY;
  propRug(room, -1.0, 0.6, 2.6, 1.6, 0xc96f5a, 0xf2d9a0);
  propPlant(room, -2.85, -1.9, 1.0);
  propFrame(room, -1.6, 1.95, WALL_Z, 0.6, 0.45, 0);
  propFrame(room, -0.6, 2.05, WALL_Z, 0.4, 0.55, 1);
  const wallClock = propClock(room, 0.4, 2.45, WALL_Z);
  propFloorLamp(room, 0.25, -1.9);
  box(1.0, 0.05, 0.55, propWoodMat(0x9a6b45, 13), -1.2, 0.42, 0.45, room);
  for (const [x, z] of [[-1.62, 0.22], [-0.78, 0.22], [-1.62, 0.68], [-0.78, 0.68]]) box(0.05, 0.4, 0.05, 0x7a5532, x, 0.2, z, room);
  cyl(0.15, 0.15, 0.015, 16, 0xffffff, -1.0, 0.452, 0.45, room);
  // thought bubble with a pizza (shot 1)
  const bubble = new THREE.Group();
  scene.add(bubble);
  const bubM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bubDisk = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32), bubM);
  bubble.add(bubDisk);
  const bubDots = [0.07, 0.045].map((r, i) => {
    const d = new THREE.Mesh(new THREE.CircleGeometry(r, 20), bubM);
    d.position.set(-0.3 - i * 0.12, -0.38 - i * 0.14, 0);
    bubble.add(d);
    return d;
  });
  const pizza = new THREE.Group();
  pizza.position.z = 0.02;
  bubble.add(pizza);
  const crust = cyl(0.27, 0.27, 0.04, 24, 0xe0b070, 0, 0, 0, pizza, Math.PI / 2, 0, 0);
  cyl(0.235, 0.235, 0.045, 24, 0xd9452b, 0, 0, 0.005, pizza, Math.PI / 2, 0, 0);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    cyl(0.045, 0.045, 0.05, 12, 0xa8261c, Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.012, pizza, Math.PI / 2, 0, 0);
  }
  for (let i = 0; i < 5; i++) cyl(0.03, 0.03, 0.05, 10, 0xfff2c8, (hash(i + 40) - 0.5) * 0.3, (hash(i + 41) - 0.5) * 0.3, 0.014, pizza, Math.PI / 2, 0, 0);
  // phone with the pizza app (shot 3)
  const phone = propPhone();
  phone.scale.setScalar(1.6); // readable in a portrait frame
  const appScreen = propSign(0.064, 0.133, propLabel(["🍕", "BESTELLT"], "#e0352b", "#ffffff", 256, 520), 0, 0, 0.0085, phone);
  // pizza boxes for the delivery guy (shot 5)
  const boxes = new THREE.Group();
  scene.add(boxes);
  const kraft = mat(0xd4ab72);
  for (let i = 0; i < 3; i++) box(0.46, 0.06, 0.46, kraft, 0, i * 0.065, 0, boxes);
  propSign(0.3, 0.12, propLabel(["PIZZA"], "#e0352b", "#ffffff", 512, 200), 0, 0.165, 0, boxes).rotation.x = -Math.PI / 2;

  // ---------------- HIGHWAY (x = 120): the road scrolls under a parked convertible ----------------
  const HX = 120;
  const hw = new THREE.Group();
  hw.position.x = HX;
  scene.add(hw);
  box(80, 0.06, 60, propSpeckleMat(0x86b860, 0.06), 0, -0.04, 0, hw);
  box(80, 0.03, 7, propSpeckleMat(0x55595e, 0.12), 0, 0.0, 0, hw);
  box(80, 0.035, 0.12, 0xf2f2f2, 0, 0.0, 3.3, hw);
  box(80, 0.035, 0.12, 0xf2f2f2, 0, 0.0, -3.3, hw);
  const stripes = [];
  for (let i = 0; i < 16; i++) stripes.push(box(2.2, 0.036, 0.14, 0xf2f2f2, 0, 0.0, 0.0, hw));
  // hills far away
  for (let i = 0; i < 6; i++) ico(6 + hash(i + 70) * 4, 1, mat(i % 2 ? 0x6aa356 : 0x5f9a4e), -30 + i * 12, -2, -26, hw);
  // roadside trees and the big green sign scroll past
  const scrollers = [];
  for (let i = 0; i < 8; i++) {
    const t = propTree(hw, 0, 0, 0.9 + hash(i + 80) * 0.5);
    scrollers.push({ g: t, z: i % 2 ? -5.2 : -9.5, off: i * 5 }); // never on the camera side: trees would pass through the lens
  }
  const signTex = (lines) => propTextTex(1280, 420, (g) => {
    g.fillStyle = "#0f7a3d"; g.fillRect(0, 0, 1280, 420);
    g.strokeStyle = "#ffffff"; g.lineWidth = 14; g.strokeRect(16, 16, 1248, 388);
    g.fillStyle = "#ffffff"; g.textAlign = "left"; g.font = "bold 104px Outfit, sans-serif";
    lines.forEach(([a, b], i) => { g.fillText(a, 60, 170 + i * 150); g.textAlign = "right"; g.fillText(b, 1220, 170 + i * 150); g.textAlign = "left"; });
  });
  const bigSign = new THREE.Group();
  hw.add(bigSign);
  for (const x of [-2.3, 2.3]) box(0.14, 3.6, 0.14, 0x9a9a9a, x, 1.8, 0, bigSign);
  const signFace = propSign(5.0, 1.64, signTex([["ITALIEN", "↑"], ["NEAPEL", "1500 km"]]), 0, 4.2, 0.08, bigSign);
  box(5.1, 1.74, 0.1, 0x0f7a3d, 0, 4.2, 0, bigSign);
  // the convertible: origin on the road, nose along +x
  const car = new THREE.Group();
  hw.add(car);
  const red = mat(0xd8261c);
  box(3.6, 0.42, 1.7, red, 0, 0.55, 0, car); // body
  box(1.2, 0.18, 1.7, red, 1.1, 0.85, 0, car); // hood
  box(0.7, 0.2, 1.7, red, -1.45, 0.85, 0, car); // trunk
  for (const s of [-1, 1]) box(1.3, 0.2, 0.08, red, -0.35, 0.85, s * 0.81, car); // doors (open top)
  box(0.08, 0.45, 1.5, mat(0x9fd3f2, { transparent: true, opacity: 0.45, roughness: 0.1 }), 0.45, 1.15, 0, car); // windshield
  box(0.5, 0.12, 0.6, 0x2b2b2b, -0.4, 0.8, 0.35, car); // driver seat
  box(0.1, 0.55, 0.6, 0x2b2b2b, -0.68, 1.05, 0.35, car); // backrest
  const wheel = new THREE.Group();
  wheel.position.set(0.15, 1.12, 0.35);
  wheel.rotation.z = 1.15;
  car.add(wheel);
  add(new THREE.TorusGeometry(0.17, 0.025, 8, 20), mat(0x1a1a1a), 0, 0, 0, wheel, 0, Math.PI / 2, 0);
  cyl(0.03, 0.03, 0.35, 8, 0x333333, -0.17, 0, 0, wheel, 0, 0, Math.PI / 2);
  const tyres = [];
  for (const x of [-1.15, 1.2]) for (const z of [-0.85, 0.85]) tyres.push(cyl(0.36, 0.36, 0.26, 16, 0x1a1a1a, x, 0.36, z, car, Math.PI / 2, 0, 0));
  box(0.05, 0.12, 1.4, 0xfff2b0, 1.8, 0.62, 0, car); // headlights strip

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);
  const courier = makeChar(0xe0352b, 0x2b2b2b, false, 0x2a1a10);
  scene.add(courier);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, rim, setMood, hero, courier, skyDay, skyDusk, skyNight, WALL_Z, SEAT_Y, door, wallClock, bubble, bubDisk, pizza, phone, boxes, HX, stripes, scrollers, bigSign, car, wheel, tyres, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo, carryPose: null };
})();
