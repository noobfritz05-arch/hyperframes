  // ---------------- helpers ----------------
  scene.background = new THREE.Color(0xa9d6f5);
  const textTex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"));
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  };
  const sign = (w, h, tex, x, y, z, p, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, transparent: true }));
    m.position.set(x, y, z);
    m.rotation.y = ry || 0;
    p.add(m);
    return m;
  };
  function makePlane() {
    const g = new THREE.Group();
    const white = mat(0xf4f6f8);
    const blue = mat(0x2b5fb8);
    cyl(0.55, 0.55, 6.0, 12, white, 0, 0, 0, g, 0, 0, Math.PI / 2);
    add(new THREE.ConeGeometry(0.55, 1.2, 12), white, 3.6, 0, 0, g, 0, 0, -Math.PI / 2);
    add(new THREE.ConeGeometry(0.55, 1.6, 12), white, -3.8, 0.1, 0, g, 0, 0, Math.PI / 2);
    box(1.4, 0.08, 7.0, white, 0.2, -0.2, 0, g);
    box(0.8, 1.3, 0.08, blue, -3.9, 0.85, 0, g);
    box(0.7, 0.06, 2.4, white, -3.8, 0.25, 0, g);
    cyl(0.25, 0.25, 0.9, 10, mat(0x9aa3ad), 0.4, -0.45, 1.6, g, 0, 0, Math.PI / 2);
    cyl(0.25, 0.25, 0.9, 10, mat(0x9aa3ad), 0.4, -0.45, -1.6, g, 0, 0, Math.PI / 2);
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) box(0.16, 0.16, 0.02, 0x1f2a3a, -2.4 + i * 0.42, 0.15, s * 0.545, g);
    box(5.6, 0.12, 0.02, blue, 0, -0.12, 0.552, g);
    box(5.6, 0.12, 0.02, blue, 0, -0.12, -0.552, g);
    return g;
  }

  // ---------------- AIRPORT (x = 0) ----------------
  const air = new THREE.Group();
  scene.add(air);
  box(30, 0.06, 20, 0xd9dde2, 0, -0.03, 0, air);
  for (let i = 0; i < 14; i++) box(0.04, 0.005, 20, 0xc5cad1, -6.5 + i, 0.002, 0, air);
  // glass wall with mullions, tarmac outside
  box(30, 4.2, 0.05, mat(0xcfeaff, { transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 2.1, -3.0, air);
  for (let i = 0; i < 16; i++) box(0.08, 4.2, 0.12, 0x6b7480, -7.5 + i * 1.0, 2.1, -3.0, air);
  box(30, 0.12, 0.14, 0x6b7480, 0, 4.2, -3.0, air);
  box(60, 0.04, 30, 0x6a6e73, 0, -0.05, -18, air);
  const parked = makePlane();
  parked.position.set(1.2, 1.0, -8.0);
  parked.rotation.y = 0.25;
  air.add(parked);
  // departure board
  const boardTex = textTex(1024, 512, (g) => {
    g.fillStyle = "#14181f";
    g.fillRect(0, 0, 1024, 512);
    g.fillStyle = "#ffd23f";
    g.font = "bold 54px Outfit, sans-serif";
    g.fillText("ABFLUG", 40, 80);
    const rows = [["14:05", "MALLORCA", "BOARDING"], ["14:10", "5. STOCK", "BOARDING"], ["14:25", "LONDON", "PÜNKTLICH"], ["14:40", "BERLIN", "PÜNKTLICH"]];
    g.font = "bold 46px Outfit, sans-serif";
    rows.forEach((r, i) => {
      g.fillStyle = i === 1 ? "#ff5a4a" : "#ffffff";
      g.fillText(r[0], 40, 170 + i * 88);
      g.fillText(r[1], 220, 170 + i * 88);
      g.fillStyle = r[2] === "BOARDING" ? "#4ade80" : "#cfd6e0";
      g.fillText(r[2], 690, 170 + i * 88);
    });
  });
  box(2.3, 1.2, 0.12, 0x2b2f36, -0.9, 3.0, -2.6, air);
  sign(2.2, 1.1, boardTex, -0.9, 3.0, -2.53, air);
  box(0.06, 1.0, 0.06, 0x6b7480, -0.9, 4.0, -2.6, air);
  // check-in counter (left)
  box(2.2, 1.05, 0.7, 0x8a9aa8, -2.5, 0.525, -1.4, air);
  box(2.25, 0.05, 0.75, 0xe8e8e8, -2.5, 1.075, -1.4, air);
  // boarding pass + suitcase (held in shot 1, carried to Mallorca in shot 4)
  const passTex = textTex(512, 256, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#2b5fb8";
    g.fillRect(0, 0, 512, 60);
    g.fillStyle = "#ffffff";
    g.font = "bold 36px Outfit, sans-serif";
    g.fillText("BOARDING PASS", 20, 43);
    g.fillStyle = "#14181f";
    g.font = "bold 44px Outfit, sans-serif";
    g.fillText("NACH: 5. STOCK", 20, 130);
    g.font = "28px Outfit, sans-serif";
    g.fillText("Sitz 5A · Gate 5", 20, 190);
  });
  const pass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshStandardMaterial({ map: passTex, side: THREE.DoubleSide, roughness: 0.8 }));
  scene.add(pass);
  const suitcase = new THREE.Group();
  scene.add(suitcase);
  box(0.5, 0.68, 0.26, 0xe05a4f, 0, 0.42, 0, suitcase);
  for (const x of [-0.18, 0.18]) cyl(0.04, 0.04, 0.03, 8, 0x222222, x, 0.04, 0.0, suitcase, 0, 0, Math.PI / 2);
  box(0.03, 0.3, 0.03, 0x444444, -0.08, 0.91, 0, suitcase);
  box(0.03, 0.3, 0.03, 0x444444, 0.08, 0.91, 0, suitcase);
  box(0.2, 0.04, 0.05, 0x333333, 0, 1.07, 0, suitcase);
  const grip = new THREE.Object3D();
  grip.position.set(0, 1.08, 0);
  suitcase.add(grip);

  // ---------------- APARTMENT BLOCK (x = 30): ground + 5 floors ----------------
  const BX = 30;
  const blk = new THREE.Group();
  blk.position.x = BX;
  scene.add(blk);
  box(40, 0.06, 30, 0x7cb85a, 0, -0.03, 0, blk);
  box(8, 0.06, 4, 0xb9b4aa, 0, 0.0, 2.0, blk);
  box(8, 18.6, 6, 0xe9d2b6, 0, 9.3, -3.0, blk);
  for (let f = 0; f < 6; f++) {
    for (const wx of [-2.6, -0.9, 0.9, 2.6]) {
      if (f === 0 && Math.abs(wx) < 1) continue;
      box(1.0, 1.3, 0.06, 0x9fd3f2, wx, f * 3 + 1.7, 0.02, blk);
      box(1.1, 0.08, 0.14, 0xffffff, wx, f * 3 + 1.0, 0.05, blk);
    }
    if (f > 0) {
      box(3.0, 0.12, 0.9, 0xd9d9d9, 1.75, f * 3 + 0.06, 0.45, blk);
      box(3.0, 0.9, 0.05, f === 5 ? 0xe05a4f : 0xbfbfbf, 1.75, f * 3 + 0.55, 0.9, blk);
    }
  }
  box(1.6, 2.4, 0.08, 0x7a5a3a, 0, 1.2, 0.04, blk);
  const fiveTex = textTex(256, 256, (g) => {
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(128, 128, 120, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e0352b";
    g.font = "bold 190px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("5", 128, 195);
  });
  sign(1.4, 1.4, fiveTex, -1.8, 16.4, 0.08, blk);

  // ---------------- STAIRWELL (x = 60): one flight up to the 5th-floor landing ----------------
  const SX = 60;
  const stair = new THREE.Group();
  stair.position.x = SX;
  scene.add(stair);
  const RUN = 0.4, RISE = 0.17, N = 12, X0 = -3.0;
  box(16, 0.06, 8, 0x9a9a9a, 0, -0.03, 0, stair);
  box(16, 7, 0.2, 0xe8e4da, 0, 3.5, -1.1, stair);
  const stepM = mat(0xb8b2a6);
  for (let i = 0; i < N; i++) box(RUN, RISE * (i + 1), 1.6, stepM, X0 + RUN * (i + 0.5), (RISE * (i + 1)) / 2, -0.2, stair);
  for (let i = 0; i < N; i++) box(RUN + 0.02, 0.03, 1.62, 0x8a847a, X0 + RUN * (i + 0.5), RISE * (i + 1) + 0.015, -0.2, stair);
  const TOP = RISE * N;
  const LAND_X0 = X0 + RUN * N;
  box(4.5, TOP, 1.6, stepM, LAND_X0 + 2.25, TOP / 2, -0.2, stair);
  box(4.5, 0.03, 1.62, 0x8a847a, LAND_X0 + 2.25, TOP + 0.015, -0.2, stair);
  // flat door + sign on the landing
  box(1.1, 2.2, 0.06, 0x7a5a3a, LAND_X0 + 2.4, TOP + 1.1, -0.98, stair);
  box(0.05, 0.05, 0.1, 0xd9b26a, LAND_X0 + 2.0, TOP + 1.1, -0.92, stair);
  const ogTex = textTex(512, 256, (g) => {
    g.fillStyle = "#1f3b6e";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#ffffff";
    g.font = "bold 150px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("5. OG", 256, 185);
  });
  sign(1.2, 0.6, ogTex, LAND_X0 + 0.45, TOP + 1.9, -0.99, stair);
  const fourTex = textTex(512, 256, (g) => {
    g.fillStyle = "#1f3b6e";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#ffffff";
    g.font = "bold 150px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("4. OG", 256, 185);
  });
  sign(1.2, 0.6, fourTex, X0 - 0.8, 1.9, -0.99, stair);
  const stepTop = (lx) => {
    if (lx < X0) return 0;
    if (lx >= LAND_X0) return TOP;
    return RISE * (Math.floor((lx - X0) / RUN) + 1);
  };

  // ---------------- MALLORCA BEACH (x = 90) ----------------
  const MX = 90;
  const beach = new THREE.Group();
  beach.position.x = MX;
  scene.add(beach);
  box(40, 0.06, 20, 0xf0d9a0, 0, -0.03, 4, beach);
  box(80, 0.04, 60, 0x2f9fd8, 0, -0.02, -36, beach);
  box(80, 0.02, 1.0, 0xffffff, 0, 0.0, -6.0, beach);
  const palm = (x, z, h) => {
    for (let i = 0; i < 6; i++) cyl(0.13 - i * 0.012, 0.15 - i * 0.012, h / 6, 7, 0x9a6b3e, x + i * 0.05, (h / 6) * (i + 0.5), z, beach);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const leaf = box(1.3, 0.04, 0.32, 0x3f9a45, x + 0.3 + Math.cos(a) * 0.6, h + 0.05, z + Math.sin(a) * 0.6, beach);
      leaf.rotation.set(0, -a, -0.35);
    }
  };
  palm(-2.6, -2.2, 3.4);
  palm(2.8, -3.0, 4.0);
  palm(-4.2, -4.0, 3.0);
  // umbrella + towel
  cyl(0.03, 0.03, 2.0, 6, 0xffffff, 1.8, 1.0, -0.6, beach);
  add(new THREE.ConeGeometry(1.0, 0.45, 10), mat(0xe05a4f), 1.8, 2.1, -0.6, beach);
  box(0.8, 0.02, 1.6, 0x2a9d8f, 2.3, 0.01, 0.2, beach);
  // welcome sign
  const malTex = textTex(1024, 300, (g) => {
    g.fillStyle = "#ffd23f";
    g.fillRect(0, 0, 1024, 300);
    g.fillStyle = "#e0352b";
    g.font = "bold 70px Outfit, sans-serif";
    g.textAlign = "center";
    g.fillText("BIENVENIDOS A", 512, 105);
    g.font = "bold 150px Outfit, sans-serif";
    g.fillText("MALLORCA", 512, 255);
  });
  box(0.1, 2.4, 0.1, 0x7a5532, -2.0, 1.2, -1.2, beach);
  box(0.1, 2.4, 0.1, 0x7a5532, 0.2, 1.2, -1.2, beach);
  sign(2.6, 0.76, malTex, -0.9, 2.2, -1.12, beach);
  box(2.7, 0.86, 0.06, 0x7a5532, -0.9, 2.2, -1.17, beach);
  // sun
  ico(1.4, 1, mat(0xffe27a, { emissive: 0xffd23f, emissiveIntensity: 1.2 }), -6, 11, -30, beach);
  const flyer = makePlane();
  scene.add(flyer);

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);
  // sunglasses for Mallorca
  const shades = new THREE.Group();
  box(0.12, 0.07, 0.02, 0x111111, -0.09, 0, 0, shades);
  box(0.12, 0.07, 0.02, 0x111111, 0.09, 0, 0, shades);
  box(0.08, 0.015, 0.02, 0x111111, 0, 0.02, 0, shades);
  hero.userData.head.add(shades);
  shades.position.set(0, 0.14, 0.255);
  shades.visible = false;

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, shades, pass, suitcase, grip, flyer, parked, BX, SX, MX, X0, RUN, RISE, N, TOP, LAND_X0, stepTop, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
