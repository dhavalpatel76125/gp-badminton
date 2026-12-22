// Automated smoke and interaction checks for the standalone tour.
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const sharp=require('sharp');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const out=path.join(__dirname,'.study');
const input=pathToFileURL(path.resolve(__dirname,'..','Hall 360.html')).href;
fs.mkdirSync(out,{recursive:true});
// Count actual side-wall column bases in the packaged model independently of its buttons.
function verifyFiveBays(){
  const text=fs.readFileSync(path.resolve(__dirname,'..','Hall 360.html'),'utf8');
  const model=text.split("<script>")[1].split("/* INTERACTION */")[0];
  const {stops,mesh,nets,materials,markings,W,L,built,frameZ,roof}=require("node:vm").runInNewContext(
    model+"const built=shell();return {stops,mesh:built.triangles,nets:built.nets,materials,markings,W,L,built,frameZ,roof};})();"
  );
  const {plate,mat}=materials;
  assert.equal(stops.length,7); // overview, five courts and the lighting close-up
  const {mounts,glow,fitting}=built;
  assert.equal(mounts.length,50*5);
  assert.equal(glow.length,50*6*8);
  assert.ok(fitting.every(Number.isFinite));
  const panels=[[],[]],clamps=[[],[]],body=[];
  for(let i=0;i<fitting.length;i+=9){
    const [x,y,z,nx,ny,nz,kind]=fitting.slice(i,i+7);
    const side=Number(x>0);
    if(kind===materials.housing&&y<-.14)body.push(x);
    if(kind===materials.lamp&&ny<-.97)panels[side].push([x,y,z,ny,nz]);
    if(kind===materials.clamp&&Math.abs(y)<.0001&&z<.14)clamps[side].push(x);
  }
  assert.ok(Math.abs(Math.max(...body)-Math.min(...body)-1.2192)<1e-5);
  for(const i of [0,1]){
    assert.ok(clamps[i].length>0);
    assert.ok(panels[i].length>=6);
    assert.ok(panels[i].every(([x,y,z,ny,nz])=>Math.abs(Math.atan2(nz,-ny)*180/Math.PI-12)<.001));
  }
  const banks=Array.from({length:5},()=>[[],[]]),positions=new Set(),perBeam=Array(6).fill(0);
  for(let i=0;i<50;i++){
    const [x,y,z,slope,side]=mounts.slice(5*i,5*i+5);
    const [u,v,w,length,k,dir]=glow.slice(48*i,48*i+6);
    assert.ok(Math.abs(length-1.2192)<1e-5&&dir===side&&slope===k);
    const beam=perBeam.findIndex((_,b)=>Math.abs(frameZ(b)-z)<.0001);
    assert.ok(beam>=0);
    perBeam[beam]++;
    for(const jaw of clamps){
      const seat=(Math.min(...jaw)+Math.max(...jaw))*.5;
      const dx=seat/Math.hypot(1,slope);
      assert.ok(Math.abs(y+slope*dx-(roof(x+dx)-.5025))<.0001);
    }
    const court=beam+(side===1?1:0);
    assert.ok(court>=1&&court<=5);
    assert.ok((stops[court].z-w)*side>3.51);
    assert.ok(Math.abs(u-x)<.02&&v<y&&Math.abs(w-z)>.2);
    positions.add([u,v,w].join(','));
    banks[court-1][side===1?0:1].push(x);
  }
  assert.equal(positions.size,50);
  assert.deepEqual(perBeam,[5,10,10,10,10,5]);
  for(const bank of banks.flat()){
    assert.equal(bank.length,5);
    assert.ok(bank.every((x,i)=>Math.abs(x-(i-2)*2.8)<1e-5));
  }
  console.log('Verified 50 unique 4 ft fixtures, two clamps and two panels each, two inward-facing runs of five per court.');
  assert.equal(markings.length,12);
  assert.equal(Math.max(...markings.map(([x,z,ax])=>Math.abs(x)+ax))*2,13.4);
  assert.equal(Math.max(...markings.map(([x,z,ax,az])=>Math.abs(z)+az))*2,6.1);
  const mats=new Map();
  for(let j=0;j<mesh.length;j+=9){
    if(mesh[j+6]!==mat)continue;
    const number=mesh[j+7];
    if(!mats.has(number))mats.set(number,{x:[],z:[]});
    mats.get(number).x.push(mesh[j]);mats.get(number).z.push(mesh[j+2]);
  }
  assert.equal(mats.size,5);
  let previous=-L;
  for(let i=1;i<=5;i++){
    const {x,z}=mats.get(i),center=stops[i].z;
    assert.ok(Math.min(...x)<-6.7&&Math.max(...x)>6.7&&Math.max(...x)<W);
    assert.ok(Math.min(...z)>previous&&Math.max(...z)<L);
    assert.ok(Math.abs((Math.max(...z)+Math.min(...z))/2-center)<.0001);
    const positions=[];
    for(let j=0;j<nets.length;j+=9){
      assert.equal(nets[j],0);
      if(Math.abs(nets[j+2]-center)<3.1)positions.push(nets[j+2]);
    }
    assert.ok(Math.abs(Math.max(...positions)-Math.min(...positions)-6.1)<.0001);
    previous=Math.max(...z);
  }
  console.log('Checked five separate mats and full-width nets, one per bay.');
  for(const side of [-1,1]){
    const centers=[];
    for(let j=0;j<mesh.length;j+=9){
      if(mesh[j+6]!==plate||mesh[j]*side<W-0.6)continue;
      // Each plate consists of six rectangular faces, two triangles per face.
      let z=0;
      for(let v=0;v<36;v++)z+=mesh[j+v*9+2]/36;
      centers.push(z);
      j+=35*9;
    }
    centers.sort((a,b)=>a-b);
    assert.equal(centers.length-1,5,'five spaces between six side-wall columns');
    assert.ok(centers[0]<-L+.3&&centers[5]>L-.3);
    for(let i=1;i<=5;i++){
      assert.ok(Math.abs(stops[i].z-(centers[i]+centers[i-1])/2)<.001,'viewpoint in bay '+i);
    }
    console.log('Verified five physical bays on the '+(side===1?'right':'left')+' wall');
  }
}
(async()=>{
  verifyFiveBays();
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,220));});
    p.on('request',req=>{if(req.url().startsWith('http'))errors.push('External request');});
    const shot=async (name,ms=300)=>{
      await p.waitForTimeout(ms);
      return p.screenshot({path:path.join(out,name+'.png')});
    };
    const panel=p.locator('main');
    const selected=async i=>assert.equal(await p.locator('[data-stop="'+i+'"]').getAttribute('aria-pressed'),'true');
    const render=async (mode)=>{
      if(mode==='cpu')await p.addInitScript(()=>{
        const native=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(name,...args){
          return name==='webgl2'?null:native.call(this,name,...args);
        };
      });
      await p.goto(input);
      await p.locator('main.ready').waitFor({timeout:9000});
      await selected(0);
      const initial=await shot(mode+'-home',430);
      const first=await p.screenshot({clip:{x:400,y:180,width:600,height:450}});
      assert.ok(initial.length>90000);
      const power=p.locator('[data-power]'),product=p.locator('[data-info]'),specs=p.locator('[data-specs]');
      const checkPower=async on=>{
        assert.equal(await power.getAttribute('aria-pressed'),String(on));
        assert.equal(await power.textContent().then(s=>s.trim()),on?'Lights on':'Lights off');
      };
      await checkPower(true);
      await product.click();
      await shot(mode+'-product');
      assert.equal(await product.getAttribute('aria-expanded'),'true');
      assert.ok(await specs.isVisible());
      assert.match(await specs.textContent(),/100W 4FT Antiglare Linear Light/);
      assert.match(await specs.textContent(),/50 lights.*5 kW/);
      assert.equal(await specs.locator('img').evaluate(el=>el.naturalWidth),456);
      await p.keyboard.press('Escape');assert.ok(!await specs.isVisible());
      await power.click();await checkPower(false);
      await shot(mode+'-off',850);
      const dark=await p.screenshot({clip:{x:400,y:180,width:600,height:450}});
      const brightness=async image=>(await sharp(image).stats()).channels[1].mean;
      assert.ok((await brightness(dark))<(await brightness(first))*.67,'off state must dim the hall');
      await p.keyboard.press('p');await checkPower(true);
      await p.click('[data-plan]');
      await shot(mode+'-top');
      assert.ok(await p.isVisible('[data-map]'));
      assert.match(await p.locator('[data-caption]').textContent(),/50 lights.*10 per court.*5 kW/);
      await power.click();await checkPower(false);
      await shot(mode+'-top-off',300);
      assert.match(await p.locator('[data-caption]').textContent(),/0 kW/);
      await p.mouse.click(720,450);
      await selected(3);
      assert.ok(!await p.isVisible('[data-map]'));
      await p.click('[data-roof]');
      await shot(mode+'-roof-off',850);
      await checkPower(false);
      await power.click();
      await shot(mode+'-roof',800);
      assert.equal(await p.locator('[data-roof]').getAttribute('aria-pressed'),'true');
      await p.keyboard.press('u');
      assert.equal(await p.locator('[data-roof]').getAttribute('aria-pressed'),'false');
      await p.click('[data-detail]');
      await shot(mode+'-detail',1400);
      assert.equal(await p.locator('[data-detail]').getAttribute('aria-pressed'),'true');
      assert.equal(await p.locator('[data-caption]').textContent(),'100W 4FT Antiglare Linear Light');
      assert.ok(!await p.isVisible('[data-roof]'));
      await power.click();await checkPower(false);
      await shot(mode+'-detail-off',850);
      await power.click();await checkPower(true);
      await p.keyboard.press('Home');
      await p.waitForTimeout(1120);
      await selected(0);
      await p.mouse.move(950,450);await p.mouse.down();
      await p.mouse.move(257,376,{steps:12});await p.waitForTimeout(120);
      await p.mouse.up();
      await shot(mode+'-turn');
      const second=await p.screenshot({clip:{x:400,y:180,width:600,height:450}});
      assert.ok(!first.equals(second),'drag should turn');
      await p.mouse.wheel(0,300);
      await p.waitForTimeout(525);
      assert.ok(!second.equals(await p.screenshot({clip:{x:400,y:180,width:600,height:450}})),'wheel should zoom');
      await p.click('[data-auto]');
      assert.equal(await p.locator('[data-auto]').getAttribute('aria-pressed'),'true');
      await p.waitForTimeout(490);
      const mid=await p.screenshot();
      await p.waitForTimeout(290);
      assert.ok(!mid.equals(await p.screenshot()),'rotation');
      await p.click('[data-auto]');
      await p.click('[data-zoom="1"]');
      await p.click('[data-zoom="-1"]');
      await p.click('[data-stop="1"]');await selected(1);
      await shot(mode+'-bay1',mode==='gpu'?1560:400);
      for(const n of [2,3,4,5]){
        await p.keyboard.press(String(n));
        await selected(n);
        await shot(mode+'-bay'+n,mode==='gpu'?780:320);
      }
      if(mode==='gpu'){
        for(const size of [[390,844],[320,630],[667,375],[768,850]]){
          await p.setViewportSize({width:size[0],height:size[1]});
          await p.reload();
          await p.locator('main.ready').waitFor();
          await shot('test-'+size[0],350);
          const geometry=await p.evaluate(()=>Array.from(document.querySelectorAll('button,.brand,.tip')).map(b=>b.getBoundingClientRect().toJSON()));
          assert.ok(geometry.every(r=>r.left>=-1&&r.top>=-1&&r.right<=size[0]+1&&r.bottom<=size[1]+1),'all controls on screen at '+size[0]);
          await product.click();
          await power.click();
          await checkPower(false);
          await shot('product-'+size[0],400);
          const rect=await specs.boundingBox();
          assert.ok(rect&&rect.x>=0&&rect.y>=0&&rect.x+rect.width<=size[0]+1&&rect.y+rect.height<=size[1]+1);
          await product.click();await power.click();
          await p.click('[data-detail]');
          await shot('detail-'+size[0],1500);
          await p.click('[data-plan]');
          await shot('map-'+size[0],170);
        }
        await p.setViewportSize({width:1440,height:900});
        await p.click('[data-full]');
        await p.waitForTimeout(220);
        console.log('Fullscreen',await p.evaluate(()=>!!document.fullscreenElement));
        if(await p.evaluate(()=>!!document.fullscreenElement))await p.click('[data-full]');
      }
      console.log(mode,await panel.getAttribute('class'),initial.length);
    };
    await render('gpu');
    if(!process.argv.includes('--fast'))await render('cpu');
    assert.deepEqual(errors,[]);
    console.log('All interaction checks passed.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
