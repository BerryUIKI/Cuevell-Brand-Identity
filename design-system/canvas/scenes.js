const stage=document.createElement('section')
document.body.append(stage)
stage.hidden=true
const photo=()=>current()?.img!=null?current():items.find(o=>o.img!=null)||initial[0]
let workflow=false,level=1,ratio=1
function leave(){stage.hidden=true;stage.innerHTML=''}
function graph(flow){
 workflow=flow
 stage.hidden=false
 const o=photo(),i=o.img
 const node=(id,name,image,detail,left,top)=>'<article style="left:'+left+'px;top:'+top+'px" class="'+(id===1?'chosen':'')+'"><button data-a="node'+id+'"><small>0'+(id+1)+'</small>'+name+'</button>'+art(image)+'<p>'+detail+'</p><div class="extra">'+(id===0?'Image · Source':id===3?'Scale · 2×':'Strength · 65%')+'</div></article>'
 stage.innerHTML='<div class="row top">'+btn('back','Back to canvas','ArrowLeft')+'<b>The quiet coast</b> / '+(flow?'Workflow':'Lineage')+'<span></span>'+btn('toggle',flow?'View lineage':'Extract workflow')+(flow?btn('custom','Custom tool'):'')+'</div>'+
 '<div class="map density'+(flow?level:1)+'"><svg viewBox="0 0 1020 600"><path d="M236 300 C310 300 300 150 392 150 M236 300 C310 300 300 450 392 450 M628 150 C715 150 714 300 784 300"/></svg>'+
 node(0,flow?'Input image':'Original',(i+1)%4,'Media · Coastal studies',0,300)+
 node(1,flow?'Relight':'Selected version',i,'Studio XL · Seed 4827',392,150)+
 node(2,flow?'Variation':'Alternate light',(i+2)%4,'Studio XL · Seed 4828',392,450)+
 node(3,flow?'Upscale':'Detail pass',i,'Detail · 2×',784,300)+'</div>'+
 '<div class="float bottom">'+(flow?btn('density',['Compact','Standard','Expanded'][level])+btn('run','Run workflow'):btn('reuse','Reuse settings')+btn('variation','Create variation'))+'</div><p class="legend">Illustrative '+(flow?'workflow · Local simulation':'lineage · The original canvas stays in place')+'</p>'
 stage.querySelector('.map').style.setProperty('--scale',Math.min(1,(innerWidth-100)/1020,(stage.clientHeight-200)/600)*ratio)
 stage.querySelector('.bottom button:last-child').className='primary'
}
stage.onwheel=e=>{e.preventDefault();ratio=Math.min(1.4,Math.max(.45,ratio-e.deltaY*.001));graph(workflow)}
const seedPrompt='Sunlit Mediterranean courtyard, soft limestone, sea through an arch'
function propose(){
 const sources=selectedItems().filter(o=>o.img!=null)
 const agent=$('form select').value==='Agent'
 popup(agent?'Agent plan · Preview only':'Review sample edit','<p>'+safe(promptBox.value)+'</p><p>'+sources.length+' references · Studio XL · Local demo</p><p>No uploads, inference or charges.</p>'+btn('simulate','Place sample result')+btn('close','Cancel'))
}
$('form').onsubmit=e=>{e.preventDefault();propose()}
function preview(edit=false){
 const o=photo()
 popup(edit?'Local edit · Mask':'Coastal studies · Preview','<div class="viewbox">'+art(o.img)+(edit?'<canvas width="768" height="512"></canvas>':'')+'</div><div class="row">'+(edit?btn('erase','Clear mask')+'<input id="instruction" placeholder="Describe the masked edit…" aria-label="Edit prompt">'+btn('applyMask','Review edit'):btn('previous','Previous')+btn('next','Next')+btn('compare','Compare')+btn('magnify','Zoom')+'<span></span>'+btn('edit','Edit mask'))+'</div>')
 if(edit){
  const c=$('canvas'),ctx=c.getContext('2d')
  const paint=e=>{
   const b=c.getBoundingClientRect()
   ctx.lineTo((e.clientX-b.left)*768/b.width,(e.clientY-b.top)*512/b.height)
   ctx.lineWidth=36;ctx.lineCap='round';ctx.strokeStyle='#245dff';ctx.stroke()
  }
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);ctx.beginPath();paint(e)}
  c.onpointermove=e=>{if(e.buttons)paint(e)}
 }
}
function cycle(delta){
 const ids=items.flatMap((o,j)=>o.img!=null?[j]:[])
 if(ids.length)selection=[ids[(ids.indexOf(selection[0])+delta+ids.length)%ids.length]]
 update();preview()
}
Object.assign(actions,{
 back:leave,lineage:()=>{ratio=1;graph(false)},workflow:()=>{ratio=1;graph(true)},
 toggle:()=>graph(!workflow),density:()=>{level=(level+1)%3;graph(true)},
 reuse:()=>{leave();promptBox.value=seedPrompt;promptBox.focus()},
 variation:()=>{actions.reuse();propose()},
 run:()=>popup('Run workflow','<p>4 nodes · Local demo · No API costs</p>'+btn('finish','Simulate run')+btn('close','Cancel')),
 finish:()=>{dialog.close();all('article').forEach(n=>n.classList.add('done'));$('.legend').textContent='Simulation complete · 4 steps · No media written'},
 custom:()=>popup('Save as a personal tool','<p>Expose the input image and keep the relighting recipe fixed. Agent access is off.</p><input id="toolname" value="Coastal light">'+btn('store','Save locally')),
 store:()=>{localStorage.setItem(key+'.tool',$('#toolname').value);dialog.close();$('.legend').textContent='Saved locally · '+localStorage.getItem(key+'.tool')},
 view:()=>preview(),edit:()=>preview(true),previous:()=>cycle(-1),next:()=>cycle(1),
 compare:()=>{
  $('.viewbox').insertAdjacentHTML('beforeend',art((photo().img+1)%4))
  const top=$('.viewbox .art:last-child')
  top.style.cssText='position:absolute;inset:0;clip-path:inset(0 50% 0 0)'
  $('.viewbox').after(document.createElement('input'))
  const slider=$('.viewbox + input')
  slider.type='range';slider.setAttribute('aria-label','Comparison');slider.oninput=()=>top.style.clipPath='inset(0 '+(100-slider.value)+'% 0 0)'
  $('[data-a=compare]').disabled=true
 },
 magnify:()=>$('.viewbox').classList.toggle('big'),
 erase:()=>$('canvas').getContext('2d').clearRect(0,0,768,512),
 applyMask:()=>{promptBox.value=$('#instruction').value||'Relight the masked area';propose()},
 simulate:()=>{
  dialog.close()
  const refs=selectedItems()
  const o=photo()
  const next={img:(o.img+1)%4,name:'Variation · '+(items.length+1),w:300,h:200,x:refs.length?Math.max(...refs.map(r=>r.x+r.w))+36:(main.clientWidth/2-x)/z-150,y:refs.length?refs[0].y:(main.clientHeight/2-y)/z-100}
  while(items.some(r=>next.x<r.x+r.w&&next.x+300>r.x&&next.y<r.y+r.h&&next.y+200>r.y))next.y+=230
  insert(next);panel.hidden=true;fit();promptBox.value=''
 }
})
for(let i=0;i<4;i++)actions['node'+i]=()=>{
 const a=all('article')[i]
 popup(a.querySelector('button').innerText,art(+a.querySelector('.art').className.slice(-1))+'<p>'+a.querySelector('p').textContent+'</p>'+(workflow?btn('step','Simulate step'):btn('from','Use as reference')))
 actions.step=()=>{a.classList.add('done');dialog.close()}
 actions.from=()=>{leave();createImage(+a.querySelector('.art').className.slice(-1))}
}
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(!stage.hidden){e.stopImmediatePropagation();if(e.key==='Escape')leave();return}
 if(e.ctrlKey&&e.key==='Enter')$('form').requestSubmit()
},true)
main.oncontextmenu=e=>{
 const id=e.target.closest('[data-id]')?.dataset.id
 if(id!=null){e.preventDefault();pick(+id);update();actions.inspect()}
}
main.addEventListener('pointerdown',e=>{
 if(current()&&e.detail===2&&e.target.closest('[data-id]')&&tool==='select'){
  e.stopImmediatePropagation()
  current()?.img!=null?actions.view():actions.rename()
 }
},true)
main.ondblclick=null
