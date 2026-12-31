const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(key,label,icon='',cls='')=>'<button data-a="'+key+'" class="'+cls+'" title="'+esc(label)+'">'+(icons[icon]||'')+esc(label)+'</button>'
const select=(id,options,v)=>'<select id="'+id+'" aria-label="'+id+'">'+options.map(t=>'<option '+(v===t?'selected':'')+'>'+t+'</option>').join('')+'</select>'
const panel=$('dialog'),main=$('main'),notify=t=>$('output').textContent=t
const photos=['Amber No. 01','Mia · Sea breeze','Water study','Capri coast','Still life · Citrus','Mia · Profile','Sheer light','Amber No. 02','Olive branches','Noon courtyard','Golden portal','Morning haze','Blue hour']
const ratios=[1,.82,1.23,1.55,1,.8,.88,1.18,.88,1.5,1.5,1.5,1.5]
const groups=[
 {name:'Sirocco · Summer campaign',date:'Today',mode:'Native',ids:[0,1,3,4,2,6,7,5,8]},
 {name:'The quiet coast',date:'Yesterday',mode:'Chat',ids:[10,9,11,12]}]
const ids=groups.flatMap(g=>g.ids)
const storage='cuevell.library.01'
const state={view:'Justified',size:220,stars:{},flags:{},tags:{},favorites:[],collection:[],trash:[],created:[],connected:false}
try{Object.assign(state,JSON.parse(localStorage.getItem(storage)||'{}'))}catch{}
function save(t){try{localStorage.setItem(storage,JSON.stringify(state));notify(t||'Saved in this browser')}catch{notify('Session only · Storage unavailable')}}
const nav=[['media','All media','Images'],['history','Generation history','History'],['assets','Assets','Box'],['templates','Templates','LayoutTemplate'],['','Collections'],['favorites','Favorites','Bookmark'],['collection','Campaign picks','Folder'],['rated','Rated 4+','Sparkles'],['','Connected libraries'],['omera','Omera','ArrowUpRight'],['',''],['trash','Trash','X'],['storage','Storage','Settings']]
let page='media',filter='All',selection=[],collapsed=new Set(),visible=[]
function shell(id,html){
 page=id
 $('nav').innerHTML=nav.map(([a,t,i])=>a?button(a,t,i,a===id?'active':''):t?'<small>'+t+'</small>':'<span></span>').join('')
 main.innerHTML=html;main.scrollTop=0
}
function modal(t,html,wide=false){
 panel.className=wide?'wide':''
 panel.innerHTML='<div class="row"><h2>'+esc(t)+'</h2><span></span>'+button('close','Close','X')+'</div>'+html
 if(!panel.open)panel.showModal()
}
function photo(i,cls='',a='',inside=''){
 const coast=i>=9,k=coast?i-9:i,n=coast?2:3,tag=a?'button':'div'
 return '<'+tag+' class="photo '+(coast?'coast ':'')+cls+'" style="--ratio:'+ratios[i]+';--pos:'+k%(n)*100/(n-1)+'% '+Math.floor(k/n)*100/(n-1)+'%" aria-label="'+esc(photos[i])+'" '+(a?'data-a="'+a+'"':'')+'>'+inside+'</'+tag+'>'
}
const title=(t,tools='')=>'<div class="row"><h1>'+t+'</h1><span></span>'+tools+'</div>'
function tile(i){
 const label=[state.flags[i],state.stars[i]?state.stars[i]+' ★':'',state.favorites.includes(i)?'♥':''].filter(Boolean).join('  ')
 const p=photo(i,selection.includes(i)?'picked':'','pick:'+i,'<div class="tick">'+(selection.includes(i)?'✓':'')+'</div>'+(label?'<div class="badge">'+label+'</div>':''))
 return state.view==='List'?'<div class="row item">'+p+photos[i]+'<span></span><small>'+esc(state.tags[i]||'')+'</small>'+button('open:'+i,'Preview')+'</div>':p
}
function gallery(list){
 if(state.view!=='Justified')return '<div style="--size:'+state.size+'px" class="'+state.view.toLowerCase()+'">'+list.map(tile).join('')+'</div>'
 const width=$('#gallery').clientWidth
 let rows='',line=[],sum=0
 list.forEach((id,index)=>{
  line.push(id);sum+=ratios[id]
  if(sum*(state.size+5)>=width-30||index===list.length-1){
   const w=Math.min(width,sum*state.size*1.32+9*(line.length-1))
   rows+='<div class="justified" style="width:'+w+'px">'+line.map(tile).join('')+'</div>'
   line=[];sum=0
  }
 })
 return rows
}
function paint(){
 const include=i=>!state.trash.includes(i)&&(page==='media'||(page==='rated'?state.stars[i]>=4:state[page].includes(i)))&&(filter==='All'||(filter==='Picked'?state.flags[i]==='Pick':filter==='Rejected'?state.flags[i]==='Reject':groups.some(g=>g.mode===filter&&g.ids.includes(i))))
 visible=ids.filter(include)
 $('#gallery').innerHTML=groups.map((g,k)=>{
  const list=g.ids.filter(include)
  if(!list.length)return ''
  const folded=collapsed.has(k)
  return '<button class="batch '+(folded?'collapsed':'')+'" data-a="fold:'+k+'">'+icons.ChevronRight+g.date+'<small>'+g.mode+' · '+g.name+'　/　'+list.length+' images</small></button>'+(folded?'':gallery(list))
 }).join('')||'<div class="empty">No matching images in this view.</div>'
 $('#count').textContent=visible.length+' images'
 if(actions.bulk)actions.bulk()
}
function browse(id='media'){
 selection=[];filter='All'
 shell(id,title(nav.find(n=>n[0]===id)[1],'<small id="count"></small>'+button('review','Review','Play','outline')+button('import','Import','Plus','primary'))+'<div class="row controls">'+select('source',['All','Native','Chat','Picked','Rejected'],filter)+button('all','Select all','Square')+'<span></span>'+select('view',['Justified','Grid','Masonry','List'],state.view)+'<input type="range" min="145" max="345" value="'+state.size+'" aria-label="Thumbnail size" id="density"></div><div id="gallery"></div><div id="bulk"></div>')
 $('#source').onchange=e=>{filter=e.target.value;selection=[];paint()}
 $('#view').onchange=e=>{state.view=e.target.value;save();paint()}
 $('#density').oninput=e=>{state.size=+e.target.value;save();paint()}
 paint()
}
const actions={close:()=>panel.close(),fold:k=>{k=+k;if(collapsed.has(k))collapsed.delete(k);else collapsed.add(k);paint()},
 pick:i=>{i=+i;selection=selection.includes(i)?selection.filter(j=>j!==i):selection.concat(i);paint()},
 all:()=>{selection=selection.length===visible.length?[]:[...visible];paint()},
 theme:()=>{const d=document.documentElement.dataset;d.theme=({light:'dark',dark:'system'})[d.theme]||'light';$('[data-a=theme]').textContent=d.theme}}
for(const id of ['media','favorites','collection','rated'])actions[id]=()=>browse(id)
document.onclick=e=>{
 const el=e.target.closest('[data-a]')
 if(!el)return
 const [a,v]=el.dataset.a.split(':')
 actions[a]?.(v)
}
window.onresize=()=>{if($('#gallery'))paint()}
browse()
