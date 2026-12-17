const smooth=window.ORBiSSmooth;
const scenes=[...document.querySelectorAll('.scene')];
scenes[0].querySelector('.story').textContent=founderBio;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let context,timer;
smooth?.bindAnchors();

function layout(){
  context?.revert();
  document.body.classList.remove('moving');
  scenes.forEach(s=>{s.inert=false;s.querySelector('.info').inert=false});
  const mobile=matchMedia('(max-width:760px),(max-aspect-ratio:9/10)').matches;
  if(reduced.matches||innerHeight<(mobile?610:500)){smooth?.resize();return}
  document.body.classList.add('moving');
  const w=scenes[0].clientWidth,h=scenes[0].clientHeight;
  const top=document.querySelector('header').offsetHeight+8;
  const iw=Math.min(w*(mobile?.89:.40),520);
  const data=scenes.map(s=>{
    const [pic,title,info,button]=s.children;
    const width=title.offsetWidth;
    const target=Math.min(w*(mobile?.63:.36),h*(mobile?.31:.65),510);
    info.style.width=iw+'px';
    const th=target*title.offsetHeight/width;
    const copy=info.offsetHeight+th;
    info.style.width='';
    return {s,pic,title,info,button,width,target,copy,th};
  });
  const available=h-top-Math.max(...data.map(d=>d.copy));
  const size=mobile?Math.min(available-40,w*.86):Math.min(w*.46,h-top-42);
  if(size<130||available<20){document.body.classList.remove('moving');smooth?.resize();return}
  const step=2.4;
  context=gsap.context(()=>{
    const timeline=gsap.timeline({defaults:{ease:'power2.inOut'}});
    data.forEach(({s,pic,title,info,button,width,target,copy,th},i)=>{
      const start=i*step;
      const ratio=Number(pic.getAttribute('width'))/Number(pic.getAttribute('height'));
      const first=Math.min(h-top,w*1.46);
      const wide=Math.min(w*.84,h*.91);
      const x=mobile?(w-iw)/2:i?w*.465-iw:w*.535;
      const y=top+(h-top-copy-(mobile?size+16:0))/2;
      const ty=mobile?y+size+16:y;
      const cx=w*(mobile?.5:i?.735:.265);
      gsap.set(pic,{width:first*ratio,x:(w-first*ratio)/2,y:top+(h-top-first)*.52});
      gsap.set(title,{x:(w-wide)/2,y:h*.89-wide*title.offsetHeight/width,scale:wide/width});
      gsap.set(info,{width:iw,x,y:ty+th});
      timeline.to(button,{autoAlpha:0,duration:.16},start)
        .to(pic,{x:cx-size*ratio/2,y:mobile?y:top+(h-top-size)/2,scale:size/first,duration:.95},start)
        .to(title,{x:mobile?(w-target)/2:x,y:ty,scale:target/width,duration:.9},start+.05)
        .from(info.children,{autoAlpha:0,y:16,duration:.28,stagger:.1,ease:'power2.out'},start+.78);
      button.onclick=()=>{
        const pos=(start+1.42)/4.1*(document.documentElement.scrollHeight-innerHeight);
        if(smooth)smooth.scrollTo(pos);else window.scrollTo({top:pos,behavior:'smooth'});
      };
    });
    timeline.to(scenes[0],{autoAlpha:0,duration:.37},1.7)
      .from(scenes[1],{autoAlpha:0,duration:.42},1.92)
      .to({},{duration:.01},4.09);
    function focusState(){
      const t=timeline.time();
      data.forEach(({s,info},i)=>{
        s.inert=i?t<2.03:t>=2.03;
        info.inert=t<i*step+1;
      });
    }
    timeline.eventCallback('onUpdate',focusState);
    focusState();
    ScrollTrigger.create({animation:timeline,trigger:'main',start:'top top',end:'bottom bottom',scrub:true});
  });
  smooth?.resize();
  ScrollTrigger.refresh();
}
if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 document.fonts.load('100px Bebas').then(()=>document.fonts.ready).then(layout);
 addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(layout,160)});
 reduced.addEventListener('change',layout);
}
