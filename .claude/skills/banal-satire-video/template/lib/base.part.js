/* banal-satire-video base: renderer, studio light, materials, low-poly character, poses.
   Concatenate with your sets file:  cat lib/base.part.js lib/sets.part.js > lib/build.js */
/* Low-poly world for the "Kühlschrank" short. Pure function of time: build once, pose per frame. */
(function () {
  THREE.ColorManagement.legacyMode = false;
  // shot boundaries come from the scene file (see world.html): { s2, s3, s4, s5, ... }
  const S = window.__kShots;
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

  // mood per shot (graphics roadmap #1 + #7): warm rim indoors, cool rim + light fog outdoors, night
  const fogCol = new THREE.Color(0xd8ecf8);
  function setMood(kind) {
    if (kind === "outdoor") {
      rim.color.set(0xcfe6ff);
      rim.intensity = 0.6;
      scene.fog = new THREE.Fog(fogCol.copy(scene.background), 28, 110);
    } else if (kind === "night") {
      rim.color.set(0x8fa8ff);
      rim.intensity = 0.35;
      scene.fog = null;
    } else {
      rim.color.set(0xffd9a8);
      rim.intensity = 0.55;
      scene.fog = null;
    }
  }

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

