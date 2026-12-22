// Generate a local, self-contained 360 viewer. The optional preview uses the same renderer.
// Usage: node src/build.cjs [--refresh] [--embed path-to-preview]
const fs=require("node:fs");
const path=require("node:path");
const { chromium }=require("playwright");
const directory=path.join(__dirname,".study");
const read=name=>fs.readFileSync(path.join(__dirname,name),"utf8");
const code=read("hall.js");
const reference=process.argv.indexOf("--embed");
const cacheFile=path.join(directory,'light-cubes.json');
const entry=path.resolve(__dirname,'..','Hall 360.html');
fs.mkdirSync(directory,{recursive:true});
async function bake(){
  const browser=await chromium.launch({channel:"chrome",headless:true});
  try{
    const page=await browser.newPage();
    page.on('pageerror',e=>console.error(e));
    await page.setContent('<canvas></canvas>');
    const init=code.split("/* INTERACTION */")[0].replace("col*=1.-.346*dot(uv,uv);","")+
      'window.tour={stops,makeRenderer};})();';
    await page.addScriptTag({content:init});
    await page.evaluate(()=>{
      const canvas=document.querySelector('canvas');
      const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
      const render=tour.makeRenderer(gl);
      window.cubeFace=(i,face,n,quality,on)=>{
        const pose={...tour.stops[i],tilt:face===4?Math.PI/2:face===5?-Math.PI/2:0,yaw:face<4?face*Math.PI/2:0};
        if(canvas.width!==n)canvas.width=canvas.height=n;
        render(pose,[1,1],on);
        return canvas.toDataURL('image/webp',quality);
      };
    });
    const sets={local:[],preview:[]};
    const stops=await page.evaluate(()=>tour.stops.length);
    for(const [version,all] of Object.entries(sets)){
      const large=version==='local';
      // First bank is lit, second bank has only the ambient illumination.
      for(const on of [true,false])for(let i=0;i<stops;i++){
        const faces=[];
        for(let f=0;f<6;f++){
          const front=i===0&&f===0;
          const close=i===stops-1&&(f===0||f===1||f===4);
          const n=large?(front?2560:close?1920:1344):
            on?(front?1152:close?656:i===0?500:384):(front?832:close?552:i===0?400:344);
          const q=large?.888:(front?.79:close?.76:.67);
          faces.push(await page.evaluate(args=>window.cubeFace(...args),[i,f,n,q,on]));
        }
        console.log(version,on?'on':'off',i,JSON.stringify(faces).length);
        all.push(faces);
      }
    }
    fs.writeFileSync(cacheFile,JSON.stringify(sets));
    return sets;
  }finally{await browser.close();}
}
function build(template,faces,destination){
  const renderer=code.replace('/* BAKED_FACES */[]',()=>JSON.stringify(faces));
  const photo=fs.readFileSync(path.join(__dirname,'antiglare.webp')).toString('base64');
  const file=read(template).replaceAll('PRODUCT_IMAGE','data:image/webp;base64,'+photo)
    .replace("/* HALL_SOURCE */",()=>renderer);
  fs.writeFileSync(destination,file);
  console.log(destination,Buffer.byteLength(file));
}
(async()=>{
  const sets=(process.argv.includes('--refresh')||!fs.existsSync(cacheFile))?await bake():JSON.parse(fs.readFileSync(cacheFile,'utf8'));
  build('viewer.html',sets.local,entry);
  if(reference!==-1)build('preview.html',sets.preview,process.argv[reference+1]);
})().catch(e=>{console.error(e);process.exitCode=1;});
