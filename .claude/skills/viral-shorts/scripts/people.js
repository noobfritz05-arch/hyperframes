// people.js — realistic dressed humans for the channel worlds (three r149 global + GLTFLoader.js + SkeletonUtils.js).
// Quaternius Universal Base Characters (local only, never commit the models) + UAL1 clips + hair/brows attached to the
// head bone in the T-pose, clothes painted over the body texture (face + hands kept), optional robe/skirt on the pelvis.
// Usage: const p = await People.make(scene, { sex: "female", child: true, top: "#7a2030", hair: ["Hair_Buns","Eyebrows_Female"],
//          hairColor: 0x6a4020, skirt: { color: 0x7a2030, len: 0.5 }, pos: [x,y,z], rotY: 0 });  p.pose("Idle_Loop", t);
window.People = (function () {
  const L = new THREE.GLTFLoader();
  const cache = {};
  const load = (u) =>
    cache[u] || (cache[u] = new Promise((res, rej) => L.load(u, res, undefined, rej)));
  // UV islands to keep (skin): head/neck and hands, per base texture (0..1, from the top-left)
  const KEEP = {
    male: [
      [0, 0, 0.36, 0.39],
      [0.36, 0, 0.66, 0.34],
    ],
    female: [
      [0, 0, 0.36, 0.355],
      [0.36, 0, 0.7, 0.3],
    ],
  };
  function dress(map, sex, top, pattern) {
    const img = map.image,
      W = img.width,
      H = img.height;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = top;
    g.fillRect(0, 0, W, H);
    if (pattern) pattern(g, W, H);
    else {
      g.globalAlpha = 0.18;
      g.fillStyle = "#000";
      for (let x = 0; x < W; x += 10) g.fillRect(x, 0, 4, H);
      g.globalAlpha = 1;
    }
    let s = 3;
    g.globalAlpha = 0.06; // woven fabric noise
    for (let i = 0; i < 9000; i++) {
      s = (s * 16807) % 2147483647;
      const x = s % W;
      s = (s * 16807) % 2147483647;
      const y = s % H;
      g.fillStyle = i % 2 ? "#000" : "#fff";
      g.fillRect(x, y, 3, 1);
    }
    g.globalAlpha = 1;
    KEEP[sex].forEach(([a, b, cx, d]) =>
      g.drawImage(
        img,
        a * W,
        b * H,
        (cx - a) * W,
        (d - b) * H,
        a * W,
        b * H,
        (cx - a) * W,
        (d - b) * H,
      ),
    );
    const t = new THREE.CanvasTexture(c);
    t.flipY = map.flipY;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  async function make(scene, o) {
    const sex = o.sex === "female" ? "female" : "male";
    const an = await load("assets/models/UAL1_Standard.glb");
    const g = await load(
      "assets/models/Superhero_" + (sex === "female" ? "Female" : "Male") + "_FullBody.gltf",
    );
    const root = THREE.SkeletonUtils.clone(g.scene);
    const body = new THREE.Group();
    body.add(root);
    scene.add(body);
    root.traverse((m) => {
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
      const om = m.material;
      if (/Superhero/.test(om.name) && om.map) {
        const nm = new THREE.MeshStandardMaterial({
          map: dress(om.map, sex, o.top || "#3a3a44", o.pattern),
          roughness: 0.78,
        });
        if (o.skinTint) nm.color.set(o.skinTint);
        m.material = nm;
      } else if (/Hair/.test(om.name)) {
        m.visible = false;
      } // the model's own stubble/brows: replaced below
    });
    const mixer = new THREE.AnimationMixer(root);
    const clips = {};
    an.animations.forEach((a) => (clips[a.name] = a));
    const tp = mixer.clipAction(clips.A_TPose);
    tp.play();
    mixer.setTime(0);
    root.updateMatrixWorld(true);
    const bone = (n) => root.getObjectByName(n);
    const head = bone("Head"),
      pelvis = bone("pelvis");
    // hair + brows: modelled for the T-pose at the origin -> add in the root's space, then attach to the head bone
    let hairMap = null;
    for (const h of o.hair || []) {
      const hg = await load("assets/models/hair/" + h + ".gltf");
      const hs = hg.scene.clone(true);
      hs.traverse((m) => {
        if (m.isMesh) {
          m.material = m.material.clone();
          if (!hairMap && /Hair_(?!Beard)/.test(h) && m.material.map) hairMap = m.material.map;
          if (o.hairColor != null) m.material.color.set(o.hairColor);
          m.material.roughness = 0.6;
          m.castShadow = true;
        }
      });
      root.add(hs);
      hs.updateMatrixWorld(true);
      if (o.trimFront !== false && /Hair_(?!Beard)/.test(h)) {
        // cut strands/fringe that hang in front of the face (look like flaps)
        const hp = head.getWorldPosition(new THREE.Vector3()),
          tf = Object.assign({ z: 0.0, y: 0.06 }, o.trimFront || {}),
          v = new THREE.Vector3();
        hs.traverse((m) => {
          if (!m.isMesh) return;
          const g = m.geometry.clone();
          const pos = g.attributes.position;
          const idx = g.index ? Array.from(g.index.array) : [...Array(pos.count).keys()];
          const bad = (i) => {
            v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
            return v.z > hp.z + tf.z && v.y < hp.y + tf.y;
          };
          const keep = [];
          for (let i = 0; i < idx.length; i += 3) {
            if (bad(idx[i]) && bad(idx[i + 1]) && bad(idx[i + 2])) continue;
            keep.push(idx[i], idx[i + 1], idx[i + 2]);
          }
          g.setIndex(keep);
          m.geometry = g;
        });
      }
      head.attach(hs);
    }
    const lathe = (r0, r1, len, color, curve) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const k = i / 14;
        pts.push(new THREE.Vector2(r0 + (r1 - r0) * Math.pow(k, curve || 1.4), -k * len));
      }
      const m = new THREE.Mesh(
        new THREE.LatheGeometry(pts, 48),
        new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide }),
      );
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    // garments hang from the body root (not a bone), so they never tilt into the legs; y follows the T-pose anatomy
    const hw = head.getWorldPosition(new THREE.Vector3()),
      pw = pelvis.getWorldPosition(new THREE.Vector3());
    if (o.skirt) {
      const sk = lathe(
        o.skirt.top || 0.2,
        o.skirt.bottom || 0.42,
        o.skirt.len || 0.6,
        o.skirt.color,
      );
      sk.scale.z = 0.8;
      sk.position.set(pw.x, pw.y + 0.06, pw.z);
      root.add(sk);
    }
    if (o.robe) {
      // cloak/dress from the chest (dress) or shoulders (robe) down; hides the tight base body
      const y0 = o.robe.from === "chest" ? hw.y - 0.3 : hw.y - 0.17;
      const rb = lathe(
        o.robe.top || 0.17,
        o.robe.bottom || 0.42,
        y0 - (o.robe.to || 0.05),
        o.robe.color,
        o.robe.curve || 0.9,
      );
      rb.scale.z = 0.72;
      rb.position.set(pw.x, y0, pw.z - 0.005);
      root.add(rb);
    }
    if (o.cap !== false) {
      // hair cap over the scalp (the hair meshes leave the crown bare)
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
        new THREE.MeshStandardMaterial({
          color: o.hairColor != null ? o.hairColor : 0x3a2414,
          roughness: 0.6,
          map: hairMap,
        }),
      );
      const c = o.capFit || [0.103, 0.092, 0.118, 1.7, -0.03, -0.38];
      cap.scale.set(c[0], c[1], c[2]);
      cap.position.set(0, c[3], c[4]);
      cap.rotation.x = c[5];
      root.add(cap);
      cap.updateMatrixWorld(true);
      head.attach(cap);
    }
    if (o.extra) o.extra(root, bone); // hats, collars, props, built in the T-pose
    tp.stop();
    const s = (o.scale || 1) * (o.child ? 0.68 : 1);
    body.scale.setScalar(s);
    if (o.child) {
      body.scale.set(s * 0.8, s, s * 0.8);
      head.scale.set(1.22 / 0.8, 1.22, 1.22 / 0.8);
    } // slimmer child build, normal head width
    if (o.pos) body.position.set(o.pos[0], o.pos[1], o.pos[2]);
    body.rotation.y = o.rotY || 0;
    let cur = null;
    return {
      body,
      root,
      bone,
      pose(name, t) {
        // deterministic: one clip at a given time
        const a = mixer.clipAction(clips[name]);
        if (cur !== a) {
          mixer.stopAllAction();
          a.play();
          cur = a;
        }
        mixer.setTime(t);
        root.updateMatrixWorld(true);
      },
    };
  }
  return { make, load };
})();
