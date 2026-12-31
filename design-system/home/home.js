const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const glyph={Home:'House',Chat:'MessageCircle',Native:'SlidersHorizontal',Canvas:'PanelsTopLeft',Work:'Layers',Project:'Folder',Media:'Images',Assets:'Box',Templates:'LayoutTemplate'}
function btn(action,title,icon='',label=''){
  return '<button type="button" data-do="'+esc(action)+'" title="'+esc(title)+'">'+(icons[icon]||'')+esc(label)+'</button>'
}
const modeLabel=k=>k==='Work'?'Agent':k
const modes=['Chat','Native','Canvas']
const library=['Media','Assets','Templates']
const data=[
 ['The quiet coast','Canvas',0,'8m ago'],['Amber No. 7','Native',1,'24m ago'],
 ['Summer, illustrated','Chat',2,'1h ago'],['Liquid forms','Work',3,'2h ago'],
 ['After the storm','Native',4,'3h ago'],['Studio portrait','Canvas',5,'Yesterday'],
 ['Peony studies','Chat',6,'Yesterday'],['Red horizon','Project',7,'2d ago'],
 ['Cabin at dusk','Native',8,'3d ago']
].map(([name,type,img,time],id)=>({name,type,img,time,id}))
const projects=[['Summer campaign',2],['Material lab',3],['Red horizon',7]]
const ideas=[['Light a product shot',1],['Sketch a landscape',2],['Create a mood board',8]]
let showAll=false,view='grid',current='home',tabs=[],closed=[],theme='system'
const commands={}
function on(name,fn){commands[name]=fn}
function art(i,extra='',body=''){
  return '<div class="art '+extra+'" style="--x:'+[0,50,100][i%3]+'%;--y:'+[0,50,100][Math.floor(i/3)]+'%">'+body+'</div>'
}
function modal(title,body){
  $('dialog h2').textContent=title
  $('#body').innerHTML=body
  if(!$('dialog').open)$('dialog').showModal()
}
on('close',()=>$('dialog').close())
function render(){
  $('#recent').className=view
  const filter=$('#filter').value
  const rows=data.filter(r=>!r.hidden&&(filter==='All types'||filter===r.type)).sort((a,b)=>Number(!!b.pin)-Number(!!a.pin))
  $('#recent').innerHTML=rows.slice(0,showAll?rows.length:8).map(r=>
    '<div class="card"><button class="item" data-do="item:'+r.id+'">'+art(r.img,'',r.type==='Work'?'<label>◷  3 / 5</label>':'')+
    '<div class="meta">'+icons[glyph[r.type]]+'<strong>'+esc(r.name)+'</strong><span>'+r.time+'</span></div></button>'+
    '<button class="more '+(r.pin?'pinned':'')+'" data-do="options:'+r.id+'" title="More actions">'+icons[r.pin?'Pin':'Ellipsis']+'</button></div>').join('')||'<p>No recent items</p>'
  $('[data-do=all]').textContent=showAll?'Show less ↑':'View all →'
  for(const key of ['grid','list'])$('[data-do='+key+']').classList.toggle('active',key===view)
  $('#folders').innerHTML=projects.map(([name,i],id)=>'<button data-do="folder:'+id+'">'+art(i,'folder')+'<div>'+esc(name)+'<br><span>Project</span></div></button>').join('')
}
function activate(id){
  current=id
  const t=tabs.find(x=>x.id===id)
  $('#home').hidden=!!t;$('#detail').hidden=!t;$('#composer').hidden=!!t
  $('#tabs').innerHTML='<div class="tab '+(!t?'active':'')+'">'+btn('home','Home','House','Home')+'</div>'+tabs.map(x=>'<div class="tab '+(x===t?'active':'')+'">'+btn('tab:'+x.id,x.name,glyph[x.type],x.name.slice(0,22))+btn('closeTab:'+x.id,'Close tab','X')+'</div>').join('')
  all('nav button').forEach(b=>b.classList.toggle('active',b.dataset.do===(t?.type||'Home')))
  if(t)$('#detail').innerHTML=btn('home','Home','ArrowLeft','Home')+'<div class="heading"><span>'+modeLabel(t.type)+' / Preview</span><h1>'+esc(t.name)+'</h1></div>'+(t.img!=null?art(t.img):'')+'<p>'+esc(t.brief||'Workspace preview · No generation or charges.')+'</p><div id="shared"></div>'
  if(t)showRefs(t)
  $('main').scrollTop=t?0:homeScroll
  $('#tabs .active').scrollIntoView({block:'nearest'})
}
let homeScroll=0,seq=0
function openTab(t){
  if(current==='home')homeScroll=$('main').scrollTop
  t.id??='new'+(++seq)
  t.id=String(t.id)
  if(!tabs.some(x=>x.id===t.id))tabs.push(t)
  activate(t.id)
}
on('home',()=>activate('home'));on('Home',commands.home)
on('tab',id=>activate(id))
on('closeTab',id=>{
  closed.push(tabs.splice(tabs.findIndex(t=>t.id===id),1)[0])
  activate(current===id?tabs.at(-1)?.id||'home':current)
})
on('item',id=>openTab({...data[id]}))
on('options',id=>modal(data[id].name,btn('pin:'+id,'Pin','Pin',data[id].pin?'Unpin':'Pin to top')+btn('remove:'+id,'Remove','X','Remove from recent only')))
on('pin',id=>{data[id].pin=!data[id].pin;render()})
on('remove',id=>{data[id].hidden=true;render()})
on('folder',id=>openTab({name:projects[id][0],type:'Project',img:projects[id][1],id:'p'+projects[id][0]}))
on('project',()=>modal('New project','<input maxlength="60" placeholder="Project name">'+btn('create','Create','Plus','Create')))
on('create',()=>{const name=$('#body input').value.trim();if(name){projects.unshift([name,8]);render();commands.folder(0)}})
on('all',()=>{showAll=!showAll;render()})
for(const key of ['grid','list'])on(key,()=>{view=key;render()})
$('#filter').onchange=render
for(const key of [...modes,'Work'])on(key,()=>openTab({name:key==='Work'?'New task':'New '+key,type:key}))
on('new',()=>modal('New tab',[...modes,'Work'].map(k=>btn(k,modeLabel(k),glyph[k],modeLabel(k))).join('')))
on('tasks',()=>modal('Task Center',btn('item:3','Liquid forms','Clock3','Liquid forms · 3 of 5 · Preview')))
on('theme',()=>{
  theme=({system:'light',light:'dark',dark:'system'})[theme]
  document.documentElement.dataset.theme=theme
  paintTheme()
})
function paintTheme(){
  $('[data-do=theme]').innerHTML=icons[{system:'Monitor',light:'Sun',dark:'Moon'}[theme]]+theme
}
on('settings',()=>modal('Customize Home',btn('theme','Theme','Monitor','Theme · '+theme)+btn('density','Density','SlidersHorizontal','Toggle compact mode')+btn('discover','Discover','BookOpen','Show / hide Discover')))
on('density',()=>document.body.classList.toggle('compact'))
on('discover',()=>$('#discover').hidden=!$('#discover').hidden)
on('search',()=>{
  modal('Search and commands','<input placeholder="Search creations or modes"><div id="matches"></div>')
  const input=$('#body input')
  input.oninput=()=>{
    const items=[...modes,'Work'].map(k=>[k,modeLabel(k),glyph[k]]).concat(data.map(r=>['item:'+r.id,r.name,glyph[r.type]]))
    $('#matches').innerHTML=items.filter(x=>x[1].toLowerCase().includes(input.value.toLowerCase())).map(([a,n,i])=>btn(a,n,i,n)).join('')||'No matches'
  }
  input.oninput();input.focus()
})
all('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icons[b.dataset.icon]))
$('nav').innerHTML=['Home',...modes,'Work','-',...library,'Project'].map(k=>k==='-'?'<hr>':btn(k,modeLabel(k),glyph[k])).join('')+'<div class="space"></div>'+btn('settings','Settings','Settings')
$('#modes').innerHTML=[['Chat','Create in conversation'],['Canvas','Arrange and refine'],['Work','Start a task']].map(([k,description])=>'<button class="mode" data-do="'+k+'">'+icons[glyph[k]]+'<div><h3>'+modeLabel(k)+'</h3><span>'+description+'</span></div>'+icons.ArrowUpRight+'</button>').join('')
$('#ideas').innerHTML=ideas.map(([name,img],i)=>'<button data-do="idea:'+i+'">'+art(img)+'<strong>'+name+'</strong></button>').join('')
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]')
  if(!b)return
  const [key,id]=b.dataset.do.split(':')
  if(b.closest('dialog'))$('dialog').close()
  commands[key]?.(id)
})
document.addEventListener('contextmenu',e=>{
  const card=e.target.closest('.card')
  if(card){e.preventDefault();commands.options(card.querySelector('.more').dataset.do.split(':')[1])}
})
document.addEventListener('keydown',e=>{
  if(e.ctrlKey&&e.key.toLowerCase()==='k'){e.preventDefault();commands.search()}
  if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='t'&&closed.length){e.preventDefault();openTab(closed.pop())}
})
paintTheme();render();activate('home')

const draft=$('textarea')
let refs=[]
function updateDraft(){
  $('#refs').innerHTML=refs.map((r,i)=>'<button type="button" data-do="detach:'+i+'">'+(r.url?'<img src="'+r.url+'" alt="">':art(r.img,'folder'))+esc(r.name)+icons.X+'</button>').join('')
  draft.placeholder=refs.length?'What would you like to change?':'What would you like to create?'
  draft.style.height='auto'
  draft.style.height=Math.max(48,Math.min(draft.scrollHeight,120))+'px'
  $('#send').disabled=!(draft.value.trim()||refs.length)
}
function addRef(r){
  refs.push(r);updateDraft();draft.focus()
}
on('detach',id=>{
  const [r]=refs.splice(id,1)
  if(r.url)URL.revokeObjectURL(r.url)
  updateDraft()
})
on('attach',()=>modal('Add reference',btn('upload','Upload','Upload','Choose images…')+['Media','Assets','Project'].map(k=>btn('pick:'+k,k,glyph[k],k)).join('')))
on('upload',()=>$('#files').click())
function choose(type,attach){
  const set=type==='Project'?projects:type==='Templates'?ideas:type==='Assets'?[['Glass material',3],['Portrait lighting',5],['Peony palette',6]]:data.map(r=>[r.name,r.img])
  modal(type,set.map(([n,img],i)=>'<button data-do="choose:'+i+'">'+art(img,'folder')+esc(n)+'</button>').join(''))
  on('choose',id=>{
    const [name,img]=set[id]
    if(attach)addRef({name,img})
    else if(type==='Project')commands.folder(id)
    else if(type==='Templates')commands.idea(id)
    else openTab({name,type,img,id:type+id})
  })
}
for(const k of [...library,'Project'])on(k,()=>choose(k,false))
on('pick',k=>choose(k,true))
on('idea',id=>{
  const [name,img]=ideas[id]
  modal('Discover · '+name,art(img)+'<p>'+['Use soft side light to reveal the amber glass against a dark stone surface.','Paint an open summer hillside with soft clouds and winding paths.','Build a palette from the blue hour and warm cabin lights.'][id]+'</p>'+btn('useIdea','Use template','WandSparkles','Use template'))
  on('useIdea',()=>{
    draft.value=$('#body p').textContent
    addRef({name,img})
  })
})
function files(items){
  for(const f of items)if(f.type.startsWith('image/'))addRef({name:f.name,url:URL.createObjectURL(f)})
}
$('#files').onchange=e=>{files(e.target.files);e.target.value=''}
$('#composer').ondragover=e=>e.preventDefault()
$('#composer').ondrop=e=>{e.preventDefault();files(e.dataTransfer.files)}
draft.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();files(e.clipboardData.files)}}
draft.oninput=()=>{
  if(draft.value==='@'||draft.value==='/'){
    const char=draft.value;draft.value=''
    if(char==='@')commands.attach()
    else modal('Commands',btn('Templates','Templates','BookOpen','Browse templates')+btn('search','Search','Search','Search workspace')+btn('tasks','Tasks','Layers','Task Center'))
  }
  updateDraft()
}
draft.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#composer').requestSubmit()}
}
$('#composer').onsubmit=e=>{
  e.preventDefault()
  if(!draft.value.trim()&&!refs.length)return
  const t={type:'Chat',name:draft.value.trim().slice(0,36)||'Image edit',brief:draft.value.trim(),refs,settings:$('#model').value+' · '+$('#ratio').value}
  refs=[];draft.value='';updateDraft();openTab(t)
}
function showRefs(t){
  if(!t.refs)return
  $('#shared').innerHTML='<span>'+esc(t.settings)+' · Preview only · No API calls</span>'+t.refs.map(r=>r.url?'<img alt="'+esc(r.name)+'" src="'+r.url+'">':art(r.img)).join('')
}
updateDraft()
new ResizeObserver(()=>{
  $('main').style.bottom=$('#composer').hidden?'28px':($('#composer').offsetHeight+62)+'px'
}).observe($('#composer'))
