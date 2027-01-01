const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],dialog=$('dialog')
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const b=(a,label,cls='outline',icon='')=>'<button class="'+cls+'" data-a="'+a+'">'+(icons[icon]||'')+esc(label)+'</button>'
const row=(t,control,sub='')=>'<div class="line row"><div>'+t+(sub?'<p>'+sub+'</p>':'')+'</div>'+control+'</div>'
const card=(t,body)=>'<div class="card"><h2>'+t+'</h2>'+body+'</div>'
const title=(t,sub='',controls='')=>'<div class="row"><h1>'+t+'</h1><span></span>'+controls+'</div><p>'+sub+'</p>'
const pic=(n,cls='')=>'<div class="photo '+cls+'" style="--pos:'+n%3*50+'% '+Math.floor(n/3)*50+'%"></div>'
const opts=(id,labels,value)=>'<select aria-label="'+id+'" id="'+id+'">'+labels.map(l=>'<option '+(l===value?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select>'
const key='cuevell.desktop.study.01'
const s={theme:'System',model:0,favs:[],source:'Cuevell Official',privacy:'Standard'}
try{Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const statusMsg=t=>$('output').textContent=t
function save(t='Saved in this browser'){try{localStorage.setItem(key,JSON.stringify(s));statusMsg(t)}catch{statusMsg('Session only')}}
function modal(t,body){
 dialog.innerHTML='<div class="row"><h2>'+esc(t)+'</h2><span></span>'+b('close','Close','','X')+'</div>'+body
 if(!dialog.open)dialog.showModal()
}
function go(id){dialog.close();if(location.hash==='#'+id)render();else location.hash=id}
const menus={overview:['Overview','Grid2X2'],explore:['Explore','Search'],mine:['My models','Box'],providers:['Providers','Layers'],credits:['Credits & usage','CircleUserRound'],packs:['Starter packs','Sparkles'],engines:['Engines','PanelsTopLeft'],addons:['Extensions','Plus'],downloads:['Downloads','ArrowUp'],versions:['Dependencies','History'],monitor:['Resources','SlidersHorizontal']}
const settings={},pages={},act={go,close:()=>dialog.close()}
let page
function filterResults(input,items,container){
 const query=input.value.trim().toLowerCase()
 for(const item of items){
  const terms=item.hash?settingIndex[item.hash.slice(1)]:''
  item.hidden=!(item.textContent+' '+terms).toLowerCase().includes(query)
 }
 container.querySelector('.empty')?.remove()
 if(items.some(item=>!item.hidden))return
 const empty=document.createElement('div')
 empty.className='empty'
 empty.innerHTML='<p role="status">No matches found.</p><button class="outline">Clear search</button>'
 empty.querySelector('button').onclick=()=>{
  input.value=''
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.focus()
 }
 container.append(empty)
}
function render(){
 const id=location.hash.slice(1)
 page=Object.hasOwn(pages,id)?id:'overview'
 const set=Object.hasOwn(settings,page),menu=set?settings:menus
 $('main').className=set?'settings':''
 all('header a').forEach(a=>a.classList.toggle('tab',a.hash===(set?'#general':'#overview')))
 const nav=$('nav'),pos=nav.scrollTop
 nav.innerHTML=(set?'<input id="find" type="search" placeholder="Find a setting" aria-label="Find a setting">':'')+Object.entries(menu).map(([k,[t,i,g]])=>(g?'<small>'+g+'</small>':k==='packs'?'<small>Local AI</small>':'')+'<a href="#'+k+'" class="'+(page===k?'active':'')+'">'+(icons[i]||'')+t+'</a>').join('')
 nav.scrollTop=pos
 if(set)$('#find').oninput=e=>{
  all('nav small').forEach(label=>label.hidden=!!e.target.value.trim())
  filterResults(e.target,all('nav a'),nav)
 }
 $('main').innerHTML='<div class="wrap">'+pages[page]()+'</div>'
 applyPreferences()
 $('main').scrollTop=0
}
window.onhashchange=render
document.onclick=e=>{const el=e.target.closest('[data-a]');if(el){const [k,v]=el.dataset.a.split(':');act[k]?.(v)}}
const models=[
 ['Luma Studio',1,'Portraits and natural light',40],
 ['Form XL',0,'Product photography',32],
 ['Tide',3,'Landscape and architecture',24],
 ['Still',8,'Material and texture',18],
 ['Aura',6,'Editorial and interiors',28],
 ['Helio',4,'Color and contrast',36]]
const modelRow=i=>row('<div class="row">'+pic(models[i][1])+'<div>'+models[i][0]+'<p>'+models[i][2]+'</p></div></div>',b('model:'+i,'Details')+b('select:'+i,'Select'))
const modelTile=i=>{const [name,img,desc,cost]=models[i];return '<div class="tile">'+pic(img)+'<div class="row"><h3>'+name+'</h3><span></span>'+b('fav:'+i,s.favs.includes(i)?'★':'☆','')+'</div><div class="muted">'+desc+'</div><div class="row"><small>'+cost+' Credits / image</small><span></span>'+b('model:'+i,'Details','','ArrowUpRight')+'</div></div>'}
const tiles=list=>'<div class="tiles">'+list.map(modelTile).join('')+'</div>'
pages.overview=()=>title('Models','Discover a model or pick up where you left off.',b('picker',models[s.model][0],'outline','ChevronDown')+b('go:credits','12,480 Credits','primary'))+
 '<div class="banner">'+pic(1)+'<div class="copy"><small>CUEVELL OFFICIAL　 /　 FEATURED</small><h2>Luma Studio</h2><p>Sunlit portraits with natural texture and soft contrast.</p>'+b('model:0','Explore model','','ArrowUpRight')+'</div></div><div class="row"><h2>Official picks</h2><span></span>'+b('go:explore','Explore all','','ChevronRight')+'</div>'+tiles([1,2,3])+card('Recent models',modelRow(s.model))
let origin='Cuevell Official'
pages.explore=()=>title('Explore','Illustrative catalogs · No remote searches',opts('origin',['Cuevell Official','Hugging Face','Civitai'],origin))+
 '<input id="query" type="search" placeholder="Search names or capabilities" aria-label="Search models">'+(origin==='Cuevell Official'?tiles([0,1,2,3,4,5]):card(origin+' · Download preview',models.slice(1,4).map(([n,img],i)=>row('<div class="row">'+pic(img)+n+'</div>',b('download:'+i,'Review download'))).join('')))
pages.mine=()=>title('My models','Current selection · '+models[s.model][0],b('picker','Quick picker'))+card('Favorites',s.favs.map(modelRow).join('')||'<p>Star a model in Explore.</p>')+card('Available',models.map((_,i)=>modelRow(i)).join(''))
Object.assign(act,{
 picker:()=>modal('Choose a model','<p>Image draft · 1536 × 1024 · One reference<br>Switching keeps your prompt and dimensions.</p>'+models.map((m,i)=>row(m[0],b('select:'+i,s.model===i?'Selected':'Select'),m[2])).join('')+b('go:explore','Browse all models')),
 select:i=>{if(+i===3)return modal('Reference unsupported','<p>Still accepts text only. Your reference, prompt and 1536 × 1024 draft are unchanged.</p>'+b('picker','Choose another model'));s.model=+i;save('Selected '+models[i][0]);go('mine')},
 fav:i=>{s.favs=s.favs.includes(+i)?s.favs.filter(n=>n!==+i):s.favs.concat(+i);save();render()},
 model:i=>{s.detail=+i;go('model')}
})
pages.model=()=>{
 const i=s.detail||0,[name,img,desc,cost]=models[i]
 return title(name,'Cuevell Official · '+desc,b('go:explore','Browse all')+b('select:'+i,'Select model','primary'))+'<div class="assetDetail">'+pic(img)+card('Model overview',row('Generation',i===3?'Text only':'Text & image')+row('Reference images',i===3?'Unsupported':'Up to 4')+row('Resolution','512–2048 px')+row('Version','v1.2')+billingSummary()+row('Cuevell list price',cost+' Credits / image')+'<p>Sample capabilities for layout review.</p>'+b('go:versions','Review versions'))+'</div>'
}
document.addEventListener('change',e=>{if(e.target.id==='origin'){origin=e.target.value;render()}})
document.addEventListener('input',e=>{
 if(e.target.id==='query')filterResults(e.target,all('.tile,.card .line'),$('.wrap'))
})
