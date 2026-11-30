  // ---------------- YOUR SETS (rooms, props) ----------------
  // Build each location as its own THREE.Group at its own x offset (0, 30, 60, ...),
  // so a shot only ever sees one set. Use box/cyl/ico/add/mat from the base.
  const room = new THREE.Group();
  scene.add(room);
  for (let i = 0; i < 14; i++) box(0.5, 0.06, 6, hash(i) > 0.5 ? 0xc99d68 : 0xbf9260, -3.25 + i * 0.5, -0.03, 0.5, room);
  box(7, 4, 0.2, 0xdfe7ef, 0, 2, -2.5, room);

  const hero = makeChar(0x8db3d6, 0x3b4c6e, false);
  scene.add(hero);

  window.__kWorld = { S, sm, hash, renderer, scene, camera, hemi, key, fill, rim, setMood, hero, setExpr, poseWalk, poseIdle, poseSit, poseSquat, holdBelly, tintTo };
})();
