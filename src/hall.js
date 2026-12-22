/* GP's Badminton & Sports Excellence
   Photo study, December 2026. Relative proportions only. No surveyed dimensions.
   +Y is up. The wall in the distance is at -Z. Bay 1 is against that wall. */
(() => {
  "use strict";
  const room = {
    half:10.2, interval:7.8, spans:5, base:3.32, eave:8.10, pitch:0.076
  };
  const {half:W,interval:B,spans:N,base:H,eave:E,pitch:S} = room;
  // Each numbered bay is one physical span, including the two end bays.
  const L = N*B/2;
  const frameZ = i => -L+.203+i*(2*L-.406)/N;
  // A single row along Z. Each court plays across the hall along X.
  // Lengths in metres. Coordinates of markings are centre lines (BWF Diagram A).
  const court={length:13.4,width:6.1,singles:5.18,line:.04,short:1.98,longInset:.76,
    matX:7.65,matZ:3.51,lift:.008,postHeight:1.55,netHeight:1.524,netDepth:.76};
  const courts=Array.from({length:N},(_,i)=>({number:i+1,z:frameZ(i+.5)}));
  const hx=court.length/2,hz=court.width/2,ink=court.line/2;
  const markings=[
    ...[-1,1].flatMap(s=>[
      [s*(hx-ink),0,ink,hz],
      [s*(hx-court.longInset-ink),0,ink,hz],
      [s*(court.short+ink),0,ink,hz],
      [0,s*(hz-ink),hx,ink],
      [0,s*(court.singles/2-ink),hx,ink],
      [s*(court.short+hx)/2,0,(hx-court.short)/2,ink]
    ])
  ];
  const roof = x => E+(W-Math.abs(x))*S;
  const rad = Math.PI/180;
  const clamp = (v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  // Local X follows the portal, +Z points into the court, +Y points up.
  // Nominal four-foot body. Other dimensions and aiming are visual estimates.
  const fitting={name:'100W 4FT Antiglare Linear Light',watts:100,length:1.2192,
    spacing:2.8,tilt:12*rad,pivotZ:.188,pivotY:-.081,hingeToLens:.110};
  const aimSin=Math.sin(fitting.tilt),aimCos=Math.cos(fitting.tilt);
  const lensDrop=fitting.pivotY-fitting.hingeToLens*aimCos;
  const lensOffset=fitting.pivotZ+fitting.hingeToLens*aimSin;
  const fixtures=[];
  for(const {number} of courts){
    for(const side of [1,-1]){
      const beam=side===1?number-1:number;
      for(let station=-2;station<=2;station++){
        const x=station*fitting.spacing,slope=-Math.sign(x)*S,cos=1/Math.hypot(1,slope);
        // Across the ridge the fitting is level between the two clamp seats.
        const y=roof(x||.622)-.5025,z=frameZ(beam);
        const lens=[x-lensDrop*slope*cos,y+lensDrop*cos,z+side*lensOffset];
        fixtures.push({number,beam,station,x,y,z,slope,side,lens});
      }
    }
  }
  const materials = {
    floor:1, side:2, end:3, ceiling:4, column:5, beam:6, rail:7,
    edge:8, plate:9, purlin:10, housing:11, lamp:12, bolt:13,
    mat:14, upright:15, rubber:16, binding:17, tape:18, hardware:19, textile:20,
    aluminium:21, swivel:22, clamp:23
  };
  // The shell and the nets are static. All 50 fittings share one mesh.
  function shell() {
    const m=materials, mesh=[], netting=[];
    function quad(a,b,c,d,normal,kind,light=1,shade=[1,1,1,1]){
      const p=[a,b,c,d];
      const target=kind===m.textile?netting:mesh;
      for (const j of [0,1,2,0,2,3]) target.push(...p[j],...normal,kind,light,shade[j]);
    }
    const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
    function box(x,y,z,w,h,d,kind,light=1,slope=0,fade=0) {
      const corners=[];
      for(let j=0;j<8;j++){
        const dx=(j&1?.5:-.5)*w;
        corners.push([x+dx,y+(j&2?.5:-.5)*h+slope*dx,z+(j&4?.5:-.5)*d]);
      }
      function f(i,j,k,l,n,scale=1) {
        quad(corners[i],corners[j],corners[k],corners[l],n,kind,light*scale,
          [i,j,k,l].map(q=>1-((q&2)?fade:0)));
      }
      f(0,4,6,2,[-1,0,0]); f(5,1,3,7,X);
      f(4,5,7,6,Z); f(1,0,2,3,[0,0,-1]);
      f(2,6,7,3,[-slope,1,0]); f(0,1,5,4,[slope,-1,0]);
    }
    function hex(x,y,z,r,h) {
      const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];
      for(let j=0;j<6;j++) {
        const t=j*Math.PI/3,u=t+Math.PI/3;
        const a=p(t),b=p(u),c=[b[0],y+h,b[2]],d=[a[0],y+h,a[2]];
        quad(a,b,c,d,[Math.cos((t+u)/2),0,Math.sin((t+u)/2)],m.bolt);
        quad(c,d,[x,y+h,z],[x,y+h,z],Y,m.bolt);
      }
    }
    function post(x,z,cap,end) {
      const piece=(dx,y,dz,w,h,d,mat,lit=1)=>end
        ?box(x+dz*.84,y,z+dx,d*.84,h,w,mat,lit):box(x+dx*.83,y,z+dz,w*.83,h,d,mat,lit);
      // Wide flanges and recessed web, painted with the same dark finish as the portals.
      piece(0,cap*.5,0,.287,cap,.024,m.column,.69);
      for(const s of [-1,1]) {
        piece(s*.147,cap*.5,0,.024,cap,.274,m.column);
        for(const t of [-1,1]) piece(s*.16,cap*.5,t*.132,.004,cap,.009,m.edge,.81);
      }
      piece(0,.012,0,.474,.024,.412,m.plate);
      piece(0,.029,0,.415,.014,.352,m.column,1.12);
      for(const s of [-1,1]) for(const t of [-1,1]){
        hex(x+s*.142,.035,z+t*.146,.017,.019);
        hex(x+s*.142,.053,z+t*.146,.009,.008);
      }
      piece(0,cap-.258,0,.354,.033,.314,m.column,.78);
      piece(0,cap-.043,0,.361,.056,.328,m.column,.86);
    }
    function portal(z,outer) {
      for(const s of [-1,1]){
        const x=s*(W-.199);
        post(x,z,E, false);
        const a=W*.5, cy=roof(a), slope=-s*S;
        box(s*a,cy-.281,z,W,.4,.032,m.beam,outer?.88:1,slope,.32);
        for (const off of [.077,.484]){
          box(s*a,cy-off,z,W,.035,.278,m.beam,1.22,slope);
          box(s*a,cy-off-.016,z,W,.005,.282,m.edge,.61,slope);
        }
        // A shallow haunch and gusset at the top of each column.
        for(const dir of [-1,1]){
          const zz=z+dir*.026;
          const points=[[s*(W-.28),E-.73,zz],[s*(W-1.51),E-.315,zz],
            [s*(W-1.51),E-.22,zz],[s*(W-.28),E-.27,zz]];
          quad(...points,[0,0,dir],m.beam,.78);
        }
        box(s*(W-.894),E-.515,z,1.24,.025,.233,m.beam,.85,-s*.34);
        box(s*.106,roof(0)-.284,z,.023,.43,.214,m.beam,1.27);
        box(s*(W-.438),E-.309,z,.027,.448,.226,m.beam,1.09);
      }
    }
    quad([-W,0,-L],[W,0,-L],[W,0,L],[-W,0,L],Y,m.floor);
    for(const s of [-1,1]){
      const x=s*W, z=s*L;
      quad([x,0,-L],[x,0,L],[x,E,L],[x,E,-L],[-s,0,0],m.side);
      quad([-W,0,z],[W,0,z],[W,E,z],[-W,E,z],[0,0,-s],m.end);
      quad([-W,E,z],[0,roof(0),z],[W,E,z],[W,E,z],[0,0,-s],m.end);
      quad([0,roof(0),-L],[0,roof(0),L],[x,E,L],[x,E,-L],[S*-s,-1,0],m.ceiling);
      for (let i=0;i<4;i++){
        const y=H+i*1.143,h=i===0?.086:.103;
        box(s*(W-.041),y,0,.082,h,2*L,m.rail);
        box(0,y,s*(L-.041),2*W,h,.082,m.rail);
        box(s*(W-.068),y+h*.443,0,.037,.012,2*L,m.edge,.87);
        box(0,y+h*.443,s*(L-.068),2*W,.012,.037,m.edge,.87);
      }
      for(const i of [-1,1]) post(i*W*.354,s*(L-.197),roof(W*.354)-.09,true);
      // Longitudinal cold-formed purlins between the frames.
      for(let j=0;j<=7;j++){
        const u=s*(.083+j*1.371),height=roof(u);
        box(u,height-.078,0,.033,.151,L*2,m.purlin,1,0,.41);
        box(u,height-.151,0,.101,.019,L*2,m.purlin,.94,-s*S);
        box(u,height-.016,0,.101,.023,L*2,m.purlin,.78,-s*S);
        box(u+s*.049,height-.136,0,.009,.024,L*2,m.edge,.94);
      }
    }
    for(let i=0;i<=N;i++) {
      const z=frameZ(i);
      portal(z,i===0||i===N);
    }
    function cylinder(x,y,z,r,h,kind,lit=1){
      const point=(a,b)=>[x+r*Math.sin(a),b,z+r*Math.cos(a)];
      for(let i=0;i<20;i++){
        const t=i*Math.PI/10,u=t+Math.PI/10;
        const a=point(t,y),b=point(u,y),c=point(u,y+h),d=point(t,y+h);
        quad(a,b,c,d,[Math.sin((t+u)*.5),0,Math.cos((t+u)*.5)],kind,lit);
        quad(c,d,[x,y+h,z],[x,y+h,z],Y,kind,lit);
      }
    }
    for(const {z,number} of courts){
      const y=court.lift;
      box(0,y/2,z,court.matX*2,y,court.matZ*2,m.mat,number);
      for(const sign of [-1,1]){
        const edge=z+sign*hz,postZ=edge+sign*.022;
        // Portable bases, rubber soles, post collars and cable guides.
        box(0,y+.012,edge+sign*.219,.268,.024,.432,m.rubber);
        box(0,y+.055,edge+sign*.219,.254,.064,.421,m.upright,.88);
        box(0,y+.089,edge+sign*.302,.251,.027,.244,m.upright);
        cylinder(0,y+.086,postZ,.038,.126,m.upright,.84);
        cylinder(0,y+.205,postZ,.033,.019,m.hardware);
        cylinder(0,y+.219,postZ,.022,court.postHeight-.219,m.upright);
        cylinder(0,y+court.postHeight-.042,postZ,.024,.042,m.hardware);
        cylinder(0,y+.78,postZ,.023,.018,m.binding);
        for(const s of [-1,1])hex(s*.092,y+.102,edge+sign*.367,.013,.012);
        box(0,y+1.165,edge,.012,.753,.014,m.binding);
        box(0,y+1.517,edge+sign*.013,.018,.035,.046,m.tape);
      }
      // The tape and mesh follow the same shallow curve between the posts.
      const top=f=>y+court.netHeight+(court.postHeight-court.netHeight)*f*f;
      for(let j=0;j<40;j++){
        const a=j/20-1,b=(j+1)/20-1;
        const strip=(start,finish,kind,x=0)=>{
          quad([x,top(a)-start,z+a*hz],[x,top(b)-start,z+b*hz],
            [x,top(b)-finish,z+b*hz],[x,top(a)-finish,z+a*hz],X,kind,1);
        };
        strip(.0375,court.netDepth-.012,m.textile);
        strip(court.netDepth-.012,court.netDepth,m.binding);
        strip(0,.0375,m.tape,.003);
        strip(0,.0375,m.tape,-.003);
        quad([-.003,top(a),z+a*hz],[.003,top(a),z+a*hz],
          [.003,top(b),z+b*hz],[-.003,top(b),z+b*hz],Y,m.tape);
      }
    }
    const glow=[],mounts=[];
    for(const {x,y,z,slope,side,lens} of fixtures) {
      mounts.push(x,y,z,slope,side);
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
        glow.push(...lens,fitting.length,slope,side,u,v);
      }
    }
    return {triangles:new Float32Array(mesh),nets:new Float32Array(netting),
      fitting:linearLight(),mounts:new Float32Array(mounts),glow:new Float32Array(glow)};
  }

  // Product mesh in mm, origin at the hinge axis. The clamp arms stay vertical
  // while the lower swivel, heat sink, driver and both lenses rotate together.
  function linearLight(){
    const m=materials,mesh=[],half=fitting.length*500,D=fitting.hingeToLens*1000;
    const black=m.housing,silver=m.aluminium;
    let tilted=false;
    const rotate=([x,y,z])=>tilted?[x,aimCos*y+aimSin*z,aimCos*z-aimSin*y]:[x,y,z];
    function face(points,normal,kind,lit){
      const n=rotate(normal);
      const vertices=points.map(point=>{
        const [x,y,z]=rotate(point);
        return [x*.001,y*.001+fitting.pivotY,z*.001+fitting.pivotZ,...n,kind,lit,1];
      });
      for(let i=2;i<vertices.length;i++)mesh.push(...vertices[0],...vertices[i-1],...vertices[i]);
    }
    // Extrude a convex profile along X, Y or Z.
    function section(axis,start,end,points,kind,lit=1){
      const xyz=(a,b,c)=>axis===0?[a,b,c]:axis===1?[c,a,b]:[b,c,a];
      const p=points.map(([u,v])=>xyz(start,u,v)),q=points.map(([u,v])=>xyz(end,u,v));
      face(p,xyz(-1,0,0),kind,lit);face(q,xyz(1,0,0),kind,lit);
      for(let i=0;i<points.length;i++){
        const j=(i+1)%points.length;
        const du=points[j][0]-points[i][0],dv=points[j][1]-points[i][1],r=Math.hypot(du,dv);
        face([p[i],q[i],q[j],p[j]],xyz(0,dv/r,-du/r),kind,lit);
      }
    }
    function block(x,y,z,w,h,d,kind=black,lit=1){
      const a=y-h/2,b=y+h/2,c=z-d/2,e=z+d/2;
      section(0,x-w/2,x+w/2,[[a,c],[b,c],[b,e],[a,e]],kind,lit);
    }
    function pin(axis,x,y,z,r,len,kind=silver,lit=1,n=6){
      const [a,b,c]=axis===0?[x,y,z]:[y,z,x];
      section(axis,a-len/2,a+len/2,Array.from({length:n},(_,i)=>{
        const t=(i+.5)*2*Math.PI/n;return [b+r*Math.cos(t),c+r*Math.sin(t)];
      }),kind,lit);
    }
    const seat=-1000*fitting.pivotY,edge=141-1000*fitting.pivotZ;
    for(const s of [-1,1]){
      // Two C clamps grip the underside and top of the portal's lower flange.
      const u=s*622;
      block(u,seat-7,edge+16,48,14,142,m.clamp);
      block(u,seat+29,edge+12,48,58,20,m.clamp,.9);
      block(u,seat+58,edge-21,48,14,86,m.clamp);
      pin(1,u,seat+61,edge-42,6,49,silver,.87,10);
      pin(1,u,seat+41,edge-42,11,6,silver,.76,12);
      pin(1,u,seat+70,edge-42,11,10);
      pin(1,u,seat+84,edge-42,10,8);
      block(u,seat-16,0,46,4,65,black,1.25);
      pin(1,u,seat-21,0,9,7);
      section(0,s*601-2,s*601+2,[[-12,-11],[14,-32],[64,-32],[64,32],[14,32],[-12,11]],black,1.3);
    }
    tilted=true;
    for(const s of [-1,1]){
      // Swivel plate and pivot with washer, nut and stub of the through bolt.
      section(0,s*605-2,s*605+2,[[-73,-40],[-11,-40],[19,-14],[26,0],[19,14],[-11,40],[-73,40]],m.swivel);
      block(s*593,-72,0,27,4,80,black,1.28);
      pin(0,s*603,0,0,5,26,silver,.72,12);
      pin(0,s*608,0,0,10,2,silver,.83,12);
      pin(0,s*612,0,0,8,6);
      pin(0,s*596,0,0,8,6);
      // Extruded aluminium rails, retaining lips and longitudinal cooling fins.
      block(0,-98,s*50,half*2,10,11,black,1.36);
      block(0,-85,s*46,half*2,23,3.5,black,.95);
      block(0,-74.5,s*43,half*2,2.5,16,black,1.44);
      for(const [offset,height] of [[35,20],[26,18],[14,14],[10,10]])
        block(0,-94+height/2,s*offset,half*2,height,2,black,.82);
      block(s*304.8,-72,0,85,3,80,black,1.28);
      // Each four-foot unit has two lens panels on individual silver retaining plates.
      const center=s*half*.5;
      block(center,-101,0,half-3,4,89,silver,.94);
      for(const k of [-1,1]){
        for(let i=-4;i<=4;i++)pin(1,center+i*74.3,-104,k*40.4,3.55,2,silver,.82,8);
        pin(1,center+k*297.2,-104,0,3.55,2,silver,.82,8);
      }
      section(0,center-292.5,center+292.5,[[-103,-35],[-105,-35],[-D,-32],[-D,32],[-105,35],[-103,35]].reverse(),m.lamp);
    }
    block(0,-96,0,2*half,6,94,black,.79);
    // Silver ribbed driver, mounting shoe, junction box and insulated leads.
    block(0,-71,0,214,5,82,black,1.23);
    block(0,-46,0,173,45,74,silver,.88);
    for(const s of [-1,1]){
      for(let k=0;k<7;k++)block(0,-63+k*6,s*38,171,2.6,4,silver,1.11);
      block(s*88,-46,0,3,44,76,silver);
      pin(0,s*94,-46,0,7,11,black,1,10);
    }
    block(-137,-43,40,71,25,25,black,.72);
    function lead(chain){
      for(let i=1;i<chain.length;i++){
        const a=chain[i-1],b=chain[i];
        const dir=b.map((v,j)=>v-a[j]),len=Math.hypot(...dir);
        const p=Math.hypot(dir[0],dir[1]),right=[-dir[1]/p,dir[0]/p,0];
        const up=[-dir[2]*right[1]/len,dir[2]*right[0]/len,p/len];
        const offset=t=>right.map((v,j)=>v*Math.cos(t)+up[j]*Math.sin(t));
        const end=(pos,t)=>offset(t).map((v,j)=>pos[j]+4*v);
        for(let j=0;j<8;j++){
          const t=j*Math.PI/4,u=t+Math.PI/4;
          face([end(a,t),end(a,u),end(b,u),end(b,t)],offset((t+u)/2),black,.52);
        }
      }
    }
    lead([[98,-46,0],[124,-46,0],[135,-47,0],[142,-50,0],[145,-54,0],[144,-58,0],[136,-60,0],[-166,-61,0],[-172,-66,0],[-173,-90,0]]);
    lead([[-98,-46,0],[-115,-45,0],[-128,-44,8],[-139,-44,29]]);
    lead([[-169,-43,40],[-204,-46,40],[-245,-57,39],[-305,-65,39],[-437,-66,39],[-538,-66,34],[-568,-59,19],[-579,-38,7],[-579,-12,-12],[-578,32,-20],[-584,51,-17],[-606,69,-14]]);
    tilted=false;
    pin(1,-607,seat-20,-28,7,10,black,1.1,10);
    return new Float32Array(mesh);
  }

  // A periodic multiscale field for the trowelled slab, rolled steel and painted block.
  function makeNoise(size) {
    let state=91185721;
    function random(){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      return state/4294967296;
    }
    const result=new Uint8Array(size*size*4),accum=new Float32Array(size*size*3);
    const lv=[[4,28,0,0],[8,41,4,0],[16,28,14,0],[32,19,32,0],[64,11,36,5],
      [128,7,22,21],[256,4,12,42],[512,2,8,38],[1024,1,5,24]];
    for(const [n,low,mid,high] of lv) {
      const samples=Float32Array.from({length:n*n},()=>random()*2-1);
      const mask=n-1, k=n/size;
      for(let y=0;y<size;y++){
        const uy=y*k,iy=uy|0, a=iy*n,b=((iy+1)&mask)*n;
        let ty=uy-iy;
        ty*=ty*(3-2*ty);
        for(let x=0;x<size;x++){
          const ux=x*k,i=ux|0,j=(i+1)&mask;
          let tx=ux-i;
          tx*=tx*(3-2*tx);
          const v0=samples[a+i]+(samples[a+j]-samples[a+i])*tx;
          const v1=samples[b+i]+(samples[b+j]-samples[b+i])*tx;
          const v=v0+(v1-v0)*ty,ofs=(y*size+x)*3;
          accum[ofs]+=v*low;
          accum[ofs+1]+=v*mid;
          accum[ofs+2]+=v*high;
        }
      }
    }
    for(let i=0;i<size*size;i++){
      for(let j=0;j<3;j++) result[i*4+j]=clamp(128+accum[i*3+j],0,255);
      result[i*4+3]=random()*256;
    }
    return result;
  }

  const common=`#version 300 es
  precision highp float;
  uniform vec3 eye,rt,up,fw;
  uniform vec2 scale;
  uniform float power;
  const float PI=3.14159265;
  const float W=$W, L=$L, B=(2.*L-.406)/$N, H=$H, E=$E, S=$S;
  const float XSTRIP=${fitting.spacing}, LENSZ=${lensOffset.toFixed(6)};
  const float SIN_TILT=${aimSin.toFixed(7)}, COS_TILT=${aimCos.toFixed(7)};
  vec4 project(vec3 p){
    vec3 d=p-eye;
    float z=dot(d,fw);
    return vec4(vec2(dot(d,rt),dot(d,up))*scale,1.0005*z-.054,z);
  }
  `.replace('$W',W.toFixed(4)).replace('$L',L.toFixed(4)).replace('$N',N.toFixed(1))
  .replace('$H',H.toFixed(4)).replace('$E',E.toFixed(4)).replace('$S',S.toFixed(5));
  const vs=common+`
  layout(location=0) in vec3 pos;
  layout(location=1) in vec3 norm;
  layout(location=2) in vec3 attrs;
  layout(location=3) in vec4 mount;
  layout(location=4) in float side;
  out vec3 P,normal,local;
  flat out int part;
  out float light;
  void main(){
    P=pos;
    normal=norm;
    local=vec3(0.);
    if(side!=0.){
      vec3 axis=normalize(vec3(1.,mount.w,0.));
      mat3 frame=mat3(axis,vec3(-axis.y,axis.x,0.),vec3(0.,0.,side));
      P=mount.xyz+frame*pos;
      normal=frame*norm;
      vec2 relative=pos.yz-vec2(${fitting.pivotY},${fitting.pivotZ});
      local=1000.*vec3(pos.x,mat2(COS_TILT,SIN_TILT,-SIN_TILT,COS_TILT)*relative);
    }
    part=int(attrs.x);
    light=attrs.y*attrs.z;
    gl_Position=project(P);
  }`;
  const fs=common+`
  in vec3 P,normal,local;
  flat in int part;
  in float light;
  uniform sampler2D pattern;
  uniform sampler2D numbers;
  const vec2 MAT=vec2(${court.matX},${court.matZ});
  const vec2 PLAY=vec2(${hx},${hz});
  const vec4 marks[12]=vec4[12](${markings.map(row=>'vec4('+row.map(v=>v.toFixed(4)).join(',')+')').join(',')});
  uniform vec2 size;
  out vec4 pixel;
  float sq(float v){return v*v;}
  float sat(float v){return clamp(v,0.,1.);}
  float bell(float x){return exp(-x*x);}
  float pos(float x){return max(x,0.);}
  float line(float d,float w,float aa){
    aa=max(.0001,aa);
    return clamp((w+.5*aa-abs(d))/aa,0.,1.)*min(1.,2.*w/aa);
  }
  float fold(float x,float s){return abs(fract(x/s+.5)-.5)*s;}
  float hash(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  vec4 field(vec2 p){return texture(pattern,p)-.5;}
  float postDistance(bool side,float u){
    return side?fold(u+L-.203,B):min(abs(abs(u)-W*.354),abs(abs(u)-W+.199));
  }
  float nearLamp(float x){
    return abs(abs(x)-XSTRIP*min(2.,floor(abs(x)/XSTRIP+.5)));
  }
  float localZ(){return mod(P.z+L-.203,B)-.5*B;}
  float boxInk(vec2 p,vec2 halfSize,vec2 aa){
    vec2 xy=clamp((halfSize-p)/aa+.5,0.,1.)-clamp((-halfSize-p)/aa+.5,0.,1.);
    return xy.x*xy.y;
  }
  vec3 mat(){
    if(normal.y<.5)return vec3(13.,56.,47.);
    vec2 p=vec2(P.x,localZ()),q=abs(p);
    vec2 aa=max(fwidth(P.xz),vec2(.0001));
    float painted=0.;
    for(int i=0;i<12;i++){
      vec4 mark=marks[i];
      painted=max(painted,boxInk(p-mark.xy,mark.zw,aa));
    }
    float inside=boxInk(p,PLAY,aa);
    vec2 uv=vec2(-sign(p.x)*p.y,abs(p.x)-7.17)/.74+.5;
    vec2 labelUV=vec2((clamp(uv.x,.004,.996)+floor(light+.5)-1.)/${N.toFixed(1)},clamp(uv.y,.004,.996));
    float stamp=texture(numbers,labelUV).r*boxInk(uv-.5,vec2(.49),aa.yx);
    vec4 vinyl=field(P.xz*.381);
    vec4 detail=field(P.xz*vec2(.94,1.12));
    vec4 cloud=field(P.xz/11.67);
    float grain=vinyl.y*4.7+vinyl.z*5.5+detail.z*7.+detail.w*12.+cloud.y*5.;
    vec3 col=mix(vec3(14.,101.,79.),vec3(19.,141.,101.),inside);
    float dist=length(P-eye);
    float lamp=bell(nearLamp(P.x)/2.89)*(.54+.46*bell((B*.5-LENSZ-1.65-q.y)/3.32));
    float edge=min(MAT.x-q.x,MAT.y-q.y);
    float broad=.971+.094*lamp*power+.029*cloud.x;
    col=mix(col,vec3(241.,246.,237.),max(painted,stamp*.96));
    col=col*broad+grain;
    // Broad grazing highlights on textured vinyl, with a barely visible welded seam.
    vec2 sight=normalize(P.xz-eye.xz+vec2(.00001));
    vec2 across=vec2(-sight.y,sight.x);
    float spec=0.;
    for(int i=-2;i<=2;i++){
      vec2 off=vec2(float(i)*XSTRIP,sign(sight.y)*L)-eye.xz;
      spec+=.63*bell((dot(off,across)+vinyl.y*.35)/(2.7+.045*length(off)));
    }
    float reflection=smoothstep(2.,17.,dist)*(.54+spec*.67)*(.89+.26*vinyl.y+.25*cloud.x);
    col+=vec3(22.,21.,26.)*reflection*power;
    col-=1.9*line(fold(p.y+.88,1.755),.003,aa.y);
    float foot=length(max(vec2(0.),vec2(q.x,abs(q.y-PLAY.y-.219))-vec2(.135,.216)));
    float shade=1.-.32*exp(-foot/.149)-.48*exp(-foot/.023);
    shade*=1.-.16*bell(q.x/.42)*bell((q.y-PLAY.y)/.49)-.088*bell(q.x/.67)*(1.-smoothstep(2.87,3.22,q.y));
    col*=shade;
    col+=vec3(6.,8.,7.)*exp(-edge/.008);
    return col;
  }
  vec3 equipment(){
    vec3 n=normalize(normal),v=normalize(eye-P);
    float angle=abs(dot(n,v));
    float rim=pow(1.-min(angle,1.),3.);
    float spec=pow(abs(dot(n,normalize(vec3(.432,.08,.9)))),25.);
    float diffuse=.68+.26*abs(n.x)+.27*n.y+.094*n.z;
    if(part==15){
      vec3 col=vec3(15.,73.,139.)*diffuse+vec3(41.,48.,63.)*spec+rim*26.;
      return col*light*(.66+.34*smoothstep(.017,.184,P.y));
    }
    if(part==16)return vec3(18.,25.,29.)*diffuse;
    if(part==17)return vec3(29.,33.,36.)*diffuse;
    if(part==18){
      float t=${court.netHeight+court.lift}+.026*sq(localZ()/PLAY.y)-P.y;
      return vec3(247.,247.,241.)-line(t-.032,.0015,fwidth(P.y))*29.-smoothstep(.029,.038,t)*15.;
    }
    return vec3(134.,146.,154.)*diffuse+vec3(90.)*spec;
  }

  vec3 slab(){
    vec2 p=P.xz;
    vec4 a=field(p/8.23),b=field(mat2(.19,.117,-.117,.19)*p),c=field(p*vec2(.462,.64));
    float cloud=a.x*33.+a.y*22.+a.z*18.+b.x*19.+b.y*12.+b.z*9.+c.y*6.+c.w*10.;
    float grain=a.y*2.3+b.y*2.9+c.z*3.5;
    float edgeX=W-abs(P.x),edgeZ=L-abs(P.z);
    float wall=min(edgeX,edgeZ);
    float dist=length(eye-P);
    float fore=smoothstep(1.,19.,dist);
    float base=190.+11.*fore+cloud;
    vec3 col=vec3(base+3.0,base+1.,base-2.)+a.r*vec3(5.,3.,-1.);
    // A few faint trowel sweeps and a fine construction joint in the concrete.
    float jx=fold(p.x,W/1.5),jz=fold(p.y+.41,2.*L/7.);
    float joint=line(jx,.003,fwidth(p.x))+line(jz,.003,fwidth(p.y));
    col-=joint*(12.+a.r*17.);
    vec2 q=p+.017*a.yz+.009*b.zw;
    float blade=field(q*vec2(.24,1.97)).y+field(q*vec2(2.1,.13)).z;
    col+=2.6*blade;
    // Soft reflections from the two sideline rows belonging to each court.
    float spec=0.,glow=0.,scatter=0.;
    vec2 reflected=mix(eye.xz,p,(eye.y+7.7)/eye.y);
    vec2 v=normalize(p-eye.xz+vec2(.0001));
    vec2 lateral=vec2(-v.y,v.x);
    vec2 ripples=(a.yz*.31+b.xz*.43+c.yz*.22);
    reflected+=ripples*(1.38+dist*.07);
    float width=1.03+.042*dist+grain*.052;
    float span=3.12+.090*dist*dist/(1.+dist*.028);
    for(int i=-2;i<=2;i++){
      float x=float(i)*XSTRIP;
      for(int j=0;j<2*$N;j++){
        float z=-L+.203+(float(j/2)+.5)*B+(j%2==0?-1.:1.)*(B*.5-LENSZ);
        vec2 offset=vec2(x,z)-reflected;
        float a1=dot(lateral,offset),a2=dot(v,offset);
        float u=pos(abs(a1)-.42*abs(v.y))/width;
        float r=pos(abs(a2)-.49*abs(v.x))/span;
        spec+=.36*exp(-u*u-r*r);
      }
      glow+=.62*bell((p.x-x)/3.4)*(.38+.62*bell(fold(p.y+L-.203,B)/2.9));
      float run=sign(v.y)*L-eye.z;
      float toRow=dot(lateral,vec2(x-eye.x,run))+ripples.x;
      scatter+=.64*bell(toRow/(1.3+.038*abs(run)))*smoothstep(16.,47.,abs(run));
    }
    float sheen=(1.-exp(-spec*.94))*(.91+.093*grain+.24*b.x)*(1.-smoothstep(13.,41.,dist));
    float blur=scatter*(1.-smoothstep(18.,48.,dist))*smoothstep(5.,13.,dist)*(.87+.10*grain+.18*a.x);
    col+=vec3(.92,.97,1.06)*(sheen*(31.+13.*fore)+12.2*glow+27.*blur)*power;
    col+=vec3(2.,3.,5.)*smoothstep(4.,22.,dist);
    // Broad ambient occlusion, and tight contact at every base plate.
    float ao=1.-.085*exp(-wall/1.34)-.16*exp(-wall/.141)-.204*exp(-wall/.021);
    vec2 side=vec2(abs(edgeX-.199),postDistance(true,P.z));
    vec2 end=vec2(postDistance(false,P.x),abs(edgeZ-.197));
    float feet=min(length(max(vec2(0.),side-vec2(.237,.206))),length(max(vec2(0.),end-vec2(.206,.237))));
    ao*=1.-.206*exp(-feet/.32)-.385*exp(-feet/.034);
    col*=ao;
    col-=vec3(10.,13.,20.)*exp(-wall/.38)*(.5+a.y);
    float matDist=length(max(vec2(0),abs(vec2(P.x,localZ()))-MAT));
    col*=1.-.088*exp(-matDist/.128)-.345*exp(-matDist/.015);
    col+=vec3(-9.,3.,-4.)*exp(-matDist/.43);
    return col;
  }

  vec3 blockwork(float u,float h,float cp,float corner,bool side){
    vec2 p=vec2(u,h);
    vec4 a=field(p/2.94),b=field(p/1.057),c=field(p/6.63);
    float bh=H/16.,bw=.527;
    float row=floor(h/bh);
    float xu=u+mod(row,2.)*.5*bw;
    float y=mod(h+bh*.5,bh)-bh*.5,x=mod(xu+bw*.5,bw)-bw*.5;
    float ay=fwidth(h),ax=fwidth(u);
    float grout=line(y,.0057,ay)+.69*line(x,.004,ax);
    float lip=line(y+.006,.0034,ay)+.57*line(x+.006,.0024,ax);
    float breakage=hash(vec2(floor(xu/bw),row));
    float paint=7.1*c.x+3.8*a.y+3.9*a.z+2.3*b.z+b.w*4.+(breakage-.5)*4.7;
    vec3 col=vec3(227.,221.,210.)+paint-grout*(21.+a.x*15.)+lip*9.;
    float illum=bell((side?cp:nearLamp(u))/3.35);
    col+=(1.7+illum*6.*power)*vec3(.68,.89,1.);
    float foot=.068+.097*a.x+.29*c.x+.089*a.y+.045*b.z;
    float stain=1.-smoothstep(foot-.05,foot+.043,h+.012*b.w);
    col-=vec3(37.,40.,44.)*stain*(.71+.86*a.x+1.22*b.y+.32*b.w);
    col-=vec3(8.,11.,17.)*exp(-h/.245)*(.78+a.y+a.x*.68);
    col-=vec3(9.,9.,9.)*exp(-pos(H-h)/.17);
    float occl=1.-.127*exp(-corner/.88)-.16*exp(-cp/.27)-.064*exp(-h/.074);
    occl-=.19*exp(-pos(cp-.111)/.064)+.101*exp(-h/.022);
    return col*occl;
  }

  vec3 panels(float u,float h,float cp,float corner,bool side){
    vec2 p=vec2(u,h);
    vec4 a=field(p*vec2(.38,.15)),b=field(p*vec2(1.43,.14));
    float pitch=.1792;
    float t=u/pitch+.18;
    float k=fract(t)-.5;
    float vis=1.-smoothstep(.18,.77,fwidth(t));
    float profile=.0;
    profile+=.28*smoothstep(-.405,-.288,k)*(1.-smoothstep(-.268,-.059,k));
    profile-=.36*smoothstep(.05,.38,k)*(1.-smoothstep(.371,.497,k));
    profile+=.16*bell((k+.25)/.049)-.094*bell((k-.312)/.056);
    profile+=.039*sin(k*12.5664);
    profile=mix(profile,-.24*sin(k*6.2831853),smoothstep(.085,.36,fwidth(t)));
    float seam=line(fold(t-.5,5.),.061,fwidth(t));
    float roll=.045*(hash(vec2(floor(t),.94))-.5)+.091*a.x+.079*a.y+.062*b.z;
    float dx=side?cp:nearLamp(u);
    float wash=power*bell(dx/3.23)*bell((h-6.09)/2.03);
    float pool=power*bell(dx/1.87)*bell((h-6.37)/1.12);
    vec3 col=vec3(18.,41.,84.)+vec3(30.,37.,53.)*wash+vec3(21.,24.,27.)*pool;
    col+=vec3(2.,9.,19.)*bell((h-4.73)/1.45);
    col+=vec3(25.,40.,58.)*(profile*vis+roll-.11*seam);
    col+=vec3(43.,39.,39.)*wash*profile*vis;
    float rail=abs(h-clamp(floor((h-H)/1.143+.5),0.,3.)*1.143-H);
    float occl=1.-.38*exp(-rail/.134)-.36*exp(-cp/.394)-.204*exp(-corner/1.16);
    occl-=.45*exp(-pos(cp-.12)/.1);
    occl*=1.-.61*exp(-pos(E-h)/.91);
    return max(vec3(6.,11.,22.),col*occl);
  }

  vec3 roofPanels(){
    vec4 a=field(P.xz*vec2(.16,.55)),b=field(P.xz*vec2(.26,2.15));
    float g=fold(abs(P.x)-.083,1.371),cp=postDistance(true,P.z);
    float t=P.z/.156;
    float vis=1.-smoothstep(.38,1.1,fwidth(t));
    float ripple=(sin(2.*PI*t)*5.+sin(4.*PI*t)*3.+3.*sin(6.*PI*t))*vis;
    float seams=line(fold(P.z,.936),.009,fwidth(P.z));
    float stain=16.*a.r+19.*a.g+15.*a.b+13.*b.x+26.*b.y+ripple-seams*20.;
    float shade=1.-.32*exp(-g/.17)-.406*exp(-cp/.66);
    float lamps=power*bell(nearLamp(P.x)/1.8)*bell((cp-LENSZ)/1.66);
    return (vec3(142.,141.,138.)+stain+lamps*45.)*shade*(1.-.33*exp(-(W-abs(P.x))/1.11));
  }

  vec3 steel(){
    vec3 n=normalize(normal);
    vec3 d=normalize(eye-P);
    float rim=pow(1.-abs(dot(n,d)),3.);
    vec2 uv=vec2(P.x+P.z*.87,P.y+P.z*.35);
    vec4 a=field(uv/2.93);
    float metal=4.*a.y+3.*a.z+3.*a.w;
    float height=1.-.55*smoothstep(2.3,8.5,P.y);
    float under=max(-n.y,0.),top=max(n.y,0.);
    float cp=postDistance(true,P.z),dx=nearLamp(P.x);
    float near=power*bell(dx/2.21)*bell(cp/1.8);
    float endwall=L-abs(P.z),sidewall=W-abs(P.x);
    float close=min(sidewall,endwall);
    float lum=0.;
    vec3 hue=vec3(-3.,0.,6.);
    if(part==5){
      float front=(sidewall<.45?abs(n.x):abs(n.z));
      lum=(42.+front*10.+19.*rim+14.*smoothstep(.2,.36,close))*height;
      lum+=8.*bell((P.y-5.69)/1.54);
      lum*=.63+.37*smoothstep(.033,.56,P.y);
    }else if(part==6){
      lum=26.+5.*near+5.*rim-7.*under+2.*top;
    }else if(part==7){
      float dist=close==sidewall?cp:postDistance(false,P.x);
      float hit=power*bell((sidewall<.1?cp:dx)/2.61);
      lum=(57.+26.*hit+23.*rim-22.*under+31.*top)*(1.-.38*exp(-dist/.37));
    }else if(part==8){
      lum=119.+21.*rim+36.*near;
      if(cp<.15&&P.y>E-.54&&P.y<E+(W-abs(P.x))*S-.44&&endwall>.203-.02){
        float seat=length(vec2(max(abs(dx-.62)-.023,0.),max(.069-cp,0.)));
        lum*=1.-.48*exp(-seat/.043)-.098*bell(dx/.58);
      }
    }else if(part==9){
      lum=73.+46.*top+12.*rim;
    }else if(part==10){
      lum=(69.+21.*near-9.*under+13.*rim)*(1.-.39*exp(-cp/.31));
    }else if(part==13){
      lum=74.+69.*top+23.*rim+15.*n.x;
    }
    return (vec3(lum+metal)+hue)*light;
  }
  vec3 luminaire(){
    vec3 n=normalize(normal),v=normalize(eye-P);
    float dist=length(eye-P),rim=pow(1.-sat(abs(dot(n,v))),3.);
    float facing=.58+.19*abs(n.x)+.20*abs(n.z)-.16*n.y;
    vec3 refl=reflect(-v,n);
    float shine=bell((refl.y+.32)/.21)*.48+bell((refl.y-.37)/.14)*.54+rim*.77;
    float grain=hash(floor(local.xz*4.))-.5;
    if(part==12){
      float edge=min(32.-abs(local.z),292.5-abs(abs(local.x)-304.8));
      if(power<.5){
        float frost=118.+42.*facing+15.*smoothstep(-4.,6.,edge)+13.*shine;
        return vec3(frost+1.,frost,frost-3.)+grain*3.;
      }
      float lum=227.+smoothstep(-4.,6.,edge)*24.+smoothstep(1.5,3.5,dist)*48.;
      return vec3(lum,lum+4.,lum+10.)+grain*1.5;
    }
    if(part==21){
      float lum=(163.*facing+107.*shine+grain*7.)*light;
      if(local.y < -102.)lum+=27.*power*exp(-abs(abs(local.z)-35.)/5.);
      if(local.y< -103.1 && dist<2.5){
        vec2 uv=vec2(mod(abs(local.x)-304.8+37.15,74.3)-37.15,abs(local.z)-40.4);
        if(abs(local.z)<10.)uv.y=local.z;
        if(max(abs(uv.x),abs(uv.y))<2.1&&min(abs(uv.x),abs(uv.y))<.45)lum*=.28;
      }
      return vec3(lum-2.,lum,lum+4.);
    }
    if(part==22){
      float slot=length(vec2(local.y-clamp(local.y,-56.,-34.),local.z))-4.;
      float angle=atan(local.z,local.y);
      float hole=length(local.yz-19.*vec2(cos(round(angle/.3)*.3),sin(round(angle/.3)*.3)))-2.1;
      float cut=min(slot,abs(angle)<1.3?hole:40.);
      if(cut<0.)discard;
      shine+=.78*bell(cut/.66);
    }
    float lum=(part==23?81.:56.)*facing+32.*shine+grain*3.;
    if(part==11 && local.y< -72.){
      lum*=.68+.32*smoothstep(-94.,-75.,local.y)+.44*smoothstep(94.,100.,-local.y);
      lum+=14.*bell((local.y+94.)/1.1);
    }
    return vec3(lum-2.,lum,lum+6.)*light;
  }
  void main(){
    vec3 col;
    if(part==1) col=slab();
    else if(part==2 || part==3){
      bool side=part==2;
      float u=side?P.z:P.x;
      float c=postDistance(side,u),e=(side?L:W)-abs(u);
      if(P.y<=H) col=blockwork(u,P.y,c,e,side);
      else col=panels(u,P.y,c,e,side);
    }
    else if(part==4) col=roofPanels();
    else if(part==11||part==12||part>=21) col=luminaire();
    else if(part==14) col=mat();
    else if(part>=15) col=equipment();
    else col=steel();
    float haze=smoothstep(.7,51.,length(eye-P));
    col=mix(col,vec3(206.,215.,226.),.047*haze);
    // Cool ambient fill for orientation after the overhead bank is switched off.
    if(power<.5){
      float ambient=.34+.09*smoothstep(.0,8.5,P.y)+.09*bell((P.z-12.)/13.);
      float detail=1.-smoothstep(1.6,5.,length(eye-P));
      col=col*vec3(.82,.94,1.09)*(ambient+.18*detail)+vec3(3.,6.,11.);
    }
    vec2 uv=(gl_FragCoord.xy/size-.5);
    col*=1.-.346*dot(uv,uv);
    col+=(hash(gl_FragCoord.xy)-.5)*1.5;
    pixel=vec4(col/255.,1.);
  }`.replaceAll('$N',String(N));

  // Analytically filtered cord coverage keeps the distant nets transparent.
  const netFS=common+`
  in vec3 P;
  out vec4 pixel;
  float band(float x){
    float w=max(fwidth(x),.0001);
    float d=abs(fract(x+.5)-.5);
    float fine=clamp((.043-d)/w+.5,0.,1.)-clamp((-.043-d)/w+.5,0.,1.);
    return mix(fine,.086,smoothstep(.27,.93,w));
  }
  void main(){
    float z=mod(P.z+L-.203,B)-B*.5;
    float sag=.026*(z*z)/(${hz*hz});
    float horizontal=band((P.y-sag)*55.);
    float vertical=band((z+${hz})*55.);
    float coverage=1.-(1.-horizontal)*(1.-vertical);
    float oblique=1.-abs(normalize(eye-P).x);
    float alpha=min(1.,coverage*(1.62+oblique*.91));
    pixel=vec4(vec3(.055,.078,.082)*(.61+.39*power),alpha);
  }`;

  const glowVS=common+`
  layout(location=0) in vec3 source;
  layout(location=1) in vec3 strip;
  layout(location=2) in vec2 corner;
  out vec2 uv;
  flat out float halfLength,strength;
  void main(){
    vec3 axis=normalize(vec3(1.,strip.y,0.));
    vec3 toLight=source-eye;
    vec3 down=vec3(axis.y*COS_TILT,-axis.x*COS_TILT,strip.z*SIN_TILT);
    strength=smoothstep(-.05,.66,dot(down,normalize(-toLight)))*smoothstep(.76,3.4,length(toLight));
    vec3 face=normalize(cross(axis,toLight));
    halfLength=strip.x*.5;
    uv=corner*vec2(halfLength+1.12,1.12);
    vec3 point=source+uv.x*axis+uv.y*face;
    gl_Position=project(point);
  }`;
  const glowFS=common+`
  in vec2 uv;
  flat in float halfLength,strength;
  out vec4 pixel;
  void main(){
    float dist=length(vec2(max(0.,abs(uv.x)-halfLength),uv.y));
    float v=exp(-dist*dist*182.)*.38+exp(-dist*dist*18.)*.119+exp(-dist*dist*3.7)*.048;
    pixel=vec4(strength*v*vec3(.92,.964,1.),0.);
  }`;

  function vectors(yaw,tilt){
    const sy=Math.sin(yaw),cy=Math.cos(yaw),st=Math.sin(tilt),ct=Math.cos(tilt);
    return {rt:[cy,0,sy],up:[-sy*st,ct,cy*st],fw:[sy*ct,st,-cy*ct]};
  }
  function viewport(aspect,zoom){
    const portrait=clamp((1-aspect)/.55,0,1);
    const tanY=clamp(.342/(Math.pow(aspect/1.78,.915-.158*portrait)*
      Math.pow(zoom,1-.4*portrait)),.068,1.63);
    return [1/(tanY*aspect),1/tanY];
  }
  function makeRenderer(gl){
    function shader(text,type){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,text);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const geometry=shell();
    function batch(v,f,data,inputs,instances=null){
      const program=gl.createProgram();
      gl.attachShader(program,shader(v,gl.VERTEX_SHADER));
      gl.attachShader(program,shader(f,gl.FRAGMENT_SHADER));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
      const vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      const stride=inputs.reduce((a,b)=>a+b,0);
      let offset=0;
      inputs.forEach((width,i)=>{
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,width,gl.FLOAT,false,stride*4,offset*4);
        offset+=width;
      });
      if(instances){
        gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER,instances,gl.STATIC_DRAW);
        for(const loc of [3,4]){
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc,loc===3?4:1,gl.FLOAT,false,20,loc===3?0:16);
          gl.vertexAttribDivisor(loc,1);
        }
      }
      const uniforms={};
      for(const key of ['eye','rt','up','fw','scale','size','power']) uniforms[key]=gl.getUniformLocation(program,key);
      gl.useProgram(program);
      gl.uniform1i(gl.getUniformLocation(program,'numbers'),1);
      return (camera,basis,scale,on)=>{
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.uniform1f(uniforms.power,on?1:0);
        for(const k of ['rt','up','fw'])gl.uniform3fv(uniforms[k],basis[k]);
        gl.uniform3fv(uniforms.eye,[camera.x,camera.y,camera.z]);
        gl.uniform2fv(uniforms.scale,scale);
        gl.uniform2f(uniforms.size,gl.drawingBufferWidth,gl.drawingBufferHeight);
        if(instances)gl.drawArraysInstanced(gl.TRIANGLES,0,data.length/stride,instances.length/5);
        else gl.drawArrays(gl.TRIANGLES,0,data.length/stride);
      };
    }
    const opaque=batch(vs,fs,geometry.triangles,[3,3,3]);
    const lights=batch(vs,fs,geometry.fitting,[3,3,3],geometry.mounts);
    const nets=batch(vs,netFS,geometry.nets,[3,3,3]);
    const glow=batch(glowVS,glowFS,geometry.glow,[3,3,2]);
    const noise=gl.createTexture(),target=gl.TEXTURE_2D;
    gl.bindTexture(target,noise);
    gl.texImage2D(target,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,makeNoise(1024));
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.generateMipmap(target);
    const ext=gl.getExtension("EXT_texture_filter_anisotropic");
    if(ext)gl.texParameterf(target,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    const labels=document.createElement('canvas');
    labels.width=N*256;labels.height=256;
    const ctx=labels.getContext('2d');
    ctx.fillStyle='#000';ctx.fillRect(0,0,labels.width,labels.height);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 800 202px Arial, sans-serif';
    ctx.fillStyle='#fff';
    courts.forEach(({number},i)=>ctx.fillText(String(number),i*256+123,139));
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(target,gl.createTexture());
    gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,labels);
    gl.generateMipmap(target);
    if(ext)gl.texParameterf(target,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.activeTexture(gl.TEXTURE0);
    gl.clearColor(.29,.32,.36,1);
    return (camera,projection=null,on=true)=>{
      const basis=vectors(camera.yaw,camera.tilt);
      const scale=projection||viewport(gl.drawingBufferWidth/gl.drawingBufferHeight,camera.zoom);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      opaque(camera,basis,scale,on);
      lights(camera,basis,scale,on);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
      nets(camera,basis,scale,on);
      gl.disable(gl.DEPTH_TEST);
      gl.blendFunc(gl.ONE,gl.ONE);
      if(on)glow(camera,basis,scale,on);
      gl.disable(gl.BLEND);
    };
  }

  const start={x:-9.19,y:3.56,z:L-.88,yaw:44*rad,tilt:1.4*rad,zoom:.557};
  const stops=[start];
  for(let i=0;i<N;i++){
    stops.push({x:-8.8,y:1.76,z:courts[i].z,
      yaw:90*rad,tilt:3.5*rad,zoom:.595});
  }
  // A close-up of an installed light beside the end wall, outside the court list.
  const sample=fixtures.find(f=>f.beam===0&&f.station===2);
  const detail=stops.push({x:sample.x-.85,y:sample.y-.63,z:sample.z+1.117,
    yaw:.626,tilt:.452,zoom:.96})-1;

  /* INTERACTION */
  const root=document.getElementById('gp-hall-360');
  if(!root)return;
  const get=q=>root.querySelector(q);
  let canvas=get('canvas');
  const autoButton=get('[data-auto]'),zoomIn=get('[data-zoom="1"]'),zoomOut=get('[data-zoom="-1"]');
  const sceneButtons=Array.from(root.querySelectorAll('[data-stop]'));
  const status=get('[data-status]');
  const full=get('[data-full]');
  const inline=root.hasAttribute('data-embed');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let draw,gl,usingGL=false;
  let frame=0,last=0,stop=Number(root.dataset.start)||0,turning=false,transition=null,velocityX=0,velocityY=0;
  let width=0,height=0,first=true,dragTime=0,saveTimer=0;
  let cam={...stops[stop]},desiredZoom=cam.zoom;
  const pointers=new Map();
  const turn=Math.PI*2;
  const wrap=v=>((v+Math.PI)%turn+turn)%turn-Math.PI;
  const vertical=v=>clamp(v,-Math.PI*.5,Math.PI*.5);
  const limitZoom=z=>clamp(z,.463,2.88);
  // Orthographic plan uses the same signed offsets and line rectangles as the 3D mats.
  const plan=get('[data-map]'),planButton=get('[data-plan]');
  const roofButton=get('[data-roof]'),caption=get('[data-caption]'),detailButton=get('[data-detail]');
  const powerButton=get('[data-power]'),infoButton=get('[data-info]'),specs=get('[data-specs]');
  let powered=true;
  const perCourt=fixtures.length/N,totalKW=fixtures.length*fitting.watts/1000;
  const productData={
    model:fitting.name,layout:(perCourt/2)+' per side · '+perCourt+' per court',
    total:fixtures.length+' lights · '+totalKW+' kW'
  };
  for(const el of root.querySelectorAll('[data-field]'))el.textContent=productData[el.dataset.field];
  function showProduct(open){
    infoButton.setAttribute('aria-expanded',String(open));
    specs.hidden=!open;
    root.classList.toggle('specs-open',open);
  }
  infoButton.addEventListener('click',()=>{showProduct(specs.hidden);storeView();});
  if(!inline)root.addEventListener('pointerdown',e=>{
    if(!specs.hidden&&!e.target.closest('[data-product],[data-power]')){
      showProduct(false);
    }
  });
  powerButton.addEventListener('click',()=>{
    powered=!powered;
    updateButtons();paintMap();request();storeView();
  });
  let mapOpen=false,mapTransform=null,hovered=0,lookingUp=false;
  const viewForScreen=index=>{
    const aspect=width/Math.max(1,height);
    const portrait=clamp((1.12-aspect)/.65,0,1);
    if(!index)return {...start,yaw:start.yaw-.145*portrait,tilt:start.tilt-.058*portrait};
    if(index===detail){
      const compact=!inline&&height<=480;
      const zoom=clamp(.96-.18*portrait,.54,Math.max(.54,(compact?1.44:1.88)/aspect));
      return {...stops[detail],tilt:compact?.424:.452,zoom};
    }
    if(lookingUp)return {...stops[index],tilt:.748,zoom:clamp(.510-.052*portrait,.463,Math.max(.463,.95/aspect))};
    return {...stops[index]};
  };
  function paintMap(){
    if(!mapOpen)return;
    const w=plan.clientWidth,h=plan.clientHeight;
    if(!w||!h)return;
    const dpi=Math.min(3,Math.max(2,devicePixelRatio||1));
    plan.width=Math.round(w*dpi);plan.height=Math.round(h*dpi);
    const g=plan.getContext('2d');
    const space=inline?12:(h<480?66:Math.min(h*.22,Math.max(116,w*.022+90)));
    const scale=Math.min((w-(inline?18:Math.min(78,w*.062)))/(2*L+.75),(h-2*space)/(2*W+.75));
    if(scale<=0)return;
    const cx=w*.5,cy=h*.5-(inline?0:h<480?0:19);
    mapTransform={cx,cy,scale};
    g.setTransform(dpi*scale,0,0,dpi*scale,dpi*cx,dpi*cy);
    function rect(x,y,dx,dy,color){
      g.fillStyle=color;
      g.fillRect(x-dx,y-dy,2*dx,2*dy);
    }
    g.shadowColor='rgba(0,8,18,.38)';g.shadowBlur=dpi*17;g.shadowOffsetY=dpi*6;
    rect(0,0,L+.21,W+.21,'#8a98a3');
    g.shadowColor='transparent';
    rect(0,0,L+.11,W+.11,'#253a50');
    const concrete=g.createLinearGradient(0,-W,0,W);
    concrete.addColorStop(0,'#b4b6b5');concrete.addColorStop(.09,'#dededb');
    concrete.addColorStop(.7,'#d5d6d5');concrete.addColorStop(.93,'#d8d9d5');concrete.addColorStop(1,'#b6b8b6');
    rect(0,0,L,W,concrete);
    for(const s of [-1,1]){
      for(let i=0;i<=N;i++)rect(frameZ(i),s*(W-.18),.18,.18,'#334153');
      for(const t of [-1,1])rect(s*(L-.18),t*W*.354,.18,.18,'#334153');
    }
    for(const {z,number} of courts){
      const active=hovered===number;
      rect(z+.024,.05,court.matZ+.03,court.matX+.036,'#a6ada8');
      rect(z,0,court.matZ,court.matX,active?'#09765c':'#0c6251');
      rect(z,0,hz,hx,active?'#159f79':'#148963');
      const pen=Math.max(ink,.47/scale);
      for(const [x,u,ax,az] of markings){
        rect(z+u,-x,Math.max(az,pen),Math.max(ax,pen),'#fafdf8');
      }
      rect(z,.08,hz,.14,'rgba(3,39,43,.24)');
      rect(z,0,hz,Math.max(.045,.75/scale),'#162e3f');
      rect(z,-.026,hz,Math.max(.015,.23/scale),'#f8f7ea');
      for(const s of [-1,1])rect(z+s*(hz+.2),0,.22,.138,'#143764');
      if(active){
        g.strokeStyle='#d4f66e';g.lineWidth=2/scale;
        g.strokeRect(z-court.matZ,-court.matX,2*court.matZ,2*court.matX);
      }
      const radius=Math.max(.72,7/scale);
      g.beginPath();g.arc(z,W-1.27,radius,0,turn);g.fillStyle=active?'#d4f66e':'#162739';g.fill();
      g.fillStyle=active?'#162739':'#fff';g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+Math.max(1,10.5/scale)+'px Arial, sans-serif';
      g.fillText(String(number),z,W-1.23);
    }
    // One symbol per two-panel fitting. Keep opposite banks separately legible.
    for(const {lens:[x,,z],number} of fixtures){
      const halfWidth=Math.max(.115,1.26/scale),halfLength=fitting.length*.5;
      const muted=!powered||hovered&&hovered!==number;
      rect(z,-x,halfWidth+.034,halfLength+.033,'#102435');
      rect(z,-x,halfWidth*.75,halfLength-.035,muted?'#718094':'#d6fb73');
      if(scale>13)rect(z,-x,halfWidth*.28,halfLength-.092,muted?'#8090a2':'#fbfff0');
    }
  }
  function hit(e){
    if(!mapOpen||!mapTransform)return 0;
    const {cx,cy,scale}=mapTransform;
    const r=plan.getBoundingClientRect(),x=(e.clientX-r.left-cx)/scale,y=(e.clientY-r.top-cy)/scale;
    if(Math.abs(y)>W||Math.abs(x)>L)return 0;
    return clamp(Math.floor((x+L-.203)/((2*L-.406)/N))+1,1,N);
  }
  function showPlan(on){
    mapOpen=on;hovered=0;plan.hidden=!on;
    root.classList.toggle('map-open',on);
    planButton.setAttribute('aria-pressed',String(on));
    const label=on?'360° view':'Top view';
    planButton.querySelector('span').textContent=label;
    planButton.setAttribute('aria-label',label);
    if(!inline)planButton.title=label;
    if(on){turning=false;velocityX=velocityY=0;root.classList.add('visited');paintMap();}
    updateButtons();request();
  }
  planButton.addEventListener('click',()=>{showPlan(!mapOpen);storeView();});
  plan.addEventListener('click',e=>{const i=hit(e);if(i)changeView(i);});
  plan.addEventListener('pointermove',e=>{const i=hit(e);if(hovered!==i){hovered=i;paintMap();}});
  plan.addEventListener('pointerleave',()=>{hovered=0;paintMap();});
  function storeView(){
    if(!inline||!window.openai?.setWidgetState)return;
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>{
      if(transition||pointers.size||turning)return;
      window.openai.setWidgetState({
        modelContent:{hallView:viewName(),lights:fixtures.length,lightsOn:powered,model:fitting.name},
        privateContent:{courts:N,lights:fixtures.length,stop,tilt:cam.tilt,yaw:cam.yaw,zoom:cam.zoom,mapOpen,lookingUp,powered,product:!specs.hidden}
      }).catch(()=>{});
    },350);
  }
  function applyState(s){
    const a=s?.privateContent;
    if(!a||a.courts!==N||a.lights!==fixtures.length||!Number.isInteger(a.stop)||!stops[a.stop]||![a.yaw,a.tilt,a.zoom].every(Number.isFinite))return;
    stop=a.stop;
    powered=a.powered!==false;
    showProduct(a.product===true);
    lookingUp=stop>0&&stop<=N&&a.lookingUp===true;
    cam={...stops[stop],tilt:vertical(a.tilt),yaw:wrap(a.yaw),zoom:limitZoom(a.zoom)};
    desiredZoom=cam.zoom;
    velocityX=velocityY=0;
    transition=null;
    turning=false;
    showPlan(a.mapOpen===true);
  }
  function viewName(){
    if(mapOpen)return 'Top view';
    if(stop===detail)return 'Light detail';
    return stop?'Court '+stop+(lookingUp?' roof':''):'Overview';
  }
  function updateButtons(){
    powerButton.setAttribute('aria-pressed',String(powered));
    powerButton.querySelector('[data-power-state]').textContent=powered?'Lights on':'Lights off';
    const hint='Turn '+(powered?'off':'on')+' all '+fixtures.length+' lights';
    if(inline)powerButton.dataset.tooltip=hint;
    else powerButton.title=hint+' (P)';
    root.classList.toggle('lights-off',!powered);
    for(const b of sceneButtons)b.setAttribute('aria-pressed',String(!mapOpen&&Number(b.dataset.stop)===stop));
    detailButton.setAttribute('aria-pressed',String(!mapOpen&&stop===detail));
    roofButton.hidden=mapOpen||stop===0||stop===detail;
    roofButton.querySelector('span').textContent=lookingUp?'Court view':'Look up';
    roofButton.setAttribute('aria-pressed',String(lookingUp));
    caption.hidden=!mapOpen&&(inline||stop!==detail);
    caption.textContent=mapOpen?fixtures.length+' lights  ·  '+perCourt+' per court  ·  '+(powered?totalKW:0)+' kW':fitting.name;
    autoButton.setAttribute('aria-pressed',String(turning));
    const label=turning?'Pause rotation':'Auto-rotate';
    autoButton.setAttribute('aria-label',label);
    if(inline){
      autoButton.dataset.tooltip=label;
      const caption=autoButton.querySelector('span');
      if(caption)caption.textContent=turning?'Pause':'Rotate';
    }else autoButton.title=label;
    autoButton.disabled=mapOpen;
    zoomIn.disabled=mapOpen||desiredZoom>=2.88;
    zoomOut.disabled=mapOpen||desiredZoom<=.463;
    root.classList.toggle('is-spinning',turning);
    if(status)status.textContent=viewName()+(turning?', rotating':'')+', all '+fixtures.length+' lights '+(powered?'on':'off');
  }
  function interact(){
    root.classList.add('visited');
    velocityX=velocityY=0;
    if(transition){
      Object.assign(cam,{x:stops[stop].x,y:stops[stop].y,z:stops[stop].z});
      transition=null;
      desiredZoom=cam.zoom;
    }
    if(turning){turning=false;updateButtons();}
    request();
  }
  function changeView(index,ceiling=lookingUp){
    if(!stops[index])return;
    if(mapOpen)showPlan(false);
    interact();
    stop=index;
    lookingUp=index>0&&index<=N&&ceiling;
    const next=viewForScreen(index);
    const distance=Math.hypot(cam.x-next.x,cam.y-next.y,cam.z-next.z);
    if(!reduce.matches&&usingGL) {
      transition={from:{...cam},to:next,time:performance.now(),duration:490+Math.min(710,distance*14),
        arc:wrap(next.yaw-cam.yaw),wide:Math.min(1,distance/24)};
    }else{
      cam=next;
    }
    desiredZoom=next.zoom;
    updateButtons();
    storeView();
    request();
  }
  function zoomBy(amount){
    if(mapOpen)return;
    interact();
    desiredZoom=limitZoom(desiredZoom*Math.exp(amount));
    if(reduce.matches)cam.zoom=desiredZoom;
    updateButtons();
    storeView();
    request();
  }
  function toggleTurn(){
    const begin=!turning;
    interact();
    turning=begin;
    if(begin)desiredZoom=Math.min(cam.zoom,stop===0?.558:.675);
    else storeView();
    updateButtons();
    request();
  }
  function request(){
    if(!frame&&draw&&!document.hidden)frame=requestAnimationFrame(render);
  }
  function render(now){
    frame=0;
    const dt=clamp((now-last)*.001||.016,.001,.082);
    last=now;
    if(!draw||!width||!height)return;
    if(transition) {
      const {time,duration,from,to,arc,wide}=transition;
      const t=clamp((now-time)/duration,0,1);
      const k=t*t*t*(t*(6*t-15)+10);
      for(const key of ['x','y','z','tilt','zoom'])cam[key]=from[key]+(to[key]-from[key])*k;
      cam.yaw=from.yaw+arc*k;
      cam.zoom*=1-.24*wide*Math.sin(Math.PI*k);
      if(t>=1){transition=null;cam={...to};storeView();}
    }else{
      if(turning){
        cam.yaw+=dt*12*rad;
        const dx=Math.sin(cam.yaw),dz=-Math.cos(cam.yaw);
        const range=Math.min((W-Math.sign(dx)*cam.x)/Math.max(.0001,Math.abs(dx)),
          (L-Math.sign(dz)*cam.z)/Math.max(.0001,Math.abs(dz)));
        const pitch=lookingUp?.73:stop===detail?-.36+.87*clamp((4-range)/3,0,1):
          stop===0?.024-.24*clamp((10-range)/8,0,1):.061+.32*clamp((8-range)/6,0,1);
        cam.tilt+=(pitch-cam.tilt)*(1-Math.exp(-dt*1.9));
      }
      if(Math.abs(velocityX)+Math.abs(velocityY)>.004&&!pointers.size){
        cam.yaw+=velocityX*dt;
        cam.tilt+=velocityY*dt;
        const damp=Math.exp(-dt*8.9);
        velocityX*=damp;
        velocityY*=damp;
        if(Math.abs(velocityX)+Math.abs(velocityY)<=.004)storeView();
      }else if(!pointers.size) velocityX=velocityY=0;
      cam.zoom+=(desiredZoom-cam.zoom)*(1-Math.exp(-dt*16));
      if(Math.abs(desiredZoom-cam.zoom)<.0007)cam.zoom=desiredZoom;
    }
    cam.yaw=wrap(cam.yaw);
    cam.tilt=vertical(cam.tilt);
    const moving=!!(turning||transition||(!pointers.size&&(velocityX||velocityY))||desiredZoom!==cam.zoom);
    const busy=moving||!!pointers.size;
    const px=usingGL?(busy?2100000:5650000):(busy?405000:1800000);
    const ratio=Math.min(Math.sqrt(px/(width*height)),usingGL?(busy?1.28:Math.min(2.5,Math.max(1.6,devicePixelRatio||1))):1.5);
    const x=Math.max(1,Math.round(width*ratio)),y=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==x||canvas.height!==y){canvas.width=x;canvas.height=y;}
    draw(cam,null,powered);
    if(first){root.classList.add('ready');first=false;}
    if(moving)request();
  }
  function measure(){
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    if(stop===0&&!transition&&!turning&&!root.classList.contains('visited')&&cam.zoom===start.zoom){
      cam=viewForScreen(0);
    }
    paintMap();
    request();
  }
  function down(e){
    if(e.pointerType==='mouse'&&e.button!==0)return;
    interact();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    dragTime=performance.now();
    canvas.classList.add('drag');
  }
  function move(e){
    if(!pointers.has(e.pointerId))return;
    const previous=pointers.get(e.pointerId),x=e.clientX,y=e.clientY;
    const now=performance.now(),dt=Math.max(.009,(now-dragTime)/1000);
    dragTime=now;
    if(pointers.size===1){
      const s=viewport(width/height,cam.zoom);
      const dx=-2*(x-previous.x)/width/s[0],dy=2*(y-previous.y)/height/s[1];
      cam.yaw=wrap(cam.yaw+dx);
      cam.tilt=vertical(cam.tilt+dy);
      if(!reduce.matches){
        velocityX=clamp(velocityX*.45+.55*dx/dt,-3.4,3.4);
        velocityY=clamp(velocityY*.45+.55*dy/dt,-2.5,2.5);
      }
    }else if(pointers.size===2){
      const q=Array.from(pointers.values()).find(q=>q!==previous);
      const d0=Math.hypot(previous.x-q.x,previous.y-q.y);
      const d1=Math.hypot(x-q.x,y-q.y);
      if(d0>4&&d1>4)desiredZoom=cam.zoom=limitZoom(cam.zoom*d1/d0);
      velocityX=velocityY=0;
      updateButtons();
    }
    pointers.set(e.pointerId,{x,y});
    request();
  }
  function lift(e){
    if(!pointers.delete(e.pointerId))return;
    if(performance.now()-dragTime>62||pointers.size||e.type==='pointercancel')velocityX=velocityY=0;
    if(!pointers.size){canvas.classList.remove('drag');storeView();}
    request();
  }
  function bindCanvas(){
    canvas.addEventListener('pointerdown',down);
    canvas.addEventListener('pointermove',move);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,lift);
    canvas.addEventListener('wheel',e=>{
      if(inline&&!root.classList.contains('visited')&&!e.ctrlKey)return;
      e.preventDefault();
      zoomBy(clamp(-e.deltaY*(e.deltaMode===1?.039:.0015),-.27,.27));
    },{passive:false});
    canvas.addEventListener('dblclick',()=>changeView(stop));
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
  }
  function keydown(e){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(inline&&!root.contains(document.activeElement))return;
    let d=9.2*rad/Math.max(.66,cam.zoom);
    if(e.key==='Escape'&&!specs.hidden){
      showProduct(false);infoButton.focus({preventScroll:true});storeView();
    }
    else if(e.key==='p'||e.key==='P')powerButton.click();
    else if(e.key==='t'||e.key==='T'||(mapOpen&&e.key==='Escape'))planButton.click();
    else if(e.key.startsWith('Arrow')&&!mapOpen){
      interact();
      if(e.key==='ArrowRight')cam.yaw+=d;
      if(e.key==='ArrowLeft')cam.yaw-=d;
      if(e.key==='ArrowUp')cam.tilt+=d;
      if(e.key==='ArrowDown')cam.tilt-=d;
      storeView();
    }
    else if(e.key==='-'||e.key==='_')zoomBy(-.17);
    else if(e.key==='='||e.key==='+')zoomBy(.17);
    else if(e.key==='Home')changeView(0);
    else if(e.key==='l'||e.key==='L')changeView(detail);
    else if((e.key==='u'||e.key==='U')&&!roofButton.hidden)roofButton.click();
    else if(/^[0-5]$/.test(e.key))changeView(Number(e.key));
    else if((e.key==='f'||e.key==='F')&&full)full.click();
    else if(e.key===' '&&e.target===canvas&&!mapOpen)toggleTurn();
    else return;
    e.preventDefault();
    request();
  }
  for(const b of sceneButtons)b.addEventListener('click',()=>changeView(Number(b.dataset.stop)));
  detailButton.addEventListener('click',()=>changeView(detail));
  roofButton.addEventListener('click',()=>changeView(stop,!lookingUp));
  for(const b of root.querySelectorAll('[data-zoom]'))b.addEventListener('click',()=>zoomBy(Number(b.dataset.zoom)*.24));
  autoButton.addEventListener('click',toggleTurn);
  if(full){
    if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)full.hidden=true;
    full.addEventListener('click',async()=>{
      try{
        if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
        else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
      }catch{ full.hidden=true; }
    });
    function sync(){
      const on=!!(document.fullscreenElement||document.webkitFullscreenElement);
      full.title=on?'Exit fullscreen':'Fullscreen';
      full.setAttribute('aria-label',full.title);
      full.setAttribute('aria-pressed',String(on));
      measure();
    }
    document.addEventListener('fullscreenchange',sync);
    document.addEventListener('webkitfullscreenchange',sync);
  }
  window.addEventListener('keydown',keydown);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();request();}});
  const observer=new ResizeObserver(measure);
  observer.observe(root);
  window.addEventListener('resize',measure);
  if(inline){
    applyState(window.openai?.widgetState);
    window.addEventListener('openai:set_globals',e=>{
      if(e.detail?.globals?.widgetState)applyState(e.detail.globals.widgetState);
    });
  }
  // A separate cube projection keeps the tour usable on browsers without WebGL.
  function usePanoramas(){
    usingGL=false;
    draw=null;
    pointers.clear();
    const replacement=canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas=replacement;
    bindCanvas();
    const ctx=canvas.getContext('2d',{alpha:false});
    const baked=/* BAKED_FACES */[];
    let faces=[],selected=-1,loading=-1,buffer;
    async function loadCube(index){
      if(loading===index)return;
      loading=index;
      const next=await Promise.all(baked[index].map(src=>new Promise((resolve,reject)=>{
        const im=new Image();
        im.onload=()=>{
          const c=document.createElement('canvas'),s=im.width;
          c.width=c.height=s;
          const cc=c.getContext('2d',{willReadFrequently:true});
          cc.drawImage(im,0,0);
          resolve({data:cc.getImageData(0,0,s,s).data,n:s});
        };
        im.onerror=reject;
        im.src=src;
      })));
      if(loading!==index)return;
      faces=next;selected=index;loading=-1;request();
    }
    draw=c=>{
      const index=stop+(powered?0:stops.length);
      if(selected!==index){
        loadCube(index).catch(()=>{const msg=get('.load');if(msg){root.classList.remove('ready');msg.textContent='Reopen the viewer in a browser with WebGL enabled.';}});
        return;
      }
      if(loading!==-1)loading=-1;
      const w=canvas.width,h=canvas.height;
      if(!buffer||buffer.width!==w||buffer.height!==h)buffer=ctx.createImageData(w,h);
      const out=buffer.data;
      const {rt,up,fw}=vectors(c.yaw,c.tilt);
      const [sx,sy]=viewport(w/h,c.zoom);
      const ux=2/(sx*w),uy=2/(sy*h);
      let q=0;
      for(let y=0;y<h;y++){
        const k=(h*.5-y-.5)*uy;
        let x1=fw[0]+up[0]*k+rt[0]*(.5-w*.5)*ux;
        let y1=fw[1]+up[1]*k+rt[1]*(.5-w*.5)*ux;
        let z1=fw[2]+up[2]*k+rt[2]*(.5-w*.5)*ux;
        for(let x=0;x<w;x++){
          const ax=Math.abs(x1),ay=Math.abs(y1),az=Math.abs(z1);
          let f,u,v,r;
          if(ax>ay&&ax>az){f=x1>0?1:3;u=x1>0?z1:-z1;v=y1;r=ax;}
          else if(ay>az){f=y1>0?4:5;u=x1;v=y1>0?z1:-z1;r=ay;}
          else{f=z1<0?0:2;u=z1<0?x1:-x1;v=y1;r=az;}
          const {data,n}=faces[f];
          const a=Math.max(0,Math.min(n-1.001,(1+u/r)*n*.5-.5));
          const b=Math.max(0,Math.min(n-1.001,(1-v/r)*n*.5-.5));
          const i=a|0,j=b|0,tx=a-i,ty=b-j;
          let p=(j*n+i)*4;
          const yy=n*4;
          for(let channel=0;channel<3;channel++,p++){
            const c0=data[p]+tx*(data[p+4]-data[p]);
            const c1=data[p+yy]+tx*(data[p+4+yy]-data[p+yy]);
            out[q++]=c0+ty*(c1-c0);
          }
          out[q++]=255;
          x1+=rt[0]*ux;y1+=rt[1]*ux;z1+=rt[2]*ux;
        }
      }
      ctx.putImageData(buffer,0,0);
    };
    measure();request();
  }
  function init(){
    if(!root.hasAttribute('data-software')){
      try{
        gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
        if(gl){
          draw=makeRenderer(gl);
          usingGL=true;
          canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();usePanoramas();},{once:true});
        }
      }catch(error){console.warn(error);}
    }
    if(!usingGL)usePanoramas();
    else bindCanvas();
    measure();updateButtons();
    if(draw&&width&&height){if(frame)cancelAnimationFrame(frame);render(performance.now());}
  }
  init();
})();
