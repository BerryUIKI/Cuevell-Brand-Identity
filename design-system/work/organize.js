const prefKey=key+'.preferences'
let prefs={entries:['Prefer warm natural light','Keep the product silhouette clear','Use editorial compositions'],off:[],schedule:false,time:'09:00',budget:5,quiet:false,suggestions:true,priority:true}
try{Object.assign(prefs,JSON.parse(localStorage.getItem(prefKey)||'{}'))}catch{}
function storePrefs(){
 try{localStorage.setItem(prefKey,JSON.stringify(prefs));$('output').textContent='Preferences saved locally'}
 catch{$('output').textContent='Session only'}
}
function toggle(id,label,checked){
 return '<label class="line"><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+'>'+label+'</label>'
}
function memory(){
 shell('memory','<h1>Memory</h1><p class="goal">Review the preferences available to Agent. Temporary tasks skip this list.</p><div class="split"><div class="card"><h2>Creative preferences</h2>'+prefs.entries.map((t,i)=>t?'<div class="line">'+toggle('mem'+i,esc(t),!prefs.off.includes(i))+'<div class="row"><small>'+['Sirocco · Project','Product studies · Asset','Personal · Creative'][i]+'</small><span></span>'+b('change'+i,'Edit')+b('delete'+i,'Delete')+'</div></div>':'').join('')+b('defaults','Restore examples','History')+'</div><div class="card side"><h3>Suggestion settings</h3>'+toggle('suggestions','Suggest reusable workflows',prefs.suggestions)+'<p>Suggestions never run paid actions or change your files.</p><hr><h3>Storage</h3><p>Local to this browser. No cloud sync.</p></div></div>')
 prefs.entries.forEach((t,i)=>{
  if(!t)return
  $('#mem'+i).onchange=e=>{prefs.off=e.target.checked?prefs.off.filter(n=>n!==i):prefs.off.concat(i);storePrefs()}
  actions['change'+i]=()=>{
   modal('Edit memory','<textarea id="entry">'+esc(t)+'</textarea>'+b('saveEntry','Save','Check','primary'))
   actions.saveEntry=()=>{if(!$('#entry').value.trim())return;prefs.entries[i]=$('#entry').value.trim();dialog.close();storePrefs();memory()}
  }
  actions['delete'+i]=()=>{modal('Delete this memory?','<p>'+esc(t)+'</p>'+b('forget','Delete from study'));actions.forget=()=>{prefs.entries[i]='';storePrefs();dialog.close();memory()}}
 })
 $('#suggestions').onchange=e=>{prefs.suggestions=e.target.checked;storePrefs()}
}
function schedule(){
 shell('schedule','<h1>Scheduled</h1><p class="goal">Preview a recurring task. This study never starts background work.</p><div class="split"><div class="card"><h2>Coastal editorial</h2><p>Prepare a new set of four campaign concepts.</p>'+art(3)+'</div><div class="card side"><h3>Local schedule</h3>'+toggle('enabled','Enable schedule preview',prefs.schedule)+row('Repeat',select('repeat',['Monday','Friday','Daily'],prefs.repeat))+row('Time','<input aria-label="Time" id="time" type="time" value="'+prefs.time+'">')+row('Run cap · $','<input aria-label="Run cap" id="budget" type="number" min="1" max="20" value="'+prefs.budget+'">')+row('Monthly cap','$20.00')+'<p>System time zone. Missed runs require review. No automatic catch-up.</p><p class="warn" id="error"></p>'+b('saveSchedule','Save preview','Check','primary')+'</div></div>')
}
function tasks(){
 const state=prefs.schedule?'Scheduled':'Off'
 shell('tasks','<div class="title"><h1>Task center</h1><span></span>'+b('activity','Activity','History','outline')+b('new','New task','Plus','primary')+'</div><div class="split"><div><div class="card"><h2>All work</h2>'+names.map((n,i)=>row(art([1,0,3][i])+'<div>'+n+'<br><small>'+[s.state,'Completed',state][i]+'</small></div>',b(['resume','sample1','schedule'][i],'Open','ChevronRight'))).join('')+'</div><div class="card"><h3>Local activity</h3>'+s.log.slice(0,4).map(m=>row(icons.CircleCheck+esc(m),'')).join('')+'</div></div><div><div class="card side"><h3>Background settings</h3>'+toggle('priority','Prioritize manual creation',prefs.priority)+toggle('quiet','Do not disturb',prefs.quiet)+'<p>Preview only. No GPU jobs or system notifications.</p></div><div class="card side"><h3>Next schedule</h3><p>Coastal editorial</p><p>'+(prefs.schedule?prefs.repeat+' · '+prefs.time:'Preview disabled')+'</p>'+b('schedule','Manage schedule','Clock3','outline')+'</div></div></div>')
 for(const id of ['quiet','priority'])$('#'+id).onchange=e=>{prefs[id]=e.target.checked;storePrefs()}
}
Object.assign(actions,{tasks,memory,schedule,sample2:schedule,
 defaults:()=>{localStorage.removeItem(prefKey);const {entries,off,...rest}=prefs;localStorage.setItem(prefKey,JSON.stringify(rest));location.reload()},
 saveSchedule:()=>{
  if(!$('#time').value||!$('#budget').value||!$('#budget').checkValidity()){$('#error').textContent='Choose a time and a whole-dollar cap from $1 to $20.';return}
  Object.assign(prefs,{time:$('#time').value,repeat:$('#repeat').value,budget:+$('#budget').value,schedule:$('#enabled').checked})
  storePrefs();tasks()
 },
 activity:()=>modal('Agent activity','<p>Sirocco · '+s.state+'</p>'+s.log.map(t=>row(icons.Check+esc(t),'')).join('')+b('center','Task center','List')),
 center:()=>{dialog.close();tasks()}
})
home()
