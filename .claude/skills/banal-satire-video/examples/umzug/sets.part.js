  // ---------------- helpers for this video ----------------
  const textTex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"));
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  };

  // ---------------- MESSY ROOM (x = 0) ----------------
  const room = new THREE.Group();
  scene.add(room);
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 6, hash(i) > 0.5 ? 0xc99d68 : 0xbf9260, -3.25 + i * 0.5, -0.03, 0.5, room);
  box(7, 4, 0.2, 0xe4dccb, 0, 2, -2.5, room);
  box(0.2, 4, 6, 0xdcd3c1, -3.4, 2, 0.5, room);
  box(7, 0.12, 0.06, 0xffffff, 0, 0.06, -2.38, room);
  // bed + wardrobe + window
  box(2.0, 0.42, 1.4, 0x8a6a4a, -2.2, 0.21, -1.6, room);
  box(1.9, 0.2, 1.3, 0xf4f1ea, -2.2, 0.52, -1.6, room);
  box(1.2, 0.12, 1.32, 0x6f8fb8, -1.9, 0.66, -1.6, room);
  box(1.2, 2.2, 0.6, 0xa47a50, 2.4, 1.1, -2.1, room);
  box(0.02, 2.1, 0.02, 0x6b4a2e, 2.4, 1.1, -1.79, room);
  box(1.6, 1.2, 0.04, 0xa8d8f0, 0.2, 2.3, -2.38, room);
  box(1.7, 0.08, 0.1, 0xffffff, 0.2, 2.93, -2.36, room);
  box(1.7, 0.08, 0.1, 0xffffff, 0.2, 1.67, -2.36, room);
  // lamp (a sock hangs on it while messy)
  cyl(0.03, 0.04, 1.5, 8, 0x333333, 1.4, 0.75, -2.0, room);
  add(new THREE.ConeGeometry(0.25, 0.3, 10, 1, true), mat(0xfff0cc, { side: THREE.DoubleSide }), 1.4, 1.6, -2.0, room);
  cyl(0.22, 0.25, 0.02, 12, 0x333333, 1.4, 0.01, -2.0, room);
  // laundry basket (shot 2 + 5)
  const basket = new THREE.Group();
  basket.position.set(-0.9, 0, -0.6);
  room.add(basket);
  cyl(0.32, 0.26, 0.5, 14, mat(0xe8d9b0), 0, 0.25, 0, basket);
  const basketFill = cyl(0.3, 0.3, 0.04, 14, mat(0x8a5fb0), 0, 0.05, 0, basket);

  // the mess: each item has a messy pose and flies into the basket in shot 2
  const mess = [];
  const messItem = (mesh, x, y, z, ry) => {
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry || 0;
    room.add(mesh);
    mess.push({ m: mesh, p0: new THREE.Vector3(x, y, z), r0: mesh.rotation.clone() });
  };
  const cloth = (c) => {
    const g = new THREE.BoxGeometry(0.42, 0.06, 0.32);
    return new THREE.Mesh(g, mat(c));
  };
  const clothCols = [0xe05a4f, 0x3f7fd0, 0x4caf50, 0xf2c14e, 0x8a5fb0, 0x333333, 0xff8fb8, 0x2a9d8f];
  for (let i = 0; i < 16; i++) {
    const pile = i < 8 ? 0 : 1;
    const bx = pile === 0 ? 0.6 : -1.9;
    const bz = pile === 0 ? -0.2 : 0.4;
    messItem(cloth(clothCols[i % 8]), bx + (hash(i) - 0.5) * 0.35, 0.03 + (i % 8) * 0.055, bz + (hash(i + 1) - 0.5) * 0.3, hash(i + 2) * 3);
  }
  // pizza boxes stacked on the floor
  const pizzaM = mat(0xd9b27c);
  for (let i = 0; i < 4; i++) messItem(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.45), pizzaM), 1.7, 0.025 + i * 0.05, 0.3, (hash(i + 30) - 0.5) * 0.5);
  // cans, paper balls, socks on the floor
  for (let i = 0; i < 5; i++) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 10), mat([0xd33a2c, 0x2e7dd1, 0x4caf50][i % 3]));
    can.rotation.z = i % 2 ? Math.PI / 2 : 0;
    messItem(can, 0.1 + hash(i + 40) * 1.3, i % 2 ? 0.04 : 0.06, 0.1 + hash(i + 41) * 0.6, 0);
  }
  for (let i = 0; i < 6; i++) messItem(new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), mat(0xf4f4f0)), -1.4 + hash(i + 50) * 2.8, 0.05, -0.4 + hash(i + 51) * 1.4, 0);
  const sockOnLamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.05), mat(0xff8fb8));
  sockOnLamp.position.set(1.62, 1.55, -2.0);
  sockOnLamp.rotation.z = 0.3;
  room.add(sockOnLamp);
  // broom (shot 5)
  const broom = new THREE.Group();
  scene.add(broom);
  cyl(0.02, 0.02, 1.3, 8, 0x8a5a32, 0, 0.65, 0, broom);
  box(0.36, 0.1, 0.1, 0xd9b27c, 0, 0.05, 0, broom);

  // ---------------- STREET with the moving truck (x = 30) ----------------
  const SX = 30;
  const street = new THREE.Group();
  street.position.x = SX;
  scene.add(street);
  box(30, 0.04, 6, 0x55595e, 0, -0.02, 3, street); // road
  box(30, 0.12, 2.6, 0xb9b4aa, 0, 0.06, -1.3, street); // sidewalk
  box(9, 6, 0.3, 0xe9c9a3, -2, 3, -2.75, street); // house facade
  for (const x of [-4.8, -3.2, 0.4, 2.0]) for (const y of [1.6, 3.6]) {
    box(0.9, 1.0, 0.06, 0x9fd3f2, x, y, -2.58, street);
    box(1.0, 0.08, 0.12, 0xffffff, x, y - 0.55, -2.55, street);
  }
  box(1.1, 2.1, 0.08, 0x7a5a3a, -1.4, 1.17, -2.57, street);
  // truck
  const truck = new THREE.Group();
  truck.position.set(2.6, 0, 1.4);
  street.add(truck);
  const labelTex = textTex(1024, 384, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 1024, 384);
    g.fillStyle = "#e0352b";
    g.fillRect(0, 290, 1024, 40);
    g.fillStyle = "#1f3b6e";
    g.font = "bold 190px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("UMZUG", 512, 230);
  });
  const labelM = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8 });
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 2.1), [mat(0xffffff), labelM, mat(0xffffff), mat(0xffffff), labelM, mat(0xffffff)]);
  cargo.position.set(-0.6, 1.65, 0);
  cargo.castShadow = cargo.receiveShadow = true;
  truck.add(cargo);
  box(1.5, 1.6, 2.0, 0x1f3b6e, 2.3, 1.25, 0, truck);
  box(0.06, 0.7, 1.7, mat(0x9fd3f2, { roughness: 0.15 }), 3.06, 1.6, 0, truck);
  box(5.6, 0.25, 2.0, 0x2b2b2b, 0.1, 0.42, 0, truck);
  const wheels = [];
  for (const x of [-2.0, -0.9, 2.3]) for (const z of [-1.0, 1.0]) wheels.push(cyl(0.36, 0.36, 0.28, 14, 0x1a1a1a, x, 0.36, z, truck, Math.PI / 2, 0, 0));
  // ramp + boxes waiting on the sidewalk
  const cardM = mat(0xc89a5a);
  const tapeM = mat(0xe8d39a);
  const card = (parent, x, y, z, s) => {
    const b = new THREE.Group();
    b.position.set(x, y, z);
    parent.add(b);
    box(0.5 * s, 0.4 * s, 0.4 * s, cardM, 0, 0.2 * s, 0, b);
    box(0.5 * s + 0.005, 0.02, 0.08, tapeM, 0, 0.4 * s + 0.005, 0, b);
    return b;
  };
  [[-2.7, 0, -2.2], [-2.15, 0, -2.25], [-2.45, 0.4, -2.22], [-3.2, 0, -2.1]].forEach(([x, y, z]) => card(street, x, y + 0.12, z, 1));
  const carried = card(scene, 0, 0, 0, 1);

  // ---------------- NEW FLAT with the invoice (x = 60) ----------------
  const NX = 60;
  const flat = new THREE.Group();
  flat.position.x = NX;
  scene.add(flat);
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 6, hash(i + 70) > 0.5 ? 0xd8c3a0 : 0xceb994, -3.25 + i * 0.5, -0.03, 0.5, flat);
  box(7, 4, 0.2, 0xf4f4f0, 0, 2, -2.5, flat);
  box(0.2, 4, 6, 0xececE6, -3.4, 2, 0.5, flat);
  [[-1.8, 0, -1.9], [-1.25, 0, -1.95], [-1.55, 0.4, -1.92], [1.6, 0, -1.8], [2.1, 0, -1.6], [1.85, 0.4, -1.7], [1.85, 0.8, -1.72]].forEach(([x, y, z]) => card(flat, x, y, z, 1));
  // the invoice: unrolls from the hands to the floor
  const invTex = textTex(512, 2048, (g) => {
    g.fillStyle = "#fffdf7";
    g.fillRect(0, 0, 512, 2048);
    g.fillStyle = "#222";
    g.font = "bold 64px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("RECHNUNG", 256, 110);
    g.font = "32px Outfit, sans-serif";
    g.textAlign = "left";
    const items = ["Umzugswagen", "4 Träger", "Kartons", "Kaution", "Renovierung", "Makler", "Halteverbot", "Pizza für Helfer", "Sprit", "Kleber", "Schrauben", "Nerven"];
    items.forEach((it, i) => {
      g.fillStyle = "#333";
      g.fillText(it, 40, 220 + i * 120);
      g.textAlign = "right";
      g.fillText((Math.round(hash(i + 90) * 900) + 100) + " €", 472, 220 + i * 120);
      g.textAlign = "left";
      g.fillStyle = "#ccc";
      g.fillRect(40, 240 + i * 120, 432, 3);
    });
    g.fillStyle = "#e0352b";
    g.font = "bold 70px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("8.450 €", 256, 1930);
  });
  invTex.wrapS = THREE.ClampToEdgeWrapping;
  const invoice = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1), new THREE.MeshStandardMaterial({ map: invTex, side: THREE.DoubleSide, roughness: 0.9 }));
  scene.add(invoice);
  // money bills
  const bills = [];
  const billTex = textTex(256, 128, (g) => {
    g.fillStyle = "#7fbf7f";
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#3f7f3f";
    g.lineWidth = 8;
    g.strokeRect(8, 8, 240, 112);
    g.fillStyle = "#2f5f2f";
    g.font = "bold 70px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("100", 128, 90);
  });
  const billM = new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: 0.9 });
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), billM);
    scene.add(b);
    bills.push(b);
  }
  const wallet = box(0.16, 0.11, 0.03, 0x4a3020, 0, 0, 0, scene);

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, mess, basket, basketFill, sockOnLamp, broom, truck, wheels, carried, invoice, bills, wallet, SX, NX, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
