const settingIndex={},defaults={}
function section(id,name,icon,group,body){
 settings[id]=[name,icon,group]
 pages[id]=()=>title(name)+body()
}
function pref(id,label,values=false,hint=''){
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
 $('main').style.zoom=parseInt(s.zoom||100)/100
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
act.quick=()=>modal('Quick settings',theme()+privacy()+alerts()+billingSummary()+b('go:general','All settings','primary'))
function indexSettings(){
 for(const id of Object.keys(settings)){
  const node=document.createElement('div')
  node.innerHTML=pages[id]()
  settingIndex[id]=node.textContent
 }
}
indexSettings()
document.addEventListener('change',event=>{
 const el=event.target,id=el.id
 if(!Object.hasOwn(defaults,id))return
 const value=el.type==='checkbox'?el.checked:el.value
 if(['privacy','native','telemetry','developer','labs','files','integration'].includes(id)){
  const previous=s[id]??defaults[id]
  if(el.type==='checkbox')el.checked=previous
  else el.value=previous
  act.accept=()=>update({[id]:value})
  return review('Review change',el.labels[0].textContent+' → '+value+' · Applies to this local profile.','accept')
 }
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
