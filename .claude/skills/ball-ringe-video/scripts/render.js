// node render.js <workdir> <out.mp4|sheet.png> : full render, or a small 8-frame contact sheet when out ends in .png
const {chromium}=require('playwright');const {spawn,execFileSync}=require('child_process');const fs=require('fs');
const [,,W,out]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.addInitScript(s=>{window.BALL_PARAMS=s},JSON.parse(fs.readFileSync(W+'/params.json')));
await p.goto('file://'+__dirname+'/scene.html');await p.evaluate(()=>document.fonts.ready);
await p.evaluate(s=>window.setAudio(s),JSON.parse(fs.readFileSync(W+'/aud.json')));
const NF=await p.evaluate(()=>window.NF);const el=await p.$('canvas');
if(out.endsWith('.png')){const fr=[...Array(8)].map((_,i)=>Math.floor((i+0.5)*NF/8));const files=[];
  for(const f of fr){await p.evaluate(f=>renderFrame(f),f);const fn=`${W}/s${f}.jpg`;await el.screenshot({path:fn,type:'jpeg',quality:80});files.push(fn);}
  await b.close();execFileSync('ffmpeg',['-v','error','-y',...files.flatMap(f=>['-i',f]),'-filter_complex',files.map((_,i)=>`[${i}]scale=160:-1[v${i}]`).join(';')+';'+files.map((_,i)=>`[v${i}]`).join('')+`hstack=${files.length}`,out]);return;}
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',W+'/mix.wav','-c:v','libx264','-preset','slow','-crf','21','-maxrate','8M','-bufsize','16M','-profile:v','high','-level','4.1','-g','60','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
for(let f=0;f<NF;f++){await p.evaluate(f=>renderFrame(f),f);const buf=await el.screenshot({type:'jpeg',quality:94});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('video: '+out);})();
