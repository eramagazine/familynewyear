
const $=s=>document.querySelector(s),box=$('dialog'),games=['Секретные агенты','Испорченный телефон','Кто ты?'],esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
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
if(typeof name!=='string'||name.length>32||!Array.isArray(s)||s.length!==4||!s.every(Number.isSafeInteger)||!Array.isArray(f)||f.length!==3||!f.every(t=>typeof t==='string'&&t.length<=1500))throw Error()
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
function details(){show('Очки по играм','<small>Нажмите на число, чтобы изменить счёт</small><table><tr><th>Игрок</th><th>Общие</th><th>Агенты</th><th>Телефон</th><th>Кто ты?</th><th>Σ</th></tr>'+state.people.map((u,i)=>'<tr><td>'+esc(u.name)+'</td>'+u.s.map((v,k)=>'<td><button onclick="edit('+i+','+k+')">'+v+'</button></td>').join('')+'<th>'+u.s.reduce((a,b)=>a+b)+'</th></tr>').join('')+'</table><button onclick="family()">Изменить состав</button><button onclick="transfer()">Перенос игры</button>')}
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
function facts(reveal=false){let all=state.people.flatMap(u=>u.f.filter(Boolean)),left=all.length-state.used.length,c=state.current
show('Кто ты?',(c?'<article>'+esc(c.text)+'</article>'+(reveal?'<h2>'+esc(state.people[c.i].name)+'</h2>':'<button onclick="facts(true)">Показать автора</button><br>'):'<p>Прочитайте факт вслух. Каждый записывает на бумаге, о ком идёт речь.</p>')+(left?'<button class=primary onclick="draw()">Вытянуть новый факт</button><p>Осталось '+left+' из '+all.length+'</p>':all.length?'<button onclick="resetFacts()">Начать заново</button>':'')+'<button class="'+(!all.length?'primary':'')+'" onclick="inputs(0)">Факты семьи</button><button onclick="details()">Очки по играм</button>')}
async function draw(){if(await sync({type:'draw'}))facts()}
async function resetFacts(){if(confirm('Вернуть все факты в игру?')&&await sync({type:'reset'}))facts()}
function inputs(i){show('Факты семьи','<select onchange="inputs(+this.value)">'+state.people.map((u,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select><p>Сохраните факты перед сменой игрока.</p>'+state.people[i].f.map((f,j)=>'<textarea maxlength=1500 placeholder="История или факт №'+(j+1)+'">'+esc(f)+'</textarea>').join('')+'<button onclick="facts()">Назад</button><button class=primary onclick="saveFacts('+i+')">Сохранить</button>')}
async function saveFacts(i){if(await sync({type:'facts',i,f:[...box.querySelectorAll('textarea')].map(e=>e.value.trim())}))facts()}
sync();setInterval(()=>{if(!box.open&&!document.hidden)sync()},5000)
