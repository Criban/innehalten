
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
const photo=document.querySelector('#landscape img')
const places=[
 {id:'waterfall',name:'Am Wasserfall',description:'Wasserrauschen · Vögel',image:'wasserfall.webp',surpriseImage:'wasserfall-nina.webp',alt:'Eine Frau meditiert vor einem Wasserfall im warmen Morgenlicht'},
 {id:'beach',name:'Am Meer',description:'Sanfte Wellen · Abendwind',image:'strand.png',preview:'strand.webp',surpriseImage:'strand-nina.webp',alt:'Eine Frau meditiert an einem einsamen Strand im Sonnenuntergang'}
]
let activePlace=places[0]
let requestedPlace=activePlace
let pendingPlace=activePlace
let placeLoad=0
let ninaMode=false
const placeDialog=document.getElementById('place-dialog')
const placeButton=document.getElementById('choose-place')
const placeError=document.getElementById('place-error')

function markPlace(){
 for(const button of document.getElementById('place-grid').querySelectorAll('button')){
  button.setAttribute('aria-pressed',String(button.dataset.place===pendingPlace.id))
 }
}

for(const place of places){
 const button=document.createElement('button')
 button.className='place-option'
 button.dataset.place=place.id
 button.type='button'
 const image=new Image()
 image.src=place.preview||place.image
 image.alt=''
 const title=document.createElement('strong')
 title.textContent=place.name
 const description=document.createElement('span')
 description.textContent=place.description
 const check=document.createElement('span')
 check.className='place-check'
 check.textContent='✓'
 check.setAttribute('aria-hidden','true')
 button.append(image,title,description,check)
 button.onclick=()=>{pendingPlace=place;markPlace()}
 document.getElementById('place-grid').append(button)
}

function choosePlace(place,remember=false){
 const sequence=++placeLoad
 requestedPlace=place
 const image=ninaMode?place.surpriseImage:place.image
 const start=document.getElementById('launch')
 start.disabled=true
 placeError.hidden=true
 const candidate=new Image()
 candidate.src=image
 candidate.decode().then(()=>{
  if(sequence!==placeLoad)return
  activePlace=place
  photo.src=image
  photo.alt=place.alt
  placeButton.querySelector('img').src=ninaMode?image:place.preview||image
  document.getElementById('place-name').textContent=place.name
  if(remember){try{localStorage.setItem('innehalten.place',place.id)}catch{}}
  start.disabled=false
 }).catch(()=>{
  if(sequence!==placeLoad)return
  requestedPlace=activePlace
  placeError.hidden=false
  start.disabled=false
 })
}

const menu=document.getElementById('welcome-menu')
const menuButton=document.getElementById('open-menu')
menuButton.onclick=()=>menu.showModal()
menu.addEventListener('click',event=>{
 if(event.target!==menu)return
 const bounds=menu.getBoundingClientRect()
 if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)menu.close()
})
placeButton.onclick=()=>{menu.close();pendingPlace=activePlace;markPlace();placeDialog.showModal()}
document.getElementById('apply-place').onclick=()=>{choosePlace(pendingPlace,true);placeDialog.close()}
try{
 const remembered=places.find(place=>place.id===localStorage.getItem('innehalten.place'))
 if(remembered&&remembered!==activePlace)choosePlace(remembered)
}catch{}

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
const foliage=makeFoliage([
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
])
const beachGrass=makeFoliage([[30,805,75,646,75,120,7.2,.7,2.1],[1902,790,1815,625,94,120,8.7,1.6,2.4],[1902,515,1850,440,64,75,6.8,2.3,1.8]])
function makeFoliage(branches){return branches.map(([sx,sy,x,y,rx,ry,period,delay,travel])=>{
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
})}

const ocean=layer(980,275)
const oceanMask=layer(980,275)
{
 const g=oceanMask
 const vertical=g.createLinearGradient(0,0,0,275)
 for(const [p,a] of [[0,0],[.12,1],[.74,1],[1,0]])vertical.addColorStop(p,'rgba(0,0,0,'+a+')')
 g.fillStyle=vertical
 g.fillRect(0,0,980,275)
 g.globalCompositeOperation='destination-in'
 const horizontal=g.createLinearGradient(0,0,980,0)
 // Fade beside the seated figure.
 horizontal.addColorStop(0,'black')
 horizontal.addColorStop(.8,'black')
 horizontal.addColorStop(1,'transparent')
 g.fillStyle=horizontal
 g.fillRect(0,0,980,275)
}
// Ripples visible beside the woman even in the mobile portrait crop.
const shorePatches=[
 [950,415,130,130],
 [1317,415,254,126]
].map(([x,y,w,h])=>{
 const patch=layer(w,h),mask=layer(w,h)
 mask.scale(w/2,h/2)
 const fade=mask.createRadialGradient(1,1,0,1,1,1)
 fade.addColorStop(0,'black')
 fade.addColorStop(.45,'black')
 fade.addColorStop(1,'transparent')
 mask.fillStyle=fade
 mask.fillRect(0,0,2,2)
 return t=>{
  if(x+w<leftEdge||x>rightEdge)return
  patch.clearRect(0,0,w,h)
  patch.globalCompositeOperation='source-over'
  for(let row=0;row<h;row+=2){
   const shift=Math.sin(t*.85+row*.055)*2.1
   patch.drawImage(photo,x,y+row+shift,w,2,0,row,w,2)
  }
  patch.globalCompositeOperation='destination-in'
  patch.drawImage(mask.canvas,0,0)
  ctx.drawImage(patch.canvas,x,y)
 }
})
const glints=Array.from({length:145},()=>[455+rand()*200,424+rand()*218,rand()*6.28,5+rand()*27,rand()])
let beachRenderer
function drawFallbackOcean(t){
 ocean.clearRect(0,0,980,275)
 ocean.globalCompositeOperation='source-over'
 for(let y=0;y<275;y+=2){
  const shift=Math.sin(t*.85+y*.028)*(1+y*.016)
  ocean.drawImage(photo,0,408+y+shift,980,2,0,y,980,2)
 }
 ocean.globalCompositeOperation='destination-in'
 ocean.drawImage(oceanMask.canvas,0,0)
 ctx.globalAlpha=1
 ctx.drawImage(ocean.canvas,0,408)
 for(const ripple of shorePatches)ripple(t)
 for(const [x,y,phase,width,strength] of glints){
  const pulse=Math.pow((1+Math.sin(t*1.6+phase))*.5,3)
  ctx.globalAlpha=pulse*strength*.26
  ctx.fillStyle='#ffe9b5'
  ctx.fillRect(x+Math.sin(t+phase)*4,y,width*pulse,1)
 }
 ctx.globalAlpha=1
}
function drawBeach(t){
 if(!beachRenderer?.draw(t)){
  drawFallbackOcean(t)
  breathe(t)
 }
 for(const sway of beachGrass)sway(t)
}

function draw(t){
ctx.clearRect(0,0,1913,822)
if(activePlace.id==='beach'){drawBeach(t);return}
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
 if(activePlace.id==='beach')beachRenderer?.resize(w,h,leftEdge,top,scale)
 if(!document.hidden)draw(performance.now()/1000)
}
function frame(now){
 const interval=1000/(activePlace.id==='beach'&&beachRenderer?60:portrait.matches?20:25)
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
 if(activePlace.id==='beach'&&beachRenderer===undefined){
  try{beachRenderer=createBeachRenderer(photo)}
  catch(error){
   console.warn('Meeresanimation verwendet Canvas 2D.',error)
   beachRenderer=null
  }
 }
 if(activePlace.id==='beach')beachRenderer?.updatePhoto(photo)
 document.body.classList.add('ready')
 scheduleControlsHide()
 const observer=new ResizeObserver(fitScene)
 observer.observe(landscape)
 const signal=session.signal
 signal.addEventListener('abort',()=>{
  observer.disconnect()
  beachRenderer?.hide()
  cancelAnimationFrame(frameId)
 })
 portrait.addEventListener('change',fitScene,{signal})
 reducedMotion.addEventListener('change',refreshScene,{signal})
 document.addEventListener('visibilitychange',refreshScene,{signal})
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
let ac,master,background,nextBar,playing=false,harmony=0,lastKey=62,nextBird=0

function panAt(position){
 const pan=ac.createStereoPanner()
 pan.pan.value=position
 pan.connect(background)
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
function gong(){
 if(!playing||ac?.state!=='running')return
 const t=ac.currentTime+.03,hz=pitch(62)
 // A soft singing-bowl strike with metallic overtones that fade into the music.
 for(const [ratio,level,decay] of [[1,.14,10],[1.003,.045,8],[2.01,.035,6],[2.76,.024,3],[4.07,.009,1.5]]){
  partial(master,hz*ratio,t,level,.045,.12,decay)
 }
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
   partial(background,hz*2,start,level*.08,attack+.3,duration-attack-1,12)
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
 while(activePlace.id==='waterfall'&&nextBird<limit){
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
 if(activePlace.id==='beach'){
  band(8.7,70,480,.077,0,.13,.98)
  band(9.6,220,2100,.050,-.16,.13,.99)
  band(11.9,360,2600,.033,.23,.105,.94)
  band(6.7,900,4200,.009,-.65,.038,.8)
  band(8.4,850,3600,.007,.65,.032,.8)
  return
 }
 band(7.7,68,580,.106,0,.041,.09)
 band(6.3,315,2850,.036,-.32,.093,.15)
 band(8.9,380,3400,.031,.36,.078,.14)
 band(5.1,980,5500,.009,-.72,.034,.98)
 band(6.8,1200,4800,.008,.68,.026,.96)
}
function setup(){
 const signal=session.signal
 ac=new AudioContext()
 harmony=0
 lastKey=62
 master=ac.createGain();background=ac.createGain()
 const startTime=ac.currentTime
 background.gain.setValueAtTime(0,startTime)
 for(let i=1;i<=60;i++){
   const progress=i/60
   background.gain.linearRampToValueAtTime(progress*progress*(3-2*progress),startTime+i/10)
 }
 master.gain.value=.45
 output=ac.createGain()
 background.connect(master).connect(output).connect(ac.destination)
 ambience()
 nextBird=ac.currentTime+range(21,38)
 nextBar=ac.currentTime+.03
 let muted=false,startGongPlayed=false
 function updateAudio(){
   if(ending||signal.aborted)return
   playing=!muted && ac.state==='running'
   syncSound()
   sound.classList.toggle('prompt',!playing&&!muted)
   if(playing){
     if(!startGongPlayed){
       startGongPlayed=true
       gong()
     }
     schedule()
   }
 }
 function resumeAudio(){
   if(ending||signal.aborted||muted||document.hidden||ac.state==='closed')return
   if(ac.state==='running'){updateAudio();return}
   ac.resume().then(updateAudio,updateAudio)
 }
 ac.onstatechange=updateAudio
 updateAudio()
 resumeAudio()
 const scheduler=setInterval(schedule,1500)
 signal.addEventListener('abort',()=>clearInterval(scheduler))
 sound.onclick=()=>{
   if(playing){
     muted=true
     master.gain.setTargetAtTime(0,ac.currentTime,.07)
     updateAudio()
     setTimeout(()=>{if(muted&&!signal.aborted)ac.suspend()},450)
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
   document.addEventListener(type,unlock,{capture:true,passive:true,signal})
 }
 document.addEventListener('visibilitychange',resumeAudio,{signal})
 window.addEventListener('pageshow',resumeAudio,{signal})
 window.addEventListener('focus',resumeAudio,{signal})
}
const controls=document.getElementById('controls')
const fullscreen=document.getElementById('fullscreen')
const root=document.documentElement
const standalone=matchMedia('(display-mode: standalone)')
let hideTimer
function scheduleControlsHide(){
 clearTimeout(hideTimer)
 hideTimer=setTimeout(()=>{
  if(finish.classList.contains('holding'))return
  controls.classList.remove('visible')
  document.body.classList.add('cursor-hidden')
 },2500)
}
function revealControls(event){
 if(ending||!document.body.classList.contains('ready'))return
 if(event?.type==='pointermove'&&event.pointerType==='touch')return
 document.body.classList.remove('cursor-hidden')
 controls.classList.add('visible')
 scheduleControlsHide()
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
 if(ending||!navigator.wakeLock||wakeLock||requestPending||document.hidden||!launch.disabled)return
 requestPending=true
 try{
  const lock=await navigator.wakeLock.request('screen')
  wakeLock=lock
  lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null},{once:true})
  if(document.hidden||ending||!launch.disabled)releaseScreen()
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
let session,startedAt,output,ending=false
const welcome=document.getElementById('welcome')
let secretKeys=''
function activateNina(){
 if(ninaMode)return
 ninaMode=true
 choosePlace(requestedPlace)
}
document.addEventListener('keydown',event=>{
 if(welcome.hidden||welcome.inert||menu.open||placeDialog.open||event.ctrlKey||event.metaKey||event.altKey||event.repeat)return
 if(event.key.length!==1){secretKeys='';return}
 secretKeys=(secretKeys+event.key.toLowerCase()).slice(-4)
 if(secretKeys==='nina'){
  secretKeys=''
  activateNina()
 }
})
let sunTaps=0,lastSunTap=-Infinity
welcome.querySelector('svg').addEventListener('click',event=>{
 if(welcome.hidden||welcome.inert||menu.open||placeDialog.open)return
 sunTaps=event.timeStamp-lastSunTap<=1000?sunTaps+1:1
 lastSunTap=event.timeStamp
 if(sunTaps===5){
  sunTaps=0
  activateNina()
 }
})
const greeting=document.getElementById('greeting')

function greetingForHour(hour){
 if(hour>=5&&hour<11)return 'Beginne den Tag bei dir.'
 if(hour>=11&&hour<18)return 'Ein Moment zum Durchatmen.'
 if(hour>=18&&hour<23)return 'Lass den Tag langsam los.'
 return 'Die Welt darf leiser werden.'
}

function updateGreeting(){
 if(welcome.hidden||welcome.inert)return
 greeting.textContent=greetingForHour(new Date().getHours())
}

updateGreeting()
document.addEventListener('visibilitychange',updateGreeting)
window.addEventListener('pageshow',updateGreeting)
setInterval(updateGreeting,60000)
const scene=document.getElementById('scene')
const closing=document.getElementById('closing')
const parting=document.getElementById('parting')
const messages=[
 'Nimm ein Stück dieser Ruhe mit in deinen Tag.',
 'Auch eine kleine Pause ist wertvoll.',
 'Lass dir noch einen Atemzug Zeit, bevor du weitergehst.',
 'Du hast dir selbst einen Moment Ruhe geschenkt.',
 'Spür noch kurz nach, wie es dir gerade geht.'
]
const launch=document.getElementById('launch')
launch.onclick=()=>{
 session=new AbortController()
 launch.disabled=true
 keepAwake()
 startedAt=Date.now()
 const cycleSeconds=300
 let completedCycles=0
 function updateElapsed(){
   if(ending)return
   const seconds=Math.max(0,Math.floor((Date.now()-startedAt)/1000))
   const cycles=Math.floor(seconds/cycleSeconds)
   if(cycles>completedCycles){
     completedCycles=cycles
     gong()
   }
   const pad=n=>String(n).padStart(2,'0')
   const time=pad(Math.floor(seconds/60))+':'+pad(seconds%60)
   const digits=document.getElementById('elapsed')
   digits.textContent=time
   digits.style.fontSize=Math.min(9,46/time.length)+'px'
   const remainder=seconds%cycleSeconds
   const progress=seconds>0&&remainder===0?1:remainder/cycleSeconds
   document.getElementById('arc').style.strokeDashoffset=String(100*(1-progress))
   document.getElementById('cycle').setAttribute('aria-label','Vergangene Zeit in Minuten und Sekunden: '+time)
 }
 updateElapsed()
 const clock=setInterval(updateElapsed,1000)
 session.signal.addEventListener('abort',()=>clearInterval(clock))
 document.addEventListener('visibilitychange',updateElapsed,{signal:session.signal})
 welcome.inert=true
 welcome.classList.add('leaving')
 setTimeout(()=>welcome.hidden=true,1000)
 sound.hidden=false
 if(window.AudioContext){
   try{setup()}catch{sound.hidden=true}
 }else sound.hidden=true
 if(photo.complete&&photo.naturalWidth)begin()
 else photo.addEventListener('load',begin,{once:true})
}


function formatDuration(seconds){
 const minutes=Math.floor(seconds/60)
 const rest=seconds%60
 const parts=[]
 if(minutes)parts.push(minutes===1?'1 Minute':minutes+' Minuten')
 if(rest||!minutes)parts.push(rest===1?'1 Sekunde':rest+' Sekunden')
 return parts.join(' · ')
}

const finish=document.getElementById('finish')
let holdTimer,holdPointer,holdKey

function cancelFinishHold(){
 if(!holdTimer)return
 clearTimeout(holdTimer)
 holdTimer=null
 holdPointer=null
 holdKey=null
 finish.classList.remove('holding')
 revealControls()
}

function startFinishHold(){
 finish.classList.add('holding')
 revealControls()
 holdTimer=setTimeout(()=>{
  cancelFinishHold()
  finishMeditation()
 },1000)
}

finish.addEventListener('pointerdown',event=>{
 if(event.button!==0||!event.isPrimary||holdTimer||ending||!session)return
 holdPointer=event.pointerId
 finish.setPointerCapture(holdPointer)
 startFinishHold()
})
finish.addEventListener('pointermove',event=>{
 if(event.pointerId!==holdPointer)return
 const bounds=finish.getBoundingClientRect()
 if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)cancelFinishHold()
})
for(const type of ['pointerup','pointercancel','lostpointercapture']){
 finish.addEventListener(type,event=>{
  if(event.pointerId===holdPointer)cancelFinishHold()
 })
}
finish.addEventListener('contextmenu',event=>event.preventDefault())
finish.addEventListener('keydown',event=>{
 if(event.key!==' '&&event.key!=='Enter')return
 event.preventDefault()
 if(event.repeat||holdTimer||ending||!session)return
 holdKey=event.key
 startFinishHold()
})
finish.addEventListener('keyup',event=>{
 if(event.key===holdKey)cancelFinishHold()
})
finish.addEventListener('blur',cancelFinishHold)
window.addEventListener('blur',cancelFinishHold)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)cancelFinishHold()
})

function finishMeditation(){
 if(ending||!session)return
 ending=true
 const seconds=Math.max(0,Math.floor((Date.now()-startedAt)/1000))
 document.getElementById('duration').textContent=formatDuration(seconds)
 parting.textContent=choose(messages.filter(text=>text!==parting.textContent))
 scene.inert=true
 controls.classList.remove('visible')
 clearTimeout(hideTimer)
 document.body.classList.remove('cursor-hidden')
 releaseScreen()
 if(document.fullscreenElement||document.webkitFullscreenElement){
  Promise.resolve((document.exitFullscreen||document.webkitExitFullscreen).call(document)).catch(()=>{})
 }
 // Start at the current opacity even if the opening fade is still running.
 const fade=scene.animate([{opacity:getComputedStyle(scene).opacity},{opacity:0}],
  {duration:5000,easing:'ease-in-out',fill:'forwards'})
 if(output&&ac.state==='running'){
  output.gain.setValueAtTime(1,ac.currentTime)
  output.gain.linearRampToValueAtTime(0,ac.currentTime+5)
 }
 setTimeout(()=>{
  session.abort()
  session=null
  if(ac){
   ac.onstatechange=null
   ac.close().catch(()=>{})
   ac=null
  }
  output=null
  master=null
  background=null
  playing=false
  sound.onclick=null
  sound.classList.remove('prompt')
  syncSound()
  document.body.classList.remove('ready')
  fade.cancel()
  closing.hidden=false
  document.getElementById('thanks').focus({preventScroll:true})
 },5000)
}

document.getElementById('restart').onclick=()=>{
 resetCards()
 closing.hidden=true
 scene.inert=false
 launch.disabled=false
 ending=false
 welcome.classList.remove('leaving')
 welcome.hidden=false
 welcome.inert=false
 updateGreeting()
 launch.focus({preventScroll:true})
}

// Prepare the image before the share tap so the native picker keeps user activation.
const shareDialog=document.getElementById('share-dialog')
let previewCard=document.getElementById('share-preview')
const saveCard=document.getElementById('save-card')
const sendCard=document.getElementById('send-card')
const shareStatus=document.getElementById('share-status')
const includeTime=document.getElementById('include-time')
const cardPreview=previewCard.parentElement
const placeholder=previewCard
const cards=new Map()
let generation=0,cardFile=null

function clearCard(){
 generation++
 cardFile=null
 sendCard.hidden=true
 saveCard.removeAttribute('href')
 cardPreview.setAttribute('aria-busy','false')
 if(previewCard!==placeholder)previewCard.replaceWith(placeholder)
 previewCard=placeholder
}

function resetCards(){
 clearCard()
 for(const entry of cards.values()){
  if(entry.url)URL.revokeObjectURL(entry.url)
 }
 cards.clear()
}

function paintCard(height,withTime){
 const canvas=document.createElement('canvas')
 canvas.width=1080
 canvas.height=height
 const g=canvas.getContext('2d')
 const story=height===1920
 const base=story?1260:930
 const sky=story?1300:960
 const scale=Math.max(1080/photo.naturalWidth,sky/photo.naturalHeight)
 const width=scale*photo.naturalWidth
 // Keep the focus of the current landscape in the portrait crop.
 const x=Math.max(1080-width,Math.min(0,540-width*.627))
 g.fillStyle='#10130f'
 g.fillRect(0,0,1080,height)
 g.drawImage(photo,x,0,width,scale*photo.naturalHeight)
 const shade=g.createLinearGradient(0,sky*.57,0,sky)
 shade.addColorStop(0,'rgba(16,19,15,0)')
 shade.addColorStop(.64,'rgba(16,19,15,.72)')
 shade.addColorStop(1,'#10130f')
 g.fillStyle=shade
 g.fillRect(0,0,1080,sky)
 g.save()
 g.translate(540-81,base-149)
 g.scale(1.5,1.5)
 g.lineWidth=2.4
 g.strokeStyle='#f0cb90'
 g.lineCap='round'
 g.stroke(new Path2D(document.getElementById('sunrise').getAttribute('d')))
 g.restore()
 g.textAlign='center'
 g.fillStyle='#fff2da'
 g.font='300 100px Cormorant, Georgia, serif'
 g.fillText('Ein Moment für mich.',540,base+64,940)
 if(withTime){
  g.fillStyle='#ebcc9d'
  g.font='40px system-ui, sans-serif'
  g.fillText(document.getElementById('duration').textContent,540,base+151,930)
 }
 const y=base+(withTime?278:204)
 g.fillStyle='#f5dfb9'
 g.font='42px Georgia, serif'
 g.fillText('innehalten.jetzt',540,y)
 return canvas
}

// One entry per format and duration choice, including work already in progress.
async function buildCard(entry,height,withTime){
 // Give the browser a frame to show the loader before drawing the large canvas.
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
 await document.fonts.load('300 100px Cormorant').catch(()=>{})
 if(cards.get(entry.key)!==entry)return
 const canvas=paintCard(height,withTime)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.93))
 if(cards.get(entry.key)!==entry)return
 if(!blob)throw Error('JPEG')
 entry.url=URL.createObjectURL(blob)
 const image=placeholder.cloneNode(false)
 image.src=entry.url
 await image.decode()
 entry.image=image
 entry.blob=blob
}

async function prepareCard(){
 const current=++generation
 const height=Number(shareDialog.querySelector(':checked[name="format"]').value)
 const withTime=includeTime.checked
 const key=height+'-'+withTime
 let entry=cards.get(key)
 if(!entry){
  entry={key}
  cards.set(key,entry)
  entry.ready=buildCard(entry,height,withTime).catch(error=>{
   if(cards.get(key)===entry){
    cards.delete(key)
    if(entry.url)URL.revokeObjectURL(entry.url)
   }
   throw error
  })
 }
 try{
  if(!entry.image){
   cardPreview.setAttribute('aria-busy','true')
   cardFile=null
   sendCard.disabled=true
   saveCard.removeAttribute('href')
   if(previewCard===placeholder)shareStatus.textContent='Bild wird vorbereitet …'
   await entry.ready
  }
  if(current!==generation)return
  if(previewCard!==entry.image)previewCard.replaceWith(entry.image)
  previewCard=entry.image
  saveCard.href=entry.url
  saveCard.download=height===1920?'innehalten-story.jpg':'innehalten-beitrag.jpg'
  if(navigator.share&&navigator.canShare&&window.File){
   cardFile=new File([entry.blob],saveCard.download,{type:entry.blob.type})
   sendCard.hidden=!navigator.canShare({files:[cardFile]})
  }
  sendCard.disabled=false
  shareStatus.textContent=sendCard.hidden?'Speichere das Bild und wähle es in Instagram oder einer anderen App aus.':'Du wählst die App im Teilen-Menü aus.'
 }catch{
  if(current===generation)shareStatus.textContent='Das Bild konnte nicht erstellt werden. Öffne die lokale Vorschau oder innehalten.jetzt im Browser.'
 }finally{
  if(current===generation)cardPreview.setAttribute('aria-busy','false')
 }
}
document.getElementById('open-share').onclick=()=>{
 includeTime.checked=false
 shareDialog.showModal()
 prepareCard()
}
shareDialog.addEventListener('change',prepareCard)
shareDialog.addEventListener('close',clearCard)
sendCard.onclick=async()=>{
 if(!cardFile)return
 const current=generation
 try{
  await navigator.share({files:[cardFile]})
 }catch(error){
  if(current===generation&&error.name!=='AbortError'){
   shareStatus.textContent='Direktes Teilen ist hier nicht möglich. Speichere das Bild und öffne es in deiner App.'
  }
 }
}

