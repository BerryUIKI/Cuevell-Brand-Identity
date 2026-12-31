const promptBox=$('textarea')
function restore(){
  const t=chat()
  promptBox.value=t.draft||''
  for(const key of ['model','ratio','count'])$('#'+key).selectedIndex=t[key]||0
  $('#refs').innerHTML=t.ref?photo(t.ref,'view:'+t.ref.id)+btn('clear','V'+t.ref.id+' · '+names[t.ref.img]+' ×'):''
  $('#send').disabled=!promptBox.value.trim()
  if(!versions().length)$('#results').hidden=true
  if(innerWidth<=900)$('#history').hidden=true
}
for(const key of ['model','ratio','count'])$('#'+key).onchange=e=>chat()[key]=e.target.selectedIndex
promptBox.oninput=()=>{
  chat().draft=promptBox.value
  $('#send').disabled=!promptBox.value.trim()
}
promptBox.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#composer').requestSubmit()}
}
function use(id,edit=false){
  if($('#viewer').open)$('#viewer').close()
  chat().ref=byId(id)
  if(edit&&!chat().draft)chat().draft='Change the lighting to '
  restore();promptBox.focus()
}
function addTurn(){
  const t=chat(),ask=t.draft.trim(),ref=t.ref
  const n=parseInt($('#count').value),base=versions().length
  const start=/sunset|golden|warm/i.test(ask)?1:/twilight|evening|blue hour/i.test(ask)?3:/mist|fog/i.test(ask)?2:ref?(ref.img+1)%4:0
  const items=Array.from({length:n},(_,i)=>({img:(start+i)%4,id:base+i+1,parent:ref?.id,model:$('#model').value,ratio:$('#ratio').value}))
  if(!t.turns.length)t.name=ask.slice(0,32)
  t.turns.push({ask,ref,items,answer:'Sample preview · '+(ref?'Based on V'+ref.id+'. ':'')+'The original stays in your library.'})
  t.ref=null;t.draft='';active=base+1
  paint();restore();$('#feed').scrollTop=$('#feed').scrollHeight
}
$('#composer').onsubmit=e=>{
  e.preventDefault()
  const t=chat(),s=t.draft?.trim()
  if(!s)return
  if(!t.ref&&versions().length&&/second|image 2|第二张/i.test(s)){
    if(t.turns.length>1)return actions.ref()
    const v=versions()[1]
    if(!v)return actions.ref()
    use(v.id);return
  }
  if(t.model>=2||t.count||/batch|campaign|系列/i.test(s)){
    modal('Review plan','<p>'+esc(s)+'</p><p>'+esc($('#model').value)+' · '+$('#ratio').value+' · '+$('#count').value+'</p><p>Estimate unavailable. Paid execution is disabled. Preview uses local samples only.</p>'+btn('confirm','Preview with samples','Play','primary')+btn('dismiss','Revise plan'))
  }else addTurn()
}
Object.assign(actions,{
  confirm:addTurn,
  clear:()=>{chat().ref=null;restore()},
  ref:()=>modal('Choose a reference',versions().length?'<div class="mini">'+versions().map(v=>photo(v,'reference:'+v.id)).join('')+'</div>':'Start a lighting study to create your first reference.'),
  reference:id=>use(id),
  edit:id=>use(id,true),
  variation:id=>{chat().draft='Explore another lighting variation.';use(id)},
  more:id=>modal('Image V'+id,btn('branch:'+id,'Branch from here','Plus')+btn('reference:'+id,'Use as reference','Bookmark')+btn('view:'+id,'Open viewer','Maximize2')),
  branch:id=>{
    const t=chat(),k=t.turns.findIndex(r=>r.items.some(v=>v.id===Number(id)))
    if(k<0)return
    chats.push({name:t.name+' · Branch',turns:structuredClone(t.turns.slice(0,k+1))})
    switchChat(chats.length-1);active=Number(id);paint();use(id)
  }
})
restore()
