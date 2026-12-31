const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const modes=['Generate','Edit','Upscale'],ratios=['1:1','3:2','2:3','16:9','Free']
const models=[
 {name:'Studio XL',type:'Local',modes:[0,1]},
 {name:'Detail 2×',type:'Local',modes:[2]},
 {name:'Prism',type:'Official',modes:[0,1,2]},
 {name:'Spectrum',type:'Custom API',modes:[0]}
]
const fields=['prompt','w','h','seed','negative','steps','cfg','adapter','scale']
let model=0,mode=0,qty=4,reference=null,view=0,batch=0,index=1,theme=0
$('#factor select').id='scale'
$('#w').value=1536;$('#h').value=1024
const snapshot=()=>({model,mode,qty,reference,...Object.fromEntries(fields.map(k=>[k,$('#'+k).value]))})
const batches=[[0,1,2,3],[3,1],[2,0],[0]].map((images,i)=>({...snapshot(),images,qty:images.length,seed:String(4827-i),steps:String(24-2*i)}))
const selected=()=>batches[batch].images[index]
const names=['High noon','Golden hour','Morning mist','Blue hour']
const button=(cmd,label,icon='')=>'<button data-c="'+cmd+'">'+(icons[icon]||'')+esc(label)+'</button>'
const pic=(id,cmd,selected=false,tag='')=>'<button class="pic" aria-label="'+names[id]+'" aria-pressed="'+selected+'" data-c="'+cmd+'" style="--pos:'+['left top','right top','left bottom','right bottom'][id]+'">'+(tag?'<b>'+tag+'</b>':'')+'</button>'
function modal(title,html,full=false){
  $('dialog').classList.toggle('full',full)
  $('h2:not(#params h2)').textContent=title
  $('#body').innerHTML=html
  if(!$('dialog').open)$('dialog').showModal()
}
function mark(key,i){all('#'+key+' button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
function group(key,fn){all('#'+key+' button').forEach((b,i)=>b.onclick=()=>fn(i))}
function controls(){
  mark('modes',mode);mark('qty',qty-1)
  const r=Number($('#w').value)/Number($('#h').value)
  mark('ratios',[1,1.5,2/3,16/9].includes(r)?[1,1.5,2/3,16/9].indexOf(r):4)
  const m=models[model]
  $('#modelName').textContent=m.name;$('#source').textContent=m.type
  for(const k of ['size','writing','seeds'])$('#'+k).hidden=mode===2
  $('#factor').hidden=mode!==2
  $('#advanced').hidden=$('#pro').hidden=model!==0
  $('#ref').textContent=reference?reference.role+' · '+reference.name:mode?'+ Choose input image':'+ Add reference'
  $('#go').textContent=modes[mode]+' '+qty+' image'+(qty>1?'s':'')
  $('#cost').textContent=model<2?'Local · No API fee':m.type+' · Est. $'+(.06*qty).toFixed(2)
  $('#eta').textContent='~'+qty*4+'–'+qty*7+'s · Demo'
}
let peer=[0,0]
function render(){
  const b=batches[batch]
  mark('views',view)
  $('#display').className=['grid','single','compare'][view]
  const options=batches.flatMap((r,k)=>r.images.map((img,j)=>'<option value="'+k+','+j+'" '+(peer.join()===[k,j].join()?'selected':'')+'>Batch '+(batches.length-k)+' · '+names[img]+'</option>')).join('')
  $('#display').innerHTML=view===0?b.images.map((img,i)=>pic(img,'single:'+i,i===index,'0'+(i+1))).join(''):view===1?pic(selected(),'full'):
    '<div class="row"><select aria-label="Compare with" id="peer">'+options+'</select><span>vs. '+names[selected()]+'</span></div><div class="comparepic">'+pic(selected(),'full')+pic(batches[peer[0]].images[peer[1]],'full')+'</div><input type="range" aria-label="Comparison slider" id="cut">'
  if(view===2){
    $('#peer').onchange=e=>{peer=e.target.value.split(',').map(Number);render()}
    $('#cut').oninput=e=>$('.comparepic').style.setProperty('--cut',e.target.value+'%')
  }
  $('#strip').innerHTML=view?b.images.map((img,i)=>pic(img,'focus:'+i,i===index)).join(''):'<span id="meta">'+models[b.model].name+ ' · '+(b.mode===2?'Upscale '+b.scale:b.w+' × '+b.h+' · Seed '+b.seed)+'</span>'
  $('#batches').innerHTML=batches.map((r,k)=>'<div class="row">'+button('batch:'+k,'Batch '+(batches.length-k))+'<small>'+r.images.length+' img</small></div><small>'+models[r.model].name+' · '+r.seed+'</small><div class="mini">'+r.images.map((img,i)=>pic(img,'historyImage:'+k+','+i,k===batch&&index===i)).join('')+'</div>').join('')
}
function apply(s){
  for(const k of fields)$('#'+k).value=s[k]
  ;({model,mode,qty,reference}=s);controls()
}
function choose(k,i){
  batch=k;index=i??0;view=i===undefined&&batches[k].qty>1?0:1
  if(innerWidth<=1180)$('#history').hidden=true
  render()
}
const actions={
  params:()=>$('#params').hidden=!$('#params').hidden,
  history:()=>$('#history').hidden=!$('#history').hidden,
  focus:i=>{index=+i;render()},
  single:i=>choose(batch,+i),
  batch:i=>choose(+i),
  historyImage:id=>choose(...id.split(',').map(Number)),
  close:()=>$('dialog').close(),
  full:()=>modal(names[selected()],pic(selected(),'close'),true),
  restore:()=>{apply(batches[batch]);$('#status').textContent='Batch settings restored'},
  theme:()=>{theme=(theme+1)%3;document.documentElement.dataset.theme=['system','light','dark'][theme];$('[data-c=theme]').textContent=['System','Light','Dark'][theme]},
  swap:()=>{const a=$('#w').value;$('#w').value=$('#h').value;$('#h').value=a;controls()},
  random:()=>$('#seed').value=Math.floor(Math.random()*2147483647)
}
group('views',i=>{view=i;if(i===2)peer=[batch,index===0&&batches[batch].qty>1?1:0];render()})
group('qty',i=>{qty=i+1;controls()})
group('ratios',i=>{if(i===4)return $('#w').focus();const [w,h]=[[1024,1024],[1536,1024],[1024,1536],[1536,864]][i];$('#w').value=w;$('#h').value=h;controls()})
$('#w').oninput=$('#h').oninput=controls
$('nav').innerHTML='<a title="Home" href="../home/index.html">'+icons.House+'</a><a title="Chat" href="../chat/index.html">'+icons.MessageCircle+'</a><button class="active" title="Parameters" data-c="params">'+icons.SlidersHorizontal+'</button><hr><button title="History" data-c="history">'+icons.History+'</button><div class="space"></div><button title="Theme" data-c="theme">'+icons.Sun+'</button>'
all('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icons[b.dataset.i]))
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-c]')
  if(!b)return
  const [cmd,id]=b.dataset.c.split(':')
  if(b.closest('dialog'))$('dialog').close()
  actions[cmd]?.(id)
})
$('#params').hidden=innerWidth<=940;$('#history').hidden=innerWidth<=1180
controls();render()
