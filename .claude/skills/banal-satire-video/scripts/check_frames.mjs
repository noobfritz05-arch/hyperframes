// Automatic frame check for a banal-satire-video project (no full render needed).
// Usage: node check_frames.mjs <project-dir> [step-seconds=0.25]
//
// Loads compositions/world.html headless (Playwright + software WebGL), seeks through the video
// and reports, per moment:
//   CUT      the figure (sides or head; in a close-up only the head) or a focus object is cut off by the frame edge
//   FEET     only the feet are cut off and it is not a deliberate close-up
//   HIDDEN   something stands between the camera and the face
//   ICON     the ✅/⚠️ badge (top right) sits on the face
//   CAPTION  the caption band sits on the face
//   SMALL    the figure is tiny (less than 18 % of the frame height)
// and once, statically:
//   FLICKER  two floors/grounds lie in the same plane and overlap (z-fighting)
// Optional: in world.html set  window.__kFocus = (t) => [obj, …]  for props that must be fully
// in frame at time t (mug, lever, phone …). The hero is always checked while visible.
// Exit code 1 when problems were found.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const proj = path.resolve(process.argv[2] || ".");
const step = parseFloat(process.argv[3] || "0.25");
const world = fs.readFileSync(path.join(proj, "compositions/world.html"), "utf8");
const hud = JSON.parse(fs.readFileSync(path.join(proj, "hud_cfg.json"), "utf8"));
const dur = hud.dur || 10;
// strip the <template> wrapper; keep canvas + scripts; stub the HyperFrames runtime
const inner = world.replace(/^[\s\S]*?<template>/, "").replace(/<\/template>[\s\S]*$/, "");
const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#000}</style>
<script>window.gsap={timeline:()=>({})};window.__timelines={};</script></head><body>${inner}</body></html>`;
const harness = path.join(proj, ".check_frames.html");
fs.writeFileSync(harness, html);

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("file://" + harness);
await page.waitForFunction(() => window.__kWorld && window.THREE, null, { timeout: 60000 }).catch(() => {});
if (errors.length) {
  console.log("SCRIPT ERROR (every frame would render blank):\n  " + errors.join("\n  "));
  await browser.close();
  fs.unlinkSync(harness);
  process.exit(1);
}

// only positions are needed: skip the expensive software rendering
await page.evaluate(() => { window.__kWorld.renderer.render = () => {}; });
const flicker = await page.evaluate(() => {
  const THREE = window.THREE, scene = window.__kWorld.scene, out = [];
  scene.updateMatrixWorld(true);
  const floors = [];
  scene.traverse((m) => {
    if (!m.isMesh || !m.visible || !m.geometry || m.geometry.type !== "BoxGeometry") return;
    const b = new THREE.Box3().setFromObject(m);
    const h = b.max.y - b.min.y;
    if (h > 0.08 || b.max.y > 0.06 || b.max.y < -0.06) return;
    const area = (b.max.x - b.min.x) * (b.max.z - b.min.z);
    if (area < 0.2) return;
    floors.push({ b, name: m.parent && m.parent.type === "Group" ? "group@" + Math.round(m.parent.position.x) : "scene", area });
  });
  for (let i = 0; i < floors.length; i++)
    for (let j = i + 1; j < floors.length; j++) {
      const A = floors[i].b, B = floors[j].b;
      if (Math.abs(A.max.y - B.max.y) > 0.004) continue;
      const ox = Math.min(A.max.x, B.max.x) - Math.max(A.min.x, B.min.x);
      const oz = Math.min(A.max.z, B.max.z) - Math.max(A.min.z, B.min.z);
      if (ox > 0.05 && oz > 0.05 && floors[i].name !== floors[j].name)
        out.push(`floors of ${floors[i].name} and ${floors[j].name} overlap ${ox.toFixed(1)}×${oz.toFixed(1)} m at y=${A.max.y.toFixed(3)} (x ${Math.max(A.min.x, B.min.x).toFixed(1)}…${Math.min(A.max.x, B.max.x).toFixed(1)})`);
    }
  return out.slice(0, 8);
});

const problems = [];
for (let t = 0.05; t < dur; t += step) {
  const r = await page.evaluate((t) => {
    const THREE = window.THREE, W = window.__kWorld, cam = W.camera, hero = W.hero;
    window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time: t } }));
    cam.updateMatrixWorld(true);
    W.scene.updateMatrixWorld(true);
    const issues = [];
    // exact screen bounds from the mesh vertices (low-poly, so this is cheap)
    const project = (obj) => {
      obj.updateMatrixWorld(true);
      const roots = obj === hero ? [hero.userData.legL.hip, hero.userData.legR.hip, hero.userData.torso] : [obj];
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false, n = 0;
      const v = new THREE.Vector3();
      for (const r of roots)
        r.traverse((m) => {
          if (!m.isMesh || !m.visible || !m.geometry || !m.geometry.attributes.position) return;
          const pos = m.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).project(cam);
            if (v.z > 1) { behind = true; continue; }
            x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); n++;
          }
        });
      return n ? { x0, x1, y0, y1, behind } : null;
    };
    const cut = (b, m) => b.behind || b.x0 < -1 + m || b.x1 > 1 - m || b.y0 < -1 + m || b.y1 > 1 - m;
    if (hero && hero.visible) {
      const b = project(hero);
      const closeUp = b && b.y1 - b.y0 >= 2.2; // a deliberate close-up: only the head has to be in frame
      if (closeUp) {
        const hb = project(hero.userData.head);
        if (hb && (hb.behind || hb.x0 < -1 || hb.x1 > 1 || hb.y1 > 1 || hb.y0 < -1)) issues.push(["CUT", "close-up: the head is cut off"]);
      } else if (b && (b.behind || b.x0 < -1 || b.x1 > 1 || b.y1 > 1)) issues.push(["CUT", "figure cut off at the side or the top of the head"]);
      else if (b && b.y0 < -1) issues.push(["FEET", "feet cut off (go wider, or closer for a real close-up)"]);
      if (b && b.y1 - b.y0 < 0.36) issues.push(["SMALL", `figure only ${Math.round((b.y1 - b.y0) * 50)} % of the frame height`]);
      // face: head centre in screen space (0..1, y down)
      const head = new THREE.Vector3();
      hero.userData.head.getWorldPosition(head);
      head.y += 0.1;
      const s = head.clone().project(cam);
      const fx = (s.x + 1) / 2, fy = (1 - s.y) / 2;
      if (fx > 0.72 && fy < 0.2) issues.push(["ICON", "✅/⚠️ badge over the face"]);
      if (fy > 0.58 && fy < 0.72 && fx > 0.15 && fx < 0.85) issues.push(["CAPTION", "caption band over the face"]);
      // occlusion: first thing the ray from the camera hits on the way to the face
      const dir = head.clone().sub(cam.position);
      const dist = dir.length();
      const rc = new THREE.Raycaster(cam.position.clone(), dir.normalize(), 0.05, dist - 0.3);
      const hits = rc.intersectObjects(W.scene.children, true).filter((h) => {
        let o = h.object; let mine = false;
        const focusNow = window.__kFocus ? window.__kFocus(t) || [] : [];
        while (o) { if (o === hero || focusNow.includes(o)) mine = true; o = o.parent; } // the tracked prop may pass the face
        return !mine && h.object.visible && !(h.object.material && h.object.material.transparent);
      });
      if (hits.length) issues.push(["HIDDEN", "face hidden behind an object"]);
    }
    const focus = window.__kFocus ? window.__kFocus(t) || [] : [];
    focus.forEach((o, i) => {
      if (!o || !o.visible) return;
      const b = project(o);
      if (b && cut(b, 0.0)) issues.push(["CUT", `focus object #${i + 1} cut off by the frame edge`]);
    });
    return issues;
  }, t);
  for (const [k, msg] of r) problems.push({ t: Math.round(t * 100) / 100, k, msg });
}
await browser.close();
fs.unlinkSync(harness);

// merge consecutive times of the same problem into ranges
const ranges = [];
for (const p of problems) {
  const last = ranges.find((r) => r.k === p.k && r.msg === p.msg && Math.abs(r.t1 - (p.t - step)) < 1e-6);
  if (last) last.t1 = p.t;
  else ranges.push({ k: p.k, msg: p.msg, t0: p.t, t1: p.t });
}
ranges.sort((a, b) => a.t0 - b.t0);
if (!flicker.length && !ranges.length) {
  console.log(`OK: no framing, occlusion, overlay or floor problems (checked every ${step} s of ${dur} s).`);
  process.exit(0);
}
for (const f of flicker) console.log(`FLICKER  ${f}`);
for (const r of ranges) console.log(`${r.k.padEnd(8)} ${r.t0.toFixed(2)}–${r.t1.toFixed(2)} s  ${r.msg}`);
process.exit(1);
