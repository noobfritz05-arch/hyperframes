// make_people.mjs — realistic dressed people as GLB (MakeHuman CC0 via npm "dramatis", UE/UAL skeleton, works with UAL1 clips).
// Setup once: mkdir x && cd x && npm i dramatis@0.1.3 three@0.187.0 && cp $SK/scripts/make_people.mjs . && node make_people.mjs
// Edit `people` below (gender/age 0..1, weight, height, hair, outfit|top+bottom, shoes, irisColour). Unlicensed parts are dropped.
// In three.js: body has no UVs, colour is LINEAR (skin e.g. Color(0.52,0.3,0.21)); grey hair = desaturate the hair map; eyelashes
// at 0.55 opacity; polygonOffset on garments; one-piece outfits (male_casualsuit03, female_casualsuit01) avoid pants poking through.
import { BUILD_SETTINGS, HM08_PACK_URL, exportCharacterGlb, readCharacter, CHARACTER_FORMAT, CHARACTER_VERSION } from 'dramatis';
import { loadHumanPack } from 'tosijs-3d/human-pack';
import { writeFileSync } from 'fs';
const fetcher = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); };
const pack = await loadHumanPack(HM08_PACK_URL, fetcher);
const people = {
  grandpa: { gender: 1, age: 0.93, weight: 0.6, muscle: 0.35, height: 0.45, caucasian: 0.8, african: 0.1, asian: 0.1, tone: 0.22,
    hair: 'short01', beard: 'wdg_scruffy_beard', brows: 'eyebrow003', outfit: 'male_casualsuit03', top: 'none', bottom: 'none', shoes: 'shoes03', glasses: 'kwnet_at_optical_glasses', irisColour: '#4a6a8a' },
  girl: { gender: 0, age: 0.1, weight: 0.42, height: 0.3, caucasian: 0.7, african: 0.15, asian: 0.15, tone: 0.25,
    hair: 'ponytail01', beard: 'none', brows: 'eyebrow011', outfit: 'female_casualsuit01', top: 'none', bottom: 'none', shoes: 'shoes01', irisColour: '#5a3519' },
};
for (const [name, s] of Object.entries(people)) {
  const { character, warnings } = readCharacter({ format: CHARACTER_FORMAT, version: CHARACTER_VERSION, name, settings: { ...BUILD_SETTINGS, ...s }, cloth: {}, tailor: [], garments: {} }, { settings: BUILD_SETTINGS });
  if (warnings.length) console.log(name, 'warnings', warnings);
  const t = Date.now(); let glb;
  for (let tries = 0; tries < 8; tries++) {
    try { glb = await exportCharacterGlb(character, pack, { fetch: fetcher }); break; }
    catch (e) { const a = (e.asset || '').split('/').pop(); const k = Object.keys(character.settings).find((k) => character.settings[k] === a); if (!k) throw e; console.log(name, 'drop', k, a); character.settings[k] = 'none'; }
  }
  writeFileSync(`../${name}.glb`, glb); console.log(name, glb.length, 'bytes', Date.now() - t, 'ms');
}
