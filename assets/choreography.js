
// Use the existing paper, portal and report interactions as the timeline.
(()=>{
  if(!window.gsap||!window.ScrollTrigger)return;
  const media=gsap.matchMedia();
  const svg=document.querySelector('.portal-linkage svg');
  const tracks=[...svg.querySelectorAll('path')];
  tracks.forEach((path,i)=>{
    const accent=path.cloneNode();
    accent.setAttribute('class','stream');
    accent.setAttribute('pathLength','1');
    accent.style.stroke=['#665bcb','#239a88','#dd9140'][i];
    svg.append(accent);
  });
  const receiver=document.createElementNS(svg.namespaceURI,'circle');
  receiver.setAttribute('class','receiver');
  receiver.setAttribute('cx',600);receiver.setAttribute('cy',78);receiver.setAttribute('r',6);
  receiver.style.setProperty('--signal','#6156c1');svg.append(receiver);

  media.add('(prefers-reduced-motion: no-preference)',()=>{
    const active=()=>!document.body.classList.contains('art-paused');
    const watches=[];
    const listen=(node,fn)=>{
      const observer=new MutationObserver(()=>{if(active())fn()});
      observer.observe(node,{childList:true,subtree:true});
      watches.push(observer);
    };
    // The existing countdown remains readable while the new digit rolls down.
    for(const number of document.querySelectorAll('.release-clock b')){
      listen(number,()=>{
        if(number.getBoundingClientRect().bottom<0||number.getBoundingClientRect().top>innerHeight)return;
        number.animate([{transform:'perspective(220px) rotateX(-49deg) translateY(-4px)',opacity:.45},{transform:'none',opacity:1}],{duration:330,easing:'cubic-bezier(.2,.86,.28,1)'});
      });
    }
    gsap.from('.release',{y:22,autoAlpha:0,duration:.65,delay:.15,ease:'power3.out',scrollTrigger:{trigger:'.release',start:'top 98%',once:true}});
    gsap.from('.portal-intro>*',{y:24,opacity:0,duration:.66,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'.portal-intro',start:'top 90%',once:true}});

    const strip=document.querySelector('.dates');
    function deal(){
      if(!active())return;
      const cards=[...strip.children];
      gsap.fromTo(cards,{rotateX:-45,y:13,opacity:.25},{rotateX:0,y:0,opacity:1,duration:.47,stagger:.043,ease:'power3.out',clearProps:'transform,opacity',overwrite:true});
    }
    ScrollTrigger.create({trigger:strip,start:'top 92%',once:true,onEnter:deal});
    listen(strip,deal);

    return ()=>watches.forEach(w=>w.disconnect());
  });

})();
