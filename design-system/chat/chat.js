const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,label,icon='',extra='')=>'<button type="button" data-a="'+a+'" class="'+extra+'">'+(icons[icon]||'')+esc(label)+'</button>'
const names=['High noon','Golden hour','Morning mist','Blue hour']
const pos=['left top','right top','left bottom','right bottom']
const photo=(v,action,cls='',number=false)=>'<button type="button" aria-label="'+names[v.img]+'" class="pic '+cls+'" data-a="'+action+'" style="--pos:'+pos[v.img]+'">'+(number?'<b>0'+(v.img+1)+'</b>':'')+'</button>'
const seed=(name,ask,imgs)=>({name,turns:[{ask,answer:'Here are the lighting studies. Select a frame to refine or compare.',items:imgs.map((img,i)=>({img,id:i+1,model:'Local',ratio:'3:2'}))}]})
const chats=[seed('The quiet coast','Explore four lighting moods for this seaside courtyard. Keep the arch and pool in the same position.',[0,1,2,3]),seed('Warm plaster tones','Show me the terrace at sunset.',[1]),seed('Blue hour','Try a quieter evening light.',[3]),seed('Mediterranean light','Compare sunlight and soft haze.',[0,2])]
chats.unshift({name:'Chat',independent:true,turns:[]})
let current=0,active=2,opened=[0],theme='system'
const chat=()=>chats[current], versions=()=>chat().turns.flatMap(t=>t.items),byId=id=>versions().find(v=>v.id===Number(id))
function modal(title,html){
  $('#popup h2').textContent=title;$('#content').innerHTML=html
  if(!$('#popup').open)$('#popup').showModal()
}
function panel(){
  const v=byId(active)
  $('#results').innerHTML='<div class="row"><h3>Creations</h3>'+btn('right','×')+'</div><small>In this chat · '+versions().length+'</small><div class="mini">'+versions().map(r=>photo(r,'pick:'+r.id,r===v?'selected':'')).join('')+'</div>'
  if(!v)return
  $('#results').innerHTML+='<small>Selected · V'+v.id+'</small>'+photo(v,'view:'+v.id,'hero')+'<h3>'+names[v.img]+'</h3><dl><dt>Source</dt><dd>'+esc(v.model)+'</dd><dt>Preview</dt><dd>768 × 512</dd><dt>Parent</dt><dd>'+(v.parent?'V'+v.parent:'Original')+'</dd></dl>'+btn('edit:'+v.id,'Edit image','WandSparkles','primary')+btn('compare:'+v.id,'Compare','Layers')+btn('continue:'+v.id,'Continue in Session','Plus')+btn('branch:'+v.id,'Branch from here','Plus')
}
function paint(){
  const t=chat()
  $('#name').textContent=t.independent?'Chat · Independent':'Session · '+t.name
  $('#ask').hidden=!!t.independent
  $('#ask').setAttribute('aria-pressed',String(!!t.askOnly))
  $('#send').title=t.askOnly?'Ask':'Generate'
  $('#send').setAttribute('aria-label',$('#send').title)
  $('textarea').placeholder=t.askOnly?'Ask about this Session…':t.independent?'Describe an image or attach a reference…':'Describe the next change…'
  $('#tabs').innerHTML=opened.map(i=>'<div class="tab '+(i===current?'active':'')+'">'+btn('chat:'+i,chats[i].name)+btn('close:'+i,'×')+'</div>').join('')
  $('#history').innerHTML=btn('new','New Chat','Plus','new')+btn('session','New Session','Plus')+'<small>Sessions</small>'+chats.map((c,i)=>c.independent?'':'<button data-a="chat:'+i+'" class="'+(i===current?'active':'')+'">'+icons.MessageCircle+'<span>'+esc(c.name)+'</span></button>').join('')
  $('#thread').innerHTML=t.turns.map((r,k)=>!r.items.length?'<div class="user">'+esc(r.ask)+'</div><div class="assistant">'+esc(r.answer)+'</div>':'<div class="user">'+(r.ref?photo(r.ref,'view:'+r.ref.id):'')+(r.masked?'<small>Mask attached</small>':'')+esc(r.ask)+'</div><div class="assistant"><img src="../../assets/mark-primary.svg" alt="Cuevell">'+esc(r.answer)+'</div><div class="batch '+(r.items.length===1?'single':'')+'">'+r.items.map(v=>photo(v,'view:'+v.id,v.id===active?'selected':'',r.items.length>1)).join('')+'</div><div class="info">'+esc(r.items[0].model)+' · '+r.items.length+' preview'+(r.items.length>1?'s':'')+' · '+r.items[0].ratio+'</div><div class="row actions">'+['Edit','Variation','Reference','Compare','More'].map((s,i)=>btn(s.toLowerCase()+':'+(r.items.find(v=>v.id===active)||r.items[0]).id,s,['WandSparkles','Sparkles','Bookmark','Layers','Ellipsis'][i])).join('')+'</div>').join('')||'<div class="empty"><h1>Start with an idea.</h1><p>Try a lighting study of a coastal courtyard.</p></div>'
  $('.top [data-a=right]').innerHTML=icons.Images+' Creations · '+versions().length
  panel()
}
function switchChat(i){
  $("#results").hidden=innerWidth<=1150||!rememberOpen
  current=Number(i);if(!opened.includes(current))opened.push(current)
  active=versions().at(-1)?.id;paint();restore()
  $('#feed').scrollTop=$('#feed').scrollHeight
}
const actions={
  left:()=>$('#history').hidden=!$('#history').hidden,
  right:()=>{
    const panel=$('#results')
    panel.hidden=!panel.hidden
    if(innerWidth>1150){
      rememberOpen=!panel.hidden
      try{localStorage.setItem('cuevell.creations',String(rememberOpen))}catch{}
    }
  },
  theme:()=>{theme=({system:'light',light:'dark',dark:'system'})[theme];document.documentElement.dataset.theme=theme;themeLabel()},
  pick:id=>{active=Number(id);paint();$('#thread .selected').scrollIntoView({block:'nearest'})},
  dismiss:()=>$('#popup').close(),
  chat:switchChat,
  ask:()=>{if(!chat().independent){chat().askOnly=!chat().askOnly;paint()}},
  session:()=>{chats.push({name:'New Session',turns:[]});switchChat(chats.length-1)},
  new:()=>{chats.push({name:'Chat',independent:true,turns:[]});switchChat(chats.length-1)},
  close:id=>{opened=opened.filter(x=>x!==Number(id));if(!opened.length)location.href='../home/index.html';else if(current===Number(id))switchChat(opened.at(-1));else paint()}
}
function themeLabel(){$('[data-a=theme]').innerHTML=icons.Monitor+theme}
$('nav').innerHTML='<a href="../home/index.html" title="Home">'+icons.House+'</a>'+btn('left','','MessageCircle','active')+'<hr>'+btn('right','','Images')+'<div class="space"></div>'+btn('theme','','Sun')
$('nav').querySelectorAll('button').forEach((b,i)=>b.title=['History','Creations','Theme'][i])
$('header [data-a=theme]').id='theme'
$('.top [data-a=left]').innerHTML=icons.PanelLeft
$('#send').innerHTML=icons.ArrowUp
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]')
  if(!b)return
  const [a,id]=b.dataset.a.split(':')
  if(b.closest('#popup'))$('#popup').close()
  actions[a]?.(id)
})
$('#history').hidden=innerWidth<=900
let rememberOpen=false
try{rememberOpen=localStorage.getItem('cuevell.creations')==='true'}catch{}
$('#results').hidden=innerWidth<=1150||!rememberOpen
themeLabel();paint()
