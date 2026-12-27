const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
function toggleMenu(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',event=>{if(!menu.contains(event.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
const viewer=document.querySelector('#viewer');
function enlarge(img){
  stopTour();
  const full=viewer.querySelector('img');
  full.classList.remove('large');viewer.querySelector('.scale').textContent='Zoom in';full.src=img.currentSrc||img.src;full.alt=img.alt;
  viewer.showModal();
  viewer.querySelector('.scroller').scrollTo(0,0);
}
viewer.querySelector('.scale').onclick=e=>{const large=viewer.querySelector('img').classList.toggle('large');e.currentTarget.textContent=large?'Fit image':'Zoom in'};
viewer.querySelector('.zoom').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
const titles={
  live:'NEET Part Test 1 is live. The weekly planner shows the next three tests.',
  library:'The student test library with four NEET tests.',
  insights:'Performance overview with chapter priorities, answer outcomes and subject accuracy.',
  report:'NEET practice test score, marking breakdown and subject performance.',
  timing:'Time per question chart with correct, incorrect and skipped questions.',
  review:'Question review with topic, difficulty, time spent and result.'
};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const portal=document.querySelector('#portal');

const slides=[...portal.querySelectorAll('[data-screen]')];
let timer,progress;
function showScreen(button){
  const section=button.closest('section#analysis,figure');
  const shot=section.querySelector('.shot'),img=shot.querySelector('img');
  if(button.getAttribute('aria-pressed')==='true')return;
  const previous=slides.findIndex(el=>el.getAttribute('aria-pressed')==='true');
  const direction=slides.indexOf(button)>previous?1:-1;
  for(const other of slides)other.setAttribute('aria-pressed',String(other===button));
  const key=button.dataset.screen;
  shot.querySelector('source').srcset='assets/'+key+'-mobile.png';
  img.alt=titles[key];img.src='assets/'+key+'.png';
  shot.setAttribute('aria-label','Enlarge image. '+titles[key]);
  if(!motion.matches){
    img.getAnimations().forEach(a=>a.cancel());
    img.animate([{opacity:.55,transform:'translateX('+direction*12+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.76,.2,1)'});
  }
}
let visiblePortal=false;
function stopTour(){
  clearTimeout(timer);
  progress?.cancel();
}
function playSlide(i){
  stopTour();
  showScreen(slides[i]);
  if(motion.matches||!visiblePortal||viewer.open||document.hidden)return;
  const duration=5000;
  progress=portal.querySelector('.progress').animate({transform:['scaleX(0)','scaleX(1)']},{duration,fill:'forwards'});
  timer=setTimeout(()=>playSlide((i+1)%slides.length),duration);
}
function syncPortal(){playSlide(Math.max(0,slides.findIndex(b=>b.getAttribute('aria-pressed')==='true')))}

new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting){
    portal.classList.remove('lid-open');
    visiblePortal=false;
    stopTour();
  }else if(!visiblePortal&&(entry.intersectionRatio>=.55||entry.intersectionRect.height>=innerHeight*.55)){
    portal.classList.add('lid-open');
    visiblePortal=true;
    syncPortal();
  }
},{threshold:[0,.2,.35,.45,.55,.75,1]}).observe(portal);
portal.addEventListener('focusin',()=>portal.classList.add('lid-open'));
document.addEventListener('visibilitychange',syncPortal);
viewer.addEventListener('close',syncPortal);
motion.addEventListener('change',syncPortal);
if(!motion.matches){
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      const el=entry.target;
      reveal.unobserve(el);
      if(!motion.matches)el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
        {duration:420,delay:el.matches('article')?[...el.parentElement.children].indexOf(el)*75:0,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
    }
  },{threshold:.08});
  document.querySelectorAll('.steps article,.block h2,.end h2').forEach(el=>reveal.observe(el));
}
for(const section of document.querySelectorAll('#portal')){
  const shot=section.querySelector('.shot'),img=shot.querySelector('img');
  shot.onclick=()=>enlarge(img);
  const expand=section.querySelector('button.zoom');
  if(expand)expand.onclick=()=>enlarge(img);
  const buttons=section.querySelectorAll('[data-screen]');
  for(const button of buttons)button.onclick=()=>{
    if(section===portal)playSlide(slides.indexOf(button));else showScreen(button);
  };
}



const choices=[...document.querySelectorAll('.choices button')];
const plan=document.querySelector('#plan');
let chooseFormat;

 // Chapter summaries from the downloadable NEET 2027 schedule.
const parts=[
 ['2026-12-31','Motion in a Straight Line;Motion in a Plane;Laws of Motion;Work, Energy and Power;Electric Charges and Fields;Electrostatic Potential and Capacitance','Some Basic Concepts of Chemistry (Mole Concept);Classification of Elements and Periodicity in Properties;Chemical Bonding and Molecular Structure;Thermodynamics;Organic Chemistry: Some Basic Principles and Techniques (GOC);Hydrocarbons','Sexual Reproduction in Flowering Plants;Human Reproduction;Reproductive Health'],
 ['2027-01-10','Units and errors;Centre of mass and rotation;Gravitation','Atomic structure;Solutions;Redox reactions;Chemical equilibrium','Cell structure;Biomolecules;Cell division;Inheritance and variation'],
 ['2027-01-17','Current electricity;Moving charges and magnetism','Electrochemistry;Chemical kinetics','Molecular basis of inheritance;Evolution;Microbes in human welfare'],
 ['2027-01-24','Solids;Fluids;Thermal properties','Ionic equilibrium;Purification and organic analysis','Living world;Biological classification;Plant kingdom;Animal kingdom'],
 ['2027-01-31','Thermodynamics;Kinetic theory;Magnetism and matter','p-block;d- and f-block;Haloalkanes and haloarenes','Plant morphology;Plant anatomy;Animal tissues, insect and frog'],
 ['2027-02-07','Electromagnetic induction;Alternating current;EM waves','Coordination compounds;Alcohols, phenols and ethers','Photosynthesis;Plant respiration;Growth and development'],
 ['2027-02-14','Oscillations;Waves','Aldehydes, ketones and carboxylic acids;Amines and diazonium salts','Breathing;Circulation;Excretion;Locomotion'],
 ['2027-02-21','Ray optics and instruments;Wave optics','Biomolecules;Practical chemistry and titrations','Neural control;Hormonal regulation;Human health and disease'],
 ['2027-02-28','Dual nature;Atoms and nuclei;Electronic devices;Experimental skills','Salt analysis and functional group tests','Biotechnology principles and uses;Organisms and populations;Ecosystems;Biodiversity and conservation']
];
const fullDates=['03-03','03-07','03-14','03-21','03-28','04-04','04-09','04-14','04-19','04-24','04-29'];
const pad=n=>String(n).padStart(2,'0');
const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'});
const series=[parts,fullDates.map(d=>['2027-'+d])].flatMap((rows,type)=>rows.map(([date,...subjects],i)=>{
  const start=Date.parse(date+'T05:00:00+05:30');
  return {date,subjects,type,start,day:dateFormat.format(start),code:(type?'FT ':'PT ')+pad(i+1),title:(type?'Full Test ':'Part Test ')+(i+1)};
}));
const scheduleTabs=document.querySelectorAll('.schedule-tabs button');
const papers=document.querySelector('#papers');
let featured,live,category=0;

let chosen;
const shortDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'});
const weekday=new Intl.DateTimeFormat('en-GB',{weekday:'long',timeZone:'Asia/Kolkata'});
function saveRelease(test){
  const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ExamGoEasy//NEET 2027//EN',
    'BEGIN:VEVENT','UID:neet-2027-'+test.date+'@examgoeasy.com','DTSTAMP:'+stamp(Date.now()),
    'DTSTART:'+stamp(test.start),'SUMMARY:NEET 2027 - '+test.title+' opens',
    'DESCRIPTION:ExamGoEasy student portal','URL:https://test.examgoeasy.com',
    'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
  a.download='NEET-'+test.code.replace(' ','')+'-'+test.date+'.ics';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const leaf=document.querySelector('.planner-leaf');
new IntersectionObserver(([entry],observer)=>{
  if(entry.isIntersecting){
    entry.target.classList.add('in-view');
    observer.disconnect();
  }
},{threshold:.25}).observe(document.querySelector('.planner-art'));
const monthGrid=document.querySelector('.planner-month');
const monthName=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'Asia/Kolkata'});
function flipCalendar(test){
  const next=monthName.format(test.start);
  const [year,month,day]=test.date.split('-').map(Number);
  const change=chosen&&chosen!==test;
  leaf.parentElement.dataset.type=test.type;
  leaf.querySelector('.turning')?.remove();
  const old=leaf.firstElementChild;
  const page=document.createElement('div');
  page.className='planner-page';
  page.innerHTML='<span>'+test.title+'</span><strong>'+day+'</strong><b>'+weekday.format(test.start)+'</b><small>5:00 AM IST</small>';
  leaf.replaceChildren(page);
  if(change&&!motion.matches){
    const forward=test.start>chosen.start;
    old.classList.add('turning');
    leaf.append(old);
    const from={transform:'rotateX(0deg)',opacity:1},to={transform:'rotateX(104deg)',opacity:.1};
    const turn=forward?old:page;
    turn.style.zIndex=2;
    const flip=turn.animate(forward?[from,to]:[to,from],{duration:510,easing:'cubic-bezier(.3,.05,.16,1)'});
    flip.onfinish=()=>{old.remove();page.style.zIndex=''};
  }
  if(monthGrid.dataset.month!==next){
    monthGrid.dataset.month=next;
    const first=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
    const days=new Date(Date.UTC(year,month,0)).getUTCDate();
    monthGrid.innerHTML='<div class="planner-month-name">'+next+'</div><div class="planner-days">'+
      [...'MTWTFSS'].map(d=>'<b>'+d+'</b>').join('')+'<span></span>'.repeat(first)+'</div>';
    const grid=monthGrid.lastElementChild;
    const tests=series.filter(t=>t.date.slice(0,7)===test.date.slice(0,7));
    for(let n=1;n<=days;n++){
      const target=tests.find(t=>Number(t.date.slice(-2))===n);
      const el=document.createElement(target?'button':'span');
      el.textContent=n;
      if(target){
        el.dataset.date=target.date;
        el.setAttribute('aria-label',target.title+', '+target.day);
        el.onclick=()=>selectPaper(target);
      }
      grid.append(el);
    }
    if(change&&!motion.matches)grid.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:340});
  }
  monthGrid.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.date===test.date));
}
function selectPaper(test){
  flipCalendar(test);
  chosen=test;
  const list=papers.querySelector('.dates');
  for(const button of list.children){
    button.setAttribute('aria-pressed',String(button.dataset.date===test.date));
  }
  const active=list.querySelector('[aria-pressed=true]');
  list.scrollLeft=active.offsetLeft-(list.clientWidth-active.offsetWidth)/2;
  const panel=papers.querySelector('.syllabus-panel');
  const index=series.indexOf(test);
  const subjects=['Physics','Chemistry','Biology'];
  const content=test.type?'<p class="all-subjects">Full NEET syllabus across Physics, Chemistry and Biology.</p>':
    '<div class="chapters">'+test.subjects.map((s,i)=>`<div><h3>${subjects[i]}</h3><ul>${s.split(';').map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')+'</div>';
  panel.innerHTML=`<div class="paper-top"><div><h3>${test.title} ${test===featured?'<span>'+(live?'Live now':'Up next')+'</span>':''}</h3>
    <p>${weekday.format(test.start)}, ${test.day} · 5:00 AM IST</p></div>
    <button class="save-date" title="Download an .ics calendar event"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M9 15h6m-3-3v6"/></svg>Add to calendar</button></div>${content}`;
  panel.querySelector('button').onclick=()=>saveRelease(test);
  const buttons=papers.querySelectorAll('.date-nav button');
  buttons[0].disabled=index===0;
  buttons[1].disabled=index===series.length-1;
  if(!motion.matches)panel.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:275,easing:'cubic-bezier(.2,.8,.2,1)'});
}
function showSchedule(type,target){
  category=type;
  scheduleTabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(type===i)));
  const tests=series.filter(t=>t.type===type);
  const strip=papers.querySelector('.dates');
  strip.style.setProperty('--count',tests.length);
  strip.innerHTML=tests.map(t=>`<button data-date="${t.date}" aria-label="${t.title}, ${t.day}"><small>${t.code}</small><strong>${shortDate.format(t.start)}</strong></button>`).join('');
  [...strip.children].forEach((button,i)=>button.onclick=()=>selectPaper(tests[i]));
  selectPaper(target||(featured?.type===type?featured:tests[0]));
}
papers.innerHTML=`<div class="date-nav"><button aria-label="Previous test"><svg><use href="#arrow"/></svg></button><button aria-label="Next test"><svg><use href="#arrow"/></svg></button></div><div class="dates" role="group" aria-label="Test dates"></div><div class="syllabus-panel" aria-live="polite"></div>`;
papers.querySelectorAll('.date-nav button').forEach((el,i)=>el.onclick=()=>{
  const next=series[series.indexOf(chosen)+(i?1:-1)];
  if(next.type!==category)showSchedule(next.type,next);
  else selectPaper(next);
});
scheduleTabs.forEach((tab,i)=>tab.onclick=()=>showSchedule(i));
const syllabusLink=document.querySelector('#syllabus');
syllabusLink.onclick=e=>{
  if(!featured)return;
  e.preventDefault();
  showSchedule(featured.type,featured);
  papers.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  document.querySelector('.schedule-tabs').scrollIntoView();
};

const digits=document.querySelectorAll('.release-clock b');
function tick(){
  const now=Date.now();
  // Feature each release until midnight in India. Access stays with the portal.
  const test=series.find(t=>now<t.start+19*3600000);
  const released=!!test&&now>=test.start;
  if(test!==featured||live!==released){
    const initial=live===undefined;
    featured=test;
    live=released;
    const status=document.querySelector('#test-status');
    status.textContent=live?'Live now':test?'Up next':'Schedule complete';
    status.classList.toggle('live',live);
    const stamp=document.querySelector('.date-stamp');
    stamp.hidden=!test;
    if(test){
      const [day,month]=shortDate.format(test.start).split(' ');
      document.querySelector('#release-day').textContent=day;
      document.querySelector('#release-month').textContent=month;
    }
    document.querySelector('#test-name').textContent=test?'NEET '+test.title:'NEET 2027 Test Series';
    document.querySelector('#test-date').textContent=test?weekday.format(test.start).slice(0,3)+', '+test.day+' · 5:00 AM IST':'31 Dec 2026 – 29 Apr 2027';
    document.querySelector('#countdown').hidden=live||!test;
    document.querySelector('#test-login').hidden=!!test&&!live;
    if(!test)syllabusLink.textContent='View schedule';
    showSchedule(initial&&test?test.type:category,chosen);
  }
  if(!test||live)return;
  const s=Math.ceil((test.start-now)/1000);
  [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((n,i)=>{
    if(digits[i].textContent!==pad(n))digits[i].textContent=pad(n);
  });
}
tick();
setInterval(tick,1000);


const story=document.querySelector('#why');
const benefitButtons=[...story.querySelectorAll('.benefits button')];
const storyLinks=[['#schedule','See all 20 tests'],['#neet','See a Physics question'],['#neet','Explore the exam room'],['#analysis','See how test analysis works']];
const storyLink=story.querySelector('.story-foot a');
let currentScene=0;
function playStory(on){
  story.classList.remove('paused'); story.classList.toggle('running',on);
}
function setScene(index){
  currentScene=index;
  if(index===2)story.querySelector('.mini-clock').textContent='49:59';
  story.querySelectorAll('.folio').forEach((sheet,i)=>sheet.dataset.layer=(i-index+4)%4);
  benefitButtons.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===index));
    document.getElementById(button.getAttribute('aria-controls')).hidden=i!==index;
  });
  storyLink.href=storyLinks[index][0];
  storyLink.firstChild.textContent=storyLinks[index][1]+' ';
}
benefitButtons.forEach((button,i)=>button.onclick=()=>{
  playStory(!motion.matches);
  setScene(i);
});
story.addEventListener('animationend',event=>{
  if(event.animationName==='progress'&&story.classList.contains('running'))setScene((currentScene+1)%benefitButtons.length);
});
function configureStory(){
  playStory(!motion.matches);
}
setScene(0);
const bookClock=story.querySelector('.mini-clock');
setInterval(()=>{
  if(currentScene!==2||motion.matches||story.classList.contains('waiting')||document.hidden)return;
  const remaining=Number(bookClock.textContent.slice(-2));
  if(remaining>0)bookClock.textContent='49:'+pad(remaining-1);
},1000);
configureStory();
motion.addEventListener('change',configureStory);
new IntersectionObserver(([entry])=>story.classList.toggle('waiting',entry.intersectionRatio<.27),{threshold:[0,.27]}).observe(story);

// Animate first arrivals in small groups. Keep content visible without JS.
const arrivals=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    arrivals.unobserve(target);
    if(motion.matches)continue;
    const delay=Number(target.dataset.stagger||0);
    target.animate([{opacity:0,transform:'translateY(24px) scale(.985)'},{opacity:1,transform:'none'}],
      {duration:560,delay,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  }
},{threshold:.1});
for(const selector of ['.choices button','#plan','.reports button','.faq details','.end .btn']){
  document.querySelectorAll(selector).forEach((el,i)=>{
    el.dataset.stagger=Math.min(i,4)*65;
    arrivals.observe(el);
  });
}




const sectionLinks=[...document.querySelectorAll('#nav a')];
const trackSection=new IntersectionObserver(changes=>{
  for(const {target,isIntersecting} of changes){
    const link=sectionLinks.find(a=>a.hash==='#'+target.id);
    if(isIntersecting){
      sectionLinks.forEach(a=>a.removeAttribute('aria-current'));
      link.setAttribute('aria-current','location');
    }else link.removeAttribute('aria-current');
  }
},{rootMargin:'-20% 0px -65% 0px'});
sectionLinks.forEach(a=>trackSection.observe(document.querySelector(a.hash)));

