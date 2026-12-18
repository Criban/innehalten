
const ctx=document.querySelector('canvas').getContext('2d')
let seed=38
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function layer(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const falls=[
[709,191,24,355,-13],[751,78,15,190,-5],[800,75,31,415,-27],[831,75,25,336,-22],[859,77,32,400,-27],[892,73,40,417,-25],[933,66,65,405,-14],[999,60,45,389,1],[1081,54,30,239,5],[1111,48,33,206,5],[1165,45,21,176,-2],[1309,124,15,154,-5],[1430,306,32,157,-5]
].map(([x,y,w,h,dx])=>{
let a=layer(w,h),b=layer(w,512)
for(let i=0;i<w*13;i++){
let u=rand()*w,v=rand()*512,r=1+rand()*5,s=8+rand()*48
for(let j of [-512,0,512]){
b.save();b.translate(u,v+j);b.scale(r,s)
let g=b.createRadialGradient(0,0,0,0,0,1)
g.addColorStop(0,'rgba(255,251,242,'+(.1+rand()*.32)+')');g.addColorStop(1,'rgba(255,255,255,0)')
b.fillStyle=g;b.fillRect(-1,-1,2,2);b.restore()
}}
let masks=[a.createLinearGradient(0,0,w,0),a.createLinearGradient(0,0,0,h)]
for(let m of masks)for(let [p,k] of [[0,0],[.22,1],[.68,1],[1,0]])m.addColorStop(p,'rgba(0,0,0,'+k+')')
return t=>{
let d=(t*(125+w)+x)%512
a.clearRect(0,0,w,h);a.globalCompositeOperation='source-over'
a.drawImage(b.canvas,0,d-512);a.drawImage(b.canvas,0,d)
a.globalCompositeOperation='destination-in'
for(let m of masks){a.fillStyle=m;a.fillRect(0,0,w,h)}
ctx.save();ctx.transform(1,0,dx/h,1,x,y);ctx.globalAlpha=.54;ctx.drawImage(a.canvas,0,0);ctx.restore()
}})
let waves=[]
for(let [l,r,top,bottom] of [[343,993,568,639],[505,770,641,677],[1410,1620,565,650],[1560,1650,650,670],[1610,1650,675,688],[1620,1770,578,640],[330,495,625,668]]){
for(let i=0;i<(r-l)*(bottom-top)/90;i++)waves.push([l+rand()*(r-l),top+rand()*(bottom-top),rand()*6.28,1+rand()*2,3+rand()*22,rand()])
}
const photo=document.querySelector('img')
const chest=layer(300,250)
function breathe(t){
if(!photo.naturalWidth)return
const amount=(1-Math.cos(t*2*Math.PI/6))/2
const rise=amount*2.9
chest.clearRect(0,0,300,250)
for(let i=0;i<250;i++){
const y=338+i
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const weight=smooth(i/90)*smooth((250-i)/140)
const expand=amount*1.7*weight
chest.drawImage(photo,1050,y+rise*weight,300,1,-expand,i,300+2*expand,1)
}
ctx.save()
ctx.globalAlpha=1
ctx.drawImage(chest.canvas,1050,338)
ctx.restore()
}

// Each branch bends about its stem. Feather the margins into the still landscape.
const foliage=[
 // stem, tip, horizontal and vertical mask radii, period, wind delay, tip travel
 [21,500,130,344,104,121,7.8,0,2.5],
 [37,519,252,537,143,65,9.3,.55,2.9],
 [359,8,351,61,73,44,5.9,.9,1.05],
 [448,13,461,91,67,48,6.6,1.3,1.4],
 [490,25,534,68,46,39,5.3,1.6,1.1],
 [1855,179,1744,118,92,76,10.4,2.2,2.2],
 [1850,188,1718,233,103,88,9.1,2.5,2.7],
 [1856,186,1881,72,49,72,8.5,2.8,1.9],
 [1907,646,1779,684,94,64,7.3,3.2,2.2],
 [1892,749,1706,793,112,77,8.7,3.6,2.6]
].map(([sx,sy,x,y,rx,ry,period,delay,travel])=>{
 const left=x-rx,top=y-ry,w=2*rx,h=2*ry
 const patch=layer(w,h),mask=layer(w,h)
 mask.scale(rx,ry)
 const fade=mask.createRadialGradient(1,1,0,1,1,1)
 fade.addColorStop(0,'white');fade.addColorStop(.42,'white');fade.addColorStop(1,'rgba(255,255,255,0)')
 mask.fillStyle=fade;mask.fillRect(0,0,2,2)
 const amplitude=travel/Math.hypot(x-sx,y-sy)
 return t=>{
  const u=t-delay
  const breeze=Math.max(0,Math.min(1,.49+.48*Math.sin(.28*u)+.25*Math.sin(.47*u+1)))
  const phase=u*2*Math.PI/period
  const angle=amplitude*breeze*breeze*(3-2*breeze)*(.77*Math.sin(phase)+.23*Math.sin(2.31*phase+delay))
  if(Math.abs(angle)<.00001)return
  patch.clearRect(0,0,w,h)
  patch.save()
  patch.translate(sx-left,sy-top);patch.rotate(angle);patch.translate(-sx,-sy)
  patch.drawImage(photo,left-8,top-8,w+16,h+16,left-8,top-8,w+16,h+16)
  patch.restore()
  patch.globalCompositeOperation='destination-in'
  patch.drawImage(mask.canvas,0,0)
  patch.globalCompositeOperation='source-over'
  ctx.drawImage(patch.canvas,left,top)
 }
})

function draw(t){
ctx.clearRect(0,0,1913,822)
ctx.globalAlpha=1;for(const sway of foliage)sway(t);breathe(t);for(let f of falls)f(t)
for(let [x,y,p,s,w,k] of waves){
let u=t*s+p,v=(1+Math.sin(u))*.5
ctx.globalAlpha=v*v*(x<500?.64:.32)
ctx.fillStyle=k<.3?'#1a3b37':x<550||x>1410?'#ffe5a4':'#e5f6ff'
ctx.beginPath();ctx.ellipse(x+6*Math.cos(u),y+1.3*Math.sin(u),w*(.2+.45*v),.35+k*.68,0,0,7);ctx.fill()
}}

let last=0
function frame(now){
 if(now-last>=33){draw(now/1000);last=now}
 requestAnimationFrame(frame)
}
function begin(){
 document.body.classList.add('ready')
 requestAnimationFrame(frame)
}


;

const sound=document.getElementById('sound')
const chords=[[38,45,54,64],[33,45,52,59],[35,42,50,57],[31,43,50,59],[38,45,52,66],[35,42,54,62],[31,43,50,57],[33,45,52,62]]
const tune=[[69,76],[73,69],[66,64],[71,69],[76,78],[73,69],[71,66],[64,61]]
let ac,master,nextBar,bar=0,playing=false
function note(n,t,attack,length,volume,cents=0){
 const o=ac.createOscillator(),g=ac.createGain()
 o.frequency.value=440*2**((n-69+cents/100)/12)
 g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(volume,t+attack)
 g.gain.exponentialRampToValueAtTime(.00001,t+length)
 o.connect(g).connect(master);o.start(t);o.stop(t+length+.05)
}
function schedule(){
 if(!ac||ac.state!=='running')return
 nextBar=Math.max(nextBar,ac.currentTime+.03)
 while(nextBar<ac.currentTime+12){
 const i=bar%8,t=nextBar
 chords[i].forEach((n,j)=>{
 note(n,t+j*(bar===0 ? .025 : .22),bar===0 ? .12 : 3.8,20,.075)
 note(n,t+j*.22,4.2,19,.035,4)
 })
 tune[i].forEach((n,j)=>{
 const s=t+2.4+j*3.1
 note(n,s,.18,8,.042);note(n+12,s,.09,3,.008);note(n,s+.72,.3,7,.011,-4)
 })
 bar++;nextBar+=8
 }
}
function syncSound(){
 sound.setAttribute('aria-pressed',String(playing))
 sound.title=playing?'Ton ausschalten':'Ton einschalten'
}
function waterfall(){
 const buffer=ac.createBuffer(2,ac.sampleRate*8,ac.sampleRate)
 for(let channel=0;channel<2;channel++){
  const samples=buffer.getChannelData(channel)
  let low=0
  for(let i=0;i<samples.length;i++){
   const noise=Math.random()*2-1
   low+=.07*(noise-low)
   samples[i]=low*2.6+noise*.17
  }
  for(let i=0;i<256;i++){
   samples[i]*=i/256
   samples[samples.length-1-i]*=i/256
  }
 }
 const source=ac.createBufferSource(),high=ac.createBiquadFilter(),soft=ac.createBiquadFilter()
 source.buffer=buffer;source.loop=true
 high.type='highpass';high.frequency.value=95
 soft.type='lowpass';soft.frequency.value=4800
 const bed=ac.createGain()
 bed.gain.value=.043
 source.connect(high).connect(soft).connect(bed).connect(master)
 for(const hz of [.073,.119]){
  const drift=ac.createOscillator(),depth=ac.createGain()
  drift.frequency.value=hz;depth.gain.value=.0025
  drift.connect(depth).connect(bed.gain);drift.start()
 }
 source.start()
}

function setup(){
 ac=new AudioContext()
 master=ac.createGain();const fadeIn=ac.createGain()
 const startTime=ac.currentTime
 fadeIn.gain.setValueAtTime(0,startTime)
 for(let i=1;i<=60;i++){
   const progress=i/60
   fadeIn.gain.linearRampToValueAtTime(progress*progress*(3-2*progress),startTime+i/10)
 }
 master.gain.value=.45
 master.connect(fadeIn).connect(ac.destination)
 waterfall()
 nextBar=ac.currentTime+.03
 let muted=false
 function updateAudio(){
   playing=!muted && ac.state==='running'
   syncSound()
   sound.classList.toggle('prompt',!playing&&!muted)
   if(playing)schedule()
 }
 function resumeAudio(){
   if(muted||document.hidden||ac.state==='closed')return
   if(ac.state==='running'){updateAudio();return}
   ac.resume().then(updateAudio,updateAudio)
 }
 ac.onstatechange=updateAudio
 updateAudio()
 resumeAudio()
 setInterval(schedule,1500)
 sound.onclick=()=>{
   if(playing){
     muted=true
     master.gain.setTargetAtTime(0,ac.currentTime,.07)
     updateAudio()
     setTimeout(()=>{if(muted)ac.suspend()},450)
   }else{
     muted=false
     master.gain.setTargetAtTime(.45,ac.currentTime,.32)
     resumeAudio()
   }
 }
 function unlock(e){
   if(playing||muted||sound.contains(e.target)||e.repeat)return
   if(e.type==='keydown'&&e.key==='Tab')return
   resumeAudio()
 }
 for(const type of ['pointerdown','pointerup','click','keydown','touchend']){
   document.addEventListener(type,unlock,{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',resumeAudio)
 window.addEventListener('pageshow',resumeAudio)
 window.addEventListener('focus',resumeAudio)
}
let hideSoundTimer
function revealSound(event){
 if(sound.hidden||!document.body.classList.contains('ready'))return
 if(event.type==='pointermove'&&event.pointerType==='touch')return
 if(event.type==='pointerdown'&&event.pointerType==='mouse')return
 sound.classList.add('visible')
 clearTimeout(hideSoundTimer)
 hideSoundTimer=setTimeout(()=>sound.classList.remove('visible'),2500)
}
document.addEventListener('pointermove',revealSound,{passive:true})
document.addEventListener('pointerdown',revealSound,{passive:true})
const launch=document.getElementById('launch')
launch.onclick=()=>{
 launch.disabled=true
const startedAt=Date.now()
 function updateElapsed(){
   const seconds=Math.max(0,Math.floor((Date.now()-startedAt)/1000))
   const pad=n=>String(n).padStart(2,'0')
   const time=pad(Math.floor(seconds/60))+':'+pad(seconds%60)
   const digits=document.getElementById('elapsed')
   digits.textContent=time
   digits.style.fontSize=Math.min(9,46/time.length)+'px'
   document.getElementById('cycle').setAttribute('aria-label','Vergangene Zeit in Minuten und Sekunden: '+time)
 }
 updateElapsed()
 setInterval(updateElapsed,1000)
 document.addEventListener('visibilitychange',updateElapsed)
 const welcome=document.getElementById('welcome')
 welcome.inert=true
 welcome.classList.add('leaving')
 setTimeout(()=>welcome.hidden=true,1000)
 sound.hidden=false
 if(window.AudioContext){
   try{setup()}catch{sound.hidden=true}
 }else sound.hidden=true
 if(photo.complete)begin()
 else photo.addEventListener('load',begin,{once:true})
}

