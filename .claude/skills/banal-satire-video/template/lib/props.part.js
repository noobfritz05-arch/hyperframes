  /* banal-satire-video prop library: ready-made, physically clean props from earlier videos.
     Build order:  cat lib/base.part.js lib/props.part.js lib/sets.part.js > lib/build.js
     Every factory returns a THREE.Group whose origin is on the ground (or at the grip, where noted).
     Names start with "prop" so a sets file can still declare its own helpers. */

  // canvas texture with any 2D drawing (text signs, screens, labels)
  function propTextTex(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"));
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }
  // flat sign showing a canvas texture (transparent corners allowed)
  function propSign(w, h, tex, x, y, z, parent, ry) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, transparent: true }));
    m.position.set(x, y, z);
    m.rotation.y = ry || 0;
    (parent || scene).add(m);
    return m;
  }
  // simple text sign: background colour, text colour, one or two lines
  function propLabel(lines, bg, fg, w, h) {
    return propTextTex(w || 1024, h || 384, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w || 1024, h || 384);
      g.fillStyle = fg;
      g.textAlign = "center";
      const H = h || 384;
      const n = lines.length;
      lines.forEach((s, i) => {
        g.font = `bold ${Math.round((H / (n + 0.6)) * 0.8)}px Outfit, sans-serif`;
        g.fillText(s, (w || 1024) / 2, (H / (n + 0.6)) * (i + 1.05));
      });
    });
  }

  // passenger plane, nose along +x, origin at the fuselage centre
  function propPlane(livery) {
    const g = new THREE.Group();
    const white = mat(0xf4f6f8);
    const blue = mat(livery || 0x2b5fb8);
    cyl(0.55, 0.55, 6.0, 12, white, 0, 0, 0, g, 0, 0, Math.PI / 2);
    add(new THREE.ConeGeometry(0.55, 1.2, 12), white, 3.6, 0, 0, g, 0, 0, -Math.PI / 2);
    add(new THREE.ConeGeometry(0.55, 1.6, 12), white, -3.8, 0.1, 0, g, 0, 0, Math.PI / 2);
    box(1.4, 0.08, 7.0, white, 0.2, -0.2, 0, g);
    box(0.8, 1.3, 0.08, blue, -3.9, 0.85, 0, g);
    box(0.7, 0.06, 2.4, white, -3.8, 0.25, 0, g);
    for (const z of [-1.6, 1.6]) cyl(0.25, 0.25, 0.9, 10, mat(0x9aa3ad), 0.4, -0.45, z, g, 0, 0, Math.PI / 2);
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) box(0.16, 0.16, 0.02, 0x1f2a3a, -2.4 + i * 0.42, 0.15, s * 0.545, g);
    for (const s of [-1, 1]) box(5.6, 0.12, 0.02, blue, 0, -0.12, s * 0.552, g);
    return g;
  }

  // box truck (moving van / fire truck), nose along +x, origin on the ground. Returns {g, wheels, cargo}
  function propTruck(bodyCol, cabCol, labelTex) {
    const g = new THREE.Group();
    const side = labelTex ? new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8 }) : mat(bodyCol);
    const plain = mat(bodyCol);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 2.1), [plain, side, plain, plain, side, plain]);
    cargo.position.set(-0.6, 1.65, 0);
    cargo.castShadow = cargo.receiveShadow = true;
    g.add(cargo);
    box(1.5, 1.6, 2.0, cabCol, 2.3, 1.25, 0, g);
    box(0.06, 0.7, 1.7, mat(0x9fd3f2, { roughness: 0.15 }), 3.06, 1.6, 0, g);
    box(5.6, 0.25, 2.0, 0x2b2b2b, 0.1, 0.42, 0, g);
    const wheels = [];
    for (const x of [-2.0, -0.9, 2.3]) for (const z of [-1.0, 1.0]) wheels.push(cyl(0.36, 0.36, 0.28, 14, 0x1a1a1a, x, 0.36, z, g, Math.PI / 2, 0, 0));
    return { g, wheels, cargo };
  }

  // palm tree on the ground
  function propPalm(h, parent, x, z) {
    const g = new THREE.Group();
    g.position.set(x || 0, 0, z || 0);
    (parent || scene).add(g);
    for (let i = 0; i < 6; i++) cyl(0.13 - i * 0.012, 0.15 - i * 0.012, h / 6, 7, 0x9a6b3e, i * 0.05, (h / 6) * (i + 0.5), 0, g);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const leaf = box(1.3, 0.04, 0.32, 0x3f9a45, 0.3 + Math.cos(a) * 0.6, h + 0.05, Math.sin(a) * 0.6, g);
      leaf.rotation.set(0, -a, -0.35);
    }
    return g;
  }
  // round low-poly tree
  function propTree(parent, x, z, s) {
    const g = new THREE.Group();
    g.position.set(x || 0, 0, z || 0);
    g.scale.setScalar(s || 1);
    (parent || scene).add(g);
    cyl(0.12, 0.16, 1.6, 7, 0x7a5532, 0, 0.8, 0, g);
    ico(0.9, 0, mat(0x4f9a45), 0, 2.0, 0, g);
    ico(0.6, 0, mat(0x5aa84e), 0.3, 2.6, 0.1, g);
    return g;
  }

  // window sash hinged on its left edge; rotation.y = -a opens it towards +z.
  // Returns {sash, tip}: drive the hand with reachArm(hero, arm, tip world position)
  function propSash(w, h, parent, x, y, z) {
    const sash = new THREE.Group();
    sash.position.set(x, y, z);
    (parent || scene).add(sash);
    const fm = mat(0xffffff);
    box(w, 0.05, 0.06, fm, w / 2, 0.025, 0, sash);
    box(w, 0.05, 0.06, fm, w / 2, h - 0.025, 0, sash);
    box(0.05, h, 0.06, fm, 0.025, h / 2, 0, sash);
    box(0.05, h, 0.06, fm, w - 0.025, h / 2, 0, sash);
    box(w - 0.08, h - 0.08, 0.02, mat(0xbfe6ff, { transparent: true, opacity: 0.35, roughness: 0.05 }), w / 2, h / 2, 0, sash);
    box(0.03, 0.14, 0.05, 0xb0b0b0, w - 0.08, h * 0.55, 0.06, sash);
    const tip = new THREE.Object3D();
    tip.position.set(w - 0.08, h * 0.51, 0.12);
    sash.add(tip);
    return { sash, tip };
  }

  // straight flight of stairs rising along +x. stepTop(localX) gives the tread height under a point.
  function propStairs(parent, x0, n, run, rise, depth) {
    const g = new THREE.Group();
    (parent || scene).add(g);
    const m = mat(0xb8b2a6);
    for (let i = 0; i < n; i++) {
      box(run, rise * (i + 1), depth, m, x0 + run * (i + 0.5), (rise * (i + 1)) / 2, 0, g);
      box(run + 0.02, 0.03, depth + 0.02, 0x8a847a, x0 + run * (i + 0.5), rise * (i + 1) + 0.015, 0, g);
    }
    const top = rise * n;
    const end = x0 + run * n;
    const stepTop = (lx) => (lx < x0 ? 0 : lx >= end ? top : rise * (Math.floor((lx - x0) / run) + 1));
    return { g, stepTop, top, end };
  }

  // crowd of characters facing -z (towards the scene); each one gets its own colours
  function propCrowd(n, x0, dx, z, parent) {
    const cols = [[0xe05a4f, 0x2b3b5a], [0xf2c14e, 0x3b4c6e], [0x4caf50, 0x333333], [0xff8fb8, 0x2b3b5a], [0x8a5fb0, 0x555555], [0x2a9d8f, 0x3b2b2b], [0xf7934c, 0x2b3b5a], [0xffffff, 0x444466]];
    const hairs = [0x2a1a10, 0xd9b26a, 0x5a3420, 0x111111, 0xa0522d, 0x2a1a10, 0xd9b26a, 0x777777];
    const out = [];
    for (let i = 0; i < n; i++) {
      const c = makeChar(cols[i % 8][0], cols[i % 8][1], false, hairs[i % 8]);
      c.position.set(x0 + i * dx + (hash(i + 60) - 0.5) * 0.2, 0, z + (i % 2) * 0.55);
      c.rotation.y = Math.PI + (hash(i + 61) - 0.5) * 0.3;
      (parent || scene).add(c);
      out.push(c);
    }
    return out;
  }

  // small held props (origin at the grip point unless noted)
  function propPhone() {
    const p = new THREE.Group();
    box(0.075, 0.15, 0.012, 0x1a1a1a, 0, 0, 0, p);
    box(0.065, 0.135, 0.002, 0x5aa9ff, 0, 0, 0.007, p);
    scene.add(p);
    return p;
  }
  // suitcase standing on its wheels; origin on the ground, `grip` = top of the handle
  function propSuitcase(col) {
    const g = new THREE.Group();
    box(0.5, 0.68, 0.26, col || 0xe05a4f, 0, 0.42, 0, g);
    for (const x of [-0.18, 0.18]) cyl(0.04, 0.04, 0.03, 8, 0x222222, x, 0.04, 0, g, 0, 0, Math.PI / 2);
    box(0.03, 0.3, 0.03, 0x444444, -0.08, 0.91, 0, g);
    box(0.03, 0.3, 0.03, 0x444444, 0.08, 0.91, 0, g);
    box(0.2, 0.04, 0.05, 0x333333, 0, 1.07, 0, g);
    const grip = new THREE.Object3D();
    grip.position.set(0, 1.08, 0);
    g.add(grip);
    scene.add(g);
    return { g, grip };
  }
  // watering can, origin = top of the handle (the hand); `tip` = end of the spout
  function propWateringCan() {
    const g = new THREE.Group();
    cyl(0.13, 0.15, 0.26, 10, 0x4caf50, 0, -0.2, 0, g);
    cyl(0.025, 0.035, 0.42, 6, 0x4caf50, 0.24, -0.18, 0, g, 0, 0, -0.95);
    cyl(0.06, 0.04, 0.04, 8, 0x3d8f40, 0.41, -0.05, 0, g, 0, 0, -0.95);
    add(new THREE.TorusGeometry(0.09, 0.018, 6, 12, Math.PI), mat(0x3d8f40), 0, -0.07, 0, g);
    const tip = new THREE.Object3D();
    tip.position.set(0.43, -0.04, 0);
    g.add(tip);
    scene.add(g);
    return { g, tip };
  }
  // cardboard box, origin on its bottom
  function propCarton(parent, x, y, z, s) {
    const b = new THREE.Group();
    b.position.set(x || 0, y || 0, z || 0);
    (parent || scene).add(b);
    s = s || 1;
    box(0.5 * s, 0.4 * s, 0.4 * s, mat(0xc89a5a), 0, 0.2 * s, 0, b);
    box(0.5 * s + 0.005, 0.02, 0.08, mat(0xe8d39a), 0, 0.4 * s + 0.005, 0, b);
    return b;
  }
  // flower whose stem pivots at the soil: droop with g.rotation.x, bloom with head.scale
  function propFlower(col, parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    (parent || scene).add(g);
    cyl(0.018, 0.022, 0.6, 6, 0x3f8f3a, 0, 0.3, 0, g);
    box(0.16, 0.02, 0.07, 0x4caf50, 0.07, 0.25, 0, g, 0, 0, 0.4);
    const head = new THREE.Group();
    head.position.set(0, 0.62, 0);
    g.add(head);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      box(0.1, 0.025, 0.07, col, Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08, head, 0, -a, 0);
    }
    ico(0.045, 0, mat(0x8a5a1a), 0, 0.01, 0, head);
    head.rotation.x = 0.5;
    return { g, head };
  }
  // dust / smoke puffs: call puffs.update(t0, t, centre, spread)
  function propPuffs(n, col) {
    const list = [];
    // own material per puff so each can fade out (roadmap: particles fade instead of popping)
    for (let i = 0; i < n; i++) list.push(ico(0.12 + hash(i + 300) * 0.12, 0, new THREE.MeshStandardMaterial({ color: col || 0xd8cfc0, roughness: 0.9, flatShading: true, transparent: true, opacity: 0.8, depthWrite: false }), 0, 0, 0, scene));
    list.update = (t0, t, c, spread) => {
      const d = t - t0;
      list.forEach((p, i) => {
        p.visible = d > 0 && d < 1.4;
        if (!p.visible) return;
        const a = (i / n) * Math.PI * 2;
        p.position.set(c.x + Math.cos(a) * spread * Math.min(1, d * 1.5), c.y + d * 0.5 * hash(i), c.z + Math.sin(a) * spread * 0.5 * Math.min(1, d * 1.5));
        p.scale.setScalar((0.6 + d * 1.2) * (0.7 + hash(i + 310) * 0.6));
        p.material.opacity = 0.8 * Math.min(1, (1.4 - d) / 0.6);
      });
    };
    return list;
  }

  // ---------------- set dressing (graphics roadmap #1): small details so no wall or floor is empty ----------------
  // potted plant on the floor
  function propPlant(parent, x, z, s) {
    const g = new THREE.Group();
    g.position.set(x || 0, 0, z || 0);
    g.scale.setScalar(s || 1);
    (parent || scene).add(g);
    cyl(0.2, 0.15, 0.36, 8, 0xa45a3a, 0, 0.18, 0, g);
    cyl(0.19, 0.19, 0.02, 8, 0x5a3a24, 0, 0.35, 0, g);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const leaf = box(0.09, 0.55, 0.03, i % 2 ? 0x3f9a45 : 0x5aa84e, Math.cos(a) * 0.1, 0.6, Math.sin(a) * 0.1, g);
      leaf.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * -0.5);
    }
    return g;
  }
  // framed picture hanging on a wall (wall face at z, picture faces +z). kind: 0 landscape, 1 sun, 2 abstract
  function propFrame(parent, x, y, z, w, h, kind, ry) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry || 0;
    (parent || scene).add(g);
    box(w + 0.08, h + 0.08, 0.04, 0x3a2a1e, 0, 0, 0.02, g);
    const tex = propTextTex(256, 256 * (h / w), (c) => {
      const H = 256 * (h / w);
      c.fillStyle = ["#bfe4fb", "#ffe9b0", "#f4efe6"][kind % 3];
      c.fillRect(0, 0, 256, H);
      if (kind % 3 === 0) {
        c.fillStyle = "#6fae5a";
        c.beginPath(); c.moveTo(0, H); c.lineTo(80, H * 0.45); c.lineTo(150, H * 0.7); c.lineTo(210, H * 0.35); c.lineTo(256, H * 0.6); c.lineTo(256, H); c.fill();
      } else if (kind % 3 === 1) {
        c.fillStyle = "#f7934c"; c.beginPath(); c.arc(128, H * 0.45, 60, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#2a9d8f"; c.fillRect(0, H * 0.75, 256, H * 0.25);
      } else {
        c.fillStyle = "#e05a4f"; c.fillRect(30, 30, 90, 90);
        c.fillStyle = "#2b5fb8"; c.beginPath(); c.arc(170, H - 70, 50, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#f2c14e"; c.fillRect(140, 40, 70, 30);
      }
    });
    propSign(w, h, tex, 0, 0, 0.045, g);
    return g;
  }
  // wall clock (faces +z), hands at a fixed time or animated with clock.userData.set(h, m)
  function propClock(parent, x, y, z, r) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    (parent || scene).add(g);
    r = r || 0.22;
    cyl(r, r, 0.05, 20, 0x333333, 0, 0, 0.025, g, Math.PI / 2, 0, 0);
    cyl(r * 0.9, r * 0.9, 0.01, 20, 0xfdfbf5, 0, 0, 0.055, g, Math.PI / 2, 0, 0);
    const hh = box(0.02, r * 0.5, 0.01, 0x222222, 0, 0, 0.065, g);
    const mm = box(0.014, r * 0.75, 0.01, 0x222222, 0, 0, 0.07, g);
    g.userData.set = (h, m) => {
      const ah = -((h % 12) + m / 60) / 12 * Math.PI * 2, am = -(m / 60) * Math.PI * 2;
      hh.rotation.z = ah; hh.position.set(-Math.sin(ah) * r * 0.25, Math.cos(ah) * r * 0.25, 0.065);
      mm.rotation.z = am; mm.position.set(-Math.sin(am) * r * 0.37, Math.cos(am) * r * 0.37, 0.07);
    };
    g.userData.set(10, 10);
    return g;
  }
  // rug on the floor
  function propRug(parent, x, z, w, d, col, border) {
    box(w, 0.015, d, col || 0xc96f5a, x, 0.008, z, parent);
    box(w - 0.2, 0.017, d - 0.2, border || 0xe8c9a0, x, 0.009, z, parent);
    return box(w - 0.35, 0.019, d - 0.35, col || 0xc96f5a, x, 0.01, z, parent);
  }
  // bookshelf against a wall (back to -z), books in random colours
  function propShelf(parent, x, z, ry) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry || 0;
    (parent || scene).add(g);
    const wood = mat(0x9a6b45);
    box(1.0, 1.6, 0.04, wood, 0, 0.8, -0.16, g);
    for (const sx of [-0.48, 0.48]) box(0.04, 1.6, 0.34, wood, sx, 0.8, 0, g);
    for (let r = 0; r < 4; r++) box(1.0, 0.04, 0.34, wood, 0, 0.02 + r * 0.52, 0, g);
    const bcols = [0xe05a4f, 0x2b5fb8, 0xf2c14e, 0x4caf50, 0x8a5fb0, 0xf4f1ea, 0x2a9d8f];
    for (let r = 0; r < 3; r++) {
      let bx = -0.42;
      for (let i = 0; bx < 0.38; i++) {
        const bw = 0.05 + hash(r * 20 + i) * 0.05, bh = 0.3 + hash(r * 20 + i + 7) * 0.14;
        box(bw, bh, 0.24, bcols[(r * 3 + i) % 7], bx + bw / 2, 0.04 + r * 0.52 + bh / 2, 0, g);
        bx += bw + 0.008;
      }
    }
    return g;
  }
  // floor lamp; lamp.userData.on(k) makes the shade glow
  function propFloorLamp(parent, x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    (parent || scene).add(g);
    cyl(0.18, 0.2, 0.03, 12, 0x333333, 0, 0.015, 0, g);
    cyl(0.02, 0.02, 1.5, 6, 0x333333, 0, 0.77, 0, g);
    const shadeM = new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffd08a, emissiveIntensity: 0, side: THREE.DoubleSide, flatShading: true });
    add(new THREE.CylinderGeometry(0.14, 0.24, 0.3, 12, 1, true), shadeM, 0, 1.6, 0, g);
    g.userData.on = (k) => (shadeM.emissiveIntensity = k);
    return g;
  }
  // nightstand; returns {g, top} (top = y of the surface)
  function propNightstand(parent, x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    (parent || scene).add(g);
    box(0.5, 0.5, 0.4, 0xb08458, 0, 0.25, 0, g);
    box(0.44, 0.18, 0.02, 0xa0764c, 0, 0.32, 0.205, g);
    box(0.08, 0.02, 0.03, 0xd9b26a, 0, 0.32, 0.22, g);
    box(0.52, 0.03, 0.42, 0x9a6b45, 0, 0.515, 0, g);
    return { g, top: 0.53 };
  }


  // ---------------- living room (Fernbedienung) ----------------
  // TV remote lying flat; origin at its underside centre, long side along z
  function propRemote() {
    const g = new THREE.Group();
    box(0.07, 0.025, 0.22, 0x1f1f1f, 0, 0.0125, 0, g);
    box(0.03, 0.012, 0.03, 0xe0352b, 0, 0.03, -0.075, g);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(0.014, 0.008, 0.014, 0x9aa3ad, (c - 1) * 0.02, 0.028, -0.025 + r * 0.025, g);
    cyl(0.018, 0.018, 0.008, 10, 0x555555, 0, 0.028, -0.045, g);
    return g;
  }
  // sofa with its back against a wall (back to -z); origin on the floor at the front-centre of the seat.
  // returns {g, seatY}. A seated hero: poseSit, torso.rotation.x = -0.2, y = seatY + 0.07 - 0.92
  function propSofa(parent, x, z, col, col2, w) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    (parent || scene).add(g);
    w = w || 2.0;
    const m1 = mat(col || 0x4f6d8a), m2 = mat(col2 || 0x5d7c9b);
    const seatY = 0.45;
    box(w, 0.32, 0.95, m1, 0, 0.2, -0.47, g);
    for (const fx of [-0.45, 0.45]) for (const fz of [-0.05, -0.88]) box(0.07, 0.06, 0.07, 0x3a2a1e, fx * w, 0.03, fz, g);
    for (const sx of [-1, 1]) box(w / 2 - 0.04, 0.1, 0.8, m2, (sx * w) / 4, seatY - 0.05, -0.4, g);
    box(w, 0.6, 0.22, m1, 0, 0.66, -0.86, g);
    for (const sx of [-1, 1]) box(w / 2 - 0.06, 0.42, 0.14, m2, (sx * w) / 4, 0.72, -0.7, g, -0.12, 0, 0);
    for (const sx of [-1, 1]) box(0.22, 0.6, 0.98, m1, sx * (w / 2 + 0.1), 0.36, -0.47, g);
    return { g, seatY };
  }
  // quadcopter drone; drone.userData.rotors spin with r.rotation.y = t * 60
  function propDrone() {
    const d = new THREE.Group();
    scene.add(d);
    box(0.26, 0.08, 0.26, 0x2b2b2b, 0, 0, 0, d);
    box(0.18, 0.04, 0.18, 0xe05a4f, 0, 0.05, 0, d);
    ico(0.035, 1, mat(0x111111, { roughness: 0.2 }), 0, -0.05, 0.12, d);
    const rotors = [];
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      box(0.26, 0.025, 0.025, 0x2b2b2b, ax * 0.13, 0.02, az * 0.13, d, 0, ax * az > 0 ? -Math.PI / 4 : Math.PI / 4, 0);
      cyl(0.025, 0.025, 0.06, 6, 0x555555, ax * 0.21, 0.04, az * 0.21, d);
      const r = new THREE.Group();
      r.position.set(ax * 0.21, 0.08, az * 0.21);
      d.add(r);
      box(0.24, 0.006, 0.03, 0xdddddd, 0, 0, 0, r);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2;
      r.add(disc);
      rotors.push(r);
    }
    d.userData.rotors = rotors;
    return d;
  }
  // a leek (der Lauch): white shaft along +y, green leaves on top; origin at the middle of the shaft
  function propLeek() {
    const g = new THREE.Group();
    scene.add(g);
    cyl(0.05, 0.055, 0.5, 8, 0xf4f1ea, 0, 0, 0, g);
    cyl(0.055, 0.05, 0.12, 8, 0xd8e6b0, 0, 0.3, 0, g);
    for (let i = 0; i < 4; i++) box(0.05, 0.42, 0.02, i % 2 ? 0x3f9a45 : 0x5aa84e, (i - 1.5) * 0.025, 0.55, 0, g, 0, i * 0.8, (i - 1.5) * 0.25);
    for (let i = 0; i < 5; i++) box(0.006, 0.06, 0.006, 0xe8dcc0, (i - 2) * 0.015, -0.28, 0, g);
    return g;
  }
  // crane hook block; origin at the top where the cable attaches, hook opening at y ≈ -0.55
  function propHook() {
    const g = new THREE.Group();
    box(0.34, 0.26, 0.16, 0xf2b705, 0, -0.15, 0, g);
    box(0.36, 0.04, 0.18, 0x1a1a1a, 0, -0.06, 0, g);
    cyl(0.03, 0.03, 0.14, 6, 0x666666, 0, -0.34, 0, g);
    const h = add(new THREE.TorusGeometry(0.09, 0.025, 6, 12, Math.PI * 1.4), mat(0x777777, { metalness: 0.4, roughness: 0.4 }), 0.0, -0.5, 0, g, 0, 0, Math.PI * 0.8);
    h.userData.hook = true;
    return g;
  }

  // ---------------- material detail (graphics roadmap): procedural canvas textures ----------------
  // wooden plank material with grain lines; use instead of flat colours for floors and furniture
  function propWoodMat(col, seed) {
    const base = new THREE.Color(col || 0xc99d68);
    const tex = propTextTex(256, 256, (g) => {
      g.fillStyle = "#" + base.getHexString();
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 26; i++) {
        const y = hash(i + (seed || 0) * 31) * 256;
        g.strokeStyle = `rgba(80,45,20,${0.08 + hash(i + 7) * 0.14})`;
        g.lineWidth = 1 + hash(i + 3) * 2;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 4);
        g.stroke();
      }
      g.fillStyle = "rgba(60,35,15,0.35)";
      g.beginPath(); g.ellipse(60 + hash(seed || 1) * 120, 130, 9, 5, 0, 0, Math.PI * 2); g.fill();
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, flatShading: true });
  }
  // speckled material (asphalt, plaster, concrete): fine noise on a base colour
  function propSpeckleMat(col, amount) {
    const base = new THREE.Color(col || 0x888888);
    const tex = propTextTex(256, 256, (g) => {
      g.fillStyle = "#" + base.getHexString();
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1800; i++) {
        const v = hash(i + 900) > 0.5 ? 255 : 0;
        g.fillStyle = `rgba(${v},${v},${v},${(amount || 0.06) * hash(i + 901)})`;
        g.fillRect(hash(i + 902) * 256, hash(i + 903) * 256, 2, 2);
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, flatShading: true });
  }
