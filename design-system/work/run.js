const steps=['Review references','Generate concepts','Refine key visual','Prepare variations','Organize delivery']
const rates={Balanced:[8.2,'12–18'],Quality:[14.2,'18–25'],Fast:[11.4,'5–8'],Economy:[3.6,'20–35']}
const money=v=>'$'+v.toFixed(2)
const row=(l,r)=>'<div class="row line">'+l+'<span></span>'+r+'</div>'
const title=t=>'<div class="title"><h1>'+t+'</h1><div class="blue">'+s.state+'</div></div><p class="goal">'+esc(s.goal)+'</p>'
const total=()=>rates[s.strategy||'Balanced'][0]
const chosen=()=>s.choice??1
const labels=['Noon','Golden hour','Mist','Twilight']
const phase=()=>s.state==='Completed'?5:s.note?3:2
const spent=()=>Math.round(total()*[0,0,32,75,0,94][phase()])/100
const reserve=()=>s.state==='Running'?Math.round(total()*12)/100:0
function stageCost(i){
 const weights=[0,18,258,618,798,820]
 const cents=n=>Math.round(total()*100*weights[n]/820)
 return (cents(i+1)-cents(i))/100
}
function plan(){
 shell('plan',title('Review plan')+'<div class="split"><div><div class="card"><div class="row"><h2>Creative direction</h2><span></span>'+b('context','Context','Layers','outline')+'</div><p>'+s.refs.filter(Boolean).length+' sources · '+s.memory+' memory · '+s.mode+'</p><div class="row">'+s.refs.map((v,i)=>v?'<div class="blue">'+sources[i]+'</div>':'').join('')+'</div></div><div class="card"><h2>Five stages</h2>'+
 steps.map((t,i)=>row('<small>0'+(i+1)+'</small> '+t,'<div class="cost">'+money(stageCost(i))+'</div>')).join('')+
 '<small>Illustrative estimates · Planning uses a local sample.</small></div></div>'+
 '<div class="card side"><h2>Run settings</h2>'+select('strategy',Object.keys(rates),s.strategy)+row('Estimated cost',money(total()))+row('Duration',rates[s.strategy||'Balanced'][1]+' min')+
 '<label class="line">Task cap <span></span>$<input id="cap" type="number" min="0" step=".01" value="'+s.cap+'"></label><small id="limit"></small><p>Budget approval covers this run only. Sharing is reviewed separately.</p>'+b('approve','Approve budget','Check','primary')+'</div></div>')
 const check=()=>{
  const el=$('#cap'),blocked=!el.validity.valid||+el.value<total()
  $('#limit').textContent=blocked?'Raise the cap or choose a lower-cost plan.':'Within budget · USD'
  $('#limit').className=blocked?'warn':''
  $('[data-do=approve]').disabled=blocked
 }
 $('#strategy').onchange=e=>{s.strategy=e.target.value;save();plan()}
 $('#cap').oninput=e=>{s.cap=Number(e.target.value);check()}
 check()
}
function permission(){
 modal('Allow this simulated run?','<p>API.Cuevell · Campaign generation</p>'+row('Spending limit',money(s.cap))+row('Data','Prompt'+(s.refs.some(Boolean)?' + selected context':''))+'<p>'+s.refs.map((v,i)=>v?sources[i]:'').filter(Boolean).join(' • ')+'</p><p>This grant expires with the demo run. No data leaves this page.</p><div class="row">'+b('close','Deny')+'<span></span>'+b('start','Allow for this run','Play','primary')+'</div>')
}
function gallery(){
 return '<div class="gallery">'+[1,0,2,3].map(i=>'<button data-do="choose'+i+'" class="'+(i===chosen()?'active':'')+'">'+art(i)+'<small>'+labels[i]+(i===1?' · Suggested':'')+'</small></button>').join('')+'</div>'
}
function account(){
 return '<div class="card side"><h3>Budget · USD</h3>'+row('Spent',money(spent()))+row('Reserved',money(reserve()))+row('Available',money(s.cap-spent()-reserve()))+'<small>Approved '+money(s.cap)+' · Demo values</small></div>'
}
function run(){
 const live=s.state==='Running'
 shell('run',title('Sirocco · Summer campaign')+'<div class="split"><div><div class="card"><div class="row">'+icons.CircleCheck+'<h3>Creative direction</h3><span></span><small>Complete</small></div><p>Warm stone, quiet reflections and a clear horizon.</p></div><div class="card"><div class="row"><h2>Review concepts</h2><span></span>'+b('pause',live?'Pause':'Resume','','outline')+'</div><p>Select a direction for the campaign. Golden hour keeps the arch in silhouette.</p>'+gallery()+
 (s.note?'<p class="goal">Feedback · '+esc(s.note)+'</p>':'')+'<div class="row bar">'+b('take','Take over','SlidersHorizontal','outline')+(live?b('finish','Select & continue','ArrowUpRight','primary'):'<small>Review paused</small>')+'</div></div></div><div><div class="card side"><h3>Plan · '+phase()+' of 5</h3><progress value="'+phase()+'" max="5"></progress>'+steps.map((t,i)=>row(i<phase()?icons.Check+' '+t:t,i===phase()?'<small>Next</small>':'')).join('')+'<p>'+s.mode+' · '+(live?'~4–7 min after review':'Paused')+'</p></div>'+account()+'</div></div>')
}
function take(){
 s.state='User editing';save('Step locked for manual review')
 shell('take',title('Take over · '+labels[chosen()])+'<div class="split"><div class="card"><div class="art p'+chosen()+'" id="annotate"></div><p>Click the image to pin a revision. The original remains unchanged.</p></div><div class="card side"><h3>01 · Visual feedback</h3><p>Dependent steps are paused.</p><textarea id="note" aria-label="Revision" placeholder="Describe a change…">'+esc(s.note||'')+'</textarea>'+b('submit','Submit & resume','Check','primary')+b('discard','Return paused','ArrowLeft')+'</div></div>')
 let pin=s.pin
 function paint(){if(pin)$('#annotate').innerHTML='<div class="pin" style="left:'+pin[0]+'%;top:'+pin[1]+'%">1</div>'}
 paint()
 $('#annotate').onclick=e=>{const r=$('#annotate').getBoundingClientRect();pin=[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];paint()}
 actions.submit=()=>{
  if(!$('#note').value.trim())return $('#note').focus()
  s.note=$('#note').value;s.pin=pin;s.state='Running';save('Revision recorded · Review resumed');run()
 }
}
function delivery(){
 shell('delivery',title('Deliverables')+'<div class="split"><div class="card"><div class="row"><h2>'+labels[chosen()]+'</h2><span></span><div class="blue">Selected visual</div></div><p>Original sample · No pixels changed</p>'+art(chosen())+'<p class="goal">'+esc(s.note||'Selected for Sirocco')+'</p><div class="row">'+b('report','Export brief','ArrowUpRight','primary')+b('review','View alternatives','Images')+'</div></div><div>'+account()+'<div class="card side"><h3>Completion report</h3>'+row('Concepts','4')+row('Selected','1')+row('Simulated time','16 min')+'<small>Unused budget released. No active grant.</small></div></div></div>')
}
function startPlan(){
 const goal=$('#goal').value.trim()||initial.goal
 const mode=$('#mode').value
 const create=()=>{dialog.close();s={...structuredClone(initial),goal,mode,memory:draft.memory,refs:[...draft.refs]};save('Local plan created');plan()}
 if(s.state==='Draft')create()
 else{actions.replace=create;modal('Replace sample task?','<p>This prototype holds one editable task. Starting again clears its local history and approval.</p>'+b('replace','Replace sample'))}
}
Object.assign(actions,{
 plan:startPlan,resume:()=>s.state==='Draft'?plan():s.state==='Completed'?delivery():s.state==='User editing'?take():run(),
 approve:permission,start:()=>{dialog.close();s.state='Running';save('Run approved · Waiting for concept selection');run()},
 pause:()=>{s.state=s.state==='Running'?'Paused':'Running';save(s.state);run()},
 take,discard:()=>{s.state='Paused';save('Editing ended');run()},
 finish:()=>modal('Complete the demo?','<p>Simulate the remaining stages with '+labels[chosen()]+'. No actual images will be generated.</p>'+b('complete','Prepare delivery','Check','primary')),
 complete:()=>{dialog.close();s.state='Completed';save('Delivery ready');delivery()},
 review:()=>modal('Four original concepts','<div class="gallery">'+[1,0,2,3].map(art).join('')+'</div>'),
 report:()=>{const a=document.createElement('a');a.download='Sirocco-brief.txt';a.href=URL.createObjectURL(new Blob([['Cuevell Agent · Simulation',s.goal,labels[chosen()],s.note,'Simulated spend '+money(spent())].join('\n')]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
})
for(let i=0;i<4;i++)actions['choose'+i]=()=>{if(chosen()!==i){s.choice=i;s.note='';s.pin=null;save('Selected '+labels[i]);run()}}
const applyContext=actions.apply
actions.apply=()=>{applyContext();if(page==='plan')plan()}
if(['Running','User editing'].includes(s.state)){s.state='Paused';save('Reloaded · Review required');home()}
