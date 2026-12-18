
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
if(x+Math.max(dx,0)+w<leftEdge||x+Math.min(dx,0)>rightEdge)return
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
for(let i=0;i<250;i+=2){
const y=338+i
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const weight=smooth(i/90)*smooth((250-i)/140)
const expand=amount*1.7*weight
chest.drawImage(photo,1050,y+rise*weight,300,2,-expand,i,300+2*expand,2)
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
  if(left+w<leftEdge||left>rightEdge)return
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
if(x+32<leftEdge||x-32>rightEdge)continue
let u=t*s+p,v=(1+Math.sin(u))*.5
ctx.globalAlpha=v*v*(x<500?.64:.32)
ctx.fillStyle=k<.3?'#1a3b37':x<550||x>1410?'#ffe5a4':'#e5f6ff'
ctx.beginPath();ctx.ellipse(x+6*Math.cos(u),y+1.3*Math.sin(u),w*(.2+.45*v),.35+k*.68,0,0,7);ctx.fill()
}}

const landscape=document.getElementById('landscape')
const portrait=matchMedia('(max-aspect-ratio: 6/5)')
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let leftEdge=0,rightEdge=1913,last=0,frameId
function fitScene(){
 const {clientWidth:w,clientHeight:h}=landscape
 if(!w||!h)return
 const scale=Math.max(w/1913,h/822)
 const overflow=1913*scale-w
 const offset=portrait.matches?Math.min(overflow,Math.max(0,1200*scale-w/2)):overflow*.58
 landscape.style.setProperty('--portrait',-offset+'px')
 leftEdge=offset/scale
 rightEdge=(offset+w)/scale
 const top=(822-h/scale)/2
 ctx.canvas.width=Math.round(w/scale)
 ctx.canvas.height=Math.round(h/scale)
 ctx.setTransform(ctx.canvas.width*scale/w,0,0,ctx.canvas.height*scale/h,0,0)
 ctx.translate(-leftEdge,-top)
 if(!document.hidden)draw(performance.now()/1000)
}
function frame(now){
 const interval=1000/(portrait.matches?20:25)
 if(now-last>=interval){
  last=now-(now-last)%interval
  draw(now/1000)
 }
 frameId=requestAnimationFrame(frame)
}
function refreshScene(){
 cancelAnimationFrame(frameId)
 if(document.hidden)return
 fitScene()
 if(!reducedMotion.matches)frameId=requestAnimationFrame(frame)
}
function begin(){
 document.body.classList.add('ready')
 new ResizeObserver(fitScene).observe(landscape)
 portrait.addEventListener('change',fitScene)
 reducedMotion.addEventListener('change',refreshScene)
 document.addEventListener('visibilitychange',refreshScene)
 refreshScene()
}

const sound=document.getElementById('sound')
// A shared D-major pentatonic palette keeps long decays consonant across changes.
const harmonies=[
 [38,45,54,64], [35,42,50,57], [31,43,50,59],
 [33,45,52,62], [40,47,55,62], [42,49,57,64]
]
const paths=[[1,2,3,5],[0,2,4,5],[0,3,4],[0,1,2],[0,2,3],[0,1,2]]
const keys=[57,59,62,64,66,69,71,74]
const range=(min,max)=>min+Math.random()*(max-min)
const choose=items=>items[Math.floor(Math.random()*items.length)]
const pitch=midi=>440*2**((midi-69)/12)
let ac,master,nextBar,playing=false,harmony=0,lastKey=62,nextBird=0

function panAt(position){
 const pan=ac.createStereoPanner()
 pan.pan.value=position
 pan.connect(master)
 return pan
}
function partial(out,hz,t,level,attack,hold,release){
 const wave=ac.createOscillator(),env=ac.createGain()
 wave.frequency.value=hz
 const peak=t+attack,end=peak+hold+release
 env.gain.setValueAtTime(0,t)
 env.gain.linearRampToValueAtTime(level,peak)
 env.gain.linearRampToValueAtTime(level*.76,peak+hold)
 env.gain.exponentialRampToValueAtTime(.00001,end)
 env.gain.linearRampToValueAtTime(0,end+.04)
 wave.connect(env).connect(out)
 wave.start(t);wave.stop(end+.05)
}
function piano(key,t,position){
 const hz=pitch(key),level=range(.036,.054),out=panAt(position)
 // Slightly stretched overtones fade before the fundamental.
 for(const [ratio,strength,decay] of [[1,1,10],[2.001,.32,5],[3.005,.12,3],[4.011,.046,1.4],[5.024,.018,.8]]){
  partial(out,hz*ratio,t,level*strength,.026,.065,decay)
 }
 partial(out,hz*1.0016,t+.009,level*.27,.045,.12,7)
 partial(panAt(-position),hz,t+.33,level*.12,.2,.1,8)
}
function birds(t){
 const side=choose([-1,1])*range(.38,.72),out=panAt(side)
 const base=range(1400,2060)
 for(let i=0,count=choose([2,3,3,4]);i<count;i++){
  const start=t+i*.34+range(0,.05),length=range(.13,.25)
  const hz=base*range(.92,1.1),voice=ac.createOscillator(),env=ac.createGain()
  voice.frequency.setValueAtTime(hz,start)
  voice.frequency.exponentialRampToValueAtTime(hz*range(1.09,1.25),start+length*.36)
  voice.frequency.exponentialRampToValueAtTime(hz*range(.82,1.02),start+length)
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(range(.002,.004),start+.045)
  env.gain.linearRampToValueAtTime(0,start+length)
  voice.connect(env).connect(out)
  voice.start(start);voice.stop(start+length+.01)
 }
}
function composeUntil(limit){
 while(nextBar<limit){
  const t=nextBar,duration=range(9,14),chord=harmonies[harmony]
  chord.forEach((key,i)=>{
   const hz=pitch(key),level=[.052,.038,.033,.024][i]
   const attack=t<1?1.8:range(3.1,4.6)
   const start=t+i*.17
   for(const direction of [-1,1]){
    const pan=panAt(direction*(.08+i*.105))
    partial(pan,hz*(1+direction*.00085),start,level*.62,attack,duration-attack-1,15)
   }
   partial(master,hz*2,start,level*.08,attack+.3,duration-attack-1,12)
  })
  const count=t<1?2:choose([0,1,1,2,2,3])
  let at=t+range(1.7,3.8)
  const position=range(-.28,.28)
  for(let i=0;i<count;i++){
   const choices=keys.filter(k=>k!==lastKey&&Math.abs(k-lastKey)<=7)
   const related=choices.filter(k=>chord.some(n=>n%12===k%12))
   lastKey=choose(related.length&&i===0?related:choices)
   piano(lastKey,at,position+(lastKey-64)*.012)
   at+=range(1.55,3.3)
  }
  harmony=choose(paths[harmony])
  nextBar+=duration
 }
 while(nextBird<limit){
  birds(nextBird)
  nextBird+=range(39,93)
 }
}
function schedule(){
 if(!ac||ac.state!=='running')return
 const now=ac.currentTime
 nextBar=Math.max(nextBar,now+.03)
 if(nextBird<now)nextBird=now+range(18,36)
 composeUntil(now+35)
}
function syncSound(){
 sound.setAttribute('aria-pressed',String(playing))
 sound.title=playing?'Ton ausschalten':'Ton einschalten'
}
function ambience(){
 // Independent noise bands for the low roar, spray and intermittent leaves.
 function band(seconds,low,high,volume,position,rate,depth){
  const buffer=ac.createBuffer(1,Math.floor(ac.sampleRate*seconds),ac.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const source=ac.createBufferSource(),hp=ac.createBiquadFilter(),lp=ac.createBiquadFilter()
  source.buffer=buffer;source.loop=true
  hp.type='highpass';hp.frequency.value=low;hp.Q.value=.55
  lp.type='lowpass';lp.frequency.value=high;lp.Q.value=.58
  const gain=ac.createGain()
  gain.gain.value=volume
  source.connect(hp).connect(lp).connect(gain).connect(panAt(position))
  for(const speed of [rate,rate*1.73]){
   const drift=ac.createOscillator(),amount=ac.createGain()
   drift.frequency.value=speed;amount.gain.value=volume*depth/2
   drift.connect(amount).connect(gain.gain);drift.start()
  }
  source.start()
 }
 band(7.7,68,580,.106,0,.041,.09)
 band(6.3,315,2850,.036,-.32,.093,.15)
 band(8.9,380,3400,.031,.36,.078,.14)
 band(5.1,980,5500,.009,-.72,.034,.98)
 band(6.8,1200,4800,.008,.68,.026,.96)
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
 ambience()
 nextBird=ac.currentTime+range(21,38)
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
const controls=document.getElementById('controls')
const fullscreen=document.getElementById('fullscreen')
const root=document.documentElement
const standalone=matchMedia('(display-mode: standalone)')
let hideTimer
function revealControls(event){
 if(!document.body.classList.contains('ready'))return
 if(event?.type==='pointermove'&&event.pointerType==='touch')return
 controls.classList.add('visible')
 clearTimeout(hideTimer)
 hideTimer=setTimeout(()=>controls.classList.remove('visible'),2500)
}
document.addEventListener('pointermove',revealControls,{passive:true})
document.addEventListener('pointerdown',revealControls,{passive:true})

function syncFullscreen(){
 const active=!!(document.fullscreenElement||document.webkitFullscreenElement)
 fullscreen.hidden=!active&&(standalone.matches||!(document.fullscreenEnabled||document.webkitFullscreenEnabled))
 fullscreen.setAttribute('aria-pressed',String(active))
 fullscreen.title=active?'Vollbild beenden':'Vollbild'
}
fullscreen.onclick=async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement){
   await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  }else{
   await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
  }
 }catch{fullscreen.hidden=true}
}
for(const event of ['fullscreenchange','webkitfullscreenchange']){
 document.addEventListener(event,syncFullscreen)
}
syncFullscreen()

let wakeLock,requestPending=false
async function keepAwake(){
 if(!navigator.wakeLock||wakeLock||requestPending||document.hidden||!launch.disabled)return
 requestPending=true
 try{
  const lock=await navigator.wakeLock.request('screen')
  wakeLock=lock
  lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null},{once:true})
  if(document.hidden)releaseScreen()
 }catch{
  // Energy saving mode and browser settings may prevent a screen lock.
 }finally{requestPending=false}
}
function releaseScreen(){
 const lock=wakeLock
 wakeLock=null
 lock?.release().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>document.hidden?releaseScreen():keepAwake())
window.addEventListener('pagehide',releaseScreen)
window.addEventListener('pageshow',keepAwake)
if(window.isSecureContext&&location.protocol!=='file:'&&'serviceWorker' in navigator){
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Offline-Modus nicht verfügbar',error))
 })
}
const launch=document.getElementById('launch')
launch.onclick=()=>{
 launch.disabled=true
 keepAwake()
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

