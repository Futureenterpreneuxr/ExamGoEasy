(() => {
const T=window.THREE;
const models=[...document.querySelectorAll('[data-model]')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fallback=()=>models.forEach(el=>{
  el.style.background='center / contain no-repeat url(assets/'+el.dataset.model+'-still.png)';
});
let renderer;
try{
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
}catch(error){fallback();return}
renderer.domElement.addEventListener('webglcontextlost',fallback);
const purple=0x6359e5,ink=0x322e92,mint=0x29cdb1,gold=0xffb340,lilac=0xb5adff;
const mats=new Map(),ballShape=new T.SphereGeometry(1,28,18);
function material(color){
  if(color.isMaterial)return color;
  if(!mats.has(color)) mats.set(color,new T.MeshStandardMaterial({color,roughness:.31,metalness:.06}));
  return mats.get(color);
}
function put(parent,obj,x=0,y=0,z=0){
  parent.add(obj);obj.position.set(x,y,z);return obj;
}
function group(parent,...pos){return put(parent,new T.Group(),...pos)}
function mesh(parent,geo,color,...pos){return put(parent,new T.Mesh(geo,material(color)),...pos)}
function ball(parent,r,color,...pos){
  const obj=mesh(parent,ballShape,color,...pos);obj.scale.setScalar(r);return obj;
}
function slab(parent,w,h,d,r,color,...pos){
  const shape=new T.Shape(),x=w/2,y=h/2;
  shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);
  shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  const b=Math.min(.06,d/3);
  return mesh(parent,new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:6}),color,...pos);
}
function rod(parent,a,b,r,color){
  const delta=b.clone().sub(a),center=a.clone().lerp(b,.5);
  const obj=mesh(parent,new T.CylinderGeometry(r,r,delta.length(),12),color,...center.toArray());
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return obj;
}
function orbit(parent,r,tube,color,...pos){return mesh(parent,new T.TorusGeometry(r,tube,10,72),color,...pos)}
function graphic(parent,w,h,x,y,z,draw){
  const image=document.createElement('canvas');image.width=960;image.height=Math.round(960*h/w);
  const ctx=image.getContext('2d');draw(ctx,image.height);
  const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,map,depthWrite:false}),x,y,z);
}
function sheet(ctx){
  ctx.fillStyle='#39359d';ctx.font='bold 49px Arial';ctx.fillText('ExamGoEasy',114,179);
  ctx.fillRect(115,218,730,4);
  ctx.font='bold 125px Arial';ctx.fillStyle='#212151';ctx.fillText('NEET 2027',104,380);
  ctx.font='bold 43px Arial';ctx.fillStyle='#6861c8';ctx.fillText('T E S T   S E R I E S',114,458);
  for(let i=0;i<3;i++){
    const y=586+i*160;
    ctx.fillStyle=['#5b57cd','#179d8e','#ec9247'][i];
    ctx.beginPath();ctx.roundRect(110,y,80,80,20);ctx.fill();

    ctx.fillStyle='#30325d';ctx.font='bold 50px Arial';ctx.fillText(['Physics','Chemistry','Biology'][i],227,y+45);
    ctx.fillStyle='#d9daf0';ctx.fillRect(228,y+72,[447,533,390][i],13);
  }
}
function atom(parent){
  const a=group(parent);
  for(let i=0;i<3;i++){
    const tilt=group(a);tilt.rotation.z=i*Math.PI/3;
    const ring=orbit(tilt,1,.045,i===1?0x9687ff:purple);ring.rotation.x=1.13;
    const electron=ball(ring,.139,i===2?gold:mint,1,0,0);electron.name="electron";
  }
  ball(a,.32,gold);return a;
}
function dna(parent){
  const root=group(parent),sides=[[],[]];
  for(let i=0;i<=64;i++){
    const angle=i/64*Math.PI*2.9;
    const a=new T.Vector3(.56*Math.cos(angle),i/64*3.6-1.8,.56*Math.sin(angle));
    const b=new T.Vector3(-a.x,a.y,-a.z);
    sides[0].push(a);sides[1].push(b);
    if(i%4===0)rod(root,a,b,.058,i%8?0x9ae9db:0xc2baff);
  }
  sides.forEach((points,i)=>{
    const color=i?mint:purple;
    mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(points),70,.125,12,false),color);
    for(const p of [points[0],points[64]])ball(root,.125,color,...p.toArray());
  });return root;
}
function pencil(parent){
  const pen=group(parent,2.06,-.35,1);
  pen.rotation.z=-.23;
  mesh(pen,new T.CylinderGeometry(.23,.23,4.15,8),gold);
  mesh(pen,new T.CylinderGeometry(.24,.24,.36,32),0x9795bd,0,2.23);
  mesh(pen,new T.CylinderGeometry(.22,.22,.45,32),0xff877b,0,2.63);
  mesh(pen,new T.CylinderGeometry(.23,.04,.65,16),0xffd8ac,0,-2.4);
  mesh(pen,new T.CylinderGeometry(.095,0,.32,16),0x211e50,0,-2.7);
  return pen;
}
function paper(root){
  const pad=group(root,0,.06);pad.rotation.set(-.28,-.29,-.19);
  slab(pad,4.88,6.22,.31,.36,ink,0,0,-.22);
  slab(pad,4.86,6.18,.11,.34,purple,0,0,.095);
  const sheets=[0xbcb9f0,0xe1deff,0xfffeff].map((color,i)=>slab(pad,4.39,5.65,.065,.18,color,0,-.04,.23+.09*i));
  const texture=graphic(pad,4.37,5.63,0,-.04,.51,sheet).material.map;
  const motto=[...document.querySelectorAll('.motto span')];
  // Reveal each stroke at the pencil tip, without uploading a new texture each frame.
  const inkMaterial=new T.MeshBasicMaterial({color:0xffffff});
  const marks=motto.map((line,i)=>{
    const y=586+i*160;
    const coords=[[130,y+42],[145,y+56],[171,y+26]].map(([x,v])=>
      new T.Vector3((x/960-.5)*4.37,(.5-v/texture.image.height)*5.63-.04,.518));
    return coords.slice(0,2).map((from,j)=>{
      const path=group(pad,...from.toArray());
      const delta=coords[j+1].clone().sub(from);
      path.rotation.z=Math.atan2(delta.y,delta.x);
      mesh(path,new T.PlaneGeometry(delta.length()+.013,.047),inkMaterial,delta.length()/2);
      return path;
    });
  });
  let completed=0;
  function writeMotto(t){
    marks.forEach(([a,b],i)=>{
      const phase=t-.68-i*.59;
      a.scale.x=ease(phase/.09);b.scale.x=ease((phase-.09)/.14);
      if(phase<0||completed>i)return;
      completed=i+1;
      const line=motto[i];
      line.classList.remove('pending');
      if(!reduced.matches){
        line.animate([{opacity:.12,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:440,easing:'cubic-bezier(.22,1,.36,1)'});
        line.querySelector('path').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:260,easing:'ease-out'});
      }
    });
  }
  if(!reduced.matches)motto.forEach(line=>line.classList.add('pending'));
  slab(pad,1.95,.46,.21,.13,0x5249cb,0,2.84,.5);
  slab(pad,1.29,.115,.07,.055,0xe1dbff,0,2.84,.72);
  const pen=pencil(pad);
  const helix=dna(root);helix.position.set(-3.55,-.15,.7);helix.rotation.z=-.42;
  const orbital=atom(root);orbital.position.set(3.94,2.98,1);orbital.scale.setScalar(1.15);
  const molecule=group(root,3.53,-2.68,.6);
  ball(molecule,.42,mint);
  for(const [x,y,z,c] of [[-.72,.43,.32,lilac],[.58,.65,-.18,purple],[.78,-.42,.24,gold]]){
    rod(molecule,new T.Vector3(),new T.Vector3(x,y,z),.085,0x938bcf);ball(molecule,.28,c,x,y,z);
  }
  ball(root,.19,gold,-3.76,2.46);ball(root,.14,mint,1.7,3.86);ball(root,.17,purple,-2.3,-3.64);
  const electrons=orbital.children.slice(0,3).map(child=>child.getObjectByName('electron'));
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const tip=new T.Vector3(),offset=new T.Vector3();
  function writeChecks(t,scroll){
    const restY=-.56+.12*Math.sin(t*1.5)+scroll*.7;
    const down=ease((t-.075)/.6)*(1-ease((t-2.12)/.72));
    const row=Math.min(2,Math.max(0,Math.floor((t-.68)/.59)));
    const phase=t-.68-row*.59;
    const advance=row<2?ease((phase-.23)/.36):0;
    const a=ease(phase/.09),b=ease((phase-.09)/.14);
    const x=130+15*a+26*b-41*advance;
    const y=586+160*(row+advance)+42+14*a-30*b+16*advance;
    // Map texture pixels to the sheet and rotate about the graphite point.
    tip.set((x/960-.5)*4.37,(.5-y/texture.image.height)*5.63-.04,.524);
    pen.rotation.set(.56*down,0,-.23-(.65+.04*Math.sin(t*11))*down);
    offset.set(0,2.86,0).applyQuaternion(pen.quaternion);
    pen.position.set(2.06,restY,1).lerp(tip.add(offset),down);
    pen.position.z+=Math.sin(down*Math.PI)*1.25+Math.sin(advance*Math.PI)*.39;
  }
  return (time,p)=>{
    const t=reduced.matches?3:time;
    writeMotto(t);
    const enter=ease(t/.94),spread=(1-enter)+p*.65;
    sheets[0].rotation.z=.28*spread;
    sheets[1].rotation.z=-.24*spread;
    helix.rotation.y=t*.72+p*3.8;
    helix.position.set(-3.65-.38*p,-.15+Math.sin(t*1.25)*.24+(1-enter)*1.3,.7);
    orbital.rotation.z=t*.28+p*2;
    orbital.rotation.y=.28*Math.cos(t);
    orbital.position.y=3.09+.18*Math.cos(t*1.18)-.8*(1-enter);
    electrons.forEach((el,i)=>{
      const angle=t*(1.5+.19*i)+2.09*i;
      el.position.set(Math.cos(angle),Math.sin(angle),0);
    });
    molecule.rotation.y=t*.72;
    molecule.position.y=-2.68+Math.sin(t*1.3+.8)*.18;
    pad.rotation.y=-.29+.1*Math.sin(t*.8)+p*.55-.49*(1-enter);
    pad.rotation.z=-.19+p*.36+.42*(1-enter);
    writeChecks(t,p);
    root.position.y=.13*Math.sin(t*1.2)-p*.7;
  };
}

function unlock(root){
  const latch=group(root,-.76,.18,0);
  const curve=new T.CurvePath();
  curve.add(new T.LineCurve3(new T.Vector3(0,-.67,0),new T.Vector3(0,.68,0)));
  curve.add(new T.CubicBezierCurve3(new T.Vector3(0,.68,0),new T.Vector3(0,1.78,0),new T.Vector3(1.52,1.78,0),new T.Vector3(1.52,.68,0)));
  curve.add(new T.LineCurve3(new T.Vector3(1.52,.68,0),new T.Vector3(1.52,.06,0)));
  mesh(latch,new T.TubeGeometry(curve,44,.18,16,false),0xd4d7ff);
  slab(root,2.65,1.92,.82,.34,gold,0,-.68,-.41);
  ball(root,.265,ink,0,-.54,.44).scale.z=.06;
  slab(root,.22,.53,.04,.09,ink,0,-.85,.47);
  const debris=[];
  for(let i=0;i<14;i++){
    const a=i*2*Math.PI/14;
    const bit=slab(root,.12,.32,.08,.04,[mint,lilac,gold][i%3],3.59*Math.cos(a),2.21*Math.sin(a));
    bit.rotation.z=a;debris.push(bit);
  }
  let elapsed=0,prev=0;
  return (t,p)=>{
    if(!story.classList.contains('paused')&&!story.classList.contains('waiting'))elapsed+=Math.min(.065,t-prev);
    prev=t;
    const open=reduced.matches?1:Math.min(1,Math.max(0,(elapsed-.26)*1.25));
    latch.position.y=.18+Math.sin(open*Math.PI/2)*.53;
    latch.rotation.y=-open*.55;
    root.position.y=-.12;root.rotation.set(-.16,.21*Math.cos(elapsed*1.3),-.12+.12*open);
    for(const bit of debris){
      bit.scale.setScalar(Math.min(1,open*1.6));bit.rotation.y=elapsed*2;
    }
  };
}
function calendar(root){
  root.rotation.x=-.21;root.rotation.z=.14;
  slab(root,3.5,3,.47,.34,ink,0,0,-.32);
  slab(root,3.46,2.98,.15,.33,0xffffff,0,0,.17);
  slab(root,3.48,.76,.18,.21,purple,0,1.13,.29);
  for(let x of [-1,1])orbit(root,.36,.11,gold,x,1.54,.18).rotation.y=1.3;
  const dots=[];
  for(let i=0;i<12;i++)dots.push(slab(root,.43,.35,.08,.08,i===6?mint:0xc1baff,(i%4-1.5)*.75,.24-Math.floor(i/4)*.62,.35));
  return (t,p)=>{root.rotation.y=Math.sin(t*.85)*.25-.35+p;dots.forEach((d,i)=>d.position.z=.35+.17*Math.max(0,Math.sin(t*2-i*.5)))};
}
function finale(root){
  const a=atom(root),d=dna(root);
  a.scale.setScalar(1.06);d.scale.setScalar(.62);
  const pad=group(root);
  const layers=[purple,mint].map((tone,i)=>slab(pad,6.25,3.42,.13,.28,tone,0,0,-.55+i*.27));
  slab(pad,6.25,3.42,.16,.28,0xf9f9ff);
  graphic(pad,6.22,3.4,0,0,.23,ctx=>{
    ctx.fillStyle='#4844ac';ctx.font='bold 44px Arial';ctx.fillText('ExamGoEasy',65,101);
    ctx.fillStyle='#212151';ctx.font='bold 109px Arial';ctx.fillText('NEET 2027',59,267);
    ctx.fillStyle='#126d63';ctx.font='bold 34px Arial';ctx.fillText('FREE TEST SERIES',67,337);
    ctx.strokeStyle='#c7c6df';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(66,390);ctx.lineTo(677,390);ctx.stroke();
    ctx.fillStyle='#414164';ctx.font='bold 35px Arial';ctx.fillText('9 part tests    /    11 full mocks',66,457);
    ctx.setLineDash([12,11]);ctx.beginPath();ctx.moveTo(739,20);ctx.lineTo(739,505);ctx.stroke();
    ctx.fillStyle='#343579';
    for(let y=63;y<460;y+=11+(y%7))ctx.fillRect(793,y,102,3+y%8);
  });
  a.position.set(3.24,1.96,.8);d.position.set(-3.65,-1.44,.9);
  return (t,p)=>{
    const open=Math.min(1,p*2.6);
    a.rotation.z=t*.43;d.rotation.y=t*.7;d.rotation.z=-.5;
    a.position.y=1.96+.11*Math.sin(t);d.position.y=-1.44+.12*Math.cos(t);
    pad.rotation.set(-.15+.05*Math.sin(t),-.16+.1*Math.cos(t*.8)+(1-open)*.6,.12);
    pad.position.y=.07*Math.sin(t*1.15);
    layers.forEach((layer,i)=>layer.rotation.z=-(i?1:2)*(.115+.024*Math.sin(t*.85)+.2*(1-open)));
  };
}

function lens(root){
  const glass=group(root,-.38,.37);
  orbit(glass,1.02,.17,purple);
  orbit(glass,.89,.046,lilac,0,0,.06);
  mesh(glass,new T.CircleGeometry(.88,48),new T.MeshPhysicalMaterial({color:0x99dcff,transparent:true,opacity:.42,roughness:.15}));
  const handle=group(glass);handle.rotation.z=.78;
  mesh(handle,new T.CylinderGeometry(.16,.16,.52),gold,0,-1.28);
  mesh(handle,new T.CylinderGeometry(.24,.24,1.24),ink,0,-2.04);
  ball(handle,.24,ink,0,-2.66);
  for(let i=0;i<3;i++)slab(glass,.205,.39+i*.28,.09,.07,[purple,mint,gold][i],-.36+i*.36,-.42+(i*.14+.195),-.15);
  return (t,p)=>{
    glass.position.x=-.46+.22*Math.sin(t*1.2);
    glass.rotation.y=-.35+.2*Math.sin(t);
    glass.rotation.z=.22*Math.cos(t*.9)-.38+p*.5;
  };
}
function solution(root){
  const book=group(root,0,0,-.18);
  for(const dir of [-1,1]){
    const page=group(book);
    page.rotation.y=-.33*dir;
    slab(page,1.79,2.58,.2,.15,ink,.93*dir,0,-.15);
    slab(page,1.62,2.38,.19,.1,0xfffaf7,.87*dir,0,.12);
    for(let i=0;i<5;i++){
      slab(page,i===4?.72:1.15,.075,.04,.03,i===0?(dir===1?mint:gold):lilac,.87*dir-(i===4?.215:0),.72-i*.35,.34);
    }
  }
  slab(book,.23,.9,.045,.025,gold,-.45,-.99,.59);
  return t=>book.rotation.set(-.39,.23*Math.cos(t),.15+.08*Math.sin(t));
}
function target(root){
  const face=group(root,-.22,-.14);
  [1.68,1.31,.97,.64,.32].forEach((r,i)=>{
    mesh(face,new T.CylinderGeometry(r,r,i?.08:.42,56),i%2?0xffffff:mint,0,0,i?.22+i*.08:0).rotation.x=Math.PI/2;
  });
  const dart=group(face,0,0,.7);
  const tip=new T.Vector3(),tail=new T.Vector3(1.42,1.31,1.05);
  rod(dart,tip,tail,.09,ink);
  for(const d of [-1,1])slab(dart,.44,.73,.17,.06,gold,1.39+d*.14,1.32-d*.13,1).rotation.z=-.8+d*.5;
  return (t,p)=>{
    face.rotation.set(-.18,.27+.12*Math.cos(t),.02);
    dart.position.copy(tail).multiplyScalar(Math.max(0,1-p*3)).z+=.7;
  };
}

const builders={lens,solution,target,unlock,paper,calendar,finale,atom:root=>{
  const model=atom(root);
  return (t,p)=>{model.rotation.z=t*.65;model.rotation.y=.42*Math.sin(t)+p*2};
}};
const widths={lens:5.4,solution:5.4,target:5.4,unlock:9.2,paper:12.65,calendar:5.9,finale:10.1,atom:2.6};
const entries=models.map(el=>{
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,75);
  cam.position.z=22;
  scene.add(new T.HemisphereLight(0xffffff,0xb1a8ed,1.78));
  put(scene,new T.DirectionalLight(0xfff9ef,2.3),-4,7,6);
  put(scene,new T.DirectionalLight(0xe3edff,2.6),3,4,-4);
  const model=el.dataset.model,root=group(scene),animate=builders[model](root);
  return {el,cam,scene,model,root,animate,ctx:el.getContext('2d')};
});
// Share a single GPU context. Render only visible artwork.
const cursor={x:0,y:0};
let last=0,frame,dirty=true;
const pointer={x:0,y:0};
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  pointer.x=e.clientX/innerWidth-.5;pointer.y=e.clientY/innerHeight-.5;
});
function draw(entry,t,rect,still){
  const {el,cam,scene,model,root,animate,ctx}=entry;
  const ratio=Math.min(2,Math.max(1.35,devicePixelRatio),1150/el.clientWidth);
  const w=Math.round(el.clientWidth*ratio),h=Math.round(el.clientHeight*ratio);
  if(!w||!h)return;
  if(el.width!==w||el.height!==h){el.width=w;el.height=h}
  const span=widths[model]/2;
  cam.left=-span;cam.right=span;cam.top=span*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();
  const progress=still ? .7 : Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height)));
  if(model==='paper'){
    root.rotation.y=still?0:cursor.x*.49;root.rotation.x=still?0:cursor.y*.32;
    animate(t,still?0:Math.min(1,Math.max(0,(92-rect.top)/rect.height)));
  }else animate(t,progress);
  if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false);
  renderer.render(scene,cam);
  ctx.clearRect(0,0,w,h);ctx.drawImage(renderer.domElement,0,0);
}

let seconds=0,previousFrame=0;
const visible=new Set();
const inView=new IntersectionObserver(changes=>{
  for(const change of changes){
    if(change.isIntersecting)visible.add(change.target);
    else visible.delete(change.target);
  }
  refresh();
},{rootMargin:'60px'});
entries.forEach(entry=>inView.observe(entry.el));
function render(ms){
  if(document.hidden)return;
  const still=reduced.matches;
  
  if(!still&&(visible.size||seconds<3))frame=requestAnimationFrame(render);
  if(ms-last<(seconds<3?15:32)&&!dirty)return;
  last=ms;
  if(!still){
    seconds+=Math.min(.07,(ms-previousFrame)/1000);
    cursor.x+=(pointer.x-cursor.x)*.11;
    cursor.y+=(pointer.y-cursor.y)*.11;
  }
  previousFrame=ms;
  for(const entry of entries){
    if(!still&&!visible.has(entry.el)&&!(entry.model==="paper"&&seconds<3))continue;
    if(!dirty&&entry.model==='unlock'&&document.getElementById('access').hidden)continue;
    const bounds=entry.el.getBoundingClientRect();
    draw(entry,still?0:seconds,bounds,still);
  }
  dirty=false;
}

function refresh(){cancelAnimationFrame(frame);dirty=true;frame=requestAnimationFrame(render)}
document.addEventListener('visibilitychange',refresh);
reduced.addEventListener('change',refresh);
addEventListener('resize',refresh);refresh();
})();



if(window.gsap&&window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  const media=gsap.matchMedia();
  const runway=document.querySelector('.portal-run');
  media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)',()=>{
    runway.classList.add('cinematic');
    gsap.to('.stage canvas',{yPercent:14,rotation:9,scale:1.12,ease:'none',
      scrollTrigger:{trigger:'.intro',start:'top top',end:'bottom top',scrub:.4}});
    return ()=>runway.classList.remove('cinematic');
  });
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    for(const [target,x] of [['.story-text',-38],['.cinema',38],['.end h2',0]]){
      gsap.from(target,{x,y:22,rotationY:x*.22,transformPerspective:900,ease:'power2.out',
        scrollTrigger:{trigger:target,start:'top 96%',end:'top 55%',scrub:.32}});
    }
    gsap.from('.end canvas',{scale:.72,rotation:-6,scrollTrigger:{trigger:'.end',start:'top bottom',end:'top 52%',scrub:.4}});
  });
  new ResizeObserver(()=>ScrollTrigger.refresh()).observe(document.body);
}









