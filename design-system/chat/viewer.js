const promptBox=$('textarea')
function restore(){
  const t=chat()
  promptBox.value=t.draft||''
  for(const key of ['model','ratio','count'])$('#'+key).selectedIndex=t[key]||0
  $('#refs').innerHTML=t.ref?photo(t.ref,'view:'+t.ref.id)+btn('clear','V'+t.ref.id+' · '+names[t.ref.img]+' ×'):''
  $('#send').disabled=!promptBox.value.trim()
  if(t.mask)$("#refs").insertAdjacentHTML("beforeend",btn("unmask","Mask ×"))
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
  chat().mask=edit?chat().ref.mask:null
  if(innerWidth<=1150)$("#results").hidden=true
  if(edit&&!chat().draft)chat().draft=chat().mask?'Edit the masked area: ':'Change the lighting to '
  restore();promptBox.focus()
}
function addTurn(){
  const t=chat(),ask=t.draft.trim(),ref=t.ref
  const n=parseInt($('#count').value),base=versions().length
  const start=/sunset|golden|warm/i.test(ask)?1:/twilight|evening|blue hour/i.test(ask)?3:/mist|fog/i.test(ask)?2:ref?(ref.img+1)%4:0
  const items=Array.from({length:n},(_,i)=>({img:(start+i)%4,id:base+i+1,parent:ref?.id,model:$('#model').value,ratio:$('#ratio').value}))
  if(!t.independent&&!t.turns.length)t.name=ask.slice(0,32)
  t.turns.push({ask,ref,masked:!!t.mask,items,answer:'Sample preview · '+(ref?'Based on V'+ref.id+'. ':'')+'The original stays in your library.'})
  t.mask=null;t.ref=null;t.draft='';active=base+1
  paint();restore();$('#feed').scrollTop=$('#feed').scrollHeight
}
$('#composer').onsubmit=e=>{
  e.preventDefault()
  const t=chat(),s=t.draft?.trim()
  if(!s)return
  if(t.askOnly){
    t.turns.push({ask:s,items:[],answer:'Sample advice · Try a warmer key light and softer shadows to separate the arch from the background.'})
    t.draft=''
    paint();restore();$('#feed').scrollTop=$('#feed').scrollHeight
    return
  }
  if(!t.independent&&!t.ref&&versions().length&&/second|image 2|第二张/i.test(s)){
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
  continue:id=>{
    const v=byId(id)
    modal('Continue in Session',photo(v,'view:'+id)+'<p>'+esc(v.model)+' · '+esc(v.ratio)+'</p>'+btn('transfer:'+id,'New Session','Plus')+chats.map((c,i)=>c.independent||c.ref?'':btn('transfer:'+id+'-'+i,c.name)).join(''))
  },
  transfer:key=>{
    const [id,index]=key.split('-')
    const ref=structuredClone(byId(id))
    if(index) switchChat(index)
    else actions.session()
    chat().ref=ref
    chat().askOnly=false
    paint();restore()
  },
  confirm:addTurn,
  unmask:()=>{chat().mask=null;restore()},
  clear:()=>{chat().ref=null;chat().mask=null;restore()},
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

const viewer=$('#viewer')
let comparing=false,zoom=1,dx=0,dy=0,masking=false,other
function openViewer(id,compare=false){
  active=Number(id);paint()
  comparing=compare;zoom=1;dx=dy=0;masking=false
  const v=byId(id),peers=versions().filter(r=>r.id!==v.id)
  other=byId(v.parent)||peers[0]
  if(!other)comparing=false
  viewer.innerHTML='<div class="row">'+btn('back','Back','ArrowLeft')+'<strong>V'+id+' · '+names[v.img]+'</strong><div class="space"></div>'+
    (peers.length?btn('toggle',comparing?'Single':'Compare','Layers'):'')+btn('exit','Close','X')+'</div>'+
    '<div class="stage"><div class="sheet"><div class="pic" style="--pos:'+pos[v.img]+'"></div>'+
    (comparing?'<div id="before" class="pic" style="--pos:'+pos[other.img]+'"></div><div id="split"></div>':'<canvas width="768" height="512"></canvas>')+'</div></div>'+
    '<div class="row controls">'+btn('prev','‹')+btn('next','›')+btn('minus','−')+btn('reset','100%')+btn('plus','+')+
    (comparing?'<select aria-label="Compare with" id="peer">'+peers.map(p=>'<option value="'+p.id+'" '+(p===other?'selected':'')+'>V'+p.id+' · '+names[p.img]+'</option>').join('')+'</select><input type="range" aria-label="Comparison split" value="50">':'<button data-a="mask">Brush mask</button>'+btn('erase','Clear'))+
    btn('edit:'+id,'Edit V'+id,'WandSparkles')+'</div>'
  if(!viewer.open)viewer.showModal()
  if(comparing){
    $('#peer').onchange=e=>$('#before').style.setProperty('--pos',pos[byId(e.target.value).img])
    $('input[type=range]').oninput=e=>$('.sheet').style.setProperty('--split',e.target.value+'%')
  }
  const stage=$('.stage')
  let drag
  stage.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?-.25:.25)}
  stage.onpointerdown=e=>{
    stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
    if(masking)stroke(e,true)
  }
  stage.onpointermove=e=>{
    if(!drag)return
    if(masking)stroke(e,false)
    else{dx+=e.clientX-drag[0];dy+=e.clientY-drag[1];transform()}
    drag=[e.clientX,e.clientY]
  }
  if(!comparing&&v.mask){
    const img=new Image(),canvas=$("canvas")
    img.onload=()=>canvas.getContext("2d").drawImage(img,0,0)
    img.src=v.mask
  }
  stage.onlostpointercapture=()=>drag=null
}
function stroke(e,start){
  const c=$('canvas'),b=c.getBoundingClientRect(),ctx=c.getContext('2d')
  const x=(e.clientX-b.left)*768/b.width,y=(e.clientY-b.top)*512/b.height
  ctx.lineCap='round';ctx.lineWidth=34;ctx.strokeStyle='#416bff'
  if(start){ctx.beginPath();ctx.moveTo(x,y)}
  ctx.lineTo(x+.01,y);ctx.stroke()
  byId(active).mask=c.toDataURL()
}
function transform(){
  $('.sheet').style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')'
  $('[data-a=reset]').textContent=Math.round(zoom*100)+'%'
}
function scale(d){zoom=Math.max(.5,Math.min(4,zoom+d));transform()}
function step(d){
  const v=versions(),index=v.indexOf(byId(active))
  openViewer(v[(index+d+v.length)%v.length].id,comparing)
}
Object.assign(actions,{
  view:id=>openViewer(id),compare:id=>openViewer(id,true),
  toggle:()=>openViewer(active,!comparing),back:()=>viewer.close(),exit:()=>viewer.close(),
  prev:()=>step(-1),next:()=>step(1),plus:()=>scale(.25),minus:()=>scale(-.25),
  reset:()=>{zoom=1;dx=dy=0;transform()},
  mask:()=>{masking=!masking;$('[data-a=mask]').classList.toggle('paint',masking);$('.stage').style.cursor=masking?'crosshair':'grab'},
  erase:()=>{byId(active).mask=null;$('canvas').getContext('2d').clearRect(0,0,768,512)}
})
viewer.onkeydown=e=>{
  if(e.target.matches('input,select'))return
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='ArrowRight')step(1)
}
