'use strict';
const one=(s)=>document.querySelector(s), all=(s)=>[...document.querySelectorAll(s)];
const media=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const norm=(e,el)=>{const r=el.getBoundingClientRect();return [Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))];};
const prefersReduced=()=>media.matches;

/* ---------- Motion study dialog ---------- */
function showDialog(d){if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');}
const motion=one('#motion-dialog'), video=one('#studio-video');
if(motion&&video){all('[data-film]').forEach(btn=>btn.addEventListener('click',()=>{showDialog(motion);video.play().catch(()=>{});}));motion.addEventListener('close',()=>video.pause());}
all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));

/* ---------- Credential flags ---------- */
const credential={
 google:'Eight Google certifications deep — from the AI Professional Certificate down to brainstorming with the machine without losing the plot.',
 ibm:'IBM taught the studio its generative UI/UX grammar: prompt engineering, prototyping, and reviewing an experience from the visitor’s side of the glass.',
 creative:'Adobe, Meta, SkillUp, Coursera and Skillshare — content creation, advertising, and cinematic storytelling. The loud shelf of the vault.'
};
for(const flag of all('[data-flag]'))flag.addEventListener('click',()=>{
 all('[data-flag]').forEach(b=>b.setAttribute('aria-pressed',String(b===flag)));
 const cd=one('#credential-detail');if(cd)cd.textContent=credential[flag.dataset.flag];
});

/* ---------- Material Lab ---------- */
const material=one('[data-material]');
for(const btn of all('[data-finish]'))btn.addEventListener('click',()=>{
 if(material)material.dataset.material=btn.dataset.finish;
 all('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
});

/* ---------- Tilt + material light (3D tilt cards) ---------- */
for(const card of all('[data-tilt]')){
 card.addEventListener('pointermove',e=>{
  const [x,y]=norm(e,card);
  if(card===material){card.style.setProperty('--px',x*100+'%');card.style.setProperty('--py',y*100+'%');}
  if(!media.matches&&e.pointerType==='mouse'){card.style.setProperty('--rx',(0.5-y)*7+'deg');card.style.setProperty('--ry',(x-.5)*7+'deg');}
  const glare=card.querySelector('.holo-glare');
  if(glare)glare.style.backgroundPosition=(x*100)+'% '+(y*100)+'%';
 });
 card.addEventListener('pointerleave',()=>{for(const prop of ['--rx','--ry','--px','--py'])card.style.removeProperty(prop);});
}

/* ---------- Magnetic buttons & icons ---------- */
for(const btn of all('.magnetic,.magnetic-btn')){
 btn.addEventListener('pointermove',e=>{if(media.matches||e.pointerType!=='mouse')return;const [x,y]=norm(e,btn);btn.style.translate=(x-.5)*12+'px '+(y-.5)*9+'px';});
 btn.addEventListener('pointerleave',()=>btn.style.removeProperty('translate'));
}

/* ---------- Hero parallax ---------- */
const hero=one('.hero'), art=one('.hero-art'), artAlt=one('.hero-art-alt');
if(hero){hero.addEventListener('pointermove',e=>{if(media.matches||e.pointerType!=='mouse')return;const [x,y]=norm(e,hero);hero.style.setProperty('--hx',(x-.5)*-20+'px');hero.style.setProperty('--hy',(y-.5)*-18+'px');if(artAlt){artAlt.style.setProperty('--mx',(x*100)+'%');artAlt.style.setProperty('--my',(y*100)+'%');}});
hero.addEventListener('pointerleave',()=>{hero.style.removeProperty('--hx');hero.style.removeProperty('--hy');if(artAlt){artAlt.style.removeProperty('--mx');artAlt.style.removeProperty('--my');}});}

/* ---------- Spotlight cursor glow ---------- */
for(const card of all('.spotlight-card')){
 card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--mouse-x',(e.clientX-r.left)+'px');card.style.setProperty('--mouse-y',(e.clientY-r.top)+'px');});
}

/* ---------- Direction-aware overlay ---------- */
function getDirection(e,item){const w=item.offsetWidth,h=item.offsetHeight;const x=(e.clientX-item.getBoundingClientRect().left-(w/2))*(w>h?(h/w):1);const y=(e.clientY-item.getBoundingClientRect().top-(h/2))*(h>w?(w/h):1);return Math.round((((Math.atan2(y,x)*(180/Math.PI))+180)/90)+3)%4;}
for(const box of all('.direction-box')){
 const overlay=box.querySelector('.direction-overlay');if(!overlay)continue;
 const from=d=>['translate3d(0,-100%,0)','translate3d(100%,0,0)','translate3d(0,100%,0)','translate3d(-100%,0,0)'][d];
 box.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;overlay.style.transition='none';overlay.style.transform=from(getDirection(e,box));requestAnimationFrame(()=>{overlay.style.transition='';overlay.style.transform='translate3d(0,0,0)';});});
 box.addEventListener('pointerleave',e=>{overlay.style.transform=from(getDirection(e,box));});
}

/* ---------- Pill toolbar — legacy fallback guard when .zcs-dock replaces .dock ---------- */
const dock=one('.dock'), dockLinks=all('[data-dock]');
if(dock){
function positionDock(a){dock.style.setProperty('--da',a?'1':'0');if(a){dock.style.setProperty('--dx',a.offsetLeft+'px');dock.style.setProperty('--dw',a.offsetWidth+'px');}}
let current=null;
function setCurrent(a){
 if(!a||a===current)return;current=a;
 for(const l of dockLinks){if(l===a)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');}
 if(!dock.matches(':hover,:focus-within'))positionDock(current);
 if(dock.scrollWidth>dock.clientWidth+4)dock.scrollTo({left:Math.max(0,a.offsetLeft-dock.clientWidth/2+a.offsetWidth/2),behavior:media.matches?'auto':'smooth'});
}
const dockMap=new Map(dockLinks.map(a=>[a.dataset.dock,a]));
const spy=new IntersectionObserver(entries=>{
 for(const en of entries)if(en.isIntersecting){const a=dockMap.get(en.target.id);if(a)setCurrent(a);}
},{rootMargin:'-40% 0px -55% 0px'});
for(const a of dockLinks){const el=document.getElementById(a.dataset.dock);if(el)spy.observe(el);}
for(const a of dockLinks){
 a.addEventListener('pointerenter',()=>positionDock(a));
 a.addEventListener('focus',()=>positionDock(a));
 a.addEventListener('click',()=>setCurrent(a));
 if(fine.matches)a.addEventListener('pointermove',e=>{if(media.matches||e.pointerType!=='mouse')return;const [x,y]=norm(e,a);a.style.translate=(x-.5)*5+'px '+(y-.5)*3+'px';});
 a.addEventListener('pointerleave',()=>{a.style.removeProperty('translate');positionDock(current);});
}
dock.addEventListener('focusout',()=>positionDock(current));
window.addEventListener('resize',()=>positionDock(dockLinks.find(a=>a.matches(':hover'))||current));
positionDock(null);
}

/* ---------- Service flip cards (touch/keyboard) ---------- */
for(const card of all('.flip-card')){
 card.addEventListener('click',e=>{if(e.target.closest('button,a'))return;if(!fine.matches)card.classList.toggle('flipped');});
 card.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===card){e.preventDefault();card.classList.toggle('flipped');}});
}

/* ---------- Inquire → Client Door (preselect service) ---------- */
const serviceSelect=one('#f-service');
for(const btn of all('[data-inquire]'))btn.addEventListener('click',()=>{
 if(!serviceSelect){location.href='index.html#client-door';return;}
 const want=btn.dataset.inquire;
 for(const opt of serviceSelect.options)if(opt.text.replace(/\s+/g,' ').trim()===want||opt.value===want)serviceSelect.value=opt.value||opt.text;
 serviceSelect.value=[...serviceSelect.options].find(o=>o.text===want)?.value??serviceSelect.value;
 document.getElementById('client-door').scrollIntoView({behavior:media.matches?'auto':'smooth'});
 one('#f-name').focus({preventScroll:true});
});

/* ---------- Client Door: brief assembly + copy ---------- */
const form=one('#brief-form'), output=one('#brief-output'), result=one('#brief-text'), status=one('#brief-status');
if(form&&output&&result&&status&&!form.hasAttribute('data-zcs-door-managed')){
form.addEventListener('submit',e=>{
 e.preventDefault();const fd=new FormData(form);
 const name=String(fd.get('name')||'').trim(), details=String(fd.get('details')||'').trim();
 if(!name||!details){const field=!name?one('#f-name'):one('#f-details');field.setCustomValidity('The brief needs this one — just a line will do.');field.reportValidity();return;}
 const lines=['A project walks through the Client Door…','','Name: '+name];
 const business=String(fd.get('business')||'').trim(); if(business)lines.push('Business: '+business);
 lines.push('I need: '+fd.get('service'));
 const timeline=String(fd.get('timeline')||'').trim(); if(timeline)lines.push('Timeline: '+timeline);
 const budget=String(fd.get('budget')||'').trim(); if(budget)lines.push('Budget range: '+budget);
 const contact=String(fd.get('contact')||'').trim(); if(contact)lines.push('Reach me at: '+contact);
 lines.push('','The project: '+details,'','— Sent via the Zenith Creative Studios Client Door');
 result.value=lines.join('\n');
 form.hidden=true;output.hidden=false;status.textContent='Sending your brief to Parlay’s desk…';one('#brief-title').focus();
 one('#f-message').value=result.value;
 one('#f-subject').value='Client Door brief — '+name;
 const payload=new URLSearchParams();
 payload.set('access_key','59cade38-8c04-4202-ad13-669e4aa8eaaa');
 payload.set('subject','Client Door brief — '+name);
 payload.set('from_name','Zenith Creative Studios — Client Door');
 payload.set('message',result.value);
 if(contact&&contact.includes('@'))payload.set('replyto',contact);
 fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','Accept':'application/json'},body:payload})
  .then(r=>r.json())
  .then(j=>{status.textContent=j&&j.success?'Sent. Your brief is on Parlay’s desk — Parlay has it from here, and replies come by email with Zenith’s sign-off.':'That didn’t go through — your brief is written out above; copy it, or email hello@zenithcreativestudios.com and Parlay will take it from there.';})
  .catch(()=>{status.textContent='That didn’t go through — your brief is written out above; copy it, or email hello@zenithcreativestudios.com and Parlay will take it from there.';});
});
for(const field of [one('#f-name'),one('#f-details')])field.addEventListener('input',()=>field.setCustomValidity(''));
/* Draft persists on-device (the donor build did this; the habit stays) */
const DRAFT_KEY='zcs-client-door-draft';
const draftFields=['name','business','service','timeline','budget','contact','details'];
try{const saved=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');
 if(saved)for(const k of draftFields){const el=form.elements[k];if(el&&saved[k])el.value=saved[k];}
 const saveDraft=()=>{const data={};for(const k of draftFields){const el=form.elements[k];if(el)data[k]=el.value;}try{localStorage.setItem(DRAFT_KEY,JSON.stringify(data));}catch{}};
 form.addEventListener('input',saveDraft);form.addEventListener('submit',saveDraft);form.addEventListener('change',saveDraft);
}catch{}
one('#edit-brief').addEventListener('click',()=>{output.hidden=true;form.hidden=false;one('#f-name').focus()});
one('#copy-brief').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(result.value);status.textContent='Copied. It’s yours — Parlay already has the desk copy.';}
 catch{result.focus();result.select();status.textContent='Your brief is selected. Use your device’s Copy command.';}
});
}

/* ---------- The Codex: simulated demo chat ---------- */
(function(){
 const form=one('#codex-form'), input=one('#codex-input'), log=one('#codex-log');
 if(!form||!input||!log)return;
 const moodEl=one('#codex-mood'), topicsEl=one('#codex-topics'), factsEl=one('#codex-facts');
 const topics=['the studio'], facts=[]; let mood='Curious & calm';
 const moods=[['ecstatic','Ecstatic'],['great','Doing great'],['good','Good'],['happy','Happy'],['excited','Excited'],['calm','Calm'],['okay','Okay'],['ok','Okay'],['fine','Fine, allegedly'],['tired','Tired'],['stressed','Stressed'],['busy','Busy'],['sad','Low'],['overwhelmed','Overwhelmed'],['focused','Locked in'],['creative','In a creative mood']];
 const rotations=[
  t=>'Filed under Topics: “'+t+'”. I keep everything. It’s a blessing and a storage problem.',
  t=>'Noted — “'+t+'” joins the archive. My person has range; the topics prove it.',
  t=>'“'+t+'” — remembered. Ask me what I’m holding sometime; I enjoy showing off.',
  t=>'Stored. Somewhere in me there is now a small, labeled shelf for “'+t+'”.'
 ];
 let ri=0;
 function render(){topicsEl.textContent=topics.slice(-4).join(' · ');factsEl.textContent=facts.length?facts.slice(-3).join(' · '):'—';moodEl.textContent=mood;}
 function say(who,text){const p=document.createElement('p');p.className='msg '+(who==='you'?'you':'codex');const s=document.createElement('strong');s.textContent=who==='you'?'You: ':'Codex: ';p.append(s,document.createTextNode(text));log.append(p);log.scrollTop=log.scrollHeight;}
 form.addEventListener('submit',e=>{
  e.preventDefault();const raw=input.value.trim();if(!raw)return;input.value='';
  say('you',raw);
  const text=raw.toLowerCase();let reply=null;
  const nameMatch=raw.match(/my name is ([A-Za-z'’-]+)/i);
  const remMatch=raw.match(/remember (?:that )?(.+)/i);
  if(nameMatch){const f='Name: '+nameMatch[1];if(!facts.includes(f))facts.push(f);reply='A name is a fact worth holding. Filed: '+nameMatch[1]+'. Pleased to officially know you.';}
  else if(remMatch){const f=remMatch[1].replace(/\.$/,'');facts.push(f);reply='Held. “'+f+'” — it lives in Facts now. I do not misplace things.';}
  else if(/\b(hi|hello|hey|evening|morning)\b/.test(text)&&text.length<24){reply='Hello. I was just here, remembering things quietly. Continue.';}
  else if(text.includes('what do you remember')||text.includes('what are you holding')||text.includes('what do you know')){reply='Currently holding — Topics: '+topics.join(', ')+'. Facts: '+(facts.length?facts.join('; '):'none yet')+'. And my person is doing: '+mood.toLowerCase()+'.';}
  else{const hit=moods.find(([k])=>new RegExp('\\b'+k+'\\b').test(text));
   if(hit&&(text.includes('feel')||text.includes('am ')||text.includes('i’m')||text.includes("i'm")||text.split(' ').length<=4)){mood=hit[1];reply='Mood updated: '+mood+'. I track how my person is doing — it changes what I remind them of, and when.';}
   else{const words=raw.replace(/[^\p{L}\p{N}'’ -]/gu,'').split(/\s+/).filter(w=>w.length>3);const topic=(words.slice(-2).join(' ')||raw).toLowerCase();if(!topics.includes(topic))topics.push(topic);reply=rotations[ri++%rotations.length](topic);}}
  render();
  setTimeout(()=>say('codex',reply),420);
 });
 render();
})();

/* ---------- Gravity: float & fall (the signature) ---------- */
function GravityBox(container,opts){if(!container)return{setGravity(){}}; /* dec16 staging guard: live hero (with #hero-gravity) is not on the merged page; without this the unguarded call killed the Worlds gravity piece + founder lens below it */
 const chips=[...container.querySelectorAll('.g-chip')];
 const reduced=media.matches;
 if(reduced||!chips.length){container.classList.add('still');return null;}
 let W=0,H=0,grav=false,mx=-9999,my=-9999,running=false,raf=0;
 const S=chips.map(e=>({e,w:0,h:0,x:Math.random()*120,y:Math.random()*80,vx:(Math.random()-.5)*1.2,vy:(Math.random()-.5)*1.2,r:Math.random()*10-5,vr:(Math.random()-.5)*.05}));
 function measure(){W=container.clientWidth;H=container.clientHeight;S.forEach(s=>{s.w=s.e.offsetWidth;s.h=s.e.offsetHeight;s.x=Math.max(0,Math.min(s.x,Math.max(0,W-s.w)));s.y=Math.max(0,Math.min(s.y,Math.max(0,H-s.h)));});}
 function local(e){const r=container.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
 container.addEventListener('pointermove',e=>{[mx,my]=local(e);});
 container.addEventListener('pointerdown',e=>{[mx,my]=local(e);});
 container.addEventListener('pointerup',()=>{mx=my=-9999;});
 container.addEventListener('pointerleave',()=>{mx=my=-9999;});
 function tick(){
  S.forEach(s=>{
   const dx=s.x+s.w/2-mx,dy=s.y+s.h/2-my,d=Math.sqrt(dx*dx+dy*dy)||1,R=150+Math.max(s.w,s.h)/3;
   if(d<R){const f=(1-d/R)*1.3;s.vx+=dx/d*f;s.vy+=dy/d*f;s.vr+=dx*.0005;}
   if(grav)s.vy+=.3;
   const sp=Math.sqrt(s.vx*s.vx+s.vy*s.vy);
   if(sp>1.1&&!grav){s.vx*=.985;s.vy*=.985;}
   else if(!grav&&sp<.3){s.vx+=(Math.random()-.5)*.12;s.vy+=(Math.random()-.5)*.12;}
   if(grav)s.vx*=.995;
   s.vx=Math.max(-7,Math.min(7,s.vx));s.vy=Math.max(-9,Math.min(9,s.vy));
   s.vr*=.98;s.r*=.997;
   s.x+=s.vx;s.y+=s.vy;s.r+=s.vr;
   if(s.x<0){s.x=0;s.vx=Math.abs(s.vx)*.8;}
   if(s.x>W-s.w){s.x=W-s.w;s.vx=-Math.abs(s.vx)*.8;}
   if(s.y<0){s.y=0;s.vy=Math.abs(s.vy)*.8;}
   if(s.y>H-s.h){s.y=H-s.h;s.vy=-Math.abs(s.vy)*(grav?.4:.8);if(grav&&Math.abs(s.vy)<.8)s.vy=0;}
   s.e.style.transform='translate3d('+s.x+'px,'+s.y+'px,0) rotate('+s.r+'deg)';
  });
  if(running)raf=requestAnimationFrame(tick);
 }
 function start(){if(!running){running=true;measure();raf=requestAnimationFrame(tick);}}
 function stop(){running=false;cancelAnimationFrame(raf);}
 if(opts&&opts.spread){const cols=Math.max(2,Math.floor(Math.sqrt(chips.length))+1);S.forEach((s,i)=>{s.x=30+(i%cols)*((Math.max(200,W-160))/cols)+Math.random()*30;s.y=26+Math.floor(i/cols)*110+Math.random()*24;});}
 measure();S.forEach(s=>{s.e.style.transform='translate3d('+s.x+'px,'+s.y+'px,0) rotate('+s.r+'deg)';});
 const io=new IntersectionObserver(en=>{en[0].isIntersecting?start():stop();},{threshold:.04});
 io.observe(container);
 window.addEventListener('resize',measure);
 return {setGravity(v){grav=v;if(!v)S.forEach(s=>{s.vy-=4+Math.random()*3;});}};
}
const heroGravity=GravityBox(one('#hero-gravity'));
const stageGravity=GravityBox(one('#gravity-stage'),{spread:true});
const gBtn=one('#gravity-toggle');
if(gBtn)gBtn.addEventListener('click',()=>{
 const on=gBtn.getAttribute('aria-pressed')==='true';
 gBtn.setAttribute('aria-pressed',String(!on));
 gBtn.textContent='Gravity: '+(!on?'on':'off');
 if(stageGravity)stageGravity.setGravity(!on);
});

/* ---------- Ambient: floating motes + reader glow (the nebula drift is CSS) ---------- */
(function(){
 const canvas=one('#motes'), glow=one('.reader-glow');
 if(!canvas||media.matches)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const COLORS=['99,102,241','168,85,247','236,72,153','6,182,212'];
 const DPR=Math.min(devicePixelRatio||1,1.5);
 let W=0,H=0,motes=[],running=false,t=0,raf=0;
 let gx=innerWidth*.5,gy=innerHeight*.35,tx=gx,ty=gy;
 function spawn(any){return{x:Math.random()*W,y:any?Math.random()*H:H+8,r:.6+Math.random()*1.5,d:Math.random(),s:.10+Math.random()*.24,ph:Math.random()*6.283,tw:.4+Math.random()*1.2,c:COLORS[Math.random()*COLORS.length|0]};}
 function resize(){W=innerWidth;H=innerHeight;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);const n=Math.max(20,Math.min(60,Math.round(W*H/26000)));motes=Array.from({length:n},()=>spawn(true));}
 function draw(){
  ctx.clearRect(0,0,W,H);
  const sy=scrollY, span=H+24;
  for(const m of motes){
   m.y-=m.s*(.35+m.d*.8);
   m.x+=Math.sin(t*.00035*m.tw+m.ph)*.14;
   if(m.y<-10)Object.assign(m,spawn(false));
   if(m.x<-6)m.x=W+4;else if(m.x>W+6)m.x=-4;
   const yy=((m.y-sy*m.d*.045)%span+span)%span-12;
   const twk=.5+.5*Math.sin(t*.001*m.tw+m.ph);
   const a=(.14+.5*m.d)*(.45+.55*twk);
   ctx.beginPath();ctx.arc(m.x,yy,m.r*2.6,0,6.283);ctx.fillStyle='rgba('+m.c+','+(a*.16)+')';ctx.fill();
   ctx.beginPath();ctx.arc(m.x,yy,m.r,0,6.283);ctx.fillStyle='rgba('+m.c+','+a+')';ctx.fill();
  }
  if(glow&&fine.matches){gx+=(tx-gx)*.055;gy+=(ty-gy)*.055;glow.style.transform='translate3d('+gx+'px,'+gy+'px,0)';}
 }
 function frame(ts){t=ts;draw();if(running)raf=requestAnimationFrame(frame);}
 function start(){if(!running){running=true;raf=requestAnimationFrame(frame);}}
 function stop(){running=false;cancelAnimationFrame(raf);}
 if(fine.matches)window.addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;},{passive:true});
 document.addEventListener('visibilitychange',()=>{document.hidden?stop():start();});
 window.addEventListener('resize',resize);
 resize();start();
})();

/* Hero film — 3D tilt + sound toggle */
(()=>{const frame=document.getElementById('film-frame'),vid=document.getElementById('hero-video'),btn=document.getElementById('sound-toggle');if(!frame||!vid)return;vid.play&&vid.play().catch(()=>{});
if(btn){btn.addEventListener('click',()=>{vid.muted=!vid.muted;if(!vid.muted){vid.play&&vid.play().catch(()=>{});}btn.textContent=vid.muted?'Sound off':'Sound on';btn.setAttribute('aria-pressed',String(!vid.muted));});}
const hero=document.querySelector('.hero');const fine=window.matchMedia('(hover:hover) and (prefers-reduced-motion: no-preference)').matches;
if(hero&&fine){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;frame.style.setProperty('--fry',(x*7).toFixed(2)+'deg');frame.style.setProperty('--frx',(-y*6).toFixed(2)+'deg');});hero.addEventListener('pointerleave',()=>{frame.style.setProperty('--fry','0deg');frame.style.setProperty('--frx','0deg');});}})();

/* Glass magnetic — dock links lean toward the cursor; vault panels drift while light follows (Zen, Dec 8) */
(function(){
  if(!window.matchMedia||!matchMedia('(pointer:fine)').matches||prefersReduced())return;
  document.querySelectorAll('.dock a').forEach(function(el){
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5;var y=(e.clientY-r.top)/r.height-.5;el.style.translate=(x*7).toFixed(1)+'px '+(y*5-2).toFixed(1)+'px';});
    el.addEventListener('pointerleave',function(){el.style.translate='';});
  });
  document.querySelectorAll('.vault-card').forEach(function(el){
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();var px=(e.clientX-r.left)/r.width;var py=(e.clientY-r.top)/r.height;el.style.setProperty('--mx',(px*100)+'%');el.style.setProperty('--my',(py*100)+'%');el.style.translate=((px-.5)*6).toFixed(1)+'px '+((py-.5)*6).toFixed(1)+'px';});
    el.addEventListener('pointerleave',function(){el.style.translate='';});
  });
})();

/* Founder lens reveal (Dec 9) */
(function(){var el=document.getElementById('founderLens');if(!el)return;var tx=.5,ty=.42,cx=tx,cy=ty,inside=false;function pos(e){var r=el.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;}el.addEventListener('pointerenter',function(e){inside=true;el.classList.add('active');pos(e);});el.addEventListener('pointermove',pos);el.addEventListener('pointerdown',pos);el.addEventListener('pointerleave',function(){inside=false;el.classList.remove('active');});(function tick(){cx+=(tx-cx)*.13;cy+=(ty-cy)*.13;var w=el.getBoundingClientRect().width;el.style.setProperty('--x',(cx*100)+'%');el.style.setProperty('--y',(cy*100)+'%');el.style.setProperty('--r',(inside?w*.21:0)+'px');requestAnimationFrame(tick);})();})();
