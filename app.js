
const $=s=>document.querySelector(s),box=$('dialog'),games=['Секретные агенты','Испорченный телефон','Угадай кто'],esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function scores(){show('Счёт игры','<div class=board id=board></div><button onclick="details()">По играм</button>');render()}
let state,rev=-1,busy=false
const player=name=>({name,s:[0,0,0,0],f:['','','']})
const init={rev:0,people:'Бабушка Наташа|Дедушка Саша|Мама Наталья|Наташа|Папа Антон|Я|Маша|Света|Юля|Аня'.split('|').map(player),used:[],current:null}

const key='family-new-year-v1:'+new URL('.',location.href).pathname
function sync(op){
try{
let s=JSON.parse(localStorage.getItem(key)||JSON.stringify(init))
if(op&&rev!==s.rev){state=s;rev=s.rev;render();box.close();alert('Счёт изменился в другой вкладке. Повторите действие.');return false}
if(op){
let {type,i,k,v,names,f}=op
let p=s.people,u=p[i],valid=(a,n)=>Array.isArray(a)&&a.every(x=>typeof x==='string'&&x.length<=n)
if(type==='point'&&u&&Number.isInteger(k)&&k>=0&&k<4&&Number.isSafeInteger(v)&&Math.abs(v)<100000)u.s[k]+=v
else if(type==='names'&&valid(names,32)&&names.length>=p.length&&names.length<=100)names.forEach((name,j)=>{if(p[j])p[j].name=name;else p.push(player(name))})
else if(type==='remove'&&u&&p.length>1){p.splice(i,1);s.used=[];s.current=null}
else if(type==='facts'&&u&&valid(f,1500)&&f.length===3){f.forEach((x,j)=>{if(x!==u.f[j]){s.used=s.used.filter(a=>a!==3*i+j);if(s.current?.id===3*i+j)s.current=null}});u.f=f}
else if(type==='reset'){s.used=[];s.current=null}
else if(type==='draw'){let a=p.flatMap((u,i)=>u.f.map((text,j)=>({text,i,id:i*3+j}))).filter(x=>x.text&&!s.used.includes(x.id));if(a.length){s.current=a[Math.floor(Math.random()*a.length)];s.used.push(s.current.id)}}
else throw Error()

s.rev++
localStorage.setItem(key,JSON.stringify(s))
}
if(rev!==s.rev){state=s;rev=s.rev;render()}
$('#msg').textContent=''
return true
}catch{let msg='Не удалось сохранить данные. Разрешите хранение данных в браузере.';$('#msg').textContent=msg;if(op)alert(msg);return false}
}
function backup(){
let a=document.createElement('a')
a.href=URL.createObjectURL(new Blob([JSON.stringify({...state,guess:round()})],{type:'application/json'}))
a.download='family-new-year.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function restore(file){
if(!file)return
try{
if(file.size>3000000)throw Error()
let d=JSON.parse(await file.text())
if(!Array.isArray(d.people)||!d.people.length||d.people.length>100)throw Error()
let people=d.people.map(({name,s,f})=>{
if(typeof name!=='string'||name.length>32||!Array.isArray(s)||s.length!==4||!s.every(Number.isSafeInteger)||!Array.isArray(f)||f.length!==3||!f.every(t=>typeof t==='string'&&t.length<=1500))throw Error()
return {name,s,f}})
let ids=people.flatMap(p=>p.f).flatMap((t,i)=>t?[i]:[])
if(!Array.isArray(d.used)||!d.used.every(i=>ids.includes(i)))throw Error()
let current=null
if(d.current){let id=d.current.id,i=Math.floor(id/3);if(!d.used.includes(id))throw Error();current={id,i,text:people[i].f[id%3]}}
if(d.guess){
 const {order,revealed}=d.guess
 if(!Array.isArray(order)||typeof revealed!=='boolean'||order.some(i=>!Number.isInteger(i)||i<0||i>=25)||new Set(order).size!==order.length)throw Error()
}
if(!confirm('Заменить текущий счёт, игроков и факты данными из файла?'))return
localStorage.setItem(key,JSON.stringify({people,used:[...new Set(d.used)],current,rev:rev+1}))
if(d.guess)localStorage.setItem(roundKey,JSON.stringify(d.guess))
sync();details()
}catch{alert('Не удалось загрузить копию. Проверьте файл и настройки браузера.')}
}
function transfer(){show('Перенос игры','<p>Игра сохраняется в этом браузере. Чтобы продолжить на другом устройстве, отправьте себе копию и загрузите её там.</p><p>В файле есть все факты и ответы. Храните его у ведущего.</p><button class=primary onclick="backup()">Скачать копию</button><input type=file accept=".json" onchange="restore(this.files[0])"><button onclick="details()">Назад</button>')}
function render(){
if(!$('#board'))return;let p=state.people,n=Math.ceil(p.length/2)
$('#board').innerHTML=[0,n].map(a=>'<section>'+p.slice(a,a+n).map((u,j)=>'<div class=row><span>'+esc(u.name)+'</span><div class=step><button aria-label="Убрать очко" onclick="point('+(a+j)+',0,-1)">−</button><strong>'+u.s.reduce((a,b)=>a+b)+'</strong><button aria-label="Добавить очко" onclick="point('+(a+j)+',0,1)">+</button></div></div>').join('')+'</section>').join('')}
function show(title,html){box.innerHTML='<button aria-label="Закрыть" class=close onclick="box.close()">×</button><h2>'+title+'</h2>'+html;if(!box.open)box.showModal();box.scrollTop=0}
function point(i,k,v){return sync({type:'point',i,k,v})}
function details(){show('Очки по играм','<small>Нажмите на число, чтобы изменить счёт</small><table><tr><th>Игрок</th><th>Общие</th><th>Агенты</th><th>Телефон</th><th>Угадай кто</th><th>Σ</th></tr>'+state.people.map((u,i)=>'<tr><td>'+esc(u.name)+'</td>'+u.s.map((v,k)=>'<td><button onclick="edit('+i+','+k+')">'+v+'</button></td>').join('')+'<th>'+u.s.reduce((a,b)=>a+b)+'</th></tr>').join('')+'</table><button onclick="family()">Изменить состав</button><button onclick="transfer()">Перенос игры</button>')}
function edit(i,k){let u=state.people[i];show(esc(u.name),'<p>'+(games[k-1]||'Общие очки')+'</p><input type=number min=-999 max=999 value="'+u.s[k]+'"><button onclick="details()">Назад</button><button class=primary onclick="savePoint('+i+','+k+')">Сохранить</button>')}
async function savePoint(i,k){let v=$('input').valueAsNumber;if(!Number.isInteger(v)||Math.abs(v)>999)return alert('Введите целое число от −999 до 999');if(await point(i,k,v-state.people[i].s[k]))details()}
function family(){show('Игроки',state.people.map((u,i)=>'<div class=line><input maxlength=32 value="'+esc(u.name)+'"><button onclick="removePlayer('+i+')">Удалить</button></div>').join('')+'<input maxlength=32 placeholder="Новый игрок"><button class=primary onclick="saveNames()">Сохранить</button>')}
async function removePlayer(i){if(state.people.length>1&&confirm('Удалить игрока вместе с его очками и фактами?')&&await sync({type:'remove',i}))family()}
async function saveNames(){let names=[...box.querySelectorAll('input')].map(e=>e.value.trim());if(!names.at(-1))names.pop();if(names.includes('')||new Set(names).size!==names.length)return alert('Укажите разные имена');if(await sync({type:'names',names}))details()}
const missions='Добейся, чтобы этот человек произнёс слово «сосулька»|Уговори этого человека показать пингвина|Сделай с этим человеком селфи с серьёзными лицами|Пусть этот человек расскажет о самом странном подарке|Узнай, как этот человек назвал бы северного оленя|Попроси придумать новое имя Деду Морозу|Незаметно вызови этого человека на спор о том, фрукт ли помидор|Сделайте вместе сердечко руками|Добейся, чтобы этот человек подмигнул тебе|Узнай любимый новогодний фильм этого человека|Уговори этого человека сказать тост из трёх слов|Пусть этот человек покажет, как замерзает снеговик|Добейся, чтобы этот человек хлопнул в ладоши|Уговори этого человека поменяться с тобой местами на минуту|Получите вместе воображаемую премию за лучший салат|Пусть этот человек придумает рифму к слову «хлопушка»|Узнай, какой суперсилой этот человек хотел бы обладать|Попроси этого человека оценить ёлку как строгий критик|Уговори этого человека дать тебе пять|Пусть этот человек назовёт три белых предмета|Узнай, что этот человек попросил бы у золотой рыбки|Пусть этот человек нарисует в воздухе звезду|Добейся, чтобы этот человек сказал «С Новым годом!» до полуночи|Вместе изобразите бой курантов|Вызови этого человека на поединок в гляделки|Узнай, с кем этот человек полетел бы на Луну|Попроси этого человека угадать число от одного до десяти|Пусть этот человек вспомнит смешной случай из школы|Уговори этого человека станцевать сидя|Добейся, чтобы этот человек прошептал тебе что-нибудь|Узнай, что этот человек положил бы в капсулу времени|Пусть этот человек придумает рекламу мандарина'.split('|')
let phrases=['Дед Мороз застрял в бане','Ёлка украшает папу','Снегурочка сушит снежинки феном','Олень везёт такси на санках','Бабушка ловит куранты сачком','Снежинка загорает на пляже','Хоровод вокруг кастрюли оливье','Сугроб проглотил лыжника']
for(let a of ['Дед Мороз','Кот в валенках','Снеговик','Пряничный человечек','Пингвин','Дедушка','Белый медведь','Заяц в очках','Северный олень','Дракон'])for(let b of ['едет на ёлке с горки','ловит рыбу в салате','спит в подарочной коробке','катается на коньках по кухне','делает селфи с Луной','прячет мандарины в носки','печёт блины на утюге','выгуливает снежок на поводке','летит на пробке от шампанского','играет на гитаре в сугробе','строит иглу из конфет','чистит зубы сосулькой','застрял в дымоходе','дарит роботу варежки','катается на пылесосе'])phrases.push(a+' '+b)
function renderGames(){ $('.cards').innerHTML=games.map((g,i)=>'<button onclick="start('+i+')">'+g+'</button>').join('')}
let task,target,phrase,turn=0
box.onclose=()=>{turn++;soundtrack.game(false)}
function start(i){if(!state)return sync();soundtrack.game(true);turn++;if(i===2)return facts();show(games[i],'<p>'+(i?'Запомните фразу и нарисуйте её на бумаге.':'Запомните задание, затем выберите, кому оно достанется.')+'</p><div class=wheel></div><button class=primary onclick="spin('+i+')">Крутить '+(i?'фразу':'задание')+'</button>')}
function pick(arr,prev){let list=arr.filter(x=>x!==prev);return list[Math.floor(Math.random()*list.length)]||arr[0]}
function spin(k){let id=++turn;$('.wheel').classList.add('spin');$('.primary').disabled=true;setTimeout(()=>{if(turn!==id||!box.open)return
if(k===1)phrase=pick(phrases,phrase)
if(k===0)task=pick(missions,task)
if(k===2)target=pick(state.people.map(u=>u.name),target)
show(games[k===1?1:0],'<article>'+(k===1?phrase:task)+'</article>'+(k===0?'<h3>Кому?</h3><div class=wheel></div><button class=primary onclick="spin(2)">Крутить имена</button>':(k===2?'<h2>Кому — '+esc(target)+'</h2>':'')+'<button class=primary onclick="box.close()">Скрыть</button><button onclick="start('+(k===1?1:0)+')">Ещё раз</button>'))},1050)}
sync();setInterval(()=>{if(!box.open&&!document.hidden)sync()},5000)

const deckKey=key+':deck25',roundKey=deckKey+':round'
let deck,loading=false
const fragment=new URLSearchParams(location.hash.slice(1)).get('deck')
if(fragment){
 history.replaceState(history.state,'',location.pathname+location.search)
}
async function unlock(secret){
 if(!secret)return false
 const k=Uint8Array.from(atob(secret.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
 const aes=await crypto.subtle.importKey('raw',k,'AES-GCM',false,['decrypt'])
 const response=await fetch('cards.bin')
 if(!response.ok)throw Error()
 const data=new Uint8Array(await response.arrayBuffer())
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},aes,data.slice(12))
 deck=JSON.parse(new TextDecoder().decode(bytes))
 localStorage.setItem(deckKey,secret)
 return true
}
const ready=Promise.resolve().then(()=>unlock(fragment||localStorage.getItem(deckKey))).catch(()=>false)
function round(){
 return JSON.parse(localStorage.getItem(roundKey)||'{"order":[],"revealed":false}')
}
async function facts(){
 if(loading)return
 loading=true
 show(games[2],'<p>Открываем колоду…</p>')
 await ready
 loading=false
 if(!box.open)return
 if(!deck){
  show(games[2],'<p>Откройте ссылку ведущего или введите код колоды.</p><input type=password placeholder="Код колоды"><button class=primary onclick="enterCode()">Открыть</button>')
  return
 }
 present()
}
function present(){
 const {order,revealed}=round(),n=order.length,c=deck[order.at(-1)]
 const photo=c?.photo?'<figure><img src="boyarsky.jpg" alt="Михаил Боярский" style="width:145px;border-radius:10px"><figcaption><small><a target="_blank" rel="noreferrer" href="https://commons.wikimedia.org/wiki/File:Михаил_Боярский_2017.jpg">Пресс-служба Президента РФ, 2017</a> · <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></figcaption></figure>':''
 const content=c?'<small>Карточка '+n+' из '+deck.length+'</small><article>'+esc(c.text)+'</article>'+photo+(revealed?'<h2 id="answer">'+esc(c.name)+'</h2>':''):'<p>Запишите свои догадки на бумаге, затем откройте имя.</p>'
 let action
 if(c&&!revealed)action='<button class="primary" id="reveal" onclick="advance('+n+',false)">Покажи имя</button>'
 else if(n===deck.length)action='<p>Все карточки разыграны!</p><button onclick="restartDeck()">Начать заново</button>'
 else action='<button class="primary" id="draw" onclick="advance('+n+','+revealed+')">'+(c?'Следующая карточка':'Вытянуть карточку')+'</button>'
 show(games[2],'<div class="story">'+content+action+'</div><button onclick="details()">Очки по играм</button>')
}
function advance(count,shown){
 const r=round()
 if(r.order.length!==count||shown!==r.revealed)return present()
 if(count&&!shown)r.revealed=true
 else{
  const left=deck.map((_,i)=>i).filter(i=>!r.order.includes(i))
  if(!left.length)return
  r.order.push(left[Math.floor(Math.random()*left.length)])
  r.revealed=false
 }
 localStorage.setItem(roundKey,JSON.stringify(r))
 present()
}
function restartDeck(){
 if(confirm('Перемешать все истории и начать новую игру? Очки сохранятся.')){
  localStorage.removeItem(roundKey)
  present()
 }
}

async function enterCode(){
 try{if(await unlock($('dialog input').value.trim()))return present()}catch{}
 alert('Не удалось открыть колоду. Проверьте код и подключение к интернету.')
}
