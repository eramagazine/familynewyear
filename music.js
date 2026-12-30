const soundtrack=(()=>{
 const button=$('#music'), audio=new Audio(), pref=key+':mute'
 const originals=Array.from({length:5},(_,i)=>'music/'+i+'.mp3')
 let enabled=true,playingGame=!!$('#game'),tracks=[],index=0
 try{enabled=localStorage.getItem(pref)!=='1'}catch{}
 audio.volume=.38
 function icon(){
  button.classList.toggle('on',!audio.paused)
  button.title=audio.paused?'Включить музыку':'Выключить музыку'
  button.setAttribute('aria-label',button.title)
 }
 audio.onplay=audio.onpause=icon
 function update(){
  if(!enabled||playingGame)audio.pause()
  else if(tracks.length&&audio.paused)audio.play().catch(icon)
  icon()
 }
 function select(i){index=i;audio.src=tracks[i];update()}
 audio.onended=()=>select((index+1)%tracks.length)
 button.onclick=()=>{
  enabled=audio.paused
  try{localStorage.setItem(pref,enabled?'0':'1')}catch{}
  update()
 }
 for(let e of ['click','keydown'])document.addEventListener(e,event=>{
  if(!button.contains(event.target)&&audio.paused&&event.key!=='Escape')update()
 })

 tracks=originals
 function resume(){
  try{enabled=localStorage.getItem(pref)!=='1'
   const [i,t]=JSON.parse(sessionStorage.getItem(key+':track')||'[0,0]')
   index=i;audio.src=tracks[i];audio.currentTime=t
  }catch{audio.src=tracks[0]}
  update()
 }
 addEventListener('pagehide',()=>{
  audio.pause()
  try{sessionStorage.setItem(key+':track',JSON.stringify([index,audio.currentTime]))}catch{}
 })
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
 return {game(active){playingGame=active;update()}}
})()
