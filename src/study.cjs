// Local development render. This only opens the generated scene in an isolated headless process.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
(async()=>{
  const b=await chromium.launch({channel:"chrome",headless:true});
  const p=await b.newPage({viewport:{width:1600,height:900}});
  p.on("pageerror",e=>console.error("JS error",e));
  p.on("console",m=>console.log(m.text()));
  let src=fs.readFileSync(path.join(__dirname,"hall.js"),"utf8");
  if (process.env.OVERRIDE) src=src.replace('const {half:W', 'Object.assign(room,'+process.env.OVERRIDE+');const {half:W');
  await p.setContent('<style>body{margin:0}</style><canvas width="1600" height="900"></canvas>');
  await p.addScriptTag({content:src.split("/* INTERACTION */")[0]+"const draw=makeRenderer(document.querySelector('canvas').getContext('webgl2',{antialias:true,preserveDrawingBuffer:true}));window.showScene=(c)=>draw({...start,...c});window.defaultCam=start;})();"});
  console.log(await p.evaluate(()=>window.defaultCam));
  const cameras=JSON.parse(process.argv[2]||'[{},{"x":0,"z":0,"yaw":1.88,"tilt":0.11,"zoom":0.71},{"x":-5,"z":12,"yaw":2.97,"tilt":0.39,"zoom":0.75}]');
  for(const [i,cam] of cameras.entries()){
    await p.evaluate(cam=>window.showScene(cam),cam);
    await p.screenshot({path:path.join(__dirname,'.study','view'+i+'.png')});
  }
  await b.close();
})().catch(e=>{console.error(e);process.exit(1);});
