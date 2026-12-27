// One object per question, retained through the whole report.
(()=>{
const root=document.querySelector('#analysis');
const stage=root.querySelector('.replay-stage'), notes=root.querySelector('.annotations');
const buttons=[...root.querySelectorAll('.replay-nav button')];
const times=[51,63,173,58,91,89,16,53,167,92,50,90,65,96,71,20,63,68];
const points=[2,2,0,2,0,2,0,-1,-1,4,4,4,0,4,4,0,0,4];
const scenes=[
 ['report','Know where you stand.','You scored 30 out of 60. Follow the 18 questions to see where you lost marks.'],
 ['insights','Which chapters cost you marks?','The front row of each group shows the chapter to revisit. Cell structure cost you eight marks.'],
 ['timing','Where did the time go?','Two vector questions took 5 minutes 40 seconds. That’s nearly a quarter of your time, and both answers were wrong.'],
 ['review','What happened on question 9?','You added the two distances. Displacement is the straight line from start to finish. Use the right triangle to find it.'],
 ['insights','What should you revise next?','Start with cell organelles, then retry the vector questions without notes. Compare your timing in the next mock.']
];
const captions=scenes.map(([,title,text])=>{
  const item=document.createElement('div');
  item.innerHTML='<h3>'+title+'</h3><p>'+text+'</p>';
  root.querySelector('.replay-copy').append(item);
  return item;
});
const questions=times.map((sec,i)=>{
  const label=document.createElement('div');
  label.className='piece';
  const state=points[i]>0?0:[6,15].includes(i)?2:1;
  label.dataset.result=state;
  label.innerHTML='<b>Q'+(i+1)+'</b><span>'+['✓','×','–'][state]+'</span>';
  root.querySelector('.pieces').append(label);
  return {i,state,sec,label,x:0,y:0,w:1,h:1,tilt:0,angle:0,lift:0,alpha:0};
});
let W,H,small,scale,current=0,active=false,progress,tween,loaded=false;
let renderer,camera,scene;
const canvas=stage.querySelector('canvas');
function init3d(){
  const T=window.THREE;
  try{
    renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    scene=new T.Scene();
    camera=new T.OrthographicCamera(0,W,H,0,1,2000);
    camera.position.z=1100;
    scene.add(new T.HemisphereLight(0xffffff,0xd6d3ff,1.6));
    const sun=new T.DirectionalLight(0xfffaff,2.15);
    sun.position.set(-4,7,8);scene.add(sun);
    const shape=new T.Shape();
    shape.moveTo(-.32,-.45);
    shape.lineTo(.32,-.45);shape.quadraticCurveTo(.45,-.45,.45,-.32);
    shape.lineTo(.45,.32);shape.quadraticCurveTo(.45,.45,.32,.45);
    shape.lineTo(-.32,.45);shape.quadraticCurveTo(-.45,.45,-.45,.32);
    shape.lineTo(-.45,-.32);shape.quadraticCurveTo(-.45,-.45,-.32,-.45);
    const geometry=new T.ExtrudeGeometry(shape,{depth:.13,bevelSize:.045,bevelThickness:.045,bevelSegments:4,curveSegments:6});
    geometry.center();
    const materials=[0x61d3b6,0xff9276,0xb2afd9].map(color=>new T.MeshStandardMaterial({color,roughness:.39}));
    questions.forEach(q=>{
      q.mesh=new T.Mesh(geometry,materials[q.state]);
      scene.add(q.mesh);
    });
    canvas.addEventListener('webglcontextlost',fallback);
    resizeCamera();
  }catch(e){fallback()}
}
function fallback(){renderer=null;stage.classList.add('flat-render');canvas.hidden=true}
function resizeCamera(){
  if(!renderer)return;
  camera.right=W;camera.top=H;camera.updateProjectionMatrix();
  renderer.setSize(Math.round(W*scale),Math.round(H*scale),false);
}
function draw(){
  for(const q of questions){
    const {x,y,w,h,tilt,angle,lift,alpha,label}=q;
    const depth=Math.min(w,h);
    if(renderer){
      q.mesh.position.set(x,H-y+lift,lift+q.i*.02);
      q.mesh.rotation.set(-tilt,0,-angle,'ZXY');
      q.mesh.scale.set(w,h,depth);
      q.mesh.visible=alpha>.1;
    }
    const font=Math.min(w*.26,h*.42,23);
    label.style.width=w*scale+'px';label.style.height=h*scale+'px';
    label.style.fontSize=font*scale+'px';
    label.style.opacity=alpha;
    label.style.transform='translate3d('+((x-w/2)*scale)+'px,'+((y-lift-h/2-depth*.1*Math.sin(tilt))*scale)+'px,0) rotate('+angle+'rad) scaleY('+Math.cos(tilt)+')';
  }
  renderer?.render(scene,camera);
}
function goal(q){
  const i=q.i,col=i%6,row=Math.floor(i/6),sub=Math.floor(col/2);
  const place=(x,y,w,h=w,tilt=.42,angle=0,alpha=1)=>({x,y,w,h,tilt,angle,alpha,lift:0});
  if(current===0){
    const dx=(col-2.5)*(small?75:86),dy=(row-1)*(small?71:81);
    return place(W/2+dx+dy*.115,H/2+dy-dx*.078,small?65:74,small?65:74,.42,-.08);
  }
  if(current===1){
    const x=(sub+.5)*W/3;
    return place(x+(row-1)*(small?50:76),H*.53+(col%2? -1:1)*(small?27:37),small?45:66);
  }
  if(current===2){
    const h=q.sec*(small?1.25:1.1);
    return place(W*(i+1)/19,H*.84-h/2,small?20:39,h,.07);
  }
  if(current===3){
    if(i===8)return place(W*(small?.5:.31),H*(small?.13:.19),small?72:82,small?72:82,.22,-.09);
    const n=i>8?i-1:i,side=n<9?-1:1;
    return place(W/2+side*(small?196:435)+(n%3-1)*(small?34:48),H*(small?.128:.51)+((Math.floor(n/3)%3)-1)*(small?20:53),small?17:42,small?17:42,.45,.08*side,.6);
  }
  const j=row+(col%2)*3;
  return place(W*(small?.13:.23)+j*(small?22:39),H*(.21+sub*.29),small?37:55,small?37:55,.35,-.06);
}


function annotate(){
  notes.replaceChildren();
  function add(className,x,y,html){
    const el=document.createElement('div');el.className=className;
    el.style.left=x+'%';el.style.top=y+'%';el.innerHTML=html;notes.append(el);
  }
  if(current===0){
    add('total',small?50:12,small?9:50,'<strong>30</strong> / 60');
    add('legend',small?50:90,small?93:50,'<span>10 correct</span><span>6 wrong</span><span>2 skipped</span>');
  }else if(current===1){
    ['Biology','Physics','Chemistry'].forEach((subject,i)=>{
      const x=(i+.5)*100/3;
      add('subject',x,small?24:15,subject);
      add('loss',x,small?83:87,['Cell structure','Motion & vectors','Mole calculations'][i]+'<b>−'+(8-i)+' marks</b>');
    });
  }else if(current===2){
    questions.forEach(q=>{
      const pos=goal(q);
      add('qid',pos.x*100/W,91,q.i+1);
      if([2,8].includes(q.i))add('duration',pos.x*100/W,(pos.y-pos.h/2)*100/H-7,q.i===2?'2:53':'2:47');
    });
  }else if(current===3){
    add('working',50,small?61:52,`<div class="vector">
      <svg viewBox="0 0 180 190" role="presentation">
        <path d="M30 150H126V22Z" fill="#e2e1ff"/>
        <path d="M114 150v-12h12" stroke="#8b89b8" fill="none"/>
        <path class="walk" d="M30 150H126V22" pathLength="1"/>
        <path class="distance" d="M30 150L126 22" pathLength="1"/>
        <text x="78" y="174">27 m</text><text x="152" y="91">36 m</text>
        <text transform="translate(66,78) rotate(-53)" fill="#127761">45 m</text>
      </svg></div>
      <div class="answer"><small>Physics · 2:47 spent</small><strong>27 m east, 36 m north.</strong>
      <span>What is the displacement?</span>
      <div><s>63 m</s> <b>45 m</b></div><small>Incorrect · −1 mark</small></div>`);

  }else{
    ['Review cell organelles','Retry Q3 and Q9','Check mole calculations'].forEach((item,j)=>{
      add('task',small?41:48,21+29*j,'<i></i>'+item);
    });
  }
}
function schedule(){
  progress?.cancel();
  if(!active||document.hidden||viewer.open||motion.matches)return;
  progress=buttons[current].querySelector('i').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:5000,fill:'forwards'});
  progress.onfinish=()=>show((current+1)%scenes.length);
}
function show(index,instant=false){
  current=index;
  tween?.kill();
  root.dataset.step=index;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',index===j));
  captions.forEach((el,j)=>el.style.visibility=index===j?'visible':'hidden');
  annotate();
  const targets=questions.map(goal);
  if(instant||motion.matches||!window.gsap){
    questions.forEach((q,j)=>Object.assign(q,targets[j]));
    draw();
  }else{
    tween=gsap.timeline({onUpdate:draw});
    questions.forEach((q,j)=>{
      const start=(j%6)*.024+Math.floor(j/6)*.03;
      const {lift,...next}=targets[j];
      tween.to(q,{...next,duration:.73,ease:'power3.inOut'},start);
      tween.to(q,{lift:14+(j%4)*6,duration:.34,ease:'sine.out'},start)
           .to(q,{lift:0,duration:.39,ease:'power2.inOut'},start+.34);
    });
    [...notes.children,captions[index]].forEach((el,j)=>el.animate([
      {opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}
    ],{delay:el===captions[index]?40:490+Math.min(10,j)*21,duration:330,easing:'ease-out',fill:'backwards'}));
  }
  schedule();
}
function resize(){
  const width=stage.clientWidth;
  small=width<680; W=small?510:1040; H=small?410:330;
  scale=width/W;stage.style.height=H*scale+'px';
  resizeCamera();
  show(current,true);
}
buttons.forEach((b,j)=>{
  b.append(document.createElement('i'));
  b.onclick=()=>show(j);
});
let touch;
stage.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
stage.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.clientY))show((current+(dx>0?4:1))%5);
  touch=null;
});
storyLink.addEventListener('click',()=>{
  if(currentScene===3)show(1);
  if(currentScene===1||currentScene===2)chooseFormat(0);
  if(currentScene===0)document.querySelector('.schedule-tabs button').click();
});
viewer.addEventListener('close',schedule);
motion.addEventListener('change',()=>show(current,true));
document.addEventListener('visibilitychange',schedule);
resize();
new ResizeObserver(()=>{if(Math.abs(stage.clientWidth-W*scale)>.5)resize()}).observe(stage);
new IntersectionObserver(([entry])=>{
  active=entry.intersectionRatio>=.4;
  if(active&&!loaded){
    loaded=true;init3d();
    questions.forEach(q=>{q.y+=44;q.tilt=1.25;q.alpha=0});
    show(current);
  }else schedule();
},{threshold:[0,.4]}).observe(stage);
})();
