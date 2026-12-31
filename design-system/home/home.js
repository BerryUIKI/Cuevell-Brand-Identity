const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const glyph={Home:'House',Chat:'MessageCircle',Native:'SlidersHorizontal',Canvas:'PanelsTopLeft',Work:'Layers',Project:'Folder',Media:'Images',Assets:'Box',Templates:'LayoutTemplate'}
function btn(action,title,icon='',label=''){
  return '<button type="button" data-do="'+esc(action)+'" title="'+esc(title)+'">'+(icons[icon]||'')+esc(label)+'</button>'
}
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
  if(t)$('#detail').innerHTML=btn('home','Home','ArrowLeft','Home')+'<div class="heading"><span>'+t.type+' / Preview</span><h1>'+esc(t.name)+'</h1></div>'+(t.img!=null?art(t.img):'')+'<p>'+esc(t.brief||'Workspace preview · No generation or charges.')+'</p><div id="shared"></div>'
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
for(const key of [...modes,'Work'])on(key,()=>openTab({name:'New '+key,type:key}))
on('new',()=>modal('New tab',[...modes,'Work'].map(k=>btn(k,k,glyph[k],k)).join('')))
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
    const items=[...modes,'Work'].map(k=>[k,k,glyph[k]]).concat(data.map(r=>['item:'+r.id,r.name,glyph[r.type]]))
    $('#matches').innerHTML=items.filter(x=>x[1].toLowerCase().includes(input.value.toLowerCase())).map(([a,n,i])=>btn(a,n,i,n)).join('')||'No matches'
  }
  input.oninput();input.focus()
})
all('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icons[b.dataset.icon]))
$('nav').innerHTML=['Home',...modes,'Work','-',...library,'Project'].map(k=>k==='-'?'<hr>':btn(k,k,glyph[k])).join('')+'<div class="space"></div>'+btn('settings','Settings','Settings')
$('#modes').innerHTML=modes.map((k,i)=>'<button class="mode" data-do="'+k+'">'+icons[glyph[k]]+'<div><h3>'+k+'</h3><span>'+['Create in conversation','Control every setting','Arrange and refine'][i]+'</span></div>'+icons.ArrowUpRight+'</button>').join('')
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
