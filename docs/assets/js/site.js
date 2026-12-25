/* Mannat Haveli: a royal puppet show */
(function(){
'use strict';
/* ------------------------------------------------ small tools */
const H=document.documentElement,$=(s,c)=>(c||document).querySelector(s),$$=(s,c)=>Array.from((c||document).querySelectorAll(s));
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,map=(v,a,b)=>clamp((v-a)/(b-a)),ease=t=>t*t*(3-2*t),out3=t=>1-Math.pow(1-t,3),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2;
const DATA=JSON.parse($('#data').textContent),IMG='assets/img/',TAILSVG='<svg class="tl" viewBox="0 0 44 34" aria-hidden="true"><path class="tf" d="M4 0C10 12 9 22 2 32 20 28 32 16 38 0Z"/><path class="ts" d="M4 0C10 12 9 22 2 32 20 28 32 16 38 0"/></svg>';
const box=k=>{try{return window[k]}catch(e){return null}},LS=box('localStorage'),SS=box('sessionStorage');
const get=(s,k)=>{try{return s.getItem(k)}catch(e){return null}},put=(s,k,v)=>{try{v===null?s.removeItem(k):s.setItem(k,v)}catch(e){}};
let motion=H.classList.contains('motion');if(!motion){H.classList.remove('motion');H.classList.add('still')}
if(get(SS,'mh-seen'))H.classList.add('seen');put(SS,'mh-seen','1');
const coarse=matchMedia('(pointer:coarse)').matches,narrow=()=>innerWidth<=900,safe=(n,f)=>{try{return f()}catch(e){console.error(n,e)}};
let vw=innerWidth,vh=innerHeight,lenis=null;
const DPR=()=>Math.min(devicePixelRatio||1,2);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const pic=n=>{const i=new Image();i.src=IMG+n+'.webp';return i};
/* the browser only allows vibration after a touch */
const buzz=v=>{try{if(coarse&&navigator.vibrate)navigator.vibrate(v)}catch(e){}};

/* ------------------------------------------------ sound: everything is played here, there are no sound files */
let ac=null,master=null,nb=null,sound=get(LS,'mh-sound')!=='off';
function audio(){if(!sound)return null;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.75;const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;master.connect(c);c.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function tone(type,f0,f1,at,len,vol,dest){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+len+.03);return o}
function hiss(at,len,type,f0,f1,q,vol,dest){const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);if(f1!==f0)b.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b);b.connect(g);g.connect(dest||master);s.start(t,Math.random()*1.5);s.stop(t+len+.03)}
const bell=(f,at,len,v,dest)=>{tone('sine',f,f,at,len,v,dest);tone('sine',f*2.76,f*2.76,at,len*.5,v*.42,dest);tone('sine',f*5.4,f*5.4,at,len*.24,v*.2,dest)};
const SFX={
  ghungroo(v=1){for(let i=0;i<9;i++){const a=i*.034+Math.random()*.02,f=rnd(3900,6400);tone('sine',f,f*.995,a,.11,.05*v);hiss(a,.03,'highpass',6500,6500,.6,.05*v)}},
  dhol(){tone('sine',150,62,0,.32,.8);hiss(0,.05,'lowpass',1400,500,.8,.35)},ta(){tone('triangle',430,350,0,.11,.35);hiss(0,.04,'bandpass',2600,1900,1.4,.35)},
  tak(){tone('triangle',820,560,0,.05,.22);hiss(0,.025,'bandpass',2300,1900,2,.3)},
  whoosh(){hiss(0,.34,'bandpass',320,1500,1.1,.22)},rustle(){for(let i=0;i<7;i++)hiss(i*.05,.09,'highpass',2600,5200,.8,.07)},
  page(){hiss(0,.28,'bandpass',900,3600,1.1,.2);hiss(.18,.12,'bandpass',2600,1200,1.2,.13)},
  ding(){bell(1318,0,1.2,.2)},bell(){bell(988,0,1.7,.17);bell(1480,.09,1.3,.1)},
  creak(){tone('sawtooth',96,128,0,.5,.03);tone('sawtooth',143,109,.16,.45,.022);hiss(0,.5,'bandpass',420,620,6,.1)},knock(){[0,.24].forEach(a=>{tone('sine',210,120,a,.12,.5);tone('square',760,640,a,.05,.05);hiss(a,.04,'bandpass',1500,900,1.5,.3)})},
  mor(){[0,.52].forEach(a=>{const t=ac.currentTime+a,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(930,t+.16);o.frequency.linearRampToValueAtTime(600,t+.42);f.type='bandpass';f.frequency.value=1500;f.Q.value=1.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+.48)})},
  zip(){tone('triangle',1500,320,0,.2,.16);hiss(0,.16,'bandpass',3400,900,2,.2)},boo(){tone('triangle',280,190,0,.24,.18);tone('triangle',230,150,.16,.3,.16)},
  flute(){[[587,0,.14],[659,.12,.14],[784,.24,.2],[988,.42,.55]].forEach(([f,a,l])=>{tone('sine',f,f,a,l,.17);tone('triangle',f*2,f*2,a,l*.8,.03)})},
  boom(){tone('sine',120,38,0,.7,.55);hiss(0,.6,'lowpass',1600,160,.6,.4);for(let i=0;i<10;i++)hiss(.25+Math.random()*.7,.04,'highpass',3000,5000,1,.09)},lift(){hiss(0,.6,'bandpass',500,2600,3,.12);tone('sine',480,1500,0,.6,.05)}
};
const sfx=(n,...a)=>{if(audio())try{SFX[n](...a)}catch(e){}};
const quiet=(n,...a)=>{if(ac&&sound&&ac.state==='running')try{SFX[n](...a)}catch(e){}};   /* only when sound is already unlocked */
const sb=$$('.snd');const setSound=v=>{sound=v;sb.forEach(b=>b.setAttribute('aria-pressed',v));put(LS,'mh-sound',v?null:'off');if(master)master.gain.value=v?.75:0;if(!v)document.dispatchEvent(new Event('mute'))};setSound(sound);sb.forEach(b=>b.addEventListener('click',()=>{setSound(!sound);sfx('ding')}));

/* ------------------------------------------------ the frame loop: only what is on screen runs */
const jobs=[],always=[];
function onScreen(e,fn,o={}){const j={e,fn,on:false,...o};jobs.push(j);new IntersectionObserver(es=>{for(const x of es){j.on=x.isIntersecting;if(j.on&&j.enter)j.enter();if(!j.on&&j.leave)j.leave()}},{rootMargin:o.margin||'40px'}).observe(e);return j}
let last=0,sv=0,sy0=scrollY;function frame(ms){const t=ms/1000,dt=Math.min(.05,t-last||.016);last=t;lenis&&lenis.raf(ms);const y=scrollY;sv=lerp(sv,(y-sy0)/dt,.25);sy0=y;for(const j of jobs)if(j.on)safe('job',()=>j.fn(t,dt));for(const f of always)safe('always',()=>f(t,dt));requestAnimationFrame(frame)}
const near=(e,fn,m='700px')=>{const o=new IntersectionObserver(x=>{if(x[0].isIntersecting){o.disconnect();fn()}},{rootMargin:m});o.observe(e)};

/* where the visitor is looking */
const eye={x:innerWidth/2,y:innerHeight*.4,t:-9};['pointermove','pointerdown'].forEach(k=>addEventListener(k,e=>{eye.x=e.clientX;eye.y=e.clientY;eye.t=performance.now()/1000},{passive:true}));

/* marigold petals thrown from a point */
function petals(host,x,y,n=16,o={}){if(!motion)return;const cs=o.c||['#F59B1C','#FFC23C','#D6336C','#C9202C','#FFE08A'];for(let i=0;i<n;i++){const p=el('i','petal');p.style.cssText=`left:${x}px;top:${y}px;background:${pick(cs)}`;host.append(p);const a=rnd(-Math.PI,0),v=rnd(60,o.v||190),dx=Math.cos(a)*v,dy=Math.sin(a)*v;p.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${rnd(-300,300)}deg) scale(1)`,opacity:1,offset:.35,easing:'ease-in'},{transform:`translate(${dx*1.5}px,${dy+rnd(150,300)}px) rotate(${rnd(-900,900)}deg) scale(.8)`,opacity:0}],{duration:rnd(1100,1900),easing:'cubic-bezier(.1,.8,.3,1)',fill:'forwards'}).onfinish=()=>p.remove()}}

/* ------------------------------------------------ the hosts: two string puppets
   Every joint is a point with weight, strings are ropes that can only pull, skirts are cloth ribs that lag behind.
   They hang from the border at the top of the page and walk to a new place for every act. */
const Kath=(()=>{
  const cv=$('#kp'),cx=cv.getContext('2d'),layer=$('.kp-l'),J=DATA.puppets,sheet=pic('puppets');let lite=false,slow=0,W=1,Hh=1,q=1,ready=false,paused=false,wind=0;
  const G={raja:{lh:276,lt:172,sh:[62,38],arm:[60,56],w0:58,skirt:228,fan:22,ribs:9,hem:'#C8202B',eye:[[94,199],[166,199]],col:['#FFF6DE','#F7E7BE'],trim:'#C8202B',brow:8,mooch:[130,250],
      sleeve(c,p,s){limb(c,p,[30,24,19],s,'#15738A','#4A1512');cuff(c,p,s,'#E3B341',.80,.97)}},
    rani:{lh:266,lt:160,sh:[56,36],arm:[56,54],w0:50,skirt:236,fan:33,ribs:10,hem:'#E3B341',eye:[[106,200],[174,200]],col:['#C8202B','#F2A62B','#1E8A5B','#D3286A','#F2A62B','#C8202B','#1E8A5B','#D3286A','#F2A62B'],trim:'#F3CE62',brow:5,
      sleeve(c,p,s){limb(c,p,[25,19,15],s,'#E2A66C','#4A1512');limb(c,p,[28,25,24],s,'#1E8A5B','#4A1512',.46);cuff(c,p,s,'#F3CE62',.40,.47);for(let i=0;i<6;i++)cuff(c,p,s,['#D0142B','#FBE38A','#F6F0E2','#D0142B','#FBE38A','#1E8A5B'][i],.70+i*.045,.70+i*.045+.034)}}};
  /* sleeves: a bent tube from shoulder to wrist */
  const bez=(p,u)=>{const a=1-u;return[a*a*p[0]+2*a*u*p[2]+u*u*p[4],a*a*p[1]+2*a*u*p[3]+u*u*p[5]]},nrm=(p,u)=>{const x=2*(1-u)*(p[2]-p[0])+2*u*(p[4]-p[2]),y=2*(1-u)*(p[3]-p[1])+2*u*(p[5]-p[3]),l=Math.hypot(x,y)||1;return[-y/l,x/l]};
  function tube(c,p,u0,u1,w){const n=8,L=[],R=[];for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n),b=bez(p,u),m=nrm(p,u),r=w(u);L.push([b[0]+m[0]*r,b[1]+m[1]*r]);R.unshift([b[0]-m[0]*r,b[1]-m[1]*r])}c.beginPath();L.concat(R).forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath()}
  function limb(c,p,w,s,f,o,to=1){const r=u=>(u<.5?lerp(w[0],w[1],u*2):lerp(w[1],w[2],u*2-1))*s*.72;tube(c,p,0,to,r);c.fillStyle=f;c.fill();c.lineWidth=2.6*s;c.strokeStyle=o;c.stroke();tube(c,p,0,to,u=>r(u));c.save();c.clip();tube(c,p,0,to,u=>r(u)*.42);c.translate(-5*s,-3*s);c.fillStyle='#ffffff2e';c.fill();c.restore();p.r=r}
  function cuff(c,p,s,f,a,b){tube(c,p,a,b,u=>p.r(u)*1.1);c.fillStyle=f;c.fill();c.lineWidth=1.5*s;c.strokeStyle='#4A1512';c.stroke()}
  class P{
    constructor(id,x){Object.assign(this,G[id],{id,S:.5,x,tx:x,y:-900,ty:-900,phi:0,spinV:0,pose:0,poseT:0,arms:[.12,.12],armT:[.12,.12],lift:[0,0,0],drag:null,mood:'idle',beat:0,blink:rnd(1,3),bv:0,brow:0,browT:0,look:[0,0],swing:[{a:0,v:0},{a:0,v:0},{a:0,v:0}],out:true});
      this.p={};['H','N','W','E0','A0','E1','A1'].forEach(k=>this.p[k]={x:0,y:0,px:0,py:0});this.r=[];for(let i=0;i<this.ribs;i++)this.r.push([1,2,3].map(()=>({x:0,y:0,px:0,py:0})));this.flare=0;this.k=this.o=this.vo=this.join=0;this.O=1;this.cur=this.want=null;this.place()}
    place(){const s=this.S,p=this.p,x=this.x,y=this.y,set=(k,a,b)=>{p[k].x=p[k].px=a;p[k].y=p[k].py=b};set('H',x,y);set('N',x,y+this.lh*s);set('W',x,y+(this.lh+this.lt)*s);[0,1].forEach(i=>{const d=i?1:-1;set('E'+i,x+d*(this.sh[0]+14)*s,y+(this.lh+this.sh[1]+this.arm[0])*s);set('A'+i,x+d*(this.sh[0]+20)*s,y+(this.lh+this.sh[1]+this.arm[0]+this.arm[1])*s)});this.r.forEach((r,i)=>r.forEach((n,j)=>{n.x=n.px=x+(i/(this.ribs-1)-.5)*120*s;n.y=n.py=p.W.y+(j+1)/3*this.skirt*s}))}
    size(s){if(Math.abs(s-this.S)<.002)return;const k=s/this.S,H=this.p.H,f=n=>{n.x=H.x+(n.x-H.x)*k;n.y=H.y+(n.y-H.y)*k;n.px=H.x+(n.px-H.x)*k;n.py=H.y+(n.py-H.y)*k};Object.values(this.p).forEach(f);this.r.flat().forEach(f);this.S=s}
    axis(a,b){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
    sho(i){const p=this.p,[ux,uy]=this.axis(p.N,p.W),s=this.S,d=(i?1:-1)*this.sh[0]*s*lerp(1,.55,Math.abs(Math.sin(this.phi)));return[p.N.x+uy*d+ux*this.sh[1]*s,p.N.y-ux*d+uy*this.sh[1]*s]}
    step(h,t){const s=this.S,p=this.p,g=(1500+1500*s)*h*h,D=.9935,move=(n,d=D)=>{let vx=n.x-n.px,vy=n.y-n.py;const sp=Math.hypot(vx,vy);d-=Math.min(.045,Math.max(0,sp-3*s)*.0042);vx*=d;vy*=d;n.px=n.x;n.py=n.y;n.x+=vx+wind*h*h*s*30;n.y+=vy+g};
      for(const k in p)move(p[k],k[0]==='A'||k[0]==='E'?.985:D);
      /* where the strings are held */
      const L=this.lift,b=this.bob||0,hx=this.x,hy=this.y+b+L[0],top=Math.min(-60,hy-240),A=[0,1].map(i=>{const d=i?1:-1,a=this.arms[i];return[hx+d*lerp(54+a*46,this.id==='raja'?11:8,this.join)*s+(this.pull&&this.pull.k===i+1?this.pull.dx*.5:0),hy+(this.lh+this.sh[1]+(this.arm[0]+this.arm[1])*(1-2.05*a))*s+L[i+1]]});this.an=[[hx+(this.pull&&this.pull.k===0?this.pull.dx*.5:0),hy],A[0],A[1]];
      for(let it=0;it<9;it++){const link=(a,b,l,wa,wb)=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-l)/d;a.x+=dx*f*wa;a.y+=dy*f*wa;b.x-=dx*f*wb;b.y-=dy*f*wb};
        /* rope to the head: pulls only */
        const a0=this.an[0],dx=p.H.x-a0[0],dy=p.H.y-(top-0),R=Math.max(20,a0[1]-top),d=Math.hypot(dx,dy);if(d>R){p.H.x-=dx*(d-R)/d;p.H.y-=dy*(d-R)/d}
        link(p.H,p.N,this.lh*s,.35,.65);link(p.N,p.W,this.lt*s,.35,.65);
        for(let i=0;i<2;i++){const S=this.sho(i),E=p['E'+i],H=p['A'+i];let x=E.x-S[0],y=E.y-S[1],l=Math.hypot(x,y)||1,m=this.arm[0]*s;E.x=S[0]+x/l*m;E.y=S[1]+y/l*m;link(E,H,this.arm[1]*s,.4,.6);const a=this.an[i+1],r=Math.max(20,a[1]-top),X=H.x-a[0],Y=H.y-top,q_=Math.hypot(X,Y);if(q_>r){H.x-=X*(q_-r)/q_;H.y-=Y*(q_-r)/q_}}
        if(this.join>.02)for(let i=0;i<2;i++){const n=p['A'+i],[jx,jy]=this.axis(p.N,p.W),d=(i?1:-1)*13*s,tx=p.N.x+jy*d+jx*108*s,ty=p.N.y-jx*d+jy*108*s;n.x+=(tx-n.x)*.3*this.join;n.y+=(ty-n.y)*.3*this.join;p['E'+i].y+=.5*s*this.join}
        const dr=this.drag;if(dr){const n=p[dr.k];n.x+=(dr.x-n.x)*.5;n.y+=(dr.y-n.y)*.5}}
      /* necks don't fold, elbows prefer to hang outwards */
      const[ux,uy]=this.axis(p.N,p.W);{const dx=p.W.x-p.H.x,dy=p.W.y-p.H.y,d=Math.hypot(dx,dy)||1,l=(this.lh+this.lt)*s;if(d<l){const f=(d-l)/d*.16;p.H.x+=dx*f;p.H.y+=dy*f;p.W.x-=dx*f;p.W.y-=dy*f}}[0,1].forEach(i=>{p['E'+i].x+=(i?1:-1)*.16*s});
      /* skirt */
      const an=Math.atan2(-ux,uy),fl=this.flare,fm=(this.fan+fl*46)*Math.PI/180;
      this.r.forEach((r,i)=>{const u=i/(this.ribs-1)*2-1,ax=p.W.x+uy*u*this.w0*s,ay=p.W.y-ux*u*this.w0*s,a=an*.75+u*fm;r.forEach((n,j)=>{const l=this.skirt*s*(j+1)/3*(1-fl*.18),tx=ax-Math.sin(a)*-1*l,ty=ay+Math.cos(a)*l;move(n,.965);const k=[.16,.075,.05][j];n.x+=(tx-n.x)*k;n.y+=(ty-n.y)*k-g*.3})})}
    update(t,dt){/* walking, turning, moods */
      /* lowered gently (never faster than they can fall), pulled up quickly */
      const len=(this.lh+this.lt+this.skirt+150)*this.S+60;
      if(this.cur!==this.want){if(this.cur){this.vo=Math.min(this.vo+4200*dt,2600);this.o+=this.vo*dt;if(this.o>this.cur.y+len)this.cur=null}
        if(!this.cur&&this.want){const c=this.cur=this.want;this.x=c.x;this.S=c.s;this.o=c.y+(this.lh+this.lt+this.skirt+150)*c.s+60;this.O=this.o;this.vo=0;this.y=c.y-this.o;this.mood=c.mood;this.place();this.nudge(rnd(-.8,.8),0);this.said=false}}
      else if(this.cur&&this.o>0){const v=clamp(this.o*4.4,0,1250),a=1500*dt;this.vo+=clamp(-v-this.vo,-a,a*3);this.o=Math.max(0,this.o+this.vo*dt);if(this.o<.4){this.o=0;this.vo=0}}
      this.k=this.cur?1-clamp(this.o/Math.max(1,this.O)):0;
      if(this.cur){const c=this.cur;this.size(c.s);this.x=c.x+Math.sin(t*1.05+(this.id==='raja'?0:2.4))*8*c.s;this.y=c.y-this.o;this.sayLeft=c.left;this.sayY=narrow()?c.sym:c.sy;this.mood=this.force||c.mood;if(!this.said&&this.k>.9){this.said=true;const n=performance.now();if(c.say&&n-(c.t||-1e9)>16000){c.t=n;const v=c.say[(c.n=(c.n||0)+1)-1]||c.say[c.say.length-1];say(this.id,v,Math.max(2600,v.length*72))}}}
      const s=this.S,m=this.mood,bt=this.beat;let b=0,a=[.10+.03*Math.sin(t*1.3+this.x),.10+.03*Math.sin(t*1.1+2)];
      if(m==='dance'){const f=Math.abs(Math.sin(bt*Math.PI)),k=Math.floor(bt)%4;b=-f*30*s;a=k%2?[.62+.2*f,.16+.1*f]:[.16+.1*f,.62+.2*f];if(this.id==='rani')a=k<2?[.72,.60+.2*f]:[.35+.2*f,.80];this.flareT=.18+.25*f;if(Math.floor(bt)%8===7&&!this.spinV)this.spin(1)}else{b=Math.sin(t*1.7+this.x*.01)*3*s;this.flareT=0}
      if(m==='wave')a[1]=.78+.14*Math.sin(t*9);this.join+=((m==='namaste'?1:0)-this.join)*Math.min(1,dt*5);if(m==='namaste')a=[.33,.33];if(m==='hold')a=[.12,.46+.02*Math.sin(t*2)];if(m==='point')a[this.id==='raja'?1:0]=.72;if(m==='both')a=[.8+.05*Math.sin(t*6),.8+.05*Math.sin(t*6+1)];
      this.bob=b;this.arms=this.arms.map((v,i)=>v+(a[i]-v)*Math.min(1,dt*7));
      if(!this.pull)for(let i=0;i<3;i++)this.lift[i]+=(0-this.lift[i])*Math.min(1,dt*7);
      this.phi+=this.spinV*dt;if(this.spinV){const left=this.spinTo-this.phi;if(left<=0){this.phi=0;this.spinV=0}else this.spinV=clamp(left*3.4,4,17)}
      this.flare+=((this.spinV?1:this.flareT||0)-this.flare)*Math.min(1,dt*(this.spinV?9:2.4));
      const H=this.p.H,N=this.p.N,vx=(N.x-N.px)*120;this.swing.forEach((w,i)=>{w.v+=(-w.a*[60,60,90][i]-w.v*3.2-vx*.030*(i===2?1.4:1)/Math.max(s,.3))*dt;w.a=clamp(w.a+w.v*dt,-1.1,1.1)});
      if(t>this.blink+.15)this.blink=t+rnd(1.6,4.6);this.bv=t<this.blink?0:Math.sin(clamp((t-this.blink)/.15)*Math.PI);this.brow+=(this.browT-this.brow)*Math.min(1,dt*12);
      const live=t-eye.t<3&&!coarse;let gx=Math.sin(t*.7+this.x)*.6,gy=Math.sin(t*.9)*.3;if(this.gaze){gx=this.gaze[0];gy=this.gaze[1]}else if(live){const dx=eye.x-N.x,dy=eye.y-(H.y+200*s),l=Math.hypot(dx,dy)||1,f=l/(l+90);gx=dx/l*f;gy=dy/l*f}this.look[0]+=(gx-this.look[0])*Math.min(1,dt*10);this.look[1]+=(gy-this.look[1])*Math.min(1,dt*10)}
    spin(n=2){this.phi=0;this.spinTo=n*Math.PI*2;this.spinV=15}
    nudge(x,y){for(const k in this.p){this.p[k].px-=x*(k==='H'?.4:1);this.p[k].py-=y*(k==='H'?.4:1)}}
    part(k,x,y,a,sx=1,sy=1){const c=this.im[k],s=1/this.ik;if(!c)return;cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(s*sx,s*sy);cx.drawImage(c.cv,-c.jx,-c.jy);cx.restore()}
    bake(){const z=Math.min(J.k,this.S*q*1.02),k=z/J.k;if(this.im&&Math.abs(this.z-z)<z*.16)return;this.z=z;this.ik=z/this.S;this.im={};for(const n in J.parts){if(!n.startsWith(this.id))continue;const[x,y,w,h,jx,jy]=J.parts[n],c=el('canvas');c.width=Math.max(1,Math.ceil(w*k));c.height=Math.max(1,Math.ceil(h*k));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(sheet,x,y,w,h,0,0,w*k,h*k);this.im[n.slice(this.id.length+1)]={cv:c,jx:jx*k,jy:jy*k}}}
    box(){const p=this.p,s=this.S,X=this.r.flatMap(r=>[r[2].x]),Y=this.r.map(r=>r[2].y);return[Math.min(p.H.x,p.W.x,p.A0.x,p.A1.x,this.x,...X)-190*s-30,-4,Math.max(p.H.x,p.W.x,p.A0.x,p.A1.x,this.x,...X)+190*s+30,Math.max(p.W.y+(this.skirt+60)*s,...Y,p.A0.y,p.A1.y)+40]}
    draw(t){const p=this.p,s=this.S;this.bake();this.ik=this.z/this.S;const[ux,uy]=this.axis(p.N,p.W),an=Math.atan2(-ux,uy),[hx,hy]=this.axis(p.H,p.N),ha=Math.atan2(-hx,hy),cs=Math.cos(this.phi),fx=Math.abs(cs)<.12?(cs<0?-.12:.12):cs;
      /* strings */
      const str=(x0,x1,y1,w)=>{cx.beginPath();cx.moveTo(x0,-6);const sl=clamp((this.slack||0),0,30);cx.quadraticCurveTo((x0+x1)/2+sl,y1*.5,x1,y1);cx.lineWidth=w;cx.strokeStyle='#5A3A1A';cx.stroke();cx.lineWidth=w*.45;cx.strokeStyle='#F3DFA6';cx.stroke()};
      str(lerp(this.an[0][0],p.H.x,.5),p.H.x+(this.id==='raja'?0:0),p.H.y+14*s,2.4);
      /* skirt */
      const R=this.r,n=R.length,att=i=>{const u=i/(n-1)*2-1;return[p.W.x+uy*u*this.w0*s*lerp(1,.7,Math.abs(Math.sin(this.phi))),p.W.y-ux*u*this.w0*s-8*s]},at=(i,f)=>{const a=att(i),r=R[i],q3=f*3;if(q3<=1)return[lerp(a[0],r[0].x,q3),lerp(a[1],r[0].y,q3)];const j=Math.min(2,Math.floor(q3)),u=q3-j,m=r[j-1],e=r[Math.min(2,j)];return[lerp(m.x,e.x,u),lerp(m.y,e.y,u)]};
      const off=Math.floor(this.phi/Math.PI*3);
      for(let i=0;i<n-1;i++){const a=att(i),b=att(i+1),A=R[i],B=R[i+1],e0=A[2],e1=B[2],mx=(e0.x+e1.x)/2+ux*13*s,my=(e0.y+e1.y)/2+uy*13*s;cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(A[0].x,A[0].y,(A[0].x+A[1].x)/2,(A[0].y+A[1].y)/2);cx.quadraticCurveTo(A[1].x,A[1].y,e0.x,e0.y);cx.quadraticCurveTo(mx,my,e1.x,e1.y);cx.quadraticCurveTo(B[1].x,B[1].y,(B[0].x+B[1].x)/2,(B[0].y+B[1].y)/2);cx.quadraticCurveTo(B[0].x,B[0].y,b[0],b[1]);cx.closePath();cx.fillStyle=this.col[((i+off)%this.col.length+this.col.length)%this.col.length];cx.fill();const sh=(i/(n-2)-.36);cx.fillStyle=sh>0?`rgba(60,12,20,${(sh*.42).toFixed(3)})`:`rgba(255,250,220,${(-sh*.30).toFixed(3)})`;cx.fill()}
      const band=(f0,f1,c)=>{cx.beginPath();for(let i=0;i<n;i++){const a=at(i,f0);i?cx.lineTo(a[0],a[1]):cx.moveTo(a[0],a[1])}for(let i=n-1;i>=0;i--){const a=at(i,f1);if(i<n-1){const b=at(i+1,f1);cx.quadraticCurveTo((a[0]+b[0])/2+ux*(f1>.95?13:7)*s,(a[1]+b[1])/2+uy*(f1>.95?13:7)*s,a[0],a[1])}else cx.lineTo(a[0],a[1])}cx.closePath();cx.fillStyle=c;cx.fill()};
      if(this.id==='raja'){band(.70,.745,'#C8202B');band(.80,1,'#C8202B');band(.845,.955,'#E3B341');band(.88,.92,'#8A1725')}else{band(.66,.69,'#F3CE62');band(.79,1,'#F3CE62');band(.83,.93,'#8A1725');band(.865,.895,'#F6F0E2')}
      cx.fillStyle=this.id==='raja'?'#C8202B':'#FFF3C8';for(let i=0;i<n-1;i++)for(const f of[.26,.44,.60]){const a=at(i,f),b=at(i+1,f),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=(this.id==='raja'?3.3:3)*s;cx.beginPath();cx.moveTo(x,y-r*1.7);cx.lineTo(x+r,y);cx.lineTo(x,y+r*1.700);cx.lineTo(x-r,y);cx.fill()}
      cx.lineWidth=1.7*s;cx.strokeStyle='#4A151266';for(let i=1;i<n-1;i++){const a=att(i),A=R[i];cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(A[1].x,A[1].y,A[2].x,A[2].y);cx.stroke()}
      cx.lineWidth=3*s;cx.strokeStyle='#4A1512';cx.beginPath();{const a=att(0),A=R[0],Z=R[n-1],z=att(n-1);cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(A[1].x,A[1].y,A[2].x,A[2].y);for(let i=0;i<n-1;i++)cx.quadraticCurveTo((R[i][2].x+R[i+1][2].x)/2+ux*13*s,(R[i][2].y+R[i+1][2].y)/2+uy*13*s,R[i+1][2].x,R[i+1][2].y);cx.quadraticCurveTo(Z[1].x,Z[1].y,z[0],z[1])}cx.stroke();
      /* head, then body over the neck */
      this.head(ha,fx,t);this.part('torso',p.N.x,p.N.y,an,fx);
      /* arms */
      for(let i=0;i<2;i++){const S=this.sho(i),E=p['E'+i],A=p['A'+i],q2=[S[0],S[1],E.x*1.0,E.y*1.0,A.x,A.y];this.sleeve(cx,q2,s);let ang=Math.atan2(A.y-E.y,A.x-E.x)-Math.PI/2;if(this.join>.03){let up=an+Math.PI+(i?-.1:.1)-ang;up=((up+Math.PI)%TAU+TAU)%TAU-Math.PI;ang+=up*this.join}if(this.prop&&i===this.propHand)this.prop(cx,A.x,A.y,ang,s,0);this.part('hand',A.x,A.y,ang,i?-1:1);if(this.prop&&i===this.propHand)this.prop(cx,A.x,A.y,ang,s,1);str(lerp(this.an[i+1][0],A.x,.4),A.x,A.y+12*s,1.7)}
      /* wooden beads on the strings: something to pull */
      this.beads=[[0,p.H.x,p.H.y+14*s,lerp(this.an[0][0],p.H.x,.5)],[1,p.A0.x,p.A0.y+12*s,lerp(this.an[1][0],p.A0.x,.4)],[2,p.A1.x,p.A1.y+12*s,lerp(this.an[2][0],p.A1.x,.4)]].map(([k,x1,y1,x0])=>{const Y=Math.min(this.beadY||150,y1-46*s),u=clamp((Y+6)/(y1+6)),x=lerp(x0,x1,u);return[k,x,Y]});
      for(const[k,x,y]of this.beads){if(y<20)continue;const r=(this.hot===k?8:6.2)*Math.max(.72,Math.min(1.1,s*2));cx.beginPath();cx.ellipse(x,y,r*.86,r*1.15,0,0,TAU);cx.fillStyle=k?'#E3B341':'#C8202B';cx.fill();cx.lineWidth=1.8;cx.strokeStyle='#4A1512';cx.stroke();cx.beginPath();cx.ellipse(x-r*.25,y-r*.4,r*.22,r*.34,.4,0,TAU);cx.fillStyle='#ffffffb0';cx.fill()}}
    head(a,fx,t){const p=this.p,s=this.S,N=p.N,talk=this.talkT>t?Math.sin(t*23):0;this.part('head',N.x,N.y,a,fx);const jy=J.parts[this.id+'-head'][5]/J.k,jx=J.parts[this.id+'-head'][4]/J.k,oy=this.id==='raja'?-52:10;if(Math.cos(this.phi)<-.08){/* seen from behind: hair or veil, never an empty face */
        cx.save();cx.translate(N.x,N.y);cx.rotate(a);cx.scale(s*fx,s);cx.translate(-jx,-jy-oy);const R_=this.id==='raja';cx.beginPath();if(R_){cx.moveTo(62,150);cx.bezierCurveTo(56,214,74,262,130,268);cx.bezierCurveTo(186,262,204,214,198,150);cx.closePath();cx.fillStyle='#2A1712'}else{cx.moveTo(140,78);cx.bezierCurveTo(68,96,60,240,84,322);cx.quadraticCurveTo(140,338,196,322);cx.bezierCurveTo(220,240,212,96,140,78);cx.closePath();cx.fillStyle='#D92A68'}cx.fill();cx.lineWidth=3;cx.strokeStyle='#4A1512';cx.stroke();
        if(R_){cx.beginPath();cx.moveTo(130,262);cx.quadraticCurveTo(114,296,120,330);cx.lineTo(146,330);cx.quadraticCurveTo(148,292,130,262);cx.fillStyle='#E8811F';cx.fill();cx.stroke()}else{cx.fillStyle='#FFF6D8';for(let i=0;i<5;i++)for(let j=0;j<11;j++){const X=92+i*24+(j%2)*12,Y=112+j*19;if(X<196){cx.beginPath();cx.arc(X,Y,2.6,0,TAU);cx.fill()}}}cx.restore();return}
      cx.save();cx.translate(N.x,N.y);cx.rotate(a);cx.scale(s*fx,s);cx.translate(-jx,-jy-oy);const ink='#1E0F0C';
      this.eye.forEach(([x,y],i)=>{const b=this.bv,o=[[-24,1],[-14,-19],[10,-21],[23,-1]].map(v=>[v[0]*(i?-1:1),v[1]]);const alm=()=>{const d=i?-1:1;cx.beginPath();cx.moveTo(x-24*d,y+1);cx.bezierCurveTo(x-14*d,y-19,x+10*d,y-21,x+23*d,y-1);cx.bezierCurveTo(x+10*d,y+14,x-12*d,y+15,x-24*d,y+1);cx.closePath()};
        cx.save();alm();cx.clip();cx.fillStyle='#FFFDF4';cx.fillRect(x-30,y-26,60,50);const px=x+this.look[0]*10,py=y-2+this.look[1]*5;cx.beginPath();cx.arc(px,py,11.500,0,TAU);cx.fillStyle='#5B2B12';cx.fill();cx.beginPath();cx.arc(px,py,7.600,0,TAU);cx.fillStyle=ink;cx.fill();cx.beginPath();cx.arc(px+3.4,py-4,2.900,0,TAU);cx.fillStyle='#fff';cx.fill();if(b>.02){cx.fillStyle=this.id==='raja'?'#D99558':'#E8AE74';cx.fillRect(x-30,y-26,60,24+b*20)}cx.restore();
        alm();cx.lineWidth=3.6;cx.strokeStyle=ink;cx.lineJoin='round';cx.stroke();const d=i?-1:1;cx.beginPath();cx.moveTo(x-24*d,y+1);cx.quadraticCurveTo(x-32*d,y-2,x-37*d,y-9);cx.lineWidth=3.8;cx.lineCap='round';cx.stroke();if(b>.4){cx.beginPath();cx.moveTo(x-23*d,y+1);cx.quadraticCurveTo(x,y+11,x+22*d,y);cx.stroke()}
        const br=this.brow*8+(this.talkT>t?Math.sin(t*6)*2:0);cx.beginPath();cx.moveTo(x-28*d,y-26-br);cx.quadraticCurveTo(x-4*d,y-44-br*1.3,x+24*d,y-27-br*.6);cx.lineWidth=this.brow_||(this.id==='raja'?8:4.600);cx.stroke()});
      cx.restore();
      const at=(x,y)=>{const X=(x-jx)*s*fx,Y=(y-jy-oy)*s,c=Math.cos(a),n=Math.sin(a);return[N.x+X*c-Y*n,N.y+X*n+Y*c]};
      if(this.id==='raja'){const m=at(130,251);this.part('mooch',m[0],m[1],a+this.swing[2].a*.25+talk*.05,fx*(1+(this.twirl||0)*.12),1+talk*.12+(this.twirl||0)*.3)}else{const l=at(76,226),r=at(204,226),n=at(159,231);this.part('jhumka',l[0],l[1],a*.2+this.swing[0].a);this.part('jhumka',r[0],r[1],a*.2+this.swing[1].a);this.part('nath',n[0],n[1],a*.3+this.swing[2].a*.8,fx*.84,.84)}}
  }
  const A={raja:new P('raja',300),rani:new P('rani',900)},L=[A.raja,A.rani];
  function fit(){W=innerWidth;Hh=innerHeight;q=Math.min(DPR(),lite?1.25:2);cv.width=W*q;cv.height=Hh*q;L.forEach(p=>{p.im=null})}
  let acc=0,old=[];cv.addEventListener('contextrestored',()=>{L.forEach(p=>{p.im=null});dispatchEvent(new Event('kath:again'))});
  const spots=$$('.sp').map(e=>{const o={e,p:A[e.dataset.p],mood:e.dataset.mood||'idle',say:e.dataset.say?e.dataset.say.split('|'):null,left:e.dataset.left===undefined?undefined:e.dataset.left==='1',sy:+(e.dataset.sy||0),sym:+(e.dataset.sym||0),on:false,x:0,y:0,s:.5};new IntersectionObserver(x=>x.forEach(v=>o.on=v.isIntersecting),{rootMargin:'30% 0px'}).observe(e);return o});
  function scan(){for(const p of L){let b=null,bv=.34;for(const o of spots){if(o.p!==p||!o.on||o.off)continue;const r=o.e.getBoundingClientRect();if(r.height<40)continue;const v=(Math.min(Hh,r.bottom)-Math.max(0,r.top))/r.height+(o===p.cur?.12:0);o.x=r.left+r.width/2;o.y=r.top;o.s=r.height/(p.lh+p.lt+p.skirt);if(v>bv){bv=v;b=o}}p.want=b;p.beadY=narrow()?88:150}}
  function tick(t,dt){if(!ready||paused)return;if(!lite&&t>4){slow=lerp(slow,dt>.026?1:0,.02);if(slow>.6){lite=true;fit()}}scan();acc=Math.min(acc+dt,.05);const h=1/120;L.forEach(p=>p.update(t,dt));wind*=Math.exp(-dt*5);while(acc>=h){L.forEach(p=>{if(p.cur)p.step(h,t)});acc-=h}
    cx.setTransform(q,0,0,q,0,0);old.forEach(b=>cx.clearRect(b[0],b[1],b[2]-b[0],b[3]-b[1]));old=[];L.forEach(p=>{if(!p.cur||p.k<=.01)return;const b=p.box();old.push(b);p.draw(t)});handles();speech()}
  /* taking hold of them */
  const hd=L.map(p=>{const e=el('button','grab');e.type='button';e.setAttribute('aria-label',p.id==='raja'?'Raja Swaad Singh, a string puppet. Press to make him dance.':'Rani Khanak, a string puppet. Press to make her twirl.');layer.append(e);let m=null;
    e.addEventListener('pointerdown',v=>{e.setPointerCapture(v.pointerId);const x=v.clientX,y=v.clientY,bd=(p.beads||[]).map(b=>[b[0],Math.hypot(b[1]-x,b[2]-y)]).sort((a,b)=>a[1]-b[1])[0];if(bd&&bd[1]<34){p.pull={k:bd[0],x,y,dx:0,l:[...p.lift]};m={x,y,t:performance.now(),pull:true};p.browT=1;return}const k=['H','N','W','A0','A1'].map(k=>[k,Math.hypot(p.p[k].x-x,p.p[k].y-y)]).sort((a,b)=>a[1]-b[1])[0][0];m={x,y,t:performance.now(),k,ox:p.p[k].x-x,oy:p.p[k].y-y}});
    e.addEventListener('pointermove',v=>{const x=v.clientX,y=v.clientY;if(!m){p.hot=(p.beads||[]).reduce((a,b)=>Math.hypot(b[1]-x,b[2]-y)<30?b[0]:a,-1);return}if(m.pull){const u=p.pull;u.dx=x-u.x;const d=y-u.y;if(u.k===0)p.lift[0]=-clamp(d,-60,260)*.9;else p.lift[u.k]=-clamp(d,-40,220)*1.05;m.far=Math.max(m.far||0,Math.hypot(u.dx,d));return}if(Math.hypot(x-m.x,y-m.y)>7&&!p.drag){p.drag={k:m.k,x,y};p.browT=1}if(p.drag){const q=300*p.S+120,dx=x+m.ox-p.x,dy=y+m.oy-(p.y+320*p.S),l=Math.hypot(dx,dy)||1,f=Math.min(1,q/l);p.drag.x=p.x+dx*f;p.drag.y=p.y+320*p.S+dy*f}});
    const up=()=>{if(!m)return;dispatchEvent(new Event('kath:pull'));const quick=performance.now()-m.t<260;if(p.pull){const f=m.far||0;p.pull=null;quiet('ghungroo',.5);if(f<8)trick(p);else if(f>40)oh(p)}else if(p.drag){p.drag=null;oh(p);sfx('ghungroo')}else if(quick)trick(p);p.browT=0;m=null};['pointerup','pointercancel'].forEach(k=>e.addEventListener(k,up));e.addEventListener('keydown',v=>{if(v.key==='Enter'||v.key===' '){v.preventDefault();trick(p)}});return e});
  function handles(){L.forEach((p,i)=>{const e=hd[i],s=p.S,vis=!!p.cur&&p.cur===p.want&&p.k>.6;if(!vis){if(!e.hidden)e.hidden=true;return}e.hidden=false;const x=Math.min(p.p.H.x,p.p.W.x)-92*s,w=184*s+Math.abs(p.p.H.x-p.p.W.x),y=Math.min((p.beadY||150)-30,p.p.H.y);e.style.transform=`translate(${x.toFixed(0)}px,${Math.max(0,y).toFixed(0)}px)`;e.style.width=w.toFixed(0)+'px';e.style.height=(p.p.W.y+p.skirt*s*.96-Math.max(0,y)).toFixed(0)+'px'})}
  const OH={raja:['Arre arre arre!','Moochh sambhal ke!','Chakkar aa gaya!','Pagdi gir jayegi!'],rani:['Ek aur baar!','Uff, meri chunni!','Phir se, phir se!','Haaye, kitna maza!']},TR={raja:['Raja bhi naachta hai!','Dekha? Ghoom gaye.','Taali toh banti hai.'],rani:['Ghoomar ghoomar!','Main nahi thakti.','Payal suno, payal!']};let lo=0;
  const oh=p=>{if(performance.now()-lo<900)return;lo=performance.now();say(p.id,pick(OH[p.id]),1500)};
  function trick(p){sfx('ghungroo');p.spin(p.id==='rani'?3:2);p.twirl=1;setTimeout(()=>p.twirl=0,500);p.nudge(rnd(-2,2),-5);if(performance.now()-lo>600){lo=performance.now();say(p.id,pick(TR[p.id]),1700)}}
  /* what they say */
  const sp=L.map(p=>{const e=el('div','kp-say '+p.id,'<p></p>'+TAILSVG);layer.append(e);return{e,p:$('p',e),until:0}});
  function say(id,text,ms=2600){const i=id==='raja'?0:1,s=sp[i];if(!text){s.until=0;return}s.p.textContent=text;s.until=performance.now()+ms;s.e.classList.remove('on');void s.e.offsetWidth;s.e.classList.add('on');L[i].talkT=performance.now()/1000+Math.min(ms/1000,text.length*.06)}
  function speech(){const n=performance.now();sp.forEach((s,i)=>{const p=L[i];if(n>s.until||!p.cur||p.cur!==p.want||p.k<.6){if(s.until){s.until=0;s.e.classList.remove('on')}return}const w=s.e.offsetWidth,h=s.e.offsetHeight,hx=p.p.N.x,hy=p.p.H.y+40*p.S,left=p.sayLeft!==undefined?p.sayLeft:hx>W/2;let x=left?hx-96*p.S-w+16:hx+96*p.S-16,y=hy-h*.5+(p.sayY||0);x=clamp(x,8,W-w-8);y=clamp(y,narrow()?64:92,Hh-h-20);const nr=narrow();if(nr){x=clamp(p.p.W.x-w/2,8,W-w-8);y=p.p.W.y+p.skirt*p.S*.36}s.e.classList.toggle('u',nr);s.e.classList.toggle('l',left&&!nr);s.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`})}
  const go=()=>{fit();ready=true};sheet.complete&&sheet.naturalWidth?go():sheet.onload=go;let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(ready)fit()},100)});
  return{A,L,tick,say,trick,ready:()=>ready,wind(v){wind+=v},jolt(v){L.forEach(p=>{if(p.cur)p.nudge(rnd(-.2,.2)*Math.abs(v),v)})},set paused(v){paused=v;cv.style.visibility=layer.style.visibility=v?'hidden':''},
    spots,mood(id,m){A[id].force=m},beat(b){L.forEach(p=>p.beat=b)},
    /* a still picture of both, for visitors who prefer no motion */
    still(){if(!ready)return;scan();cx.setTransform(q,0,0,q,0,0);cx.clearRect(0,0,W,Hh);L.forEach(p=>{const c=p.want;p.cur=c;p.k=c?1:0;p.o=0;if(!c)return;p.x=c.x;p.y=c.y;p.S=c.s;p.mood=c.mood;p.join=c.mood==='namaste'?1:0;p.said=true;p.bob=0;p.arms=c.mood==='wave'?[.12,.8]:c.mood==='namaste'?[.33,.33]:c.mood==='point'?(p.id==='raja'?[.12,.72]:[.72,.12]):[.12,.12];p.place();for(let i=0;i<260;i++)p.step(1/120,0);p.bv=0;p.look=[0,0];p.draw(1)});handles()}}
})();
if(/[?&]dev/.test(location.search))window.KATH=Kath;

/* ------------------------------------------------ 1. the haveli behind its doors */
safe('hero',()=>{
  const h=$('.hero'),mor=$('.mor',h),tip=$('.tip',h);let mt=0;
  const strut=()=>{mor.classList.add('open');clearTimeout(mt);mt=setTimeout(()=>mor.classList.remove('open'),4200)};
  mor.addEventListener('click',()=>{sfx('mor');sfx('rustle');strut()});mor.addEventListener('pointerenter',()=>{if(!coarse){quiet('rustle');strut()}});
  addEventListener('kath:pull',()=>tip.classList.add('off'),{once:true});
  if(!motion)return;
  if(!H.classList.contains('seen'))document.addEventListener('pointerdown',()=>{},{once:true});
  /* letters on strings: they swing when something passes */
  const L=$$('.lt',h).map((e,i)=>({e,i,a:rnd(-6,6),v:0,d:-1.6,dv:0,x:0,y:0,go:0})),t0=performance.now()/1000+(H.classList.contains('seen')?.25:1.9);let px=eye.x,py=eye.y,meas=0;
  const measure=()=>{L.forEach(l=>{const o=l.e;l.x=o.offsetLeft+o.offsetWidth/2;l.y=o.offsetTop+o.offsetHeight/2;let q=o.offsetParent;while(q&&q!==document.body){l.x+=q.offsetLeft;l.y+=q.offsetTop;q=q.offsetParent}});const T=$('.ht',h),tr=T.getBoundingClientRect();const dx=tr.left-T.offsetLeft;L.forEach(l=>l.x+=dx)};
  if(document.fonts)document.fonts.ready.then(measure);addEventListener('resize',()=>{meas=0});
  /* a hand passing by: every letter close to its path gets a push */
  addEventListener('pointermove',e=>{const ax=px,ay=py+scrollY,bx=e.clientX-px,by=e.clientY-py,bl=bx*bx+by*by;px=e.clientX;py=e.clientY;if(bl<1||scrollY>innerHeight||!meas)return;for(const l of L){if(!l.go)continue;const u=clamp(((l.x-ax)*bx+(l.y-ay)*by)/bl),d2=(l.x-ax-bx*u)**2+(l.y-ay-by*u)**2;if(d2<30000)l.v+=clamp(bx/70,-1,1)*Math.exp(-d2/6000)*52}},{passive:true});
  /* doves on a loop through the sky */
  const D=$$('.dove',h).map((e,i)=>({e,a:$('.a',e),c:$('.c',e),t:-i*4.4-3,s:[1,.72,.55][i],y:[.36,.47,.30][i]}));
  let mx=0,lx=9,ly=9;const LY=[['.hv',-7,70,0],['.sun',0,140,0],['.mor',20,0,0],['.f-tree',-20,-40],['.f-tree2',24,-40],['.f-sprig',16,-40],['.f-chl',9,-40],['.f-chr',9,-40],['.f-ban',17,-40],['.f-urn',24,-40],['.f-bush',17,-40],['.f-bush2',34,-40]].map(([q,a,b])=>[$(q,h),a,b]).filter(l=>l[0]&&l[0].offsetWidth);
  onScreen(h,(t,dt)=>{const W=innerWidth,Hh=h.offsetHeight,live=t-eye.t<4;mx=coarse?0:lerp(mx,live?eye.x/W*2-1:0,.05);const sy=clamp(scrollY/Hh);if(Math.abs(mx-lx)>.001||Math.abs(sy-ly)>.0005){lx=mx;ly=sy;for(const[e,a,b]of LY)e.style.transform=`translate3d(${(mx*a).toFixed(2)}px,${(sy*b).toFixed(2)}px,0)`}
    if(!meas){meas=1;measure()}
    for(const l of L){if(t<t0+l.i*.075)continue;if(!l.go){l.go=1;l.v=rnd(-60,60);if(l.i%4===0)quiet('tak')}
      l.dv+=(-l.d*90-l.dv*9)*dt;l.d+=l.dv*dt;l.v+=(-l.a*34-l.v*1.500+(coarse?0:Math.sin(t*.9+l.i*.7)*5))*dt;if(l.set&&Math.abs(l.v)<.4&&Math.abs(l.a)<.12&&Math.abs(l.d)<.003&&Math.abs(l.dv)<.02)continue;l.set=true;l.a=clamp(l.a+l.v*dt,-26,26);l.e.style.transform=`translateY(${l.d.toFixed(3)}em) rotate(${l.a.toFixed(2)}deg)`}
    for(const d of D){d.t+=dt;if(d.t>13){d.t=-rnd(2,7);d.y=rnd(.28,.5)}const u=d.t/13;if(u<0){d.e.style.visibility='hidden';continue}d.e.style.visibility='';const x=lerp(W*.5-Hh*.62,W*.5+Hh*.62,u),y=Hh*(d.y+Math.sin(u*7)*.035-u*.06),f=Math.sin(d.t*9);d.e.style.transform=`translate3d(${x.toFixed(1)}px,${(y-f*5).toFixed(1)}px,0) scale(${d.s})`;d.a.style.transform=`perspective(300px) rotateX(${(f*46).toFixed(1)}deg)`;d.c.style.transform=`perspective(300px) rotateX(${(f*46).toFixed(1)}deg)`}
  });
  $$('.lt',h).forEach(e=>e.style.transform='translateY(-6em)');$$('.dove',h).forEach(e=>{$$('.a,.c',e).forEach(x=>x.style.transformOrigin='50% 58%')});
  setTimeout(strut,H.classList.contains('seen')?2200:4300);
});

/* ------------------------------------------------ 2. the pop-up storybook: scrolling turns the pages */
safe('book',()=>{
  const s=$('.kah');if(!motion)return;const sc=$('.bk-sc',s),bk=$('.bk',s),lv=$$('.lf[data-k]',s).sort((a,b)=>a.dataset.k-b.dataset.k).map(e=>({e,a:0,f:$$('.fc',e)})),sp=$$('.scn',s).map(e=>({e,r:0,v:0,k:$$('.pu',e)})),cap=$$('.kah-t li',s),T=[[.03,.15],[.31,.42],[.54,.65],[.77,.88]],SAY=['','Do bhai, bade sapne.','Aur phir... mahal!','Do ek saath!','Aur ab? Aapki baari.'];const mb=$$('.mala button',s),PG=[0,.22,.47,.70,.95];mb.forEach((b,i)=>b.addEventListener('click',()=>{sfx('page');const y=scrollY+s.getBoundingClientRect().top+PG[i]*(s.offsetHeight-innerHeight);lenis?lenis.scrollTo(y,{duration:1.3}):scrollTo({top:y,behavior:'smooth'})}));let n=-1,rx=0,rz=0,pw=300;
  const size=()=>pw=lv[0].e.offsetWidth;size();addEventListener('resize',size);
  onScreen(s,(t,dt)=>{const r=s.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-innerHeight));
    lv.forEach((l,i)=>{const a=ease(map(p,T[i][0],T[i][1]));if(l.a!==a||n<0){if((l.a<.02&&a>=.02)||(l.a>.98&&a<=.98))quiet('page');l.a=a;l.e.style.transform=`translateZ(${lerp((3-i)*1.6,i*1.6,a).toFixed(1)}px) rotateY(${(-180*a).toFixed(2)}deg)`;const d=Math.sin(a*Math.PI);l.f[0].style.setProperty('--sh',(d*.42).toFixed(3));l.f[1].style.setProperty('--sh',(d*.24).toFixed(3))}});
    const k=lv.filter(l=>l.a>.5).length;
    sp.forEach((o,i)=>{const nx=lv[i+1],want=lv[i].a>.86&&(!nx||nx.a<.05)?1:0;o.v+=((want-o.r)*(want?95:150)-o.v*(want?9:22))*dt;o.r+=o.v*dt;if(!want&&o.r<.02){o.r=0;o.v=0}const rest=Math.abs(want-o.r)<.002&&Math.abs(o.v)<.01;if(rest&&o.rest)return;o.rest=rest;if(rest)o.r=want;const up=o.r>.03;if(o.on!==up){o.on=up;o.e.classList.toggle('up',up)}if(up)o.k.forEach((e,j)=>{const q=clamp(o.r*1.25-j*.05*(1-clamp(o.r)),0,1.14);e.style.transform=`translateZ(${2+j*.6}px) rotateX(${(-66*q).toFixed(2)}deg)`;e.style.opacity=clamp(q*4).toFixed(2)})});
    if(k!==n){const f=n>=0;n=k;mb.forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));cap.forEach((c,i)=>{c.classList.toggle('on',i===k);c.classList.toggle('gone',i<k)});if(f&&SAY[k])Kath.say('rani',SAY[k],1900)}
    const live=t-eye.t<4&&!coarse;if(coarse){const z=(-pw*.5*(1-lv[0].a)).toFixed(1);if(bk.z!==z){bk.z=z;bk.style.transform=`translateX(${z}px) rotateX(57deg)`}return}rx=lerp(rx,live?(eye.y/innerHeight-.5)*5:Math.sin(t*.5)*1.2,.05);rz=lerp(rz,live?(eye.x/innerWidth-.6)*-5:Math.sin(t*.4)*1.4,.05);
    bk.style.transform=`translateX(${(-pw*.5*(1-lv[0].a)).toFixed(1)}px) rotateX(${(57+rx).toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`});
});

/* ------------------------------------------------ 3. the turning thali and the Raja's riddles */
safe('dawat',()=>{
  const s=$('.dawat'),su=$('.susan',s),pl=$('.plate img',s),D=$$('.ds',s),N=D.length,name=$('.dn',s),pq=$('.pq',s),pn=$('.pn',s),A=DATA.dish,ST=TAU/N;let a=0,v=0,tg=null,rx=400,front=-1,q=0,ok=0,busy=false,done=new Set();
  const size=()=>{rx=parseFloat(getComputedStyle(su).getPropertyValue('--rxx'))||su.querySelector('.plate').offsetWidth/2.48;lay(true)};
  function lay(f){const ry=rx*.34;let b=0,bz=-9;D.forEach((d,i)=>{const t=a+i*ST,z=Math.cos(t),x=Math.sin(t)*rx,y=z*ry;if(z>bz){bz=z;b=i}const k=lerp(.6,1.14,(z+1)/2)*(1+.16*Math.max(0,z-.9)*10),w=d.offsetWidth;d.style.transform=`translate(${(x-w/2).toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`;d.style.transformOrigin='50% 100%';d.style.zIndex=10+Math.round(z*9);d.firstElementChild.style.filter=z>.9?'none':`brightness(${lerp(.66,1,(z+1)/2).toFixed(2)})`});pl.style.transform=`rotate(${(-a*180/Math.PI).toFixed(2)}deg)`;if(b!==front){front=b;name.textContent=A[b].n;if(!f)quiet('tak')}}
  const to=i=>{let d=(-i*ST-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;tg=a+d;v=0;if(!motion){a=tg;tg=null;lay()}};
  const step=d=>{const i=((Math.round((tg===null?a:tg)/ST)+d));tg=i*ST;v=0;if(!motion){a=tg;tg=null;lay()}};
  $('.next',s).addEventListener('click',()=>{sfx('tak');step(-1)});$('.prev',s).addEventListener('click',()=>{sfx('tak');step(1)});
  let m=null;su.addEventListener('pointerdown',e=>{if(e.target.closest('.ar'))return;m={x:e.clientX,a,t:performance.now(),l:e.clientX,v:0,far:0,id:e.pointerId};tg=null;v=0});
  addEventListener('pointermove',e=>{if(!m||e.pointerId!==m.id)return;const dx=e.clientX-m.x;m.far=Math.max(m.far,Math.abs(dx));if(m.far>5){a=m.a+dx/rx*1.05;m.v=lerp(m.v,(e.clientX-m.l)/rx*1.05*60,.4);m.l=e.clientX;if(!motion)lay()}});
  const up=e=>{if(!m||e.pointerId!==m.id)return;if(m.far>5){v=clamp(m.v,-7,7);if(!motion)step(0)}else{const d=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY);const b=d&&d.closest('.ds');if(b)to(+b.dataset.i)}m=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  D.forEach((d,i)=>{d.draggable=false;d.firstElementChild.draggable=false;d.addEventListener('click',e=>{if(e.detail===0)to(i)})});
  const ask=()=>{pq.textContent=A[q].q;pn.textContent=`${ok} of ${N} solved`;if(motion)pq.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'})};
  const next=()=>{if(done.size>=N){done.clear();ok=0}do q=(q+1+(Math.random()*3|0))%N;while(done.has(q));ask()};
  $('[data-skip]',s).addEventListener('click',()=>{sfx('page');next()});
  $('[data-serve]',s).addEventListener('click',()=>{if(busy)return;const i=front,d=D[i];if(tg!==null){a=tg;tg=null;lay()}
    if(i===q){busy=true;done.add(q);ok++;pn.textContent=`${ok} of ${N} solved`;const b=d.getBoundingClientRect(),R=Kath.A.raja,p=R.p.N;const k=b.width/d.offsetWidth;d.style.setProperty('--fx',((p.x-b.left-b.width/2)/k)+'px');d.style.setProperty('--fy',((p.y-b.bottom+b.width*.45)/k)+'px');if(motion)d.classList.add('fly');sfx('whoosh');
      setTimeout(()=>{sfx('bell');sfx('ghungroo');Kath.say('raja',ok===N?'Sab bata diya! Aaj se aap Raja.':pick(['Wah! ','Bilkul sahi! ','Kya baat! '])+A[i].n+'.',2300);R.spin(2);R.twirl=1;setTimeout(()=>R.twirl=0,900);const r=s.getBoundingClientRect();petals(s,p.x-r.left,p.y-r.top,22)},motion?760:0);setTimeout(()=>{d.classList.remove('fly');if(motion)d.animate([{opacity:0},{opacity:1}],400);busy=false;next()},motion?2100:900)}
    else{sfx('boo');Kath.say('raja',`Yeh toh ${A[i].n} hai!`,1900);if(motion)su.animate([{translate:'0'},{translate:'-9px'},{translate:'8px'},{translate:'-5px'},{translate:'0'}],320)}});
  size();addEventListener('resize',size);if(motion)onScreen(s,(t,dt)=>{if(m&&m.far>5){lay();return}if(tg!==null){const d=tg-a;v+=(d*70-v*13)*dt;a+=v*dt;if(Math.abs(d)<.002&&Math.abs(v)<.02){a=tg;tg=null;v=0}lay()}else if(Math.abs(v)>.001){v*=Math.exp(-dt*1.9);a+=v*dt;if(Math.abs(v)<.35)step(0);lay()}});
  /* it gives itself a turn when it first comes into view */
  if(motion)near(su,()=>{v=-5.5},'-20% 0px');ask();
});

/* ------------------------------------------------ 4. the music night: a folk band you build one player at a time */
safe('mehfil',()=>{
  const s=$('.mehfil'),B=$$('.inb',s),all=$('[data-all]',s),M=.272,on=new Set();let bus=null,step=0,next=0,timer=0,t0=0,silent=false,q=[];
  const Sa=293.66,f=n=>Sa*Math.pow(2,n/12),SUR={0:'Sa',2:'Re',4:'Ga',5:'Ma',7:'Pa',9:'Dha',11:'Ni',12:'Sa',14:'Re',16:'Ga'};
  /* 32 beats, 8 to a cycle (keherwa) */
  const TAAL='Dha.Ge.Na.Ti.Na.Ka.Dhi.Na.'.split('.').slice(0,8),
    SARANGI=[[0,2,4],[2,1,5],[3,3,7],[6,1,9],[7,1,7],[8,2,5],[10,2,4],[12,1,2],[13,1,4],[14,2,5],[16,2,7],[18,1,9],[19,3,12],[22,1,9],[23,1,7],[24,1,5],[25,1,4],[26,2,2],[28,3.6,0]],
    BANSURI=[[4,1,12],[5,1,14],[6,1.8,16],[11,.5,14],[11.5,.5,12],[12,2,9],[14.5,.5,12],[15,1,14],[20,1,16],[21,1,14],[22,2,12],[27,.5,9],[27.5,.5,12],[28,1,14],[29,2.6,12]],
    CHORD=[[0,8,[0,4,7]],[8,4,[-7,-3,0]],[12,4,[0,4,7]],[16,8,[-5,-1,2]],[24,4,[-7,-3,0]],[28,4,[0,4,7]]];
  const G=(t,v,l,a=.005)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0006,t+l);g.connect(bus);return g},O=(ty,f0,t,l,g)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f0,t);o.connect(g);o.start(t);o.stop(t+l+.05);return o},Nz=(t,l,ty,fr,Q,v)=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=G(t,v,l,.002);n.buffer=nb;b.type=ty;b.frequency.value=fr;b.Q.value=Q;n.connect(b);b.connect(g);n.start(t,Math.random()*1.6);n.stop(t+l+.03)};
  const bass=(t,v,a,b,l)=>{const o=O('sine',a,t,l,G(t,v,l,.004));o.frequency.exponentialRampToValueAtTime(b,t+l*.55)},slap=(t,v,fr=430)=>{const o=O('triangle',fr,t,.13,G(t,v,.13,.002));o.frequency.exponentialRampToValueAtTime(fr*.86,t+.1);Nz(t,.045,'bandpass',2100,1.3,v*.8)};
  const P={
    dholak(b,t){const k=b*2;if(k%2){if([5,13,29,45,61,62,63].includes(k)){slap(t,.12,520);return''}return''}const i=b%8,w=TAAL[i];if(b>=28){[()=>slap(t,.3),()=>slap(t,.24,520),()=>{bass(t,.6,92,128,.24);slap(t,.2)},()=>{bass(t,.7,128,66,.3);slap(t,.32)}][b-28]();return['Ti','Ra','Ki','Ta'][b-28]}
      if(w==='Dha'){bass(t,.8,132,68,.34);slap(t,.3)}else if(w==='Ge')bass(t,.46,76,122,.3);else if(w==='Dhi'){bass(t,.62,120,74,.3);slap(t,.2,390)}else if(w==='Ka')Nz(t,.05,'bandpass',900,1.6,.34);else slap(t,w==='Na'?.3:.19,w==='Na'?440:560);return w},
    khartal(b,t){const k=(b*2)%8;if(![0,2,3,4,6,7].includes(k))return'';const a=k%4===0?.2:.11;[0,.012].forEach(d=>{Nz(t+d,.035,'bandpass',3300,2.4,a);O('square',2350,t+d,.02,G(t+d,a*.16,.022,.001))});return k%4===0?'Kat':''},
    manjira(b,t){if(b%1||b%2===1&&b%8!==7)return'';const op=b%4===0,l=op?.85:.16;[2960,4430,6240,8100].forEach((x,i)=>O('sine',x*(1+(Math.random()-.5)*.002),t,l,G(t,[.05,.036,.024,.012][i],l*(1-i*.14),.002)));return op?'Chhan':''},
    harmonium(b,t){const c=CHORD.find(c=>c[0]===b);if(c){const l=c[1]*M,g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;lp.Q.value=.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.09);for(let i=1;i<c[1];i++){g.gain.setValueAtTime(.05,t+i*M-.03);g.gain.linearRampToValueAtTime(i%2?.034:.056,t+i*M+.04)}g.gain.linearRampToValueAtTime(.045,t+l-.07);g.gain.linearRampToValueAtTime(0,t+l+.03);lp.connect(g);g.connect(bus);c[2].forEach(n=>[-5,5].forEach(d=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f(n);o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+l+.08)}));return SUR[(c[2][0]+12)%12]||'Sa'}return''},
    sarangi(b,t){const i=SARANGI.findIndex(n=>n[0]===b);if(i<0)return'';const[,l,n]=SARANGI[i],pv=SARANGI[(i-1+SARANGI.length)%SARANGI.length][2],d=l*M,g=ac.createGain(),o=ac.createOscillator(),o2=ac.createOscillator(),v=ac.createOscillator(),vg=ac.createGain(),a=ac.createBiquadFilter(),c=ac.createBiquadFilter(),dry=ac.createGain();o.type='sawtooth';o2.type='sawtooth';o2.detune.value=6;[o,o2].forEach(x=>{x.frequency.setValueAtTime(f(pv),t);x.frequency.exponentialRampToValueAtTime(f(n),t+.085);x.connect(a);x.connect(c);x.connect(dry)});v.frequency.value=5.6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f(n)*.009,t+Math.min(.4,d*.7));v.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);a.type='bandpass';a.frequency.value=820;a.Q.value=2.2;c.type='bandpass';c.frequency.value=1900;c.Q.value=2.8;dry.gain.value=.1;[a,c,dry].forEach(x=>x.connect(g));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.15,t+.07);g.gain.linearRampToValueAtTime(.145,t+Math.max(.08,d-.06));g.gain.linearRampToValueAtTime(0,t+d+.05);g.connect(bus);[o,o2,v].forEach(x=>{x.start(t);x.stop(t+d+.1)});return SUR[n]},
    bansuri(b,t){const i=BANSURI.findIndex(n=>n[0]===b);if(i<0)return'';const[,l,n]=BANSURI[i],pv=i?BANSURI[i-1][2]:n,d=l*M,g=ac.createGain(),o=ac.createOscillator(),h=ac.createOscillator(),hg=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();o.type='sine';h.type='triangle';hg.gain.value=.16;o.frequency.setValueAtTime(f(pv),t);o.frequency.exponentialRampToValueAtTime(f(n),t+.06);h.frequency.setValueAtTime(f(n)*2,t);v.frequency.value=5.1;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f(n)*.008,t+Math.min(.5,d*.8));v.connect(vg);vg.connect(o.frequency);o.connect(g);h.connect(hg);hg.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.15,t+.05);g.gain.linearRampToValueAtTime(.14,t+Math.max(.06,d-.07));g.gain.linearRampToValueAtTime(0,t+d+.06);g.connect(bus);[o,h,v].forEach(x=>{x.start(t);x.stop(t+d+.1)});Nz(t,Math.min(.22,d),'bandpass',f(n)*3,1.4,.022);return SUR[n]}
  };
  const now=()=>silent?performance.now()/1000:ac.currentTime;
  const sched=()=>{const n=now();if(next<n-.5)next=n+.05;while(next<n+.17){const b=step/2;for(const k of on){let w='';if(silent){w=k==='dholak'&&b%1===0?TAAL[b%8]:''}else try{w=P[k](b,next)}catch(e){}if(w)q.push([next,k,w])}step=(step+1)%64;next+=M/2}if(!motion)q.length=0};
  function start(){if(timer)return;silent=!audio();if(!silent){if(!bus){bus=ac.createGain();bus.connect(master)}bus.gain.cancelScheduledValues(ac.currentTime);bus.gain.setValueAtTime(.85,ac.currentTime)}step=0;q=[];next=now()+.07;t0=next;timer=setInterval(sched,38);sched();
    /* no working speaker? the dance goes on in silence */
    if(!silent)setTimeout(()=>{if(timer&&!silent&&ac.currentTime<t0){silent=true;q=[];step=0;next=now()+.05;t0=next}},1500)}
  function stop(){clearInterval(timer);timer=0;q=[];if(bus&&ac)bus.gain.setTargetAtTime(0,ac.currentTime,.05)}
  const show=()=>{const p=on.size>0;s.classList.toggle('playing',p);B.forEach(b=>{const v=on.has(b.dataset.k);b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)});const f_=on.size===B.length;all.setAttribute('aria-pressed',f_);all.textContent=f_?'Bas, thodi shaanti':'Poori mehfil';Kath.mood('raja',p&&motion?'dance':null);Kath.mood('rani',p&&motion?'dance':null);if(p)start();else stop()};
  const W={dholak:'Yeh hui na baat!',khartal:'Khat khat khatak!',manjira:'Chhan chhan!',harmonium:'Waah, sur lag gaya.',sarangi:'Dil chhoo liya!',bansuri:'Kitna meetha!'};
  B.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;if(on.has(k))on.delete(k);else{on.add(k);Kath.say(on.size%2?'rani':'raja',W[k],1500)}buzz(12);show()}));
  all.addEventListener('click',()=>{if(on.size===B.length)on.clear();else B.forEach(b=>on.add(b.dataset.k));show()});
  document.addEventListener('mute',()=>{if(on.size){stop();start()}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&on.size){on.clear();show()}});

  /* fireworks: some open like the haveli's own fan */
  const cv=$('.mf-c',s),cx=cv.getContext('2d');let w=1,h=1,dq=1,R=[],K=[],auto=0;const size=()=>{w=cv.clientWidth;h=cv.clientHeight;dq=Math.min(DPR(),1.5);cv.width=w*dq;cv.height=h*dq};size();addEventListener('resize',size);
  const COL=['#FFD35A','#FF6F91','#7FE0C8','#FFB03A','#C6A6FF','#FF5A4A'];
  function fire(x,y){sfx('lift');R.push({x:x+rnd(-40,40),y:h*.8,tx:x,ty:y,t:0,d:rnd(.55,.75)});if(R.length>7)R.shift()}
  function burst(x,y){sfx('boom');const c=pick(COL),c2=pick(COL),k=Math.random();if(k<.5){for(let i=0;i<13;i++)for(let j=1;j<=6;j++){const a=-Math.PI/2+(i/12-.5)*2.7,v=j*58*(1+(i%2?.05:0));K.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.8,m:1.8,c:j>4?c2:c,g:46,r:j>4?4.2:3.2})}}else if(k<.78){for(let i=0;i<74;i++){const a=rnd(0,TAU),v=rnd(90,250);K.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(1,1.8),m:1.8,c:Math.random()<.5?c:c2,g:90,r:3})}}else for(let i=0;i<60;i++){const a=rnd(0,TAU),v=rnd(30,170);K.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:rnd(1.4,2.5),m:2.5,c:'#FFCF6A',g:78,r:2.5})}if(K.length>700)K.splice(0,K.length-700)}
  if(motion)s.addEventListener('click',e=>{if(e.target.closest('button,a,.mf-r'))return;const r=cv.getBoundingClientRect();fire(e.clientX-r.left,Math.min(e.clientY-r.top,h*.62))});
  if(!motion)return;
  onScreen(s,(t,dt)=>{
    if(timer){const n=now(),bt=(n-t0)/M/2;Kath.beat(Math.max(0,bt));while(q.length&&q[0][0]<=n){const[,k,wd]=q.shift(),b=B.find(b=>b.dataset.k===k);if(!b)continue;b.querySelector('img').animate([{transform:'none'},{transform:'translateY(-7px) scale(1.06)'},{transform:'none'}],{duration:210,easing:'ease-out'});if(Math.random()<.62){const n_=el('span','bol',wd);n_.style.rotate=rnd(-14,14)+'deg';b.append(n_);n_.animate([{transform:'translate(-50%,10px) scale(.4)',opacity:0},{transform:'translate(-50%,-22px) scale(1)',opacity:1,offset:.25},{transform:`translate(calc(-50% + ${rnd(-30,30)}px),-86px)`,opacity:0}],{duration:1050,easing:'ease-out'}).onfinish=()=>n_.remove()}}}
    if(on.size===B.length){auto-=dt;if(auto<0){auto=rnd(1.6,2.8);R.push({x:rnd(w*.2,w*.8),y:h*.8,tx:rnd(w*.12,w*.9),ty:rnd(h*.14,h*.4),t:0,d:.7});quiet('lift')}}
    cx.setTransform(dq,0,0,dq,0,0);if(!R.length&&!K.length){if(cv.dirty){cx.clearRect(0,0,w,h);cv.dirty=false}return}cv.dirty=true;cx.globalCompositeOperation='destination-out';cx.fillStyle=`rgba(0,0,0,${(1-Math.exp(-dt*7.5)).toFixed(3)})`;cx.fillRect(0,0,w,h);cx.globalCompositeOperation='lighter';
    R=R.filter(r=>{r.t+=dt/r.d;const u=out3(clamp(r.t)),x=lerp(r.x,r.tx,u),y=lerp(r.y,r.ty,u);cx.fillStyle='#FFE9B0';cx.beginPath();cx.arc(x+Math.sin(r.t*30)*1.5,y,3.2,0,TAU);cx.fill();if(r.t>=1){burst(r.tx,r.ty);return false}return true});
    K=K.filter(p=>{const x=p.x,y=p.y;p.vx*=Math.exp(-dt*1.5);p.vy=p.vy*Math.exp(-dt*1.5)+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.l<=0)return false;cx.globalAlpha=clamp(p.l/p.m*1.5);cx.strokeStyle=p.c;cx.lineWidth=p.r;cx.lineCap='round';cx.beginPath();cx.moveTo(x,y);cx.lineTo(p.x,p.y);cx.stroke();return true});cx.globalAlpha=1},{leave(){if(on.size){on.clear();show()}R=[];K=[];cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height)},margin:'-12% 0px'});
});

/* ------------------------------------------------ 5. the bazaar: hide and seek with the Rani */
safe('bazaar',()=>{
  const s=$('.bazaar'),J=$$('.jh',s),st=$('.bz-s',s),again=$('[data-hide]',s),N=J.length;let r=0,tries=0,won=false,last=1e9;
  const cols=()=>narrow()?3:4,dist=(a,b)=>{const c=cols();return Math.hypot(a%c-b%c,(a/c|0)-(b/c|0))};
  const shut=e=>{e.classList.remove('o','rani');e.setAttribute('aria-expanded','false');e.setAttribute('aria-label','Window '+(+e.dataset.i+1)+', closed')};
  const hide=first=>{const o=r;do r=Math.random()*N|0;while(r===o||first&&(r<2||r===N-1));tries=0;won=false;last=1e9;J.forEach(shut);again.hidden=true;st.textContent='Barah khidkiyan, ek Rani.'};
  J.forEach((e,i)=>e.addEventListener('click',()=>{if(e.classList.contains('o')){if(!won||i!==r)shut(e);sfx('tak');return}e.classList.add('o');e.setAttribute('aria-expanded','true');sfx('creak');buzz(10);
    const shop=e.dataset.n;if(won){e.setAttribute('aria-label',shop);return}tries++;
    if(i===r){won=true;e.classList.add('rani');e.setAttribute('aria-label','Rani is here! Behind her: '+shop);st.textContent=tries===1?'Pehli khidki mein! Kamaal!':`Mil gayi! ${tries} khidkiyon mein.`;again.hidden=false;setTimeout(()=>{sfx('bell');sfx('ghungroo');const b=e.getBoundingClientRect(),q=s.getBoundingClientRect();petals(s,b.left-q.left+b.width/2,b.top-q.top+b.height*.4,26,{v:240});Kath.say('raja','Pakdi gayi!',2200);Kath.A.raja.spin(2)},380)}
    else{e.setAttribute('aria-label',shop);const d=dist(i,r),w=d<1.2?'Bahut garam!':d<1.9?'Garam hai...':d<last&&last<1e9?'Thoda paas aaye.':'Thanda! Bilkul thanda.';last=d;st.textContent=shop+' mili, Rani nahi.';Kath.say('raja',w,1500)}}));
  again.addEventListener('click',()=>{sfx('whoosh');const f=J[r];hide();f.focus({preventScroll:true});f.blur();Kath.say('raja','Aankhein band... ab dhoondo!',1800)});hide(true);
});

/* ------------------------------------------------ 6. kites: cross another string and pull */
safe('patang',()=>{
  const s=$('.patang'),cv=$('.pt-c',s),cx=cv.getContext('2d'),nm=$('.pt-s b',s),lb=$('.pt-s span',s),fly=$('[data-fly]',s);let lastMove=-9,lastCut=-9,w=1,h=1,q=1,cut=0,sc=1,on=false,ptr=null,cx0=0;
  const RANK=[[0,'patang kaati'],[3,'kaati. Patangbaaz!'],[6,'kaati. Ustaad!'],[10,'kaati. Chhat ke raja!']],PAL=[['#D6336C','#FFC23C'],['#0E8C7A','#FFF1C6'],['#F2771D','#7F1422'],['#6E3FA3','#F6A6C8'],['#C9202C','#FFF1C6'],['#27306E','#FFC23C']];
  const size=()=>{w=cv.clientWidth;h=cv.clientHeight;q=Math.min(DPR(),narrow()?1.7:1.25);cv.width=w*q;cv.height=h*q;sc=narrow()?.72:clamp(h/820,.72,1.2)};
  const me={x:0,y:0,vx:0,vy:0,a:0,c:['#C9202C','#F6DE9A'],me:true},E=[],F=[],SP=[];let made=0;
  const lane=()=>narrow()?[.06,.9]:[.52,.97];
  const spawn=i=>{const[a,b]=lane(),bx=rnd(a+.04,b),k={i:made++,c:PAL[made%PAL.length],bx:bx*w,x:0,y:0,px:0,cxx:rnd(a+.05,b-.03),cy:rnd(.17,.44),sx:rnd(.04,.09),sy:rnd(.04,.09),f:rnd(.35,.62),g:rnd(.5,.9),p:rnd(0,9),a:0,heat:0,in:0};E.push(k);return k};
  const hand=()=>{const p=Kath.A.raja,r=cv.getBoundingClientRect();if(p.cur&&p.k>.5&&p.cur.e.closest('.patang')){const a=p.p.A1;return[a.x-r.left,a.y-r.top]}return[w*(narrow()?.8:.47),h*.72]};
  function kite(k,z){const r=46*sc*(z||1);cx.save();cx.translate(k.x,k.y);cx.rotate(k.a);
    const P=[[0,-r],[r*.86,0],[0,r*1.08],[-r*.86,0]],d=()=>{cx.beginPath();cx.moveTo(...P[0]);cx.quadraticCurveTo(r*.36,-r*.44,...P[1]);cx.lineTo(...P[2]);cx.lineTo(...P[3]);cx.quadraticCurveTo(-r*.36,-r*.44,...P[0]);cx.closePath()};d();cx.fillStyle=k.c[0];cx.fill();cx.save();cx.clip();cx.fillStyle=k.c[1];cx.beginPath();cx.moveTo(0,r*1.1);for(let i=0;i<=6;i++){const a=-Math.PI/2+(i/6-.5)*1.5;cx.lineTo(Math.cos(a)*r*1.12,r*1.08+Math.sin(a)*r*1.12)}cx.fill();cx.strokeStyle=k.c[0];cx.lineWidth=1.6;for(let i=1;i<6;i++){const a=-Math.PI/2+(i/6-.5)*1.5;cx.beginPath();cx.moveTo(0,r*1.08);cx.lineTo(Math.cos(a)*r*1.1,r*1.08+Math.sin(a)*r*1.1);cx.stroke()}cx.restore();
    d();cx.lineWidth=2.2;cx.strokeStyle='#4A1512';cx.stroke();cx.lineWidth=2;cx.strokeStyle='#8A5A16';cx.beginPath();cx.moveTo(0,-r);cx.lineTo(0,r*1.08);cx.moveTo(-r*.86,0);cx.quadraticCurveTo(0,-r*.62,r*.86,0);cx.stroke();cx.fillStyle=k.c[0];cx.strokeStyle='#4A1512';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(0,r*1.02);cx.lineTo(r*.2,r*1.44);cx.lineTo(-r*.2,r*1.44);cx.closePath();cx.fill();cx.stroke();cx.restore()}
  const rope=(x0,y0,x1,y1,sag)=>{const P=[],mx=(x0+x1)/2,my=(y0+y1)/2+sag;for(let i=0;i<=10;i++){const u=i/10,a=1-u;P.push([a*a*x0+2*a*u*mx+u*u*x1,a*a*y0+2*a*u*my+u*u*y1])}return P},line=(P,c,l)=>{cx.beginPath();P.forEach((p,i)=>i?cx.lineTo(...p):cx.moveTo(...p));cx.strokeStyle=c;cx.lineWidth=l;cx.lineJoin='round';cx.stroke()};
  const hit=(A,B)=>{for(let i=1;i<A.length-1;i++)for(let j=1;j<B.length-1;j++){const[x1,y1]=A[i],[x2,y2]=A[i+1],[x3,y3]=B[j],[x4,y4]=B[j+1],d=(x2-x1)*(y4-y3)-(y2-y1)*(x4-x3);if(!d)continue;const t=((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/d,u=((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/d;if(t>=0&&t<=1&&u>=0&&u<=1)return[x1+t*(x2-x1),y1+t*(y2-y1)]}return null};
  function kaata(k,p){cut++;nm.textContent=cut;for(const r of RANK)if(cut>=r[0])lb.textContent=r[1];sfx('zip');sfx('dhol');setTimeout(()=>sfx('ta'),130);buzz(30);const o=cv.getBoundingClientRect(),z=s.getBoundingClientRect(),X=clamp(p[0],w*.2,w*.86)+o.left-z.left,Y=clamp(p[1],h*.2,h*.7)+o.top-z.top,t=el('b','wk','Woh kaata!');t.style.left=X+'px';t.style.top=Y+'px';s.append(t);t.animate([{transform:'scale(.2) rotate(-14deg)',opacity:0},{transform:'scale(1.15) rotate(-6deg)',opacity:1,offset:.2},{transform:'scale(1) rotate(-6deg)',opacity:1,offset:.7},{transform:'scale(1.05) rotate(-6deg) translateY(-40px)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>t.remove();
    petals(s,X,Y,14);F.push({...k,vx:(k.vx||0)+rnd(40,120),vy:-30,sp:rnd(-2.4,2.4),l:4});E.splice(E.indexOf(k),1);setTimeout(()=>spawn(),rnd(700,2200));const v=pick(['Kaata!','Udd gayi!','Woh gayi!']);Kath.say(cut%2&&!narrow()?'rani':'raja',cut===3?'Patangbaaz ho aap!':cut===10?'Chhat aapki, huzoor!':v,1500);if(cut%3===0)Kath.A.raja.spin(1)}
  addEventListener('pointermove',e=>{if(coarse&&!on)return;lastMove=performance.now()/1000;const r=cv.getBoundingClientRect();ptr=[e.clientX-r.left,e.clientY-r.top]},{passive:true});cv.addEventListener('pointerdown',e=>{if(!on)return;const r=cv.getBoundingClientRect();ptr=[e.clientX-r.left,e.clientY-r.top]});
  const set=v=>{on=v;s.classList.toggle('fly',v);fly.textContent=v?'Bas, utaar lo':'Patang udaao';if(!v)ptr=null};fly.addEventListener('click',()=>{sfx('whoosh');set(!on);if(on){const y=scrollY+cv.getBoundingClientRect().bottom-innerHeight;lenis?lenis.scrollTo(y):scrollTo({top:y,behavior:'smooth'})}});
  const draw=(t,dt)=>{cx.setTransform(q,0,0,q,0,0);cx.clearRect(0,0,w,h);const hd=hand(),A=rope(hd[0],hd[1],me.x,me.y,26*sc);
    for(const k of[...E]){k.in=Math.min(1,k.in+dt*.6);const e_=ease(k.in),ox=k.x,oy=k.y;k.x=(k.cxx+Math.sin(t*k.f+k.p)*k.sx+Math.sin(t*k.g*1.7+k.p)*.014)*w;k.y=lerp(-90,(k.cy+Math.cos(t*k.g+k.p)*k.sy)*h,e_);k.vx=(k.x-ox)/Math.max(dt,.001);k.a=lerp(k.a,clamp(k.vx/260,-.7,.7)+Math.sin(t*2.3+k.p)*.09,.1);const B=rope(k.bx,h*1.02,k.x,k.y,-14);line(B,'#fffc',1.5);const c=k.in>.95&&t-lastMove<1.6&&t-lastCut>.8&&hit(A,B);if(c){const sp=Math.hypot(me.vx-k.vx,me.vy)*.0032+.16;k.heat+=dt*sp*1.55;if(Math.random()<.5)SP.push({x:c[0],y:c[1],vx:rnd(-90,90),vy:rnd(-110,40),l:.35});if(k.heat>.75){lastCut=t;kaata(k,c)}}else k.heat=Math.max(0,k.heat-dt*.25);kite(k)}
    line(A,'#7F1422',2);kite(me,1.16);
    for(let i=F.length-1;i>=0;i--){const k=F[i];k.l-=dt;k.vy+=46*dt;k.x+=(k.vx+Math.sin(t*3+k.p)*60)*dt;k.y+=k.vy*dt;k.a+=k.sp*dt;cx.globalAlpha=clamp(k.l/1.2);line(rope(k.x,k.y+30,k.x-30+Math.sin(t*4)*20,k.y+130*sc,10),'#fff9',1.4);kite(k);cx.globalAlpha=1;if(k.l<=0)F.splice(i,1)}
    for(let i=SP.length-1;i>=0;i--){const p=SP[i];p.l-=dt;p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;cx.fillStyle='#FFF3B0';cx.fillRect(p.x,p.y,2.4,2.4);if(p.l<=0)SP.splice(i,1)}};
  const init=()=>{size();const[a,b]=lane();me.x=w*lerp(a,b,.35);me.y=h*.34;E.length=0;for(let i=0;i<(narrow()?3:4);i++)spawn(i).in=.7;E.forEach((k,i)=>{k.cxx=lerp(lane()[0]+.08,lane()[1]-.05,(i+.5)/E.length)})};init();let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw||!coarse){rw=innerWidth;init();if(!motion)draw(1,.016)}});
  if(!motion){E.forEach(k=>k.in=1);setTimeout(()=>draw(1,.016),200);return}
  onScreen(s,(t,dt)=>{const[a,b]=lane();let tx,ty;if(ptr){tx=clamp(ptr[0],w*(narrow()?.06:.2),w*.98);ty=clamp(ptr[1],h*.08,h*.66)}else{tx=w*(lerp(a,b,.42)+Math.sin(t*.42)*.2);ty=h*(.32+Math.sin(t*.74)*.13)}me.vx+=((tx-me.x)*16-me.vx*5.4)*dt;me.vy+=((ty-me.y)*16-me.vy*5.4)*dt;me.x+=me.vx*dt;me.y+=me.vy*dt;me.a=lerp(me.a,clamp(me.vx/520,-.85,.85)+Math.sin(t*2.7)*.05,.14);draw(t,dt)},{leave(){if(on)set(false)}});
});

/* ------------------------------------------------ 7. the painted map: an elephant walks you to the haveli you choose */
safe('naksha',()=>{
  const s=$('.naksha'),C=$$('.hc',s),P=$$('.mp',s),B=$$('[data-go]',s),el_=$('.haathi',s),msg=$('.nk-m',s),fr=$('.nk-f',s),HV=DATA.hv,PT=DATA.pt;let off=1,at='murthal',Q=[],pos=[PT.murthal[0],PT.murthal[1]],face=1,flip=1,cur=0,sp=0;
  const road=(a,b)=>{for(const[x,y,p]of DATA.roads){const pts=[];for(let i=0;i<p.length;i+=2)pts.push([p[i],p[i+1]]);if(x===a&&y===b)return pts;if(x===b&&y===a)return pts.reverse()}return[]};
  const route=(a,b)=>{const G={};DATA.roads.forEach(([x,y])=>{(G[x]=G[x]||[]).push(y);(G[y]=G[y]||[]).push(x)});const pr={[a]:null},q=[a];while(q.length){const n=q.shift();if(n===b)break;for(const m of G[n])if(!(m in pr)){pr[m]=n;q.push(m)}}const o=[];for(let n=b;n!==null&&n!==undefined;n=pr[n])o.unshift(n);return o};
  const put_=()=>{const w=fr.clientWidth/900;el_.style.transform=`translate(${((pos[0]+off*104)*w-el_.offsetWidth*.5).toFixed(1)}px,${((pos[1]+off*12)*w-el_.offsetHeight*.92+10*w).toFixed(1)}px) scaleX(${flip.toFixed(2)})`};
  function choose(i,quietly){cur=i;C.forEach((c,k)=>c.hidden=k!==i);P.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));B.forEach((b,k)=>k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));const k=HV[i].k;if(!motion){pos=[...PT[k]];at=k;put_();return}const r=route(at,k);let pts=[];for(let n=0;n<r.length-1;n++)pts=pts.concat(road(r[n],r[n+1]));if(Q.length){pos=[pos[0],pos[1]]}Q=pts;at=k;if(!quietly){sfx('tak');if(pts.length){sfx('ghungroo',.5)}}}
  P.forEach((b,i)=>b.addEventListener('click',()=>{choose(i);if(narrow())jumpTo($('.nk-c',s),-120)}));B.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
  const km=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
  function find(){sfx('bell');if(!navigator.geolocation){msg.textContent='This phone will not share its location. Pick a haveli on the map.';return}msg.textContent='Haathi raasta dekh raha hai...';navigator.geolocation.getCurrentPosition(p=>{const d=HV.map((h,i)=>[km(p.coords.latitude,p.coords.longitude,h.lat,h.lng),i]).sort((a,b)=>a[0]-b[0])[0];choose(d[1]);msg.textContent=`${HV[d[1]].n} is the nearest, about ${Math.max(1,Math.round(d[0]))} km away as the dove flies.`},()=>{msg.textContent='Location is off, so pick your haveli from the list or the map.'},{timeout:9000,maximumAge:600000})}
  $('[data-find]',s).addEventListener('click',find);$$('[data-near]').forEach(b=>b.addEventListener('click',()=>{jumpTo(s);setTimeout(find,motion?900:50)}));
  const ro=new ResizeObserver(put_);ro.observe(fr);put_();if(!motion)return;
  onScreen(fr,(t,dt)=>{if(Q.length){let go=clamp(Q.length*9,150,330)*dt;while(go>0&&Q.length){const[x,y]=Q[0],dx=x-pos[0],dy=y-pos[1],d=Math.hypot(dx,dy);if(Math.abs(dx)>.6)face=dx>0?1:-1;if(d<=go){pos=[x,y];Q.shift();go-=d}else{pos[0]+=dx/d*go;pos[1]+=dy/d*go;go=0}}if(!Q.length)quiet('tak')}off=lerp(off,Q.length>7?0:1,1-Math.exp(-dt*3.4));if(!Q.length&&off>.9)face=-1;flip=lerp(flip,face,1-Math.exp(-dt*9));el_.classList.toggle('go',Q.length>0);put_()});
});

/* ------------------------------------------------ 8. the wish: a thread that ties itself on the screen, kept on this phone only */
safe('mannat',()=>{
  const s=$('.mannat'),f=$('.wf',s),inp=$('#wish',s),msg=$('.wm',s),fr=$('.mn-f',s),KN=DATA.kn,TH=DATA.th;let L=[];try{L=JSON.parse(get(LS,'mh-wish')||'[]').slice(-KN.length)}catch(e){L=[]}
  const put_=(o,i,show)=>{const b=el('button','th',TH[o.c]||TH[0]),t=el('span');b.type='button';t.textContent=o.t;b.append(t);b.setAttribute('aria-label','Your wish: '+o.t);const k=KN[i%KN.length];b.style.cssText=`left:${(k[0]/6.4).toFixed(2)}%;top:${(k[1]/8.2).toFixed(2)}%;--t:${(2.6+i%4*.4).toFixed(1)}s`;if(show)b.style.visibility='hidden';b.addEventListener('click',()=>b.classList.toggle('s'));fr.append(b);return b};L.forEach((o,i)=>put_(o,i));
  const PH=['Is baar pahadon mein barf mile','Bachchon ke exam achhe jaayein','Chhutti thodi lambi ho jaaye','Papa gaadi thodi dheere chalayein','Nayi naukri jaldi mil jaaye'];let p=0;setInterval(()=>{if(!inp.value&&document.activeElement!==inp)inp.placeholder=PH[p=(p+1)%PH.length]},3600);
  f.addEventListener('submit',e=>{e.preventDefault();const t=inp.value.trim();if(!t){sfx('boo');msg.textContent='Pehle kuch maango toh!';Kath.say('rani','Pehle kuch maango toh!',1800);if(motion)inp.animate([{translate:'0'},{translate:'-8px'},{translate:'8px'},{translate:'0'}],240);inp.focus();return}
    const o={t,c:+(new FormData(f).get('rang')||0)};if(L.length>=KN.length){L.shift();$$('button.th',fr).forEach(b=>b.remove());L.forEach((x,i)=>put_(x,i))}const i=L.length;L.push(o);put(LS,'mh-wish',JSON.stringify(L));inp.value='';inp.blur();const b=put_(o,i,true);sfx('whoosh');
    const done=()=>{b.style.visibility='';b.classList.add('s');setTimeout(()=>b.classList.remove('s'),3600);sfx('bell');buzz(20);const r=b.getBoundingClientRect(),z=s.getBoundingClientRect();petals(s,r.left-z.left+r.width/2,r.top-z.top,18);msg.textContent='Bandh gayi. Poori ho jaaye toh batane aana.';Kath.say('rani','Mannat poori ho!',2200);Kath.mood('rani','namaste');setTimeout(()=>Kath.mood('rani',null),2600)};
    if(!motion){done();return}const a=$('.btn',f).getBoundingClientRect(),g=el('i','fly-th',TH[o.c]);document.body.append(g);const go=()=>{const r=b.getBoundingClientRect(),x0=a.left+a.width/2,y0=a.top,x1=r.left+r.width/2-18,y1=r.top;g.animate([{transform:`translate(${x0}px,${y0}px) rotate(0) scale(.6)`},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-130}px) rotate(200deg) scale(1.3)`,offset:.5},{transform:`translate(${x1}px,${y1}px) rotate(360deg) scale(1)`}],{duration:1050,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}).onfinish=()=>{g.remove();done()}};
    if(narrow()){jumpTo(fr,-90);setTimeout(go,900)}else go()});
});
/* ------------------------------------------------ 9. the curtain comes down */
safe('phir',()=>{const s=$('.phir');if(!motion){s.classList.add('shut');return}new IntersectionObserver(x=>x.forEach(v=>{const on=v.intersectionRatio>.55;if(on&&!s.classList.contains('shut')){quiet('whoosh');setTimeout(()=>quiet('ghungroo',.6),1500)}if(on)s.classList.add('shut');else if(v.intersectionRatio<.12)s.classList.remove('shut')}),{threshold:[0,.1,.3,.55,.8]}).observe(s)});

/* ------------------------------------------------ header, reveals, puppets, start */
safe('head',()=>{
  const top=$('.top'),as=$$('.top nav a'),secs=as.map(a=>$(a.hash));let py=0;
  const on=()=>{const y=scrollY;if(Math.abs(y-py)>8){top.classList.toggle('up',y>py&&y>vh*.5&&!top.contains(document.activeElement)&&$('#parda').hidden);py=y}let h=null;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<vh*.45)h=i});as.forEach((a,i)=>a.classList.toggle('here',i===h))};
  addEventListener('scroll',on,{passive:true});on();top.addEventListener('focusin',()=>top.classList.remove('up'));
  $$('.mot').forEach(b=>b.addEventListener('click',()=>{put(LS,'mannat-haveli-motion',motion?'off':'on');put(SS,'mh-y',String(scrollY/(H.scrollHeight-innerHeight)));const u=new URL(location.href);u.searchParams.delete('motion');u.hash='';history.replaceState(null,'',u);location.reload()}));
  const back=get(SS,'mh-y');if(back){put(SS,'mh-y',null);addEventListener('load',()=>setTimeout(()=>scrollTo(0,back*(H.scrollHeight-innerHeight)),60))}
  let rs;addEventListener('resize',()=>{vw=innerWidth;vh=innerHeight;clearTimeout(rs);rs=setTimeout(on,150)});
  const b=$('.burger'),pd=$('#parda'),set=v=>{pd.hidden=!v;b.setAttribute('aria-expanded',v);Kath.paused=v;if(lenis)v?lenis.stop():lenis.start();document.body.style.overflow=v?'hidden':''};b.addEventListener('click',()=>{sfx('whoosh');set(pd.hidden)});pd.addEventListener('click',e=>{if(e.target.closest('a,button'))set(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&!pd.hidden){set(false);b.focus()}});addEventListener('resize',()=>{if(!narrow()&&!pd.hidden)set(false)});
});
safe('reveal',()=>{
  if(!motion)return;const pz=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)),{rootMargin:'12% 0px'});$$('main>section').forEach(e=>pz.observe(e));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.3,rootMargin:'0px 0px -8% 0px'});$$('.tt').forEach(e=>{e.classList.add('rv');io.observe(e)});
});
/* the puppets hang through the whole show */
safe('puppets',()=>{if(motion){let sw=0;always.push((t,dt)=>{sw=lerp(sw,clamp(sv/900,-3,3),.1);if(Math.abs(sw)>.05)Kath.wind(Math.sin(t*3.1)*Math.abs(sw)*.9);Kath.tick(t,dt)})}else{let r=0;const d=()=>{if(!r)r=requestAnimationFrame(()=>{r=0;Kath.still()})};addEventListener('scroll',d,{passive:true});addEventListener('kath:again',d);addEventListener('resize',()=>setTimeout(d,160));const w=setInterval(()=>{if(Kath.ready()){clearInterval(w);setTimeout(d,60)}},60)}});
/* anchors: smooth, and they land with the cloth out of the way */
const jumpTo=(e,o)=>{if(!e)return;if(lenis)lenis.scrollTo(e,{offset:o||0,duration:1.2});else e.scrollIntoView({behavior:motion?'smooth':'auto',block:'start'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.hash.length<2)return;const t=$(a.hash);if(!t)return;e.preventDefault();a.blur();setTimeout(()=>jumpTo(a.hash==='#top'?document.body:t),20);history.replaceState(null,'',a.hash==='#top'?location.pathname+location.search:a.hash)});
if(motion&&!coarse&&window.Lenis){lenis=new Lenis({lerp:.11,smoothWheel:true})}
/* once the page is up, fetch the later pictures quietly so nothing arrives blank (not on data saver) */
addEventListener('load',()=>{const c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return;const q=$$('img[loading=lazy]');let i=0;const n=()=>{const e=q[i++];if(!e)return;e.loading='eager';(e.decode?e.decode():Promise.resolve()).catch(()=>{}).then(()=>setTimeout(n,25))};setTimeout(()=>{n();n()},2600)});
H.classList.add('go');requestAnimationFrame(frame);

})();
