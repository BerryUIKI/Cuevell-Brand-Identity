s.queue ??= []
const packs=[
 ['Essentials',0,'Generation and upscaling','6.4 GB'],
 ['Photography',1,'Portraits and light correction','9.2 GB'],
 ['Illustration',6,'Line work and color studies','7.8 GB']
]
const review=(name,copy,action,label='Confirm')=>modal(name,'<p>'+copy+'</p><div class="actions">'+b('close','Cancel')+b(action,label,'primary')+'</div>')
function update(changes,message){
 const y=$('main').scrollTop
 Object.assign(s,changes)
 save(message)
 dialog.close()
 render()
 $('main').scrollTop=y
}
pages.packs=()=>title('Starter packs','Cuevell Official · Proposed kits for NVIDIA desktops',b('go:downloads','Downloads · '+s.queue.length))+
 '<div class="tiles">'+packs.map(([name,img,desc,size],i)=>'<div class="tile">'+pic(img)+'<div><h3>'+name+'</h3><p>'+desc+'</p></div><div class="row">'+size+'<span></span>'+b('pack:'+i,'Review','outline')+'</div></div>').join('')+'</div>'+
 card('Before setup',row('Managed environment',b('go:engines','Configure'),'Private runtime and packages inside Cuevell app data.')+row('Device check',b('go:monitor','Resources'),'Sample device · 12 GB VRAM and 84 GB free'))
let pending
function queueReview(name,size,external){
 pending={name,size,paused:false}
 review(name,size+' · '+(external?'Third-party weights only. Verify author, license and checksum before use. Custom code is excluded.':'Includes weights and a workflow preset. Review the isolated runtime separately.')+' Files remain staged until dependency review.','enqueue','Add to queue')
}
Object.assign(act,{
 pack:i=>queueReview(packs[i][0],packs[i][3],false),
 download:i=>queueReview(origin+' / '+models[+i+1][0],'4.2 GB',true),
 enqueue:()=>{
  if(!s.queue.some(item=>item.name===pending.name))s.queue.push(pending)
  save();go('downloads')
 },
 pause:i=>{s.queue[i].paused=!s.queue[i].paused;update({})},
 remove:i=>{s.queue.splice(i,1);update({})},
 setup:()=>review('Set up managed engine','ComfyUI · 2.8 GB · Isolated Python environment in Cuevell app data. External installations stay untouched.','managed','Simulate setup'),
 managed:()=>update({managed:true}),
 external:()=>review('Inspect external engine','Preview a loopback connection. Cuevell cannot update or install packages on this engine.','inspect','Test connection'),
 inspect:()=>update({external:true},'Sample health check passed'),
 addon:()=>review('Review extension','Depth tools 1.3 · Third-party Python code can access local files. Staging leaves execution disabled.','stage','Stage disabled'),
 stage:()=>update({staged:true}),
 pin:()=>update({pin:$('#version').value}),
 profile:()=>update({profile:$('#runtime').value})
})
pages.downloads=()=>title('Downloads','Queue simulation · No files transferred',b('go:packs','Browse packs'))+
 card('Queue',s.queue.map(({name,size,paused},i)=>row(esc(name),b('pause:'+i,paused?'Resume':'Pause')+b('remove:'+i,'Remove'),size+' · '+(paused?'Paused':'Queued'))).join('')||'<p>No pending downloads.</p>')+b('go:versions','Review dependencies')
pages.engines=()=>title('Engines','Local generation is optional. Cloud models work without a GPU.')+
 card('Managed',row('ComfyUI',s.managed?b('go:versions','Dependencies'):b('setup','Set up','primary'),s.managed?'Ready · Isolated runtime':'Not installed'))+
 card('External',row('Loopback server',b('external','Check connection'),s.external?'Reachable · Read only':'User managed · No automatic updates'))+
 card('Runtime profile',row(s.profile||'Balanced',opts('runtime',['Balanced','Low VRAM','Performance'],s.profile||'Balanced')+b('profile','Apply'),'Applies to the next managed run.'))
pages.addons=()=>title('Extensions','Managed engine only · Explicit review required')+card('Community',row('Depth tools',s.staged?'Staged · Disabled':b('addon','Review'),'1.3 · Requires runtime 2.1'))+b('go:versions','Check compatibility')
pages.versions=()=>title('Dependencies','Version changes apply to future runs only.')+
 card('Managed runtime',row('Runtime version',opts('version',['2.1','2.0'],s.pin||'2.1')+b('pin','Pin'),s.pin?'Pinned to '+s.pin:'Recommended · 2.1')+
 row('Depth tools 1.3',s.pin==='2.0'?'Blocked · Requires 2.1':'Compatible')+
 s.queue.map(item=>row(esc(item.name),s.managed?'Awaiting file verification':'Requires managed setup')).join(''))+b('go:engines','Manage engines')
pages.monitor=()=>title('Resources','Sample device · Idle',b('go:engines','Engine profile'))+
 card('NVIDIA GPU',row('Video memory','3.2 / 12 GB')+'<progress value="3.2" max="12"></progress>'+row('Disk space','84 GB free'))+
 card('Local checks',row('Managed runtime',s.managed?'Ready':'Not installed')+row('External endpoint',s.external?'Reachable':'Unchecked')+row('Profile',s.profile||'Balanced'))
