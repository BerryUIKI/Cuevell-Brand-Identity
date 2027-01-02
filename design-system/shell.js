const destinations={
 home:['Home','House'],chat:['Chat','MessageCircle'],canvas:['Canvas','PanelsTopLeft'],
 work:['Agent','Layers'],native:['Native','SlidersHorizontal'],library:['Library','Images'],
 models:['Models','Box'],settings:['Settings','Settings']
}
const find=q=>document.querySelector(q)
const frames=new Map()
const picker=find('#switcher')
let docked=false,previous='home'
let current,theme='system'
try{theme=localStorage.getItem('cuevell.shell.theme')||theme}catch{}
function send(frame,data){
 frame.contentWindow.postMessage({cuevell:true,...data},'*')
}
function appearance(next){
 if(!['light','dark','system'].includes(next))return
 theme=next
 document.documentElement.dataset.theme=next
 find('#appearance').innerHTML=icons.Monitor+next
 try{localStorage.setItem('cuevell.shell.theme',next)}catch{}
 for(const frame of frames.values())send(frame,{theme})
}
function tabs(){
 const nav=find('nav')
 nav.replaceChildren()
 for(const id of frames.keys()){
  const [name,icon]=destinations[id]
  const item=document.createElement('div')
  item.className='workspace'+(id===current?' current':'')
  item.innerHTML='<button '+(id===current?'aria-current="page"':'')+'>'+icons[icon]+name+'</button>'
  item.firstChild.onclick=()=>openPlace(id)
  if(id!=='home'){
   const close=document.createElement('button')
   close.setAttribute('aria-label','Close '+name)
   close.innerHTML=icons.X
   close.onclick=()=>{
    frames.get(id).remove()
    frames.delete(id)
    if(id==='work'){docked=false;layout()}
    if(current===id)openPlace('home')
    else tabs()
   }
   item.append(close)
  }
  nav.append(item)
 }
 find('.current').scrollIntoView({block:'nearest',inline:'nearest'})
}
const notice=find('aside')
function report(frame){
 if(frames.get(current)!==frame)return
 const failed=frame.dataset.failed
 notice.hidden=!!frame.dataset.ready
 find('aside h1').textContent=(failed?'Could not open ':'Opening ')+frame.title
 find('aside p').textContent=failed?'Keep the complete checkout together and retry. Other tabs remain open.':''
 find('#recover').hidden=!failed
}
function openPlace(id,section,record=true){
 if(!Object.hasOwn(destinations,id)){
  if(typeof id!=='string')return
  return openPlace('home')
 }
 picker.close()
 if(current && current!=='work')previous=current
 if(id==='work')docked=false
 current=id
 const folder=['settings','models'].includes(id)?'desktop':id
 let frame=frames.get(id)
 if(!frame){
  frame=document.createElement('iframe')
  frame.title=destinations[id][0]
  frame.src=folder+'/index.html?workspace='+id+(id==='settings'?'#general':'')
  frames.set(id,frame)
  setTimeout(()=>{
   if(frames.get(id)===frame&&!frame.dataset.ready){
    frame.dataset.failed='yes'
    report(frame)
   }
  },5000)
  find('main').append(frame)
 }
 report(frame)
 frame.dataset.section=section||''
 layout()
 if(frame.dataset.ready)send(frame,{theme,section})
 document.title=frame.title+' · Cuevell'
 if(record&&location.hash!=='#'+id)location.hash=id
 tabs()
}
window.addEventListener('message',event=>{
 const data=event.data
 const frame=[...frames.values()].find(f=>f.contentWindow===event.source)
 if(!frame||!data?.cuevell)return
 if(data.ready){
  frame.dataset.ready='yes'
  report(frame)
  send(frame,{theme,section:frame.dataset.section})
 }else if(!frame.hidden){
  if(data.open)openPlace(data.open,data.section)
  if(data.theme)appearance(data.theme)
 }
})
function layout(){
 const full=current==='work'
 for(const [id,frame] of frames)frame.hidden=id!==current&&!(id==='work'&&docked)
 find('main').classList.toggle('docked',docked)
 find('#agent').setAttribute('aria-pressed',String(docked||full))
 find('#expand').hidden=!docked&&!full
 find('#expand').textContent=full?'Dock':'Expand'
}
find('#agent').onclick=()=>{
 if(current==='work')return openPlace(previous)
 if(!frames.has('work')){
  const source=current
  openPlace('work',undefined,false)
  openPlace(source,undefined,false)
 }
 docked=!docked
 layout()
}
find('#expand').onclick=()=>{
 if(current!=='work')return openPlace('work')
 docked=true
 openPlace(previous)
}
find('#places').innerHTML=icons.Grid2X2+' Open'
find('#places').onclick=()=>picker.showModal()
find('#preferences').innerHTML=icons.Settings
find('#preferences').onclick=()=>openPlace('settings')
find('#appearance').onclick=()=>appearance({system:'light',light:'dark',dark:'system'}[theme])
for(const [id,[label,icon]] of Object.entries(destinations)){
 const button=document.createElement('button')
 button.innerHTML=icons[icon]+label
 button.onclick=()=>openPlace(id)
 find('section').append(button)
}
window.onhashchange=()=>{if(location.hash!=='#'+current)openPlace(location.hash.slice(1)||'home')}
const initial=location.hash.slice(1)
appearance(theme)
openPlace('home',undefined,false)
if(initial)openPlace(initial)
find('#recover').onclick=()=>{
 const frame=frames.get(current)
 frame.remove()
 frames.delete(current)
 openPlace(current,frame.dataset.section)
}
const welcome=find('#welcome')
try{
 if(!initial&&!localStorage.getItem('cuevell.welcome'))welcome.showModal()
 welcome.onclose=()=>{try{localStorage.setItem('cuevell.welcome','seen')}catch{}}
}catch{}
