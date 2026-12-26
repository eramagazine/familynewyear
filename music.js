const soundtrack=(()=>{
 const button=$('#music'), audio=new Audio(), pref=key+':mute'
 const originals=Array.from({length:5},(_,i)=>'music/'+i+'.mp3')
 let enabled=true,playingGame=false,tracks=[],index=0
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
 function playlist(files){
  tracks.filter(t=>t.startsWith('blob:')).forEach(t=>URL.revokeObjectURL(t))
  tracks=files?.length?files.map(f=>URL.createObjectURL(f)):originals
  select(0)
 }
 button.onclick=()=>{
  enabled=audio.paused
  try{localStorage.setItem(pref,enabled?'0':'1')}catch{}
  update()
 }
 for(let e of ['click','keydown'])document.addEventListener(e,event=>{
  if(!button.contains(event.target)&&audio.paused&&event.key!=='Escape')update()
 })
 const db=new Promise((resolve,reject)=>{
  const req=indexedDB.open(key+'-music',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('playlist')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=reject
 })
 db.then(d=>{
  const r=d.transaction('playlist').objectStore('playlist').get('files')
  r.onsuccess=()=>playlist(r.result)
  r.onerror=()=>playlist()
 }).catch(()=>playlist())
 function settings(){
  show('Музыка','<p>Выбери до пяти аудиофайлов. Они останутся в этом браузере.</p><input type=file multiple accept="audio/*"><button id="defaultMusic">Вернуть встроенную музыку</button>')
  async function save(files){
   if(files.length>5||files.some(f=>!audio.canPlayType(f.type)))return alert('Выбери до пяти поддерживаемых записей, например MP3.')
   try{
    let tx=(await db).transaction('playlist','readwrite')
    tx.objectStore('playlist').put(files,'files')
    tx.oncomplete=()=>{playlist(files);box.close()}
    tx.onabort=()=>alert('Не удалось сохранить музыку. Проверь свободное место.')
   }catch{alert('Браузер не разрешил сохранение музыки.')}
  }
  $('dialog input').onchange=e=>save([...e.target.files])
  $('#defaultMusic').onclick=()=>save([])
 }
 return {settings,game(active){playingGame=active;update()}}
})()
