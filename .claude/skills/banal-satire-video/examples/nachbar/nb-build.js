/* Low-poly world for the "Kühlschrank" short. Pure function of time: build once, pose per frame. */
(function () {
  THREE.ColorManagement.legacyMode = false;
  const S = { s2: 1.4, s3: 2.6, s4: 4.45, s5: 6.8, imp: 3.45 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (x) => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const hash = (i) => {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  const canvas = document.getElementById("k-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(1620, 2880, false);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.physicallyCorrectLights = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd8ecf8);
  const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 200);

  // soft studio environment so standard materials get gentle reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0xbfcfe0);
  const strip = (w, h, x, y, z, ry, col, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    env.add(m);
  };
  strip(8, 3, 0, 6, -5, 0, 0xffffff, 3);
  strip(3, 6, -6, 3, 0, Math.PI / 2, 0xdfe9ff, 2);
  strip(3, 6, 6, 3, 0, -Math.PI / 2, 0xfff0dc, 2);
  scene.environment = pmrem.fromScene(env, 0.06).texture;

  const hemi = new THREE.HemisphereLight(0xffffff, 0xb59a7a, 0.4);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff3e2, 1.25);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  const sc = key.shadow.camera;
  sc.left = -6;
  sc.right = 6;
  sc.top = 6;
  sc.bottom = -6;
  sc.near = 0.5;
  sc.far = 30;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xcfe0ff, 0.35);
  fill.position.set(-5, 3, 4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.45);
  rim.position.set(-2, 5, -6);
  scene.add(rim);

  const M = {};
  const mat = (c, o) => {
    const keyName = c + JSON.stringify(o || {});
    if (!M[keyName]) M[keyName] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.82, metalness: 0, flatShading: true, envMapIntensity: 0.35 }, o || {}));
    return M[keyName];
  };
  const add = (geo, m, x, y, z, parent, rx, ry, rz) => {
    const mesh = new THREE.Mesh(geo, typeof m === "number" ? mat(m) : m);
    mesh.position.set(x, y, z);
    if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w, h, d, m, x, y, z, p, rx, ry, rz) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p, rx, ry, rz);
  const cyl = (rt, rb, h, seg, m, x, y, z, p, rx, ry, rz) => add(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, p, rx, ry, rz);
  const ico = (r, det, m, x, y, z, p) => add(new THREE.IcosahedronGeometry(r, det), m, x, y, z, p);
  const dode = (r, m, x, y, z, p) => add(new THREE.DodecahedronGeometry(r, 0), m, x, y, z, p);

  // soft contact-shadow blob texture
  const blobCanvas = document.createElement("canvas");
  blobCanvas.width = blobCanvas.height = 128;
  const bg = blobCanvas.getContext("2d");
  const grd = bg.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.45)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  bg.fillStyle = grd;
  bg.fillRect(0, 0, 128, 128);
  const blobTex = new THREE.CanvasTexture(blobCanvas);
  const blob = (r, parent) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.012;
    parent.add(m);
    return m;
  };

  // ---------------- character ----------------
  function makeChar(shirtCol, pantsCol, jacketMode, hairCol) {
    const g = new THREE.Group();
    const skinM = new THREE.MeshStandardMaterial({ color: 0xd9a27c, roughness: 0.75, flatShading: true });
    const shirtM = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.9, flatShading: true });
    const pantsM = mat(pantsCol);
    const hairM = mat(hairCol || 0x5a3420);
    const P = { skinM, shirtM, base: { skin: new THREE.Color(0xd9a27c), shirt: new THREE.Color(shirtCol) } };
    blob(0.55, g);
    // legs
    const leg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.13, 0.92, 0);
      g.add(hip);
      cyl(0.12, 0.1, 0.48, 7, pantsM, 0, -0.24, 0, hip);
      const knee = new THREE.Group();
      knee.position.set(0, -0.48, 0);
      hip.add(knee);
      cyl(0.1, 0.085, 0.4, 7, pantsM, 0, -0.2, 0, knee);
      box(0.17, 0.1, 0.3, 0xf2f2f2, 0, -0.43, 0.05, knee);
      box(0.175, 0.03, 0.31, 0x9aa3ad, 0, -0.48, 0.05, knee);
      return { hip, knee };
    };
    P.legL = leg(-1);
    P.legR = leg(1);
    // torso
    const torso = new THREE.Group();
    torso.position.set(0, 0.92, 0);
    g.add(torso);
    P.torso = torso;
    const tGeo = new THREE.CylinderGeometry(0.27, 0.23, 0.68, 8);
    tGeo.scale(1, 1, 0.68);
    add(tGeo, shirtM, 0, 0.36, 0, torso);
    const hGeo = new THREE.CylinderGeometry(0.235, 0.22, 0.14, 8);
    hGeo.scale(1, 1, 0.7);
    add(hGeo, pantsM, 0, 0.02, 0, torso);
    if (jacketMode) {
      box(0.04, 0.6, 0.02, mat(0xeeeeee), 0, 0.38, 0.165, torso);
      const hood = new THREE.TorusGeometry(0.2, 0.07, 5, 10);
      hood.scale(1, 0.75, 1);
      add(hood, shirtM, 0, 0.7, -0.02, torso, Math.PI / 2, 0, 0);
      box(0.12, 0.08, 0.02, mat(0x222222), -0.13, 0.22, 0.16, torso);
      box(0.12, 0.08, 0.02, mat(0x222222), 0.13, 0.22, 0.16, torso);
    } else {
      // pyjama buttons + collar
      for (let i = 0; i < 3; i++) ico(0.018, 0, 0xffffff, 0, 0.55 - i * 0.16, 0.168, torso);
      box(0.24, 0.04, 0.05, shirtM, 0, 0.68, 0.12, torso, 0.4, 0, 0);
    }
    cyl(0.07, 0.08, 0.1, 7, skinM, 0, 0.74, 0, torso);
    // arms
    const arm = (side) => {
      const sh = new THREE.Group();
      sh.position.set(side * 0.33, 0.62, 0);
      torso.add(sh);
      ico(0.095, 0, shirtM, 0, 0, 0, sh);
      cyl(0.085, 0.075, 0.32, 7, shirtM, 0, -0.17, 0, sh);
      const el = new THREE.Group();
      el.position.set(0, -0.33, 0);
      sh.add(el);
      cyl(0.075, 0.065, 0.3, 7, shirtM, 0, -0.15, 0, el);
      const hand = ico(0.075, 0, skinM, 0, -0.35, 0.01, el);
      hand.scale.set(0.9, 1.1, 0.8);
      return { sh, el };
    };
    P.armL = arm(-1);
    P.armR = arm(1);
    // head
    const head = new THREE.Group();
    head.position.set(0, 0.86, 0.01);
    torso.add(head);
    P.head = head;
    const skull = ico(0.25, 1, skinM, 0, 0.12, 0, head);
    skull.scale.set(0.95, 1.08, 0.95);
    const jaw = box(0.3, 0.14, 0.3, skinM, 0, -0.03, 0.03, head);
    jaw.scale.set(1, 1, 1);
    add(new THREE.ConeGeometry(0.045, 0.1, 4), skinM, 0, 0.08, 0.255, head, Math.PI / 2, Math.PI / 4, 0);
    box(0.05, 0.1, 0.06, skinM, -0.245, 0.1, 0, head);
    box(0.05, 0.1, 0.06, skinM, 0.245, 0.1, 0, head);
    const eyeW = mat(0xffffff, { roughness: 0.4 });
    const eyeK = mat(0x1a1a1a, { roughness: 0.3 });
    P.eyes = [];
    for (const s of [-1, 1]) {
      const e = new THREE.Group();
      e.position.set(s * 0.095, 0.15, 0.215);
      head.add(e);
      const w = ico(0.045, 1, eyeW, 0, 0, 0, e);
      w.scale.set(1, 1.1, 0.5);
      const pu = ico(0.026, 1, eyeK, 0, 0, 0.022, e);
      pu.scale.set(1, 1.2, 0.5);
      P.eyes.push(e);
    }
    P.brows = [-1, 1].map((s) => box(0.1, 0.025, 0.03, hairM, s * 0.095, 0.23, 0.23, head));
    // mouths
    const mouthM = mat(0x7a2e2a);
    P.mNeutral = box(0.1, 0.022, 0.02, mouthM, 0, -0.02, 0.24, head);
    P.mSmile = new THREE.Group();
    head.add(P.mSmile);
    box(0.08, 0.022, 0.02, mouthM, 0, -0.035, 0.24, P.mSmile);
    box(0.045, 0.022, 0.02, mouthM, -0.055, -0.022, 0.235, P.mSmile, 0, 0, -0.6);
    box(0.045, 0.022, 0.02, mouthM, 0.055, -0.022, 0.235, P.mSmile, 0, 0, 0.6);
    P.mO = add(new THREE.TorusGeometry(0.035, 0.012, 5, 10), mouthM, 0, -0.03, 0.24, head);
    P.mTeeth = new THREE.Group();
    head.add(P.mTeeth);
    box(0.12, 0.05, 0.02, mouthM, 0, -0.03, 0.238, P.mTeeth);
    box(0.1, 0.018, 0.02, mat(0xffffff), 0, -0.015, 0.245, P.mTeeth);
    box(0.1, 0.018, 0.02, mat(0xffffff), 0, -0.045, 0.245, P.mTeeth);
    // hair: chunky low-poly tufts like the reference
    const tufts = [
      [0, 0.33, -0.02, 0.2],
      [-0.12, 0.3, 0.06, 0.13],
      [0.12, 0.31, 0.05, 0.14],
      [0.04, 0.28, 0.15, 0.12],
      [-0.08, 0.27, 0.16, 0.11],
      [-0.2, 0.2, -0.04, 0.12],
      [0.2, 0.2, -0.04, 0.12],
      [0, 0.22, -0.18, 0.17],
      [-0.14, 0.12, -0.15, 0.12],
      [0.14, 0.12, -0.15, 0.12],
    ];
    tufts.forEach(([x, y, z, r], i) => {
      const d = dode(r, hairM, x, y, z, head);
      d.rotation.set(hash(i) * 3, hash(i + 4) * 3, 0);
    });
    if (jacketMode) {
      // beanie
      const beanie = cyl(0.25, 0.27, 0.16, 9, shirtM, 0, 0.36, 0, head);
      ico(0.06, 0, mat(0xffffff), 0, 0.47, 0, head);
      beanie.scale.set(1, 1, 0.95);
    }
    P.tint = (k) => {
      skinM.color.copy(P.base.skin).lerp(new THREE.Color(0x9fd8ff), k * 0.85);
      shirtM.color.copy(P.base.shirt).lerp(new THREE.Color(0xb9e6ff), k);
    };
    P.hug = (k) => {
      P.armL.sh.rotation.set(-0.45 * k, 0.5 * k, 0.12 * k);
      P.armR.sh.rotation.set(-0.45 * k, -0.5 * k, -0.12 * k);
      P.armL.el.rotation.set(-1.75 * k, 0, 0);
      P.armR.el.rotation.set(-1.75 * k, 0, 0);
    };
    P.handsOnHips = () => {
      P.armL.sh.rotation.set(0, 0, -0.55);
      P.armR.sh.rotation.set(0, 0, 0.55);
      P.armL.el.rotation.set(-0.3, 0, 1.6);
      P.armR.el.rotation.set(-0.3, 0, -1.6);
    };
    g.userData = P;
    return g;
  }

  function poseIdle(c, t) {
    const P = c.userData;
    for (const L of [P.legL, P.legR]) {
      L.hip.rotation.set(0, 0, 0);
      L.knee.rotation.set(0, 0, 0);
    }
    for (const A of [P.armL, P.armR]) {
      A.sh.rotation.set(0, 0, 0);
      A.el.rotation.set(0, 0, 0);
    }
    P.armL.sh.rotation.z = -0.08;
    P.armR.sh.rotation.z = 0.08;
    P.torso.rotation.set(0, 0, 0);
    P.torso.position.y = 0.92 + Math.sin(t * 2.2) * 0.006;
    P.head.rotation.set(0, 0, 0);
  }
  function poseWalk(c, ph) {
    const P = c.userData;
    const s = Math.sin(ph);
    P.legL.hip.rotation.x = s * 0.55;
    P.legR.hip.rotation.x = -s * 0.55;
    P.legL.knee.rotation.x = Math.max(0, -s) * 0.8;
    P.legR.knee.rotation.x = Math.max(0, s) * 0.8;
    P.armL.sh.rotation.x = -s * 0.5;
    P.armR.sh.rotation.x = s * 0.5;
    P.armL.el.rotation.x = -0.3;
    P.armR.el.rotation.x = -0.3;
    P.torso.position.y = 0.92 + Math.abs(Math.cos(ph)) * 0.035;
  }
  function setExpr(c, name, t) {
    const P = c.userData;
    P.mNeutral.visible = name === "neutral";
    P.mSmile.visible = name === "happy" || name === "smug";
    P.mO.visible = name === "frozen";
    P.mTeeth.visible = name === "chatter";
    if (name === "chatter") P.mTeeth.scale.set(1, 0.7 + Math.abs(Math.sin(t * 40)) * 0.5, 1);
    const blink = (t % 2.7) > 2.6 ? 0.1 : 1;
    P.eyes.forEach((e) => e.scale.set(1, name === "frozen" ? 1.35 : name === "happy" ? 0.55 : blink, 1));
    const browY = name === "frozen" ? 0.27 : name === "chatter" ? 0.235 : 0.23;
    const browR = name === "chatter" ? 0.25 : name === "smug" ? -0.15 : 0;
    P.brows[0].position.y = browY;
    P.brows[1].position.y = browY;
    P.brows[0].rotation.z = -browR;
    P.brows[1].rotation.z = browR;
  }

  // ---------------- extra poses ----------------
  function poseSit(c) {
    const P = c.userData;
    for (const L of [P.legL, P.legR]) {
      L.hip.rotation.set(-1.5, 0, 0);
      L.knee.rotation.set(1.5, 0, 0);
    }
  }
  function poseSquat(c) {
    const P = c.userData;
    P.legL.hip.rotation.set(-1.9, 0, -0.35);
    P.legR.hip.rotation.set(-1.9, 0, 0.35);
    P.legL.knee.rotation.set(2.2, 0, 0);
    P.legR.knee.rotation.set(2.2, 0, 0);
    P.torso.rotation.x = 0.35;
    P.armL.sh.rotation.set(-0.9, 0, -0.3);
    P.armR.sh.rotation.set(-0.9, 0, 0.3);
  }
  function holdBelly(c, t) {
    const P = c.userData;
    P.armL.sh.rotation.set(-0.35, 0.4, 0.1);
    P.armR.sh.rotation.set(-0.35, -0.4, -0.1);
    P.armL.el.rotation.set(-1.25, 0, 0);
    P.armR.el.rotation.set(-1.25, 0, 0);
    // knees pressed together, wiggling
    const w = Math.sin(t * 16) * 0.12;
    P.legL.hip.rotation.set(0, 0, 0.12 + w);
    P.legR.hip.rotation.set(0, 0, -0.12 + w);
    P.torso.rotation.z = w * 0.4;
  }
  const tintTo = (c, col, k) => {
    const P = c.userData;
    P.skinM.color.copy(P.base.skin).lerp(new THREE.Color(col), k);
  };

  // ---------------- LIVING ROOM + the wall (x = 0) ----------------
  const live = new THREE.Group();
  scene.add(live);
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 6, hash(i) > 0.5 ? 0xc99d68 : 0xbf9260, -3.25 + i * 0.5, -0.03, 0.5, live);
  box(0.2, 4, 6, 0xe8e0d0, -3.4, 2, 0.5, live);
  box(0.2, 4, 6, 0xe8e0d0, 3.4, 2, 0.5, live);
  // sofa + lamp on our side
  box(2.2, 0.45, 0.9, 0x5f7fa8, -1.9, 0.3, 1.6, live);
  box(2.2, 0.55, 0.25, 0x56739a, -1.9, 0.72, 2.0, live);
  cyl(0.04, 0.05, 1.5, 8, 0x333333, 2.6, 0.75, 1.4, live);
  add(new THREE.ConeGeometry(0.28, 0.32, 10, 1, true), mat(0xfff0cc, { emissive: 0xffd894, emissiveIntensity: 0.4, side: THREE.DoubleSide }), 2.6, 1.6, 1.4, live);

  // the wall: plaster skin + bricks behind it
  const WZ = -2.5;
  const plaster = box(6.6, 3.2, 0.06, 0xf0e3c4, 0, 1.6, WZ + 0.17, live);
  const frames = [];
  [[-1.6, 2.1, 0xd6a24a], [0.2, 2.3, 0x6fa8d6], [1.8, 1.9, 0xc76b8a]].forEach(([x, y, c]) => {
    const f = new THREE.Group();
    f.position.set(x, y, WZ + 0.22);
    live.add(f);
    box(0.7, 0.55, 0.04, 0x3a3a3a, 0, 0, 0, f);
    box(0.58, 0.43, 0.02, c, 0, 0, 0.02, f);
    frames.push(f);
  });
  const bricks = [];
  const brickM = [mat(0xb5553c), mat(0xa64b34), mat(0xc0634a)];
  const BW = 0.5, BH = 0.25;
  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 14; c++) {
      const x = -3.25 + c * BW + (r % 2 ? BW / 2 : 0);
      if (x > 3.3) continue;
      const y = BH / 2 + r * BH;
      const m = box(BW - 0.03, BH - 0.03, 0.24, brickM[(r * 7 + c) % 3], x, y, WZ, live);
      const dx = x - 0.1, dy = y - 1.45;
      const dist = Math.sqrt(dx * dx + dy * dy * 1.3);
      const i = bricks.length;
      bricks.push({
        m,
        p0: new THREE.Vector3(x, y, WZ),
        flies: dist < 1.55,
        v: new THREE.Vector3(dx * (1.2 + hash(i) * 1.5), 1.2 + hash(i + 1) * 2.6 + dy, -(1.5 + hash(i + 2) * 3.5)),
        spin: new THREE.Vector3(hash(i + 3) * 9, hash(i + 4) * 9, hash(i + 5) * 9),
      });
    }
  }
  // dust cloud
  const dust = [];
  const dustM = new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 1, transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 26; i++) {
    const d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), dustM);
    scene.add(d);
    dust.push({ m: d, dir: new THREE.Vector3(hash(i) - 0.5, hash(i + 1) * 0.6, hash(i + 2) - 0.3).normalize(), sp: 0.6 + hash(i + 3) * 1.2 });
  }
  // music notes flying out of the wall
  const notes = [];
  const noteM = mat(0x222222);
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const head = ico(0.07, 1, noteM, 0, 0, 0, g);
    head.scale.set(1.2, 0.85, 0.6);
    cyl(0.012, 0.012, 0.28, 6, noteM, 0.07, 0.14, 0, g);
    box(0.1, 0.03, 0.02, noteM, 0.11, 0.27, 0, g, 0, 0, -0.5);
    scene.add(g);
    notes.push(g);
  }

  // ---------------- NEIGHBOUR'S BATHROOM behind the wall ----------------
  const nbath = new THREE.Group();
  scene.add(nbath);
  box(6.6, 0.06, 3, 0xe9f2f5, 0, -0.03, -4.1, nbath);
  box(6.6, 4, 0.2, 0xbfe0ec, 0, 2, -5.6, nbath);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) box(0.38, 0.38, 0.02, (i + j) % 2 ? 0xe3f3f8 : 0xa9d5e6, -3 + i * 0.4, 0.25 + j * 0.4, -5.49, nbath);
  // shower: low tiled wall + frosted glass
  box(1.8, 1.0, 0.1, 0xa9d5e6, 0, 0.5, -3.25, nbath);
  const glass = box(1.8, 1.3, 0.04, mat(0xdff3ff, { transparent: true, opacity: 0.28, roughness: 0.1 }), 0, 1.65, -3.25, nbath);
  glass.castShadow = false;
  cyl(0.03, 0.03, 0.5, 8, mat(0xb8c2cc, { metalness: 0.7, roughness: 0.3 }), 0, 2.6, -4.3, nbath, Math.PI / 2, 0, 0);
  cyl(0.14, 0.1, 0.06, 14, mat(0xb8c2cc, { metalness: 0.7, roughness: 0.3 }), 0, 2.55, -4.05, nbath);
  // boombox on a shelf
  box(0.8, 0.05, 0.3, 0xffffff, 1.9, 1.6, -5.4, nbath);
  box(0.6, 0.34, 0.2, 0x2b2b2b, 1.9, 1.8, -5.35, nbath);
  for (const x of [1.72, 2.08]) cyl(0.09, 0.09, 0.03, 14, 0x666666, x, 1.8, -5.24, nbath, Math.PI / 2, 0, 0);
  const drops = [];
  const dropM = mat(0x9ed8ff, { transparent: true, opacity: 0.8 });
  for (let i = 0; i < 24; i++) {
    const d = cyl(0.008, 0.008, 0.12, 4, dropM, 0, 0, 0, nbath);
    d.castShadow = false;
    drops.push(d);
  }
  const steamS = [];
  const stM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.45, depthWrite: false });
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), stM);
    scene.add(s);
    steamS.push(s);
  }

  // ---------------- HALLWAY (x = 30) ----------------
  const HX = 30;
  const hall = new THREE.Group();
  hall.position.x = HX;
  scene.add(hall);
  for (let i = -6; i < 6; i++) box(1, 0.06, 4, i % 2 ? 0x9c8a74 : 0xa8957d, i + 0.5, -0.03, 0, hall);
  box(12, 4, 0.2, 0xdcd3bf, 0, 2, -1.2, hall);
  box(12, 0.12, 0.06, 0x7a6a55, 0, 0.06, -1.08, hall);
  box(1.2, 2.3, 0.1, 0x7a5a3a, 0, 1.15, -1.12, hall);
  const hdoor = new THREE.Group();
  hdoor.position.set(-0.52, 0, -1.05);
  hall.add(hdoor);
  box(1.04, 2.2, 0.08, 0x9a6b42, 0.52, 1.1, 0, hdoor);
  ico(0.045, 0, mat(0xd4af37, { metalness: 0.8, roughness: 0.3 }), 0.92, 1.05, 0.06, hdoor);
  box(0.36, 0.12, 0.02, 0xf2f2f2, 0.52, 1.6, 0.05, hdoor);
  box(0.12, 0.2, 0.04, 0xeeeeee, 0.85, 1.25, -1.07, hall);
  const bell = cyl(0.03, 0.03, 0.03, 12, 0xffcc33, 0.85, 1.27, -1.04, hall, Math.PI / 2, 0, 0);
  box(0.9, 0.04, 0.6, 0x7a9c5a, 0, 0.02, -0.5, hall);
  // plant in the hall
  cyl(0.18, 0.14, 0.35, 10, 0xc76b4a, 1.7, 0.18, -0.8, hall);
  for (let i = 0; i < 5; i++) ico(0.16, 0, 0x4e9a4a, 1.7 + (hash(i) - 0.5) * 0.25, 0.5 + hash(i + 2) * 0.3, -0.8, hall);

  // sledgehammer
  const hammer = new THREE.Group();
  scene.add(hammer);
  cyl(0.035, 0.035, 1.15, 8, 0x8a5a32, 0, -0.55, 0, hammer);
  box(0.3, 0.16, 0.16, mat(0x55595e, { metalness: 0.6, roughness: 0.4 }), 0, -1.12, 0, hammer);

  // characters
  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);
  const nb = makeChar(0xd9a27c, 0x3d5a80, false, 0x5a3420);
  scene.add(nb);
  const robeN = makeChar(0xbfe3f0, 0x3d5a80, false, 0x5a3420);
  scene.add(robeN);
  // shower caps + robe belt
  for (const c of [nb, robeN]) {
    const H = c.userData.head;
    H.traverse((o) => {
      if (o.isMesh && o.geometry.type === "DodecahedronGeometry") o.visible = false;
    });
    const capG = new THREE.SphereGeometry(0.3, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.58);
    add(capG, mat(0xff8fb8), 0, 0.16, -0.01, H);
    add(new THREE.TorusGeometry(0.255, 0.03, 6, 20), mat(0xff8fb8), 0, 0.2, -0.01, H, Math.PI / 2 + 0.15, 0, 0);
    box(0.16, 0.03, 0.05, mat(0x5a3420), 0, 0.02, 0.25, H);
  }
  box(0.5, 0.06, 0.4, mat(0x8fc3d6), 0, 0.12, 0, robeN.userData.torso);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, hero, nb, robeN, hammer, bricks, plaster, frames, dust, notes, drops, steamS, hdoor, bell, HX, WZ, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
