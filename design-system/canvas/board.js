const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,icon)=>'<button data-a="'+a+'" title="'+safe(t)+'">'+(icons[icon]||safe(t))+'</button>'
const main=$('main'),world=$('#world'),statusText=t=>$('output').textContent=t
const art=i=>'<div class="art p'+i+'"></div>'
const initial=[
 {x:0,y:0,w:590,h:410,name:'01   /   Campaign cover',img:1,cover:true},
 {x:610,y:0,w:296,h:197,name:'02   /   Light studies',img:0},
 {x:610,y:213,w:296,h:197,name:'Blue hour',img:3},
 {x:0,y:438,w:590,h:32,name:'Coastal palette',palette:true}]
let items=structuredClone(initial),selection=[],x,y,z,tool='select',drag,space=false
const tools=[['select','Select · V','↖'],['hand','Hand · H','✋︎'],['frame','Frame · F','#'],['text','Text · T','T'],['box','Rectangle · R','Square'],['note','Note · N','PanelsTopLeft'],['add','Insert image','Image']]
$('#tools').innerHTML=tools.map(([a,t,i])=>btn(a,t,i).replace('>'+t+'<','>'+i+'<')).join('')
$('nav').innerHTML=[['canvas','Canvas','LayoutTemplate'],['layers','Layers','Layers'],['inspect','Inspector','SlidersHorizontal'],['lineage','Lineage','History'],['snap','Snapshots','Bookmark']].map(a=>btn(...a)).join('')
function transform(){
 world.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
 $('[data-a=fit]').textContent=Math.round(z*100)+'%'
 main.style.backgroundPosition=x+'px '+y+'px'
}
function fit(list=items){
 if(!list.length)list=initial
 const l=Math.min(...list.map(o=>o.x)),t=Math.min(...list.map(o=>o.y))
 const w=Math.max(...list.map(o=>o.x+o.w))-l,h=Math.max(...list.map(o=>o.y+o.h))-t
 z=Math.max(.1,Math.min(1,(main.clientWidth-110)/w,(main.clientHeight-230)/h))
 x=(main.clientWidth-w*z)/2-l*z;y=(main.clientHeight-h*z)/2-t*z-14;transform()
}
function zoom(f,u=main.clientWidth/2,v=main.clientHeight/2){
 const n=Math.min(6,Math.max(.08,z*f))
 x=u-(u-x)*n/z;y=v-(v-y)*n/z;z=n;transform()
}
function draw(){
 world.innerHTML=items.map((o,j)=>'<div data-id="'+j+'" class="object '+(selection.includes(j)?'selected':'')+'" style="left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px;height:'+o.h+'px">'+
 (o.img!=null?((o.name==='Blue hour'?'':'<div class="caption">'+safe(o.name)+'</div>')+art(o.img)+(o.cover?'<div class="title">Sirocco<small>THE QUIET COAST &nbsp; / &nbsp; VOL. 01</small></div>':'')):
 o.palette?'<div class="row">'+['#e8d7ba','#c1976c','#8c765e','#89886a','#7ba0a3','#254151'].map(c=>'<div style="background:'+c+';width:48px;height:26px;border-radius:5px"></div>').join('')+' &nbsp; Material palette</div>':'<div class="'+o.kind+'">'+safe(o.name)+'</div>')+'</div>').join('')
 all('#tools button').forEach(b=>b.classList.toggle('active',b.dataset.a===tool))
 $('#switch button').classList.add('active')
}
const actions={fit:()=>fit(),plus:()=>zoom(1.2),minus:()=>zoom(.83),
 theme:()=>{const d=document.documentElement.dataset;d.theme=({light:'dark',dark:'system'})[d.theme]||'light';$('[data-a=theme]').textContent=d.theme},
 focus:()=>{document.body.classList.toggle('focus');fit()}}
document.onclick=e=>{
 const a=e.target.closest('[data-a]')?.dataset.a
 if(!a)return
 if(actions[a])actions[a]()
 else if(tools.some(t=>t[0]===a)){tool=a;draw()}
}
main.onwheel=e=>{
 if(e.target.closest('aside'))return
 e.preventDefault()
 const r=main.getBoundingClientRect()
 if(!e.ctrlKey&&(e.deltaX||Math.abs(e.deltaY)<40)){x-=e.deltaX;y-=e.deltaY;transform()}
 else zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)
}
window.onresize=()=>fit()
draw();fit()
