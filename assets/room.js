// Captures from the Student V2 Units and Dimensions demo. No live attempt is created.
(()=>{
  const formats=[
    ['engine','ExamGoEasy test engine','Physics practice, question 2'],
    ['part','Part-syllabus tests','Each part test follows the NEET pattern and covers selected units from all three subjects — Physics, Chemistry and Biology.'],
    ['full','Full-length mocks','Rehearse NEET exam day with a full-syllabus mock. Complete Physics, Chemistry and Biology in one timed sitting, following the NEET question pattern and marking scheme.'],
    ['pyq','NEET PYQs','Attempt previous years’ NEET papers as timed computer-based tests (CBTs). Get the same analysis as your mocks, including subject-wise accuracy, time per question and a review of your mistakes.']
  ];
  const steps=[...document.querySelectorAll('.room-steps button')];
  const phone=matchMedia('(max-width:600px)');
  const guide=document.querySelector('.room-format');
  const pointer=plan.querySelector('.pointer-mark');
  const image=plan.querySelector('img');
  const source=plan.querySelector('source');
  const captions={engine:'Physics question 2',answer:'Answer selected for question 2',saved:'Question 2 saved. Question 3 is open.',palette:'Question 1 marked for review',return:'Back on question 1'};
  let active=false,format=0,step=0,progress,change,prepared=false;
  function screen(key){
    const src='assets/tests-'+key;
    source.srcset=src+'-mobile.png';
    image.src=src+'.png';
    image.alt=captions[key]||formats[format][1];
    plan.querySelector('.shot').setAttribute('aria-label','Expand preview. '+image.alt);
  }
  function stop(){
    clearTimeout(change);
    progress?.cancel();
    pointer.getAnimations().forEach(a=>a.cancel());
  }
  function play(i){
    stop();
    step=i;
    const still=motion.matches;
    const frames=['engine','answer',phone.matches?'palette':'saved'];
    const results=['answer','saved','return'];
    const coords=phone.matches?[[5,51],[20,96],[25,37]]:[[2,41.5],[77,96],[85.5,45]];
    steps.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
    screen(still?results[i]:frames[i]);
    pointer.hidden=true;
    if(still||!active||viewer.open||document.hidden)return;
    const [x,y]=coords[i];
    pointer.style.left=x+'%';pointer.style.top=y+'%';
    pointer.hidden=false;
    const from='translate('+ (x<45?'70%':'-140%') +',-90%)';
    pointer.animate([{opacity:0,transform:from},{opacity:1,transform:from,offset:.18},
      {opacity:1,transform:'none',offset:.62},{opacity:1,transform:'scale(.77)',offset:.72},
      {opacity:1,transform:'none',offset:.83},{opacity:0,transform:'none'}],
      {duration:1840,easing:'ease-in-out',fill:'both'});
    change=setTimeout(()=>screen(results[i]),1130);
    progress=steps[i].querySelector('i').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:4100,fill:'forwards'});
    progress.onfinish=()=>play((i+1)%3);
  }
  function sync(){if(!format)play(step)}
  chooseFormat=i=>{
    stop();
    format=i;
    pointer.hidden=true;
    choices.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    document.querySelector('.room-steps').hidden=!!i;
    guide.hidden=!i;
    const [key,name,copy]=formats[i];
    plan.querySelector('#format-name').textContent=name;
    if(i){
      guide.innerHTML='<h3>'+name+'</h3><p>'+copy+'</p>';
      screen(key);
    }else play(0);
    if(!motion.matches)plan.querySelector('.device').animate([{transform:'rotateY(9deg) translateY(6px)'},{transform:'none'}],{duration:540,easing:'cubic-bezier(.2,.8,.2,1)'});
  };
  choices.forEach((b,i)=>b.onclick=()=>chooseFormat(i));
  steps.forEach((b,i)=>b.onclick=()=>play(i));
  document.querySelector('.room-enlarge').onclick=plan.querySelector('.shot').onclick=()=>{stop();enlarge(image)};
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;
    if(active&&!prepared){
      prepared=true;
      plan.classList.add('opened');
      for(const key of Object.keys(captions)){
        const img=new Image();img.src='assets/tests-'+key+(phone.matches?'-mobile':'')+'.png';
      }
    }
    sync();
  },{threshold:0}).observe(plan);
  viewer.addEventListener('close',sync);
  document.addEventListener('visibilitychange',sync);
  for(const query of [motion,phone])query.addEventListener('change',sync);
})();
