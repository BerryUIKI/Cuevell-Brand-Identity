const settingIndex={},defaults={}
function section(id,name,icon,group,body){
 settings[id]=[name,icon,group]
 pages[id]=()=>title(name)+body()
}
function pref(id,label,values=false,hint=''){
 if(Array.isArray(values))allOptions[id]=values
 defaults[id]=Array.isArray(values)?values[0]:values
 const value=s[id]??defaults[id]
 const control=Array.isArray(values)?opts(id,values,value):
  '<input type="checkbox" id="'+id+'" aria-label="'+esc(label)+'" '+(value?'checked':'')+'>'
 return row('<label for="'+id+'">'+label+'</label>',control,hint)
}
function applyPreferences(){
 const root=document.documentElement
 root.dataset.theme=s.theme.toLowerCase()
 root.dataset.density=s.density
 root.dataset.accent=s.accent
 root.classList.toggle('still',!!s.motion)
 root.classList.toggle('contrast',!!s.contrast)
 $(".wrap").style.zoom=parseInt(s.zoom||100)/100
}
const theme=()=>pref('theme','Theme',['System','Light','Dark'])
const privacy=()=>pref('privacy','Privacy mode',['Standard','Privacy First','Local Only'],'Local Only blocks cloud requests without changing billing.')
const alerts=()=>pref('alerts','In-app notifications',true)
section('general','General','Grid2X2','Preferences',()=>card('Startup',row('Start on','Home')+
 pref('restore','Restore previous tabs',false,'Load a workspace only when opened.')+pref('news','Show What’s New after updates',true))+
 card('Creation',billingSummary()+row('Default model',b('go:mine',models[s.model][0]))))
section('appearance','Appearance','Layers','',()=>card('Interface',theme()+pref('accent','Accent',['Cuevell blue','Graphite','Pine'])+pref('density','Density',['Default','Compact','Relaxed'])+pref('zoom','Content zoom',['100%','90%','110%','125%'],'Canvas scale stays independent.'))+
 card('Accessibility',pref('motion','Reduce motion')+pref('contrast','Increase contrast')))
const languages=['English','简体中文','繁體中文','日本語']
section('language','Language & region','Box','',()=>card('Language',pref('language','Interface',languages,'This study previews preferences in English.')+pref('response','AI responses',['Match input',...languages])+pref('prompt','Prompt language',['Keep original',...languages]))+card('Region',pref('dates','Date format',['System','YYYY-MM-DD','DD/MM/YYYY'])))
section('keys','Keyboard shortcuts','PanelsTopLeft','',()=>card('Shortcuts',pref('keys','Profile',['Desktop','Creative'])+row('Find a setting','Ctrl + ,')+row('Quick settings',s.keys==='Creative'?'Alt + Q':'Ctrl + Shift + ,')))
section('notifications','Notifications','CircleUserRound','',()=>card('Delivery',alerts()+pref('native','System notifications')+pref('privatePreview','Hide preview text',true))+card('Schedule',pref('quiet','Quiet hours',['Off','22:00 – 08:00','20:00 – 07:00'])))
act.quick=()=>{
 modal('Quick settings',theme()+privacy()+alerts()+billingSummary()+b('go:general','All settings','primary'))
 for(const input of dialog.querySelectorAll('input,select')){
  input.dataset.pref=input.id
  input.id='quick-'+input.id
  input.closest('.line').querySelector('label').htmlFor=input.id
 }
}
function indexSettings(){
 for(const id of Object.keys(settings)){
  const node=document.createElement('div')
  node.innerHTML=pages[id]()
  settingIndex[id]=node.textContent
 }
}
document.addEventListener('change',event=>{
 const el=event.target,id=el.dataset.pref||el.id
 if(!Object.hasOwn(defaults,id))return
 const value=el.type==='checkbox'?el.checked:el.value
 if(['privacy','native','telemetry','developer','labs','files','integration'].includes(id)){
  const previous=s[id]??defaults[id]
  if(el.type==='checkbox')el.checked=previous
  else el.value=previous
  act.accept=()=>update({[id]:value})
  return review('Review change',el.closest(".line").querySelector("label").textContent+' → '+value+' · Applies to this local profile.','accept')
 }
 const peer=$('main #'+id)
 if(peer&&peer!==el){if(peer.type==='checkbox')peer.checked=value;else peer.value=value}
 s[id]=value
 save()
 applyPreferences()
 if(id==='keys')render()
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.code==='Comma'&&!e.shiftKey){
  e.preventDefault();go('general');setTimeout(()=>$('#find')?.focus(),60)
 }else if(s.keys==='Creative'?e.altKey&&e.code==='KeyQ':e.ctrlKey&&e.shiftKey&&e.code==='Comma'){
  e.preventDefault();act.quick()
 }
})
const accountActions=[
 ['Sign out','Local projects remain accessible.'],
 ['Reset local preferences','Keep projects and account access.'],
 ['Remove Cuevell profile','Keep the unified identity and other services.'],
 ['Delete unified account','Affects all linked services.']
]
section('account','Account','CircleUserRound','Identity & data',()=>card('Studio · Local profile',row('Unified identity','Sample creator','Credentials stay isolated by profile.')+row('CowBot',b('go:providers',s.linked?'Linked':'Manage')))+card('Account actions',accountActions.map(([name,desc],i)=>row(name,b('account:'+i,'Review'),desc)).join('')))
section('privacy','Privacy & permissions','SlidersHorizontal','',()=>card('Data use',privacy()+pref('telemetry','Optional telemetry')+pref('integration','Library integration',false,'Read selected assets only.'))+
 card('Agent · Sirocco',pref('files','Read project files',false,'This project only. Export and spending require separate approval.')+row('Project memory',b('memory','Inspect'),'Visible only to this project.')))
section('backup','Backup & restore','History','',()=>card('Local snapshot',row('Interface preferences',b('backup','Create snapshot'),'Browser preview · Excludes credentials, permissions, authorizations and media.')+(s.snapshot?row('Saved snapshot',b('restorePrefs','Validate'),esc(s.snapshot.date)):'<p>No snapshot yet.</p>')))
section('updates','Updates','ArrowUp','System',()=>card('Stable channel',row('Desktop',b('upgrade','Review update'),s.upgraded?'1.1 · Restart pending':'1.0 · 1.1 available')+row('Managed engine',s.managed?s.pin||'2.1':'Not installed')+row('Catalog','2026.06')+(s.upgraded?b('rollback','Review rollback'):'')+'<p>Beta and Nightly are reserved.</p>'))
section('diagnostics','Diagnostics','Search','',()=>card('On this device',row('Local checks',b('checks','Run checks'),'No logs or workspace content leave this device.')+row('GPU and storage',b('go:monitor','Resources'))))
section('developer','Developer options & Labs','Box','',()=>card('Developer options',pref('developer','Developer mode',false,'Show local routing details.')+(s.developer?row('Current route',page):''))+card('Labs',pref('labs','Experimental features',false,'Independent of developer mode.')))
section('about','About','Sparkles','',()=>card('<img src="../../assets/mark-primary.svg" width="48" alt=""> Cuevell',row('Desktop 1.0 · Stable','Build 100 · Preview')+row('Release notes',b('news','What’s New'))+row('Open source',b('licenses','Licenses'))+row('Support','<a href="https://github.com/BerryUIKI/Cuevell/issues">GitHub Issues ↗</a>'))+'<a href="https://berryuiki.com/">Created by BerryUIKI</a>')
const portable=['theme','accent','density','zoom','motion','contrast','keys','dates','language','response','prompt']
Object.assign(act,{
 account:i=>review(accountActions[i][0],accountActions[i][1]+' Preview only. No account or data will change.','preview','Simulate'),
 preview:()=>update({},'Preview complete · No account changes'),
 memory:()=>modal('Sirocco memory',row('Visual direction','Warm limestone · Late afternoon')+row('Source','Approved brief · Sirocco only')),
 backup:()=>update({snapshot:{date:new Date().toLocaleString(),values:Object.fromEntries(portable.map(k=>[k,s[k]??defaults[k]]))}}),
 restorePrefs:()=>{
  const values=s.snapshot.values
  if(!values||!portable.every(k=>typeof defaults[k]==='boolean'?typeof values[k]==='boolean':allOptions[k]?.includes(values[k])))return modal('Invalid snapshot','Preferences unchanged.')
  review('Snapshot validated','Replace interface preferences only. Permissions and billing stay unchanged.','restoreNow','Restore')
 },
 restoreNow:()=>update(Object.fromEntries(portable.map(k=>[k,s.snapshot.values[k]]))),
 upgrade:()=>review('Desktop 1.1','Stage the sample update. Restart manually after saving your work.','stageUpdate','Stage update'),
 stageUpdate:()=>update({upgraded:true}),
 rollback:()=>review('Return to 1.0','Discard the staged version. Keep models and preferences.','discard'),
 discard:()=>update({upgraded:false}),
 checks:()=>modal('Local report',row('Runtime',s.managed?'Ready':'Optional · Not installed')+row('Billing route',blocked()?'Blocked':'Configured')+row('Network','No probe sent')),
 news:()=>modal('What’s New','<p>Review local packs, choose a billing source and adjust settings from any Models view.</p>'+b('close','Skip')),
 licenses:()=>modal('Licenses','<a href="../../LICENSE">Repository license ↗</a><p>Manrope, Geist and Geist Mono · SIL Open Font License</p>')
})
const allOptions={}
indexSettings()
