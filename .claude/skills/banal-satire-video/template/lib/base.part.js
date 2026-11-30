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
    // mouths: soft curved lips instead of boxes/rings (natural look, see learnings "Mouth")
    const lipM = new THREE.MeshStandardMaterial({ color: 0xa85f58, roughness: 0.5 });
    const innerM = new THREE.MeshStandardMaterial({ color: 0x3a1416, roughness: 0.9 });
    const tongueM = new THREE.MeshStandardMaterial({ color: 0xd06a6c, roughness: 0.7 });
    const teethM = new THREE.MeshStandardMaterial({ color: 0xfbfaf4, roughness: 0.35 });
    const MOUTH = new THREE.Vector3(0, -0.032, 0.236);
    const partM = new THREE.MeshStandardMaterial({ color: 0x5e2422, roughness: 0.8 });
    const lipSoft = new THREE.MeshStandardMaterial({ color: 0xbd736a, roughness: 0.45 });
    // the parting line of closed lips: corners (cl, cr) and middle (mid), x from -w/2 to w/2
    const partY = (x, w, cl, cr, mid) => {
      const u = x / (w / 2); // -1..1
      const c = u < 0 ? cl : cr;
      return mid + (c - mid) * u * u;
    };
    // closed lips: thinner upper lip with a cupid's bow, fuller lower lip, dark parting line, soft volume
    const lipLine = (w, cl, cr, mid, r) => {
      const g = new THREE.Group();
      const N = 24, up = [], lo = [];
      for (let i = 0; i <= N; i++) {
        const x = -w / 2 + (w * i) / N, u = x / (w / 2);
        const y = partY(x, w, cl, cr, mid), taper = Math.sqrt(Math.max(0, 1 - u * u));
        const bow = 0.0035 * Math.exp(-Math.pow((Math.abs(u) - 0.22) / 0.14, 2)) - 0.002 * Math.exp(-Math.pow(u / 0.08, 2));
        up.push([x, y + (0.0095 + r * 0.2) * taper + bow * taper]);
        lo.push([x, y - (0.0135 + r * 0.25) * taper]);
      }
      const shape = (edge) => {
        const sh = new THREE.Shape();
        sh.moveTo(-w / 2, partY(-w / 2, w, cl, cr, mid));
        edge.forEach(([x, y]) => sh.lineTo(x, y));
        for (let i = N; i >= 0; i--) {
          const x = -w / 2 + (w * i) / N;
          sh.lineTo(x, partY(x, w, cl, cr, mid));
        }
        return sh;
      };
      const ex = { depth: 0.002, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0022, bevelSegments: 3, curveSegments: 6 };
      g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape(up), ex), lipM));
      g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape(lo), ex), lipSoft));
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const x = -w / 2 + (w * i) / 16;
        pts.push(new THREE.Vector3(x, partY(x, w, cl, cr, mid), 0.0055));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0022, 5, false), partM));
      g.scale.z = 0.8;
      return g;
    };
    const mouthGroup = () => {
      const g = new THREE.Group();
      g.position.copy(MOUTH);
      head.add(g);
      return g;
    };
    // lips around an open mouth: upper lip thin, lower lip fuller, soft bevel
    const lipRing = (w, h) => {
      const g = new THREE.Group();
      const ex = { depth: 0.002, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 3, curveSegments: 24 };
      for (const [top, m] of [[true, lipM], [false, lipSoft]]) {
        const sh = new THREE.Shape();
        const t = top ? 0.008 : 0.012;
        sh.absellipse(0, 0, w / 2 + t * 0.7, h / 2 + t, top ? 0 : Math.PI, top ? Math.PI : Math.PI * 2, false, 0);
        sh.absellipse(0, 0, w / 2, h / 2, top ? Math.PI : Math.PI * 2, top ? 0 : Math.PI, true, 0);
        g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, ex), m));
      }
      g.scale.z = 0.8;
      return g;
    };
    // an open mouth: dark inside, tongue, lips around
    const openMouth = (w, h, tongue) => {
      const g = mouthGroup();
      const shape = new THREE.Shape();
      shape.absellipse(0, 0, w / 2, h / 2, 0, Math.PI * 2, false, 0);
      const inside = new THREE.Mesh(new THREE.ShapeGeometry(shape, 20), innerM);
      g.add(inside);
      if (tongue) {
        const ts = new THREE.Shape();
        ts.absellipse(0, -h * 0.28, w * 0.3, h * 0.2, 0, Math.PI * 2, false, 0);
        const tm = new THREE.Mesh(new THREE.ShapeGeometry(ts, 16), tongueM);
        tm.position.z = 0.001;
        g.add(tm);
      }
      g.add(lipRing(w, h));
      return g;
    };
    P.mNeutral = mouthGroup();
    P.mNeutral.add(lipLine(0.085, -0.003, -0.003, 0.001, 0.0085)); // calm, corners a touch down
    P.mSmile = mouthGroup();
    P.mSmile.add(lipLine(0.1, 0.02, 0.02, -0.01, 0.009));
        P.mSmug = mouthGroup();
    P.mSmug.add(lipLine(0.09, -0.002, 0.024, -0.004, 0.009)); // one corner up: a smirk
    P.mO = openMouth(0.06, 0.042, true); // surprised: slightly open, not a ring
    P.mO.position.y -= 0.006;
    P.mTeeth = mouthGroup();
    {
      const shape = new THREE.Shape();
      const w = 0.1, h = 0.044, r = 0.018;
      shape.moveTo(-w / 2 + r, -h / 2);
      shape.lineTo(w / 2 - r, -h / 2);
      shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      shape.lineTo(w / 2, h / 2 - r);
      shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
      shape.lineTo(-w / 2 + r, h / 2);
      shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
      shape.lineTo(-w / 2, -h / 2 + r);
      shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      P.mTeeth.add(new THREE.Mesh(new THREE.ShapeGeometry(shape, 8), innerM));
      for (const [y, hh] of [[0.011, 0.016], [-0.011, 0.014]]) {
        const tb = new THREE.Mesh(new THREE.BoxGeometry(0.084, hh, 0.004), teethM);
        tb.position.set(0, y, 0.003);
        P.mTeeth.add(tb);
        for (let i = 1; i < 6; i++) {
          const gap = new THREE.Mesh(new THREE.BoxGeometry(0.0018, hh, 0.005), innerM);
          gap.position.set(-0.042 + i * 0.014, y, 0.003);
          P.mTeeth.add(gap);
        }
      }
      const ring = lipRing(0.1, 0.044);
      ring.position.z = 0.002;
      P.mTeeth.add(ring);
    }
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
    P.mSmile.visible = name === "happy";
    P.mSmug.visible = name === "smug";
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

