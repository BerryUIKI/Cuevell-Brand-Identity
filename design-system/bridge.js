// A standalone study keeps its own navigation and preferences.
;(()=>{
 const id=new URLSearchParams(location.search).get('workspace')
 if(!id||parent===window)return
 const desktop=id==='models'||id==='settings'
 const send=data=>parent.postMessage({cuevell:true,...data},'*')
 const link=document.createElement('link')
 link.rel='stylesheet'
 link.href='../embedded.css'
 document.head.append(link)
 function syncTheme(value){
  if(!['system','light','dark'].includes(value))return
  document.documentElement.dataset.theme=value
  if(desktop){
   s.theme=value[0].toUpperCase()+value.slice(1)
   document.querySelectorAll('#theme,#quick-theme').forEach(input=>input.value=s.theme)
  }
 }
 addEventListener('message',event=>{
  if(event.source!==parent||!event.data?.cuevell)return
  const {theme,section}=event.data
  syncTheme(theme)
  if(id==='library'&&['media','assets','templates'].includes(section))actions[section]()
  if(desktop&&Object.hasOwn(pages,section))go(section)
 })
 document.addEventListener('click',event=>{
  const el=event.target.closest('button,a')
  if(!el)return
  let open,section
  if(el.matches('a[href^="../"]'))open=el.getAttribute('href').split('/')[1]
  if(id==='home'){
   const action=el.dataset.do
   if(['Chat','Canvas','Native','Work'].includes(action))open=action.toLowerCase()
   if(['Media','Assets','Templates'].includes(action)){open='library';section=action.toLowerCase()}
   if(el.matches('nav [data-do=settings]'))open='settings'
  }
  if(desktop){
   section=el.hash?.slice(1)||el.dataset.a?.split('go:')[1]
   if(Object.hasOwn(settings,section)&&id==='models')open='settings'
   if(Object.hasOwn(pages,section)&&!Object.hasOwn(settings,section)&&id==='settings')open='models'
  }
  if(!open)return
  event.preventDefault()
  event.stopImmediatePropagation()
  document.querySelector('dialog[open]')?.close()
  send({open,section})
 },true)
 if(desktop){
  document.addEventListener('change',event=>{
   if(event.target.matches('#theme,#quick-theme'))send({theme:s.theme.toLowerCase()})
  })
  addEventListener('storage',event=>{
   if(event.key===key&&event.newValue){
    const theme=s.theme
    Object.assign(s,JSON.parse(event.newValue),{theme})
    render()
   }
  })
 }
 send({ready:true})
})()
