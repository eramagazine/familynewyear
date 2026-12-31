function winter(signal){
const menu=document.body.classList.contains("games-page")
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const rand=Math.random,tau=Math.PI*2
function setup(el,w,h,d=1){
 el.width=w*d;el.height=h*d;let c=el.getContext('2d');c.scale(d,d);return c
}
function texture(sel,w,h,paint){
 if(!$(sel))return
 let el=document.createElement('canvas'),c=setup(el,w,h)
 paint(c);$(sel).style.backgroundImage=getComputedStyle($(sel)).backgroundImage.replace(/url\(.*?\)/,'url('+el.toDataURL()+')')
}
texture('.house',1020,480,c=>{
 c.fillStyle='#be765a';c.fillRect(0,0,1020,480)
 for(let row=0;row<8;row++)for(let j=-1;j<7;j++){
 let x=j*170+(row%2)*85,y=row*60
 c.fillStyle='hsl('+(10+rand()*6)+' 54% '+(38+rand()*9)+'%)'
 c.beginPath();c.roundRect(x+3,y+3,164,54,4+rand()*6);c.fill()
 c.fillStyle='#521b192e';c.fillRect(x+7,y+52,155,5)
 for(let i=0;i<80;i++){c.fillStyle=rand()<.5?'#f7cf960f':'#390e1012';c.fillRect(x+6+rand()*144,y+5+rand()*46,rand()*14,rand()*4)}
 }
})
texture('.grain',240,240,c=>{
let a=c.createImageData(240,240)
for(let i=0;i<a.data.length;i+=4){a.data[i]=a.data[i+1]=a.data[i+2]=rand()*255;a.data[i+3]=255}
c.putImageData(a,0,0)
})
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function sprig(c,x,y,a,l){
 c.save();c.translate(x,y);c.rotate(a)
 c.strokeStyle='#14372b';c.lineWidth=l*.06;c.beginPath();c.moveTo(0,0);c.lineTo(l,0);c.stroke()
 c.fillStyle=['#113e32','#206045','#24604a','#317253','#123e2d','#184d36'][Math.floor(rand()*6)]
 for(let i=0;i<16;i++){
 let t=i/16,b=t*l,s=(i%2?1:-1)*l*(.12+rand()*.1)*(1-t*.58)
 c.beginPath();c.moveTo(b,0);c.lineTo(b+l*.26,s);c.lineTo(b+l*.11,0);c.fill()
 }c.restore()
}
let bulbs=[]
function decor(c,x,y,r,color){
 dot(c,x,y,r,color);dot(c,x-r*.32,y-r*.4,r*.2,'#fff8cb99')
}
function pine(c,x,y,a,r){
 dot(c,x,y,r*.54,'#103927')
 for(let j=0;j<7;j++)sprig(c,x,y,a+rand()*tau,r*(.5+rand()*.64))
}
let wc=setup($('#wreath')||document.createElement('canvas'),300,300)
for(let a=0;a<tau;a+=.1)pine(wc,150+98*Math.cos(a),150+98*Math.sin(a),a,39)
for(let a=0;a<tau;a+=.45)decor(wc,150+98*Math.cos(a),150+98*Math.sin(a),11,rand()<.5?'#dc3821':'#f3bf52')
wc.fillStyle='#c43322';wc.fill(new Path2D('M90 218L210 270V218L90 270Z M150 241L100 295H132L150 257L168 295H200Z'))
function landscape(){
 let w=innerWidth,h=innerHeight,c=setup($('#trees')||document.createElement('canvas'),w,h,2)
 for(let i=0;i<130;i++)dot(c,rand()*w,rand()*h*.74,rand()*1.5,'#fff9')
 for(let layer=0;layer<3;layer++)for(let i=0;i<26;i++){
 let x=rand()*w,y=h*(.8+layer*.022),l=h*(.16+rand()*.38)
 if(x>w*.2&&x<w*.8)continue
 for(let n=0;n<8;n++){
 let b=y-l+n*l*.11,r=l*(.035+n*.021)
 c.fillStyle=['#415479','#233f61','#162f48'][layer]
 c.beginPath();c.moveTo(x,b);c.lineTo(x-r,b+l*.24);c.lineTo(x+r,b+l*.24);c.fill()
 c.fillStyle='#dae5f4aa';c.beginPath();c.moveTo(x,b);c.lineTo(x-r*.69,b+l*.17);c.lineTo(x,b+l*.13);c.lineTo(x+r*.71,b+l*.17);c.fill()
 }}
 c.fillStyle='#d5e0ee';c.beginPath();c.moveTo(0,h*.79);c.bezierCurveTo(w*.35,h*.88,w*.7,h*.76,w,h*.81);c.lineTo(w,h*.89);c.lineTo(0,h*.89);c.fill()
 let g=c.createLinearGradient(0,.84*h,0,h);g.addColorStop(0,'#e1eaf6');g.addColorStop(1,'#eff5fa');c.fillStyle=g;c.beginPath();c.moveTo(0,h*.84);c.quadraticCurveTo(w/2,h*.85,w,h*.83);c.lineTo(w,h);c.lineTo(0,h);c.fill()
 let H=$('#green').offsetHeight,r=Math.min(w*.077,h*.092),p=setup($('#green'),w,H,2)
 bulbs=[]
 function pos(t){return [w*t,h*.012+r*(.26+.54*Math.sin(t*Math.PI*3)**2)+Math.pow(Math.abs(2*t-1),16)*h*.23]}
 for(let t=0;t<=1;t+=.003) {let [x,y]=pos(t);pine(p,x,y,0,r*(.7+rand()*.4))}
 for(let t=.02;t<1;t+=r*.48/w){
 let [x,y]=pos(t);y+=r*(rand()-.36)
 if(rand()<.4)decor(p,x,y,r*.18,rand()<.6?'#bc2721':'#e9ad45')
 bulbs.push([x+r*.23,y+r*.25,r*.083,rand()*tau])
 }
}
let snow=Array.from({length:160},()=>[rand(),rand(),rand()*2.2+.65,rand()*tau])
let ctx
function resize(){landscape();ctx=setup($('#flakes'),innerWidth,innerHeight,1.5)}
resize();let timer
addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,120)},{signal})
signal.addEventListener('abort',()=>clearTimeout(timer))
function animate(t){
 if(signal.aborted)return
 let w=innerWidth,h=innerHeight,c=ctx
 c.clearRect(0,0,w,h)
 let offset=menu?0:Math.min(scrollY,h*.65)*.96;$("#green").style.transform="translateY("+offset+"px)"; if(menu||scrollY<h*1.6) {
 for(let [x,y,r,a] of bulbs){
 if(!menu)y-=scrollY-offset;c.globalAlpha=.72+.28*Math.sin(t*.0025+a)
 let glow=c.createRadialGradient(x,y,0,x,y,6*r);glow.addColorStop(0,'#ffec93');glow.addColorStop(1,'#ffb32b00');dot(c,x,y,6*r,glow);dot(c,x,y,r,'#fffbdc')
 }
 for(let [x,y,r,a] of snow){c.globalAlpha=(.44+r*.15)*Math.max(0,1-scrollY/h);dot(c,x*w+Math.sin(t*.00065+a)*18,((y*h+t*.011*(1+r))%(h+10))-5,r,'white')}
 }
 if(!reduced)requestAnimationFrame(animate)
}
animate(0);if(reduced)addEventListener('scroll',()=>animate(0),{signal})
for(let el of document.querySelectorAll('.man')){
 let red=el.classList.contains('right')?'#317367':'#bb3025'
 el.innerHTML='<svg viewBox="0 0 200 275" aria-hidden="true"><ellipse cx="100" cy="263" rx="92" ry="10" fill="#72859e55"/><g fill="#c6d6e8"><path d="M66 158L14 113M27 124L26 104M133 158L190 107M174 122L194 120" stroke="#573827" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="201" r="65"/><circle cx="100" cy="133" r="48"/><circle cx="100" cy="65" r="37"/><g fill="#fffdf3"><circle cx="105" cy="197" r="60"/><circle cx="104" cy="129" r="44"/><circle cx="103" cy="63" r="34"/></g><path fill="'+red+'" d="M62 88Q99 101 139 87L143 103Q110 118 63 105L49 153L30 145L55 96Z"/><path fill="'+red+'" d="M60 57Q47 11 96 10Q132 8 139 41Z"/><path stroke="#fdf5db" stroke-width="13" stroke-linecap="round" d="M60 57L140 41"/><circle fill="#fff9ef" cx="81" cy="10" r="13"/><g fill="#202c39"><circle cx="96" cy="65" r="4"/><circle cx="121" cy="61" r="4"/><circle cx="105" cy="128" r="5"/><circle cx="105" cy="151" r="5"/><circle cx="105" cy="190" r="6"/></g><path d="M102 80Q112 89 122 78" stroke="#402728" stroke-width="3" fill="none"/><path d="M109 65L149 69L109 76Z" fill="#ed8024"/><circle cx="84" cy="76" r="7" fill="#f3b3a5"/></g><path class="mound" fill="#fffdf3" d="M5 263Q9 239 41 240Q85 175 133 232Q176 220 195 262Q100 278 5 263"/></svg>'
 if(fallen.has(el.className))el.classList.add("down")
 let last=-1000
 el.onclick=()=>{let t=performance.now();if(t-last<480){fallen.add(el.className);el.classList.add('down')};last=t}
}

if($('#door')){
 const door=$('#door')
 const preload=fetch('team.html?v=hover37',{signal}).then(async r=>{
  if(!r.ok)return null
  const page=new DOMParser().parseFromString(await r.text(),'text/html')
  page.querySelectorAll(".actor img").forEach(img=>{const preload=new Image();preload.src=img.getAttribute("src")})
  return page
 }).catch(()=>null)
 door.onclick=async()=>{
  if(door.classList.contains('open'))return
  door.classList.add('open')
  const [page]=await Promise.all([preload,new Promise(done=>setTimeout(done,reduced?0:280))])
  if(signal.aborted)return
  if(!page)return navigate('team.html')
  const scene=$('#scene'),land=$('.land'),yard=page.querySelector('#yard')
  const back=page.querySelector('.tools a')
  history.pushState({from:location.pathname},'','team.html')
  document.title=page.title
  $('#music').after(back)
  bindBack()
  $('.skip').remove()
  land.after(yard)
  addBlinks(yard)
  $('#play').onclick=()=>navigate('games.html')
  const outgoing=document.createElement('div')
  outgoing.className='outgoing'
  outgoing.inert=true
  for(const node of [...land.children])if(node.id!=='green')outgoing.append(node)
  land.prepend(outgoing)
  document.body.className='team entering'
  if(!reduced){
   const timing={duration:780,easing:'cubic-bezier(.42,0,.2,1)',fill:'both'}
   const move=outgoing.animate([{transform:'translateY(0)'},{transform:'translateY(-72svh)'}],timing)
   yard.animate([{transform:'translateY(72svh)'},{transform:'translateY(0)'}],timing)
   outgoing.animate([{opacity:1,offset:0},{opacity:1,offset:.34},{opacity:0}],timing)
   await move.finished.catch(()=>{})
  }
  outgoing.remove()
  if(!signal.aborted)document.body.classList.remove('entering')
 }
}
if($('#play'))$('#play').onclick=()=>navigate('games.html')
}

const fallen=new Set()
let active,revision=0
function mount(){
 active?.abort()
 active=new AbortController()
 turn++
 session=null
 const game=$('#game')
 if(game)start(Number(game.dataset.game))
 else soundtrack.game(false)
 if($('.cards'))renderGames()

 addBlinks(document)
 winter(active.signal)
 for(const link of document.querySelectorAll('.skip,.cards a')){
  link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   navigate(link.href)
  }
 }
 bindBack()
}
function bindBack(){
 const back=$('.tools a')
 if(back&&$('.cards')&&history.state?.from===new URL('./',location.href).pathname)back.href='./'
 if(back)back.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(history.state?.from===back.pathname)history.back()
  else navigate(back.href)
 }
}
async function navigate(path,pop=false){
 const id=++revision,url=new URL(path,location.href)
 try{
  const response=await fetch(url,{cache:'no-cache'})
  if(!response.ok)throw Error()
  const page=new DOMParser().parseFromString(await response.text(),'text/html')
  if(id!==revision)return
  const scene=page.querySelector('#scene')
  if(!scene)throw Error()
  if(box.open)box.close()
  if(!pop)history.pushState({from:location.pathname},'',url)
  document.title=page.title
  document.body.className=page.body.className
  $('.tools a')?.remove()
  const back=page.querySelector('.tools a')
  if(back)$('#music').after(back)
  $('#scene').replaceWith(scene)
  scrollTo(0,0)
  mount()
 }catch{
  if(id===revision)location.assign(url)
 }
}
addEventListener('popstate',()=>navigate(location.href,true))
mount()

// Eye centres and lid radii in each collage's 800-unit coordinate system.
function addBlinks(root){
 const faces={
  fairies:[533.33, [320,102,12,6,20,348,114,10,6,23,'#efa27f'],[445,118,12,6,-15,478,105,12,6,-17,'#d58c75']],
  grandpa:[1200,[353,313,22,8,2,432,323,23,8,9,'#d78e72']],
  dance:[1066.67,[235,295,18,10,-8,307,270,17,10,-19,'#af7866']],
  skaters:[533.33,[129,90,10,6,-23,163,78,9,5,-11,'#ebaa93'],[637,81,10,7,5,673,86,10,7,10,'#ed997c']],
  sled:[408.43,[105,86,10,5,-19,135,74,9,5,-22,'#daa084'],[214,82,12,5,-7,248,78,12,5,0,'#dfa98b'],[359,65,11,5,-5,387,64,6,4,0,'#dc9c7d']]
 }
 let n=0
 for(const [name,[height,...people]] of Object.entries(faces)){
  const actor=root.querySelector('.actor.'+name)
  if(!actor || actor.querySelector('svg'))continue
  const lids=people.map(([x,y,w,h,a,X,Y,W,H,A,color])=>{
   const eye=(cx,cy,rx,ry,angle)=>`<g transform="translate(${cx} ${cy}) rotate(${angle}) scale(${rx} ${ry})"><g class="lid"><ellipse rx="1" ry="1" fill="${color}"/><path d="M-1 0 Q0 1 1 0 Q0 .38 -1 0" fill="#502d28"/></g></g>`
   n++
   return `<g style="--period:${3.2+n*.22}s;--phase:-${n*.61}s">${eye(x,y,w,h,a)}${eye(X,Y,W,H,A)}</g>`
  }).join('')
  actor.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="eyes" viewBox="0 0 800 ${height}" preserveAspectRatio="xMidYMax meet">${lids}</svg>`)
 }
}
