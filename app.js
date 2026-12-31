
const $=s=>document.querySelector(s),box=$('dialog'),games=['Секретные агенты','Кривой художник','Угадай кто','Итоги года — 2026', 'Скороговорки', 'Вывести на чистую воду','Антивикторина','Новогодний глобус'],esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function scores(){show('Счёт игры','<div class=board id=board></div><button onclick="details()">По играм</button>');render()}
let state,rev=-1,busy=false
const player=name=>({name,s:Array(games.length+1).fill(0),f:['','','']})
const init={rev:0,people:'Бабушка Наташа|Дедушка Саша|Мама Наталья|Наташа|Папа Антон|Я|Маша|Света|Юля|Аня'.split('|').map(player),used:[],current:null}

const key='family-new-year-v1:'+new URL('.',location.href).pathname
function sync(op){
try{
let s=JSON.parse(localStorage.getItem(key)||JSON.stringify(init))
for(const u of s.people)while(u.s.length<=games.length)u.s.push(0)
if(op&&rev!==s.rev){state=s;rev=s.rev;render();box.close();alert('Счёт изменился в другой вкладке. Повторите действие.');return false}
if(op){
let {type,i,k,v,names,f}=op
let p=s.people,u=p[i],valid=(a,n)=>Array.isArray(a)&&a.every(x=>typeof x==='string'&&x.length<=n)
if(type==='point'&&u&&Number.isInteger(k)&&k>=0&&k<=games.length&&Number.isSafeInteger(v)&&Math.abs(v)<100000)u.s[k]+=v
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
a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}))
a.download='family-new-year.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function restore(file){
if(!file)return
try{
if(file.size>3000000)throw Error()
let d=JSON.parse(await file.text())
if(!Array.isArray(d.people)||!d.people.length||d.people.length>100)throw Error()
let people=d.people.map(({name,s,f})=>{
if(typeof name!=='string'||name.length>32||!Array.isArray(s)||![4,7,8,9].includes(s.length)||!s.every(Number.isSafeInteger)||!Array.isArray(f)||f.length!==3||!f.every(t=>typeof t==='string'&&t.length<=1500))throw Error()
return {name,s,f}})
let ids=people.flatMap(p=>p.f).flatMap((t,i)=>t?[i]:[])
if(!Array.isArray(d.used)||!d.used.every(i=>ids.includes(i)))throw Error()
let current=null
if(d.current){let id=d.current.id,i=Math.floor(id/3);if(!d.used.includes(id))throw Error();current={id,i,text:people[i].f[id%3]}}
if(!confirm('Заменить текущий счёт, игроков и факты данными из файла?'))return
localStorage.setItem(key,JSON.stringify({people,used:[...new Set(d.used)],current,rev:rev+1}))

sync();details()
}catch{alert('Не удалось загрузить копию. Проверьте файл и настройки браузера.')}
}
function transfer(){show('Перенос игры','<p>Игра сохраняется в этом браузере. Чтобы продолжить на другом устройстве, отправьте себе копию и загрузите её там.</p><p>В файле есть все факты и ответы. Храните его у ведущего.</p><button class=primary onclick="backup()">Скачать копию</button><input type=file accept=".json" onchange="restore(this.files[0])"><button onclick="details()">Назад</button>')}
function render(){
if(!$('#board'))return;let p=state.people,n=Math.ceil(p.length/2)
$('#board').innerHTML=[0,n].map(a=>'<section>'+p.slice(a,a+n).map((u,j)=>'<div class=row><span>'+esc(u.name)+'</span><div class=step><button aria-label="Убрать очко" onclick="point('+(a+j)+',0,-1)">−</button><strong>'+u.s.reduce((a,b)=>a+b)+'</strong><button aria-label="Добавить очко" onclick="point('+(a+j)+',0,1)">+</button></div></div>').join('')+'</section>').join('')}
function show(title,html){box.innerHTML='<button aria-label="Закрыть" class=close onclick="box.close()">×</button><h2>'+title+'</h2>'+html;if(!box.open)box.showModal();box.scrollTop=0}
function point(i,k,v){return sync({type:'point',i,k,v})}
function details(){show('Очки по играм','<small>Нажмите на число, чтобы изменить счёт</small><div class="points"><table><tr><th>Игрок</th><th>Общие</th>'+gameOrder.map(id=>'<th>'+games[id]+'</th>').join('')+'<th>Σ</th></tr>'+state.people.map((u,i)=>'<tr><td>'+esc(u.name)+'</td>'+[0,...gameOrder.map(id=>id+1)].map(k=>'<td><button onclick="edit('+i+','+k+')">'+u.s[k]+'</button></td>').join('')+'<th>'+u.s.reduce((a,b)=>a+b)+'</th></tr>').join('')+'</table></div><button onclick="family()">Изменить состав</button><button onclick="transfer()">Перенос игры</button>')}
function edit(i,k){let u=state.people[i];show(esc(u.name),'<p>'+(games[k-1]||'Общие очки')+'</p><input type=number min=-999 max=999 value="'+u.s[k]+'"><button onclick="details()">Назад</button><button class=primary onclick="savePoint('+i+','+k+')">Сохранить</button>')}
async function savePoint(i,k){let v=$('input').valueAsNumber;if(!Number.isInteger(v)||Math.abs(v)>999)return alert('Введите целое число от −999 до 999');if(await point(i,k,v-state.people[i].s[k]))details()}
function family(){show('Игроки',state.people.map((u,i)=>'<div class=line><input maxlength=32 value="'+esc(u.name)+'"><button onclick="removePlayer('+i+')">Удалить</button></div>').join('')+'<input maxlength=32 placeholder="Новый игрок"><button class=primary onclick="saveNames()">Сохранить</button>')}
async function removePlayer(i){if(state.people.length>1&&confirm('Удалить игрока вместе с его очками и фактами?')&&await sync({type:'remove',i}))family()}
async function saveNames(){let names=[...box.querySelectorAll('input')].map(e=>e.value.trim());if(!names.at(-1))names.pop();if(names.includes('')||new Set(names).size!==names.length)return alert('Укажите разные имена');if(await sync({type:'names',names}))details()}
const missions='Добейся, чтобы этот человек произнёс слово «сосулька»|Уговори этого человека показать пингвина|Сделай с этим человеком селфи с серьёзными лицами|Пусть этот человек расскажет о самом странном подарке|Узнай, как этот человек назвал бы северного оленя|Попроси придумать новое имя Деду Морозу|Незаметно вызови этого человека на спор о том, фрукт ли помидор|Сделайте вместе сердечко руками|Добейся, чтобы этот человек подмигнул тебе|Узнай любимый новогодний фильм этого человека|Уговори этого человека сказать тост из трёх слов|Пусть этот человек покажет, как замерзает снеговик|Добейся, чтобы этот человек хлопнул в ладоши|Уговори этого человека поменяться с тобой местами на минуту|Получите вместе воображаемую премию за лучший салат|Пусть этот человек придумает рифму к слову «хлопушка»|Узнай, какой суперсилой этот человек хотел бы обладать|Попроси этого человека оценить ёлку как строгий критик|Уговори этого человека дать тебе пять|Пусть этот человек назовёт три белых предмета|Узнай, что этот человек попросил бы у золотой рыбки|Пусть этот человек нарисует в воздухе звезду|Добейся, чтобы этот человек сказал «С Новым годом!» до полуночи|Вместе изобразите бой курантов|Вызови этого человека на поединок в гляделки|Узнай, с кем этот человек полетел бы на Луну|Попроси этого человека угадать число от одного до десяти|Пусть этот человек вспомнит смешной случай из школы|Уговори этого человека станцевать сидя|Добейся, чтобы этот человек прошептал тебе что-нибудь|Узнай, что этот человек положил бы в капсулу времени|Пусть этот человек придумает рекламу мандарина'.split('|')
let phrases=['Дед Мороз застрял в бане','Ёлка украшает папу','Снегурочка сушит снежинки феном','Олень везёт такси на санках','Бабушка ловит куранты сачком','Снежинка загорает на пляже','Хоровод вокруг кастрюли оливье','Сугроб проглотил лыжника']
for(let a of ['Дед Мороз','Кот в валенках','Снеговик','Пряничный человечек','Пингвин','Дедушка','Белый медведь','Заяц в очках','Северный олень','Дракон'])for(let b of ['едет на ёлке с горки','ловит рыбу в салате','спит в подарочной коробке','катается на коньках по кухне','делает селфи с Луной','прячет мандарины в носки','печёт блины на утюге','выгуливает снежок на поводке','летит на пробке от шампанского','играет на гитаре в сугробе','строит иглу из конфет','чистит зубы сосулькой','застрял в дымоходе','дарит роботу варежки','катается на пылесосе'])phrases.push(a+' '+b)
const routes=['agents.html','phone.html','ugaday-kto.html','itogi.html', 'skorogovorki.html', 'voda.html','anti.html','globe.html']
const gameOrder=[0,3,2,1,5,4,7,6]
function renderGames(){
 $('.cards').innerHTML=gameOrder.map(i=>'<a href="'+routes[i]+'">'+games[i]+'</a>').join('')
}
function gameView(title,content){
 $('#game').innerHTML='<h2>'+esc(title)+'</h2>'+content
 scrollTo(0,0)
}
function leaveGame(){$('.tools a').click()}
let task,target,phrase,turn=0
function start(i){if(!state&&i<2)return sync();soundtrack.game(true);turn++;if(i===2)return facts();if(i===3)return ceremony();if(i===4)return tongueTwisters();if(i===5)return water();if(i===6)return antiQuiz();if(i===7)return globeQuiz();gameView(games[i],'<p>'+(i?'Запомните фразу и нарисуйте её на бумаге.':'Запомните задание, затем выберите, кому оно достанется.')+'</p><div class=wheel></div><button class=primary onclick="spin('+i+')">Крутить '+(i?'фразу':'задание')+'</button>')}
const drawingTimes=[25,15,10,5,5]
function drawRound(i){
 const duration=drawingTimes[i],id=++turn
 const title='Раунд '+(i+1)+' из '+drawingTimes.length
 gameView(games[1],'<p>'+title+'</p><div style="width:min(48vw,220px);aspect-ratio:1;margin:20px auto;position:relative;display:grid;place-items:center"><svg viewBox="0 0 110 110" style="position:absolute;width:100%;height:100%;inset:0;transform:rotate(-90deg)" fill="none" stroke-width="4"><circle cx="55" cy="55" r="50" stroke="#ffffff30"/><circle id="remainingArc" cx="55" cy="55" r="50" pathLength="1" stroke-dasharray="1" stroke-linecap="round" stroke="#ffdf91"/></svg><strong role="timer" style="font-size:clamp(54px,12vw,92px);color:#ffdf91;font-variant-numeric:tabular-nums">'+duration+'</strong></div><button id="holdDraw" class="primary">Пауза</button>')
 const clock=$('#game [role=timer]'),arc=$('#remainingArc'),button=$('#holdDraw')
 let left=duration*1000,deadline=performance.now()+left,frame,paused=false
 function tick(){
  if(turn!==id||!clock.isConnected||paused)return
  left=Math.max(0,deadline-performance.now())
  clock.textContent=Math.ceil(left/1000)
  arc.style.strokeDashoffset=1-left/(duration*1000)
  if(left>0){frame=requestAnimationFrame(tick);return}
  const last=i===drawingTimes.length-1
  gameView('Время вышло!',last?'<p>Все пять раундов позади. Покажите рисунки!</p><button class="primary" onclick="start(1)">Новая фраза</button><button onclick="leaveGame()">К играм</button>':'<p>Передайте рисунок следующему игроку.</p><button class="primary" onclick="drawRound('+(i+1)+')">Начать раунд '+(i+2)+' · '+drawingTimes[i+1]+' с</button>')
 }
 button.onclick=()=>{
  if(paused){deadline=performance.now()+left;paused=false;button.textContent='Пауза';tick()}
  else{left=Math.max(0,deadline-performance.now());paused=true;cancelAnimationFrame(frame);button.textContent='Продолжить'}
 }
 tick()
}
function pick(arr,prev){let list=arr.filter(x=>x!==prev);return list[Math.floor(Math.random()*list.length)]||arr[0]}
function spin(k){let id=++turn;$('.wheel').classList.add('spin');$('#game .primary').disabled=true;setTimeout(()=>{if(turn!==id||!$("#game"))return
if(k===1){
 phrase=pick(phrases,phrase)
 gameView(games[1],'<article>'+esc(phrase)+'</article><button class="primary" onclick="drawRound(0)">Скрыть и начать · 25 с</button><button onclick="start(1)">Ещё раз</button>')
 return
}
if(k===0)task=pick(missions,task)
if(k===2)target=pick(state.people.map(u=>u.name),target)
gameView(games[k===1?1:0],'<article>'+(k===1?phrase:task)+'</article>'+(k===0?'<h3>Кому?</h3><div class=wheel></div><button class=primary onclick="spin(2)">Крутить имена</button>':(k===2?'<h2>Кому — '+esc(target)+'</h2>':'')+'<button class=primary onclick="leaveGame()">Скрыть</button><button onclick="start('+(k===1?1:0)+')">Ещё раз</button>'))},1050)}
sync();setInterval(()=>{if(!box.open&&!document.hidden)sync()},5000)

let session=null
const deck=[
  {
    "name": "Маша",
    "text": "До отправления поезда из другого города оставалась всего минута, когда мне удалось в него сесть.",
    "photo": false
  },
  {
    "name": "Маша",
    "text": "Ещё в школе у меня был свой маленький бизнес.",
    "photo": false
  },
  {
    "name": "Маша",
    "text": "Во время учебной эвакуации один из пожарных выронил на стол тысячу рублей. Коллега предложил разделить деньги пополам. Я отвечаю «Нет» и отдаю купюру уличному музыканту.",
    "photo": false
  },
  {
    "name": "Наташа",
    "text": "Однажды мне пришлось провести всю ночь на Московском вокзале.",
    "photo": false
  },
  {
    "name": "Наташа",
    "text": "Когда мне удаляли первый молочный зуб, меня держали сразу три врача.",
    "photo": false
  },
  {
    "name": "Наташа",
    "text": "В 15 лет мне довелось стрелять из винтовки прямо на школьном уроке.",
    "photo": false
  },
  {
    "name": "Антон",
    "text": "Однажды после вечеринки выяснилось, что верхняя одежда на мне чужая.",
    "photo": false
  },
  {
    "name": "Антон",
    "text": "Однажды мне довелось провести целую неделю в темноте.",
    "photo": false
  },
  {
    "name": "Антон",
    "text": "Однажды мы с Михаилом Боярским ехали вместе.",
    "photo": true
  },
  {
    "name": "Антон",
    "text": "На экзамене мне удалось списать по методу Шурика из фильма «Операция „Ы“».",
    "photo": false
  },
  {
    "name": "Аня",
    "text": "Мой любимый мультфильм — «Домовёнок Кузя».",
    "photo": false
  },
  {
    "name": "Аня",
    "text": "Для школьной поделки моя родственница сорвала цветок с незнакомой могилы, а по дороге домой выбросила его.",
    "photo": false
  },
  {
    "name": "Аня",
    "text": "В детстве мне как-то не повезло свалиться в жутко вонючую компостную яму.",
    "photo": false
  },
  {
    "name": "Юля",
    "text": "Однажды я сажусь не в тот автобус и чуть не доезжаю до Кронштадта!",
    "photo": false
  },
  {
    "name": "Юля",
    "text": "Однажды из-за меня затопило туалет в чужой школе.",
    "photo": false
  },
  {
    "name": "Юля",
    "text": "Мне как-то довелось полазить по заброшенному коровнику.",
    "photo": false
  },
  {
    "name": "Света",
    "text": "Прыгаю как-то с дерева, а одна из моих вещей остаётся висеть на ветке.",
    "photo": false
  },
  {
    "name": "Света",
    "text": "Однажды мне довелось покататься на лошади ночью.",
    "photo": false
  },
  {
    "name": "Света",
    "text": "Люблю смотреть биатлон.",
    "photo": false
  },
  {
    "name": "Бабушка",
    "text": "Мы втроём пошли за ягодами и заблудились. Четыре часа бродили по густому ельнику и болотам. Тут я командую «За мной!» — и через сорок минут вывожу всех к машине.",
    "photo": false
  },
  {
    "name": "Бабушка",
    "text": "Однажды я нахожу на улице красивую сумку и забираю домой. Ребята во дворе начинают обзываться и обвинять меня в воровстве. Через несколько дней я возвращаю сумку на место.",
    "photo": false
  },
  {
    "name": "Бабушка",
    "text": "Мы с друзьями нашли деньги и купили на них билеты в кино и целый килограмм шоколада. Кое-кто из нашей компании так объелся, что пришлось ехать в больницу на промывание желудка.",
    "photo": false
  },
  {
    "name": "Дедушка",
    "text": "Мне доводилось пробовать медвежатину.",
    "photo": false
  },
  {
    "name": "Дедушка",
    "text": "Мне довелось увидеть первых лиц государства своими глазами.",
    "photo": false
  },
  {
    "name": "Дедушка",
    "text": "Во время денежной реформы я решаю обменять медные монеты и на все полученные деньги покупаю кучу вкусностей.",
    "photo": false
  }
]
function facts(){
 session={remaining:deck.slice(),card:null,revealed:false}
 present()
}
function present(){
 const {card:c,revealed,remaining}=session
 const n=deck.length-remaining.length
 const photo=c?.photo?'<figure><img src="boyarsky.jpg" alt="Михаил Боярский" style="width:145px;border-radius:10px"><figcaption><small><a target="_blank" rel="noreferrer" href="https://commons.wikimedia.org/wiki/File:Михаил_Боярский_2017.jpg">Пресс-служба Президента РФ, 2017</a> · <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></figcaption></figure>':''
 const content=c?'<small>Карточка '+n+' из '+deck.length+'</small><article>'+esc(c.text)+'</article>'+photo+(revealed?'<h2 id="answer">'+esc(c.name)+'</h2>':''):`
  <div class="guess-rules">
   <p>Угадайте, о ком этот факт, и запишите имя на бумаге. Формулировки не выдают пол. Осторожно, есть ловушки!</p>
   <p>Узнали свою историю? Запишите своё имя и сделайте вид, что тоже гадаете.</p>
   <p><strong>Победителей двое</strong> — тот, кого угадывали реже всех, и тот, кто чаще всех давал верный ответ.</p>
  </div>`
 let action
 if(c&&!revealed)action='<button class="primary" id="reveal" onclick="revealName()">Узнать имя</button>'
 else if(!remaining.length)action='<p>Все карточки разыграны!</p><button class="primary" onclick="leaveGame()">Выйти из игры</button>'
 else action='<button class="primary" id="draw" onclick="drawFact()">'+(c?'Следующий факт':'Вытянуть карточку')+'</button>'
 gameView(games[2],'<div class="story">'+content+action+'</div>')

}
function drawFact(){
 if(!session||session.card&&!session.revealed)return
 const pool=session.remaining
 if(!pool.length)return
 session.card=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
 session.revealed=false
 present()
}
function revealName(){
 if(!session?.card||session.revealed)return
 session.revealed=true
 present()
}

const awards=[
 ['Бабушка','За кулинарные шедевры и за то, что в этом году вырастила на даче черешню!'],
 ['Дедушка','За хозяйственную доблесть и звание мастера на все руки.','За то, что сделал такие крутые дорожки между теплицами!'],
 ['Бабушка и дедушка','В этом году вы отметили 55 лет со дня свадьбы!','Пусть у нас впереди будет ещё много праздников за одним столом!','Изумрудная свадьба'],
 ['Наташа','За неиссякаемую инициативность и самый эффектный угольный загар года.','За организацию семейных мероприятий, энергию и генерацию идей.'],
 ['Антон','За покорение Поднебесной, многочисленные визиты к карелам и готовность прийти на помощь каждому.'],
 ['Маша','За марафон бессонных ночей, запуск собственного проекта, создание сообщества и покорение музыкальной индустрии.'],
 ['Аня','За самую белоснежную и ровную улыбку года.'],
 ['Юля','За вступление в эпоху шестнадцатилетия и абсолютное чемпионство по экранному времени.'],
 ['Света','За покорение должности главного бухгалтера и освоение псковских земель.'],
 ['Багира','За рекордное потребление запеканки, рыболовные успехи и безграничную преданность мячикам.'],
 ['Вся наша семья','В этом году мы вместе сходили на фотосессию и выбрались в ресторан.','А сегодня впервые за долгое время встречаем Новый год всей семьёй! Пусть в новом году мы чаще собираемся вместе.','Главное событие года']
]
const emblems=[
 'M-23 0L0 -20L23 0M-17 -4V19H17V-4M-6 19V5H6V19',
 'M-20 18L6 -8Q3 -23 18 -22L10 -14L16 -8L24 -16Q25 -1 11 -2L-15 23Z',
 'M-9 0m-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0M-6 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0',
 'M-12 0A12 12 0 1 0 12 0A12 12 0 1 0 -12 0 M0 -25V-19M0 19V25M19 0H25M-19 0H-25M13 13L18 18M-13 13L-18 18M13 -13L18 -18M-13 -13L-18 -18',
 'M-21 0A21 21 0 1 0 21 0A21 21 0 1 0 -21 0M9 -10L4 4L-9 10L-4 -4Z',
 'M-9 13V-14L16 -20V7M-9 -6L16 -12M-9 13A7 6 0 1 1 -23 13A7 6 0 1 1 -9 13M16 7A7 6 0 1 1 2 7A7 6 0 1 1 16 7',
 'M-22 0A22 22 0 1 0 22 0A22 22 0 1 0 -22 0M-11 5Q0 20 11 5M-10 -5Q-7 -10 -4 -5M4 -5Q7 -10 10 -5',
 'M-19 17V-5H19V17ZM-19 4Q-14 11 -9 4Q-4 11 1 4Q6 11 11 4Q15 11 19 4M-23 18H23M-10 -5V-15M0 -5V-20M10 -5V-15',
 'M-20 -20H20V20H-20ZM-16 -9H16M-16 2H16M-16 12H16M-10 -13V-5M-3 -13V-5M6 -2V6M-7 8V16M0 8V16',
 'M-22 0A22 22 0 1 0 22 0A22 22 0 1 0 -22 0M-20 -9Q2 0 -13 17M13 -17Q-2 0 20 9',
 'M0 22L-19 3C-36 -16 -12 -30 0 -13C12 -30 36 -16 19 3Z'
]
function medal(n){
 const rays=Array.from({length:36},(_,i)=>'<path d="M0 -52V-48" transform="rotate('+i*10+')"/>').join('')
 const icon=n?emblems[n-1]:'M0 -25L6 -8L24 -7L10 4L15 22L0 12L-15 22L-10 4L-24 -7L-6 -8Z'
 return `<svg class="gold" viewBox="-80 -104 160 176" aria-hidden="true">
 <defs><linearGradient id="metal" x2="100%" y2="80%"><stop stop-color="#b07527"/><stop offset=".35" stop-color="#fff3ac"/><stop offset=".64" stop-color="#dfa641"/><stop offset="1" stop-color="#ffdf85"/></linearGradient></defs>
 <path fill="#992736" d="M-59 -98H-18L17 -59L0 -42Z"/><path fill="#d84438" d="M59 -98H18L-17 -59L0 -42Z"/>
 <path stroke="#ffd28b" stroke-width="3" d="M-48 -96L-7 -55M48 -96L7 -55"/>
 <circle r="11" cy="-56" stroke="url(#metal)" stroke-width="5" fill="none"/>
 <circle r="57" cy="4" fill="#96581c"/><circle r="57" fill="url(#metal)" stroke="#ffedac" stroke-width="2"/>
 <g stroke="#97551b" stroke-width="2">${rays}</g>
 <circle r="43" fill="#164938" stroke="#ad712d" stroke-width="2"/><circle r="38" fill="none" stroke="#efd583"/>
 <path d="${icon}" stroke="url(#metal)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
 <path fill="#fff9cf" d="M43 -62Q44 -43 60 -42Q44 -41 43 -23Q42 -41 26 -42Q42 -43 43 -62"/>
 </svg>`
}
function ceremony(){
 let n=0
 const root=$('#game')
 root.innerHTML='<div class="honour" aria-live="polite"></div><nav class="steps"><button aria-label="Предыдущий слайд">←</button><div class="dots"></div><button aria-label="Следующий слайд">→</button></nav>'
 const [prev,next]=root.querySelectorAll('button')
 function slide(index){
  if(index<0)return
  if(index>awards.length)return leaveGame()
  n=index
  const [name,reason,extra,heading]=awards[n-1]||[]
  const text=n?`<small>${heading||"Награждается"}</small><h2>${name}</h2><p>${reason}</p>${extra?'<p>'+extra+'</p>':''}`:'<small>Дом Жулинских</small><h2>Итоги года<br><b>2026</b></h2>'
  $('.honour').innerHTML='<div class="unveil">'+medal(n)+text+'</div>'
  prev.disabled=n===0
  next.setAttribute('aria-label',n===awards.length?'К играм':'Следующий слайд')
  next.textContent=n===awards.length?'✓':'→'
  $('.dots').innerHTML=Array.from({length:awards.length+1},(_,i)=>i===n?'<i class="here"></i>':'<i></i>').join('')
 }
 prev.onclick=()=>slide(n-1)
 next.onclick=()=>slide(n+1)
 document.addEventListener('keydown',e=>{
  if(box.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowRight')slide(n+1)
  if(e.key==='ArrowLeft')slide(n-1)
 },{signal:active.signal})
 slide(0)
}
function tongueTwisters(){
 gameView(games[4],'<p>Прочитайте вслух без единой ошибки.</p><ol class="verses"><li>Еду я по выбоинам, из выбоин не выеду я.</li><li>Возле дома холм с кулями, выйду на холм, куль поправлю, куль поправлю, куль возьму.</li><li>Ложечка изгибовыгибистая с подвыподвертом.</li></ol>')
}
const questions=[
 'Часто ли вы подслушиваете чужие разговоры?',
 'Бывает ли, что вы притворяетесь спящим, чтобы ничего не делать?',
 'Скрываете ли вы от близких стоимость своих покупок?',
 'Репетируете ли вы свои аргументы перед зеркалом?',
 'Танцуете ли вы перед зеркалом, когда никто не видит?',
 'Проверяете ли вы социальные сети бывших?',
 'Бывает ли, что вы отменяете планы, чтобы остаться дома?',
 'Считаете ли вы себя неотразимым человеком?',
 'Приходилось ли вам флиртовать ради собственной выгоды?',
 'Поёте ли вы в душе, представляя себя звездой мировой величины?',
 'Часто ли вы даёте советы, которым сами не следуете?',
 'Мечтаете ли вы о богатом поклоннике?',
 'Любите ли вы командовать окружающими?',
 'Приходилось ли вам притворяться, что вы не заметили знакомого на улице?',
 'Считаете ли вы себя тайным гением?',
 'Бывает ли, что вы читаете чужую переписку через плечо?',
 'Способны ли вы потратить всю зарплату за один день?',
 'Приходилось ли вам смеяться над шуткой, которую вы не поняли?',
 'Любите ли вы быть в центре внимания?',
 'Случается ли вам придумывать оправдания для опозданий прямо по дороге?',
 'Готовы ли вы раскрыть чужой секрет за миллион рублей?',
 'Случается ли вам разговаривать с бытовой техникой?',
 'Приходилось ли вам влюбляться в нескольких человек одновременно?',
 'Часто ли вы устраиваете драму на пустом месте?',
 'Хотели бы вы хотя бы на неделю поменяться жизнью с кем-то из присутствующих?',
 'Приходилось ли вам делать вид, что вы очень заняты, хотя это не так?',
 'Часто ли вы бываете в состоянии алкогольного опьянения?',
 'Правда ли, что вас можно назвать главным тусовщиком нашей компании?',
 'Готовы ли вы выйти замуж или жениться ради гражданства другой страны?',
 'Есть ли у вас тайный поклонник среди присутствующих?',
 'Случалось ли вам после вечеринки восстанавливать хронологию событий по чужим рассказам?',
 'Есть ли у вас истории, которые лучше никогда не рассказывать за семейным столом?',
 'Приходилось ли вам дарить кому-то подарок, который изначально подарили вам?',
 'Любите ли вы, когда вас ревнуют?',
 'Умеете ли вы виртуозно перекладывать ответственность на других?',
 'Приходилось ли вам вести переговоры со своей совестью?',
 'Умеете ли вы манипулировать близкими с помощью жалобного взгляда?',
 'Приходилось ли вам тайком съедать чужую еду?',
 'Ведёте ли вы двойную жизнь, о которой никто не подозревает?',
 'Любите ли вы свою вторую половинку?'
]
function water(){
 let i=0
 gameView(games[5],'<div class="story"><div aria-live="polite"><small></small><article></article></div><button class="primary">Далее</button></div>')
 const panel=$('#game .story'),next=panel.querySelector('button')
 function updateQuestion(){
  panel.querySelector('small').textContent='Вопрос '+(i+1)+' из '+questions.length
  panel.querySelector('article').textContent=questions[i]
  next.textContent=i===questions.length-1?'Завершить':'Далее'
 }
 next.onclick=()=>{if(++i===questions.length)return leaveGame();updateQuestion()}
 updateQuestion()
}

const antiQuestions=[
 'Какого цвета молоко?',
 'Что даёт корова, когда её доят?',
 'Сколько дней в неделе?',
 'Что надевают на ноги перед ботинками?',
 'Кто говорит «мяу»?',
 'Как зовут внучку Деда Мороза?',
 'Чем чистят зубы?',
 'Сколько колёс у обычного велосипеда?',
 'Какого цвета спелая клубника?',
 'Где живут рыбы?',
 'Что показывает термометр?',
 'Кто написал «Сказку о рыбаке и рыбке»?',
 'На чём сидят за обеденным столом?',
 'Как называется первый месяц года?',
 'Чем пахнет мандарин?',
 'Сколько будет два плюс два?',
 'Какой овощ заставляет плакать, когда его режут?',
 'Кто носит домик на спине и оставляет слизистый след?',
 'Что открывают ключом?',
 'На какой планете мы живём?',
 'Как называется детёныш собаки?',
 'Чем едят суп?',
 'Какой день идёт после пятницы?',
 'Что мы расчёсываем расчёской?',
 'Какого цвета снег?',
 'Сколько лап у паука?',
 'Какая птица кукарекает по утрам?',
 'Куда кладут письмо перед отправкой по почте?',
 'Чем дышат под водой рыбы?',
 'Что надевают на руки зимой?',
 'Как называется столица России?',
 'Кто делает мёд?',
 'Во что превращается лёд, когда тает?',
 'Сколько минут в одном часе?',
 'Как зовут деревянного мальчика с золотым ключиком?',
 'Какой сигнал светофора запрещает движение?',
 'Чем забивают гвозди?',
 'Какой фрукт упал на голову Ньютону по легенде?',
 'Кто в сказке потерял хрустальную туфельку?',
 'Как называется замёрзшая вода?',
 'Какой прибор будит нас по утрам?',
 'Что у слона вместо обычного носа?',
 'Сколько углов у треугольника?',
 'Какое дерево наряжают на Новый год?',
 'Что говорят имениннику в день рождения?'
]
function antiQuiz(){
 const pool=antiQuestions.slice()
 gameView(games[6],'<div class="story anti"><p>Отвечай быстро, уверенно и неправильно! Любой ответ допустим, кроме верного. Замешкался, повторился или сказал правду — выбываешь.</p><button class="primary">Начать</button></div>')
 const panel=$('.anti')
 function next(){
  if(!pool.length)return antiQuiz()
  const [question]=pool.splice(Math.floor(Math.random()*pool.length),1)
  panel.innerHTML='<small>Вопрос '+(antiQuestions.length-pool.length)+' из '+antiQuestions.length+'</small><article aria-live="polite">'+esc(question)+'</article><button class="primary">'+(pool.length?'Далее':'Сыграть ещё')+'</button>'
  panel.querySelector('button').onclick=next
 }
 panel.querySelector('button').onclick=next
}

async function globeQuiz(){
 const run=turn
 gameView(games[7],'Загружаем вопросы…')
 const mix=items=>{
  const list=items.slice()
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 let questions,photos
 try{
  [questions,photos]=await Promise.all(['questions','photos'].map(name=>fetch('globe/'+name+'.json?v=39').then(r=>r.json())))
 }catch{
  if(run===turn)gameView(games[7],'<button class="primary" onclick="start(7)">Загрузить ещё раз</button>')
  return
 }
 if(run!==turn)return
 const order=mix(questions.map((q,id)=>id))
 let index=0,score=0
 function display(){
  const id=order[index],q=questions[id],pic=photos[id]
  const header='<small>Вопрос '+(index+1)+' из '+order.length+'</small>'
  const options=mix(q.options)
  gameView(games[7],header+'<h3>'+esc(q.question)+'</h3><div class="countries">'+options.map(o=>'<button>'+esc(o)+'</button>').join('')+'</div>')
  const image=new Image()
  image.src='globe/'+(id+1)+'.jpg'
  document.querySelectorAll('.countries button').forEach((btn,i)=>btn.onclick=()=>{
   const right=options[i]===q.correctAnswer
   if(right)score++
   const last=index===order.length-1
   const [source,author,license,link]=pic.credit
   gameView(games[7],header+`
    <div class="reveal-country" aria-live="polite">
    <p>${right?'Верно!':'Ваш ответ — '+esc(options[i])+'. Правильный ответ'}</p>
    <h3><img src="globe/${pic.flag}.png" alt="">${esc(q.correctAnswer)}</h3>
    <p class="tradition">${esc(q.explanation)}</p>
    <figure><img src="${image.src}" alt="${esc(pic.caption)}">
    <figcaption>${esc(pic.caption)} · <a target="_blank" rel="noopener" href="${esc(source)}">${esc(author)}</a> · <a target="_blank" rel="noopener" href="${esc(link)}">${esc(license)}</a></figcaption></figure>
    ${last?'<p>Верных ответов — '+score+' из '+order.length+'</p>':''}
    <button class="primary">${last?'Сыграть ещё раз':'Следующий вопрос'}</button></div>`)
   $('.reveal-country button').onclick=()=>last?start(7):(++index,display())
  })
 }
 display()
}
