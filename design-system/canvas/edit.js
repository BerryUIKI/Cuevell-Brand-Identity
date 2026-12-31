const panel=$('aside'),dialog=$('dialog'),promptBox=$('form input')
const undo=[],redo=[],key='cuevell.canvas.study.1'
const current=()=>items[selection[0]],selectedItems=()=>selection.map(i=>items[i])
const copy=()=>structuredClone(items)
function checkpoint(){undo.push(copy());redo.length=0}
function save(){
 try{localStorage.setItem(key,JSON.stringify(items));statusText('Saved locally')}
 catch{statusText('Storage unavailable · Session only')}
}
function update(commit=false){
 draw()
 const o=current(),single=selection.length===1&&o?.img!=null
 $('#quick').hidden=!o
 $('#quick').innerHTML=(single?btn('view','Preview')+btn('edit','Edit')+btn('lineage','Lineage')+btn('inspect','Inspect'):selection.length>1?btn('group','Group')+btn('frameAll','Frame selection'):'')+(o?.group?btn('ungroup','Ungroup'):'')+btn('duplicate','Duplicate')+btn('remove','Delete')
 promptBox.placeholder=!o?'Describe what you want to create…':single?'Describe how to edit this image…':'Create with selection…'
 if(panel.dataset.type&&!panel.hidden)side(panel.dataset.type)
 if(commit)save()
}
function side(type){
 if(panel.hidden&&main.clientWidth>1100){x-=145;transform()}
 panel.hidden=false;panel.dataset.type=type
 const o=current()
 let body=''
 if(type==='Layers')body=items.map((it,j)=>btn('pick'+j,(it.group?'↳ ':'')+it.name).replace('<button','<button class="'+(selection.includes(j)?'active':'')+'"')).reverse().join('')
 if(type==='Inspector')body=o?'<p>'+safe(o.name)+'</p>'+(o.img!=null?art(o.img):'')+'<p>Placement</p>'+['x','y','w','h'].map(k=>'<label class="row">'+k.toUpperCase()+'<input type="number" data-k="'+k+'" value="'+Math.round(o[k])+'"></label>').join('')+'<hr>'+(o.img!=null?'<p>Source · Coastal studies<br>Version pinned · v1<br>Local sample · 768 × 512</p>'+btn('view','Open viewer')+btn('lineage','View lineage'):btn('rename','Rename')):'<p>Select an object to inspect it.</p>'
 if(type==='Snapshots')body='<p>Save a local copy of this arrangement.</p>'+btn('snapshot','Create snapshot')+btn('recover','Restore snapshot')+btn('undo','Undo')+btn('redo','Redo')+btn('reset','Reset sample board')
 panel.innerHTML='<div class="row"><h3>'+type+'</h3>'+btn('hide','Close','X')+'</div>'+body
 all('[data-k]').forEach(el=>el.onchange=()=>{
  if(!el.value)return update()
  checkpoint();o[el.dataset.k]=Math.max('wh'.includes(el.dataset.k)?20:-10000,+el.value);update(true)
 })
}
function pick(i){
 const g=items[i].group
 selection=g?items.flatMap((o,j)=>o.group===g?[j]:[]):[i]
}
function insert(o){
 checkpoint();selection=[items.push(o)-1];tool='select';update(true)
}
function restore(list){items=list;selection=[];panel.hidden=true;update(true);fit()}
function popup(title,html){
 dialog.innerHTML='<div class="row"><h3>'+title+'</h3>'+btn('close','Close','X')+'</div>'+html
 if(!dialog.open)dialog.showModal()
}
function historyStep(from,to){if(from.length){to.push(copy());restore(from.pop())}}
function groupSelection(frame=false){
 checkpoint()
 const g=Date.now(),a=selectedItems()
 a.forEach(o=>o.group=g)
 if(frame){
  const l=Math.min(...a.map(o=>o.x))-22,t=Math.min(...a.map(o=>o.y))-72
  items.unshift({x:l,y:t,w:Math.max(...a.map(o=>o.x+o.w))-l+22,h:Math.max(...a.map(o=>o.y+o.h))-t+10,kind:'frame',name:'Frame 01',group:g})
  pick(0)
 }
 update(true)
}
Object.assign(actions,{
 canvas:()=>{panel.hidden=true;selection=[];tool="select";update();fit()},
 layers:()=>side('Layers'),inspect:()=>side('Inspector'),snap:()=>side('Snapshots'),hide:()=>{panel.hidden=true;fit()},
 close:()=>dialog.close(),snapshot:()=>{localStorage.setItem(key+'.snapshot',JSON.stringify(items));statusText('Snapshot saved')},
 recover:()=>{const raw=localStorage.getItem(key+'.snapshot');if(raw){checkpoint();restore(JSON.parse(raw))}else statusText('No snapshot yet')},
 reset:()=>{checkpoint();restore(structuredClone(initial))},undo:()=>historyStep(undo,redo),redo:()=>historyStep(redo,undo),
 remove:()=>{if(!current())return;checkpoint();items=items.filter((_,i)=>!selection.includes(i));selection=[];update(true)},
 group:()=>groupSelection(),frameAll:()=>groupSelection(true),
 ungroup:()=>{checkpoint();selectedItems().forEach(o=>delete o.group);update(true)},
 duplicate:()=>{checkpoint();const g=Date.now();selection=selectedItems().map(o=>items.push({...o,x:o.x+32,y:o.y+32,group:o.group?g:null})-1);update(true)},
 rename:()=>{const n=prompt('Object name',current().name);if(n){checkpoint();current().name=n;update(true)}},
 add:()=>popup('Insert from media','<p>Coastal studies · Local samples</p>'+[0,1,2,3].map(i=>'<button class="sample" data-a="sample'+i+'">'+art(i)+'</button>').join('')),
 exit:()=>{document.body.className='';fit()}
})
main.insertAdjacentHTML('beforeend','<button id="exit" data-a="exit">Exit focus</button><div id="marquee" hidden></div>')
function createImage(i){
 dialog.close()
 insert({x:(main.clientWidth/2-x)/z-150,y:(main.clientHeight/2-y)/z-100,w:300,h:200,img:i,name:'Study '+(i+1)})
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]')?.dataset.a||''
 if(a.startsWith('pick')){pick(+a.slice(4));update()}
 if(a.startsWith('sample'))createImage(+a.slice(6))
})
const pos=e=>[e.clientX-main.getBoundingClientRect().left,e.clientY-main.getBoundingClientRect().top]
main.onpointerdown=e=>{
 if(e.target.closest('aside,.float,button')||e.button===2)return
 const [u,v]=pos(e),id=e.target.closest('[data-id]')?.dataset.id
 const pan=space||tool==='hand'||e.button===1
 if(!pan&&tool!=='select'){
  const kind=tool,name=['text','note'].includes(kind)?prompt('Content','Coastal studies'):kind
  if(name)insert({kind,name,x:(u-x)/z,y:(v-y)/z,w:210,h:kind==='text'?54:126})
  return
 }
 if(!pan){
  if(id==null)selection=[]
  else if(e.shiftKey)selection=selection.includes(+id)?selection.filter(i=>i!==+id):selection.concat(+id)
  else if(!selection.includes(+id))pick(+id)
  if(e.altKey&&current())actions.duplicate()
  update()
 }
 drag={u,v,x,y,pan,box:id==null,start:copy()}
 main.setPointerCapture(e.pointerId)
}
main.onpointermove=e=>{
 if(!drag)return
 const [u,v]=pos(e),dx=u-drag.u,dy=v-drag.v
 if(!drag.moved&&Math.hypot(dx,dy)<4)return
 if(drag.pan){x=drag.x+dx;y=drag.y+dy;transform();return}
 if(drag.box){
  const l=Math.min(u,drag.u),t=Math.min(v,drag.v)
  $('#marquee').hidden=false
  $('#marquee').style.cssText='left:'+l+'px;top:'+t+'px;width:'+Math.abs(dx)+'px;height:'+Math.abs(dy)+'px'
  selection=items.flatMap((o,j)=>x+z*o.x<l+Math.abs(dx)&&y+z*o.y<t+Math.abs(dy)&&x+z*(o.x+o.w)>l&&y+z*(o.y+o.h)>t?[j]:[])
 }else{
  if(!drag.moved)checkpoint()
  selection.forEach(i=>{items[i].x=drag.start[i].x+dx/z;items[i].y=drag.start[i].y+dy/z})
 }
 drag.moved=true;draw()
}
main.onpointerup=main.onpointercancel=()=>{if(drag){$('#marquee').hidden=true;update(drag.moved&&!drag.box);drag=null}}
main.ondblclick=e=>{if(e.target===main&&current())current().img!=null?actions.view():actions.rename()}
document.onkeyup=e=>{if(e.code==='Space')space=false}
document.onkeydown=e=>{
 if(dialog.open||e.target.matches('input,select,textarea'))return
 const k=e.key.toLowerCase()
 if(k==='escape'){actions.exit();actions.canvas();tool='select';update();return}
 if(k===' '){space=true;e.preventDefault();return}
 if((k==='tab'&&e.target===document.body)||k==='f11'){e.preventDefault();document.body.className=k==='tab'?document.body.className?'':'focus':document.body.classList.contains('immersive')?'':'focus immersive';fit();return}
 const a=e.ctrlKey?{z:e.shiftKey?'redo':'undo',s:'save',d:'duplicate',g:e.shiftKey?'ungroup':'group',0:'actual'}[k]:{v:'select',h:'hand',r:'box',f:'frame',n:'note',t:'text',o:'ellipse',l:'lineage',delete:'remove','!':'fit','@':'selection'}[k]
 if(a){e.preventDefault();if(actions[a])actions[a]();else{tool=a;draw()}}
}
Object.assign(actions,{save,actual:()=>zoom(1/z),selection:()=>fit(selectedItems())})
try{const raw=localStorage.getItem(key);if(raw)restore(JSON.parse(raw))}catch{statusText('Session only')}
update()
