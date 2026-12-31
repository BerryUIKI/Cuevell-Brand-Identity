const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const b=(a,t,icon='',cls='')=>'<button class="'+cls+'" data-do="'+a+'" title="'+esc(t)+'">'+(icons[icon]||'')+esc(t)+'</button>'
const art=i=>'<div class="art p'+i+'"></div>'
const select=(id,list,value)=>'<select id="'+id+'" aria-label="'+id+'">'+list.map(t=>'<option '+(t===value?'selected':'')+'>'+t+'</option>').join('')+'</select>'
const key='cuevell.work.01',dialog=$('dialog')
const initial={goal:'Create a summer campaign for Sirocco using warm limestone, natural light and Mediterranean architecture.',mode:'Auto',memory:'Standard',refs:[true,true,false],state:'Draft',cap:10,log:[]}
let s=structuredClone(initial),page='home',draft=structuredClone(initial)
try{const raw=localStorage.getItem(key);if(raw)s=JSON.parse(raw)}catch{}
function save(msg){
 if(msg)s.log.unshift(msg)
 try{localStorage.setItem(key,JSON.stringify(s));$('output').textContent='Saved on this device'}catch{$('output').textContent='Storage unavailable · Session only'}
}
function modal(title,body){
 dialog.innerHTML='<div class="row"><h2>'+title+'</h2><span></span>'+b('close','Close','X')+'</div>'+body
 if(!dialog.open)dialog.showModal()
}
const names=['Sirocco · Summer campaign','Material studies','Coastal editorial']
function shell(id,html){
 page=id
 $('nav').innerHTML=[['new','New task','Plus'],['home','Overview','Grid2X2'],['tasks','Task center','List'],['memory','Memory','BookOpen'],['schedule','Scheduled','Clock3']].map(([a,t,i])=>b(a,t,i,a==='new'?'primary':a===id?'active':'')).join('')+'<small>Recent</small>'+b('resume','Sirocco · Summer')+b('sample1','Material studies')+b('sample2','Coastal editorial')
 $('main').innerHTML='<div class="wrap">'+html+'</div>'
 $('main').scrollTop=0
}
function home(){
 shell('home','<div class="hero">'+icons.Sparkles+'<h1>What are we working on?</h1><p>Start with a goal, or pick up where you left off.</p></div>'+
 '<div class="composer"><textarea id="goal" aria-label="Agent goal" placeholder="Describe your goal, references and deliverables…"></textarea><div class="row">'+b('context','Context','Plus')+select('mode',['Guided','Auto','Autonomous'],s.mode)+'<span></span>'+b('plan','Plan work','ArrowUp','primary')+'</div></div>'+
 '<div class="row section"><h2>Recent tasks</h2><span></span>'+b('tasks','View all','ChevronRight')+'</div><div class="tiles">'+names.map((n,i)=>'<button class="tile" data-do="'+(i?'sample'+i:'resume')+'">'+art([1,0,3][i])+'<div><h3>'+n+'</h3><div class="row"><small>'+[s.state,'Completed','Schedule preview'][i]+'</small><span></span>'+icons.ArrowUpRight+'</div></div></button>').join('')+'</div>')
}
const sources=['Sirocco · Brand brief','Coastal studies · 4 images','Archive · Editorial direction']
function context(){
 modal('Task context','<p>Choose local references for this goal. No upload permission is granted.</p>'+sources.map((t,i)=>'<label class="line"><input type="checkbox" class="ref" '+((page==='home'?draft:s).refs[i]?'checked':'')+'>'+t+'</label>').join('')+'<div class="row line">Long-term memory<span></span>'+select('policy',['Standard','Read only','Temporary'],(page==='home'?draft:s).memory)+'</div><p>Temporary skips long-term memory. Task records stay local.</p>'+b('apply','Apply to task','Check','primary'))
}
const actions={home,close:()=>dialog.close(),context,
 new:()=>{home();$('#goal').focus()},
 apply:()=>{const target=page==='home'?draft:s;target.refs=all('.ref').map(c=>c.checked);target.memory=$('#policy').value;if(target===s)save();dialog.close()},
 theme:()=>{const d=document.documentElement.dataset;d.theme=({light:'dark',dark:'system'})[d.theme]||'light';$('[data-do=theme]').textContent=d.theme},
 sample1:()=>modal(names[1],art(0)+'<p>Completed study · Read-only sample</p>')}
document.onclick=e=>{const a=e.target.closest('[data-do]')?.dataset.do;if(a)actions[a]?.()}
home()
