const toggle=(arr,i)=>arr.includes(i)?arr.filter(k=>k!==i):arr.concat(i)
let queue=[],cursor=0
function review(){
 const i=queue[cursor]
 modal(photos[i],'<div class="review">'+photo(i)+'</div><div class="row bar">'+button('prev','‹')+(cursor+1)+' / '+queue.length+button('next','›')+'<span></span>'+[1,2,3,4,5].map(n=>button('rate:'+n,n<=state.stars[i]?'★':'☆')).join('')+'<span></span>'+button('flag:Reject','Reject · X','',state.flags[i]==='Reject'?'selected':'outline')+button('flag:Pick','Pick · P','',state.flags[i]==='Pick'?'selected':'outline')+'</div><div class="row"><small>← → Navigate　 0–5 Rate　 U Clear flag</small><span></span>'+button('fav',state.favorites.includes(i)?'Unfavorite':'Favorite','Bookmark')+'</div>',true)
}
function openReview(i){
 queue=[...(selection.length?selection:visible)]
 if(i!==undefined&&!queue.includes(+i))queue=[+i]
 if(!queue.length)return notify('No visible images')
 cursor=Math.max(0,queue.indexOf(+i));review()
}
function change(fn){fn(queue[cursor]);save();review()}
function bulkUpdate(fn){
 selection.forEach(fn);selection=[];save();panel.close();paint()
}
const row=(l,r)=>'<div class="row line">'+l+'<span></span>'+r+'</div>'
Object.assign(actions,{
 bulk:()=>$('#bulk').innerHTML=selection.length?'<div class="row floating">'+selection.length+' selected'+button('review','Review','Play')+button('collect',page==='collection'?'Remove':'Add to picks','Folder')+button('tag','Tag')+button('promote','Create asset','Box')+button('bin','Trash')+button('clear','×')+'</div>':'',
 clear:()=>{selection=[];paint()},
 collect:()=>bulkUpdate(i=>state.collection=page==='collection'?state.collection.filter(j=>j!==i):[...new Set([...state.collection,i])]),
 tag:()=>modal('Tag selection','<p>Enter comma-separated keywords to replace the sample tags.</p><div class="row"><input id="tags" placeholder="Summer, portrait">'+button('applyTags','Save','','primary')+'</div>'),
 applyTags:()=>bulkUpdate(i=>state.tags[i]=$('#tags').value.trim()),
 bin:()=>modal('Move to Trash?','<p>Only unreferenced sample items can be moved. Originals stay unchanged.</p>'+button('move','Move unreferenced items','','primary')),
 move:()=>{
  const allowed=selection.filter(i=>!state.collection.includes(i)&&!assets().some(a=>a.refs.includes(i)))
  const blocked=selection.length-allowed.length
  state.trash.push(...allowed);selection=[];panel.close();paint();save(allowed.length+' moved · '+blocked+' protected by references')
 },
 review:()=>openReview(),open:i=>{selection=[];openReview(i)},
 next:()=>{cursor=(cursor+1)%queue.length;review()},
 prev:()=>{cursor=(cursor+queue.length-1)%queue.length;review()},
 rate:n=>change(i=>state.stars[i]=+n),
 flag:v=>change(i=>state.flags[i]=v==='Clear'?'':v),
 fav:()=>change(i=>state.favorites=toggle(state.favorites,i)),
 history:()=>{
  shell('history',title('Generation history')+'<p>Local examples · Inspect a run without repeating it.</p><div class="card">'+groups.map((g,i)=>row(photo(g.ids[0])+ '<div>'+g.name+'<p>'+g.date+' · '+g.mode+' · '+g.ids.length+' outputs</p></div>',button('inspectRun:'+i,'Parameters','SlidersHorizontal','outline'))).join('')+row(icons.Clock3+' Background removal','<small>Failed · Provider unavailable · No output</small>')+'</div>')
 },
 inspectRun:k=>{
  const g=groups[k]
  modal(g.name,row('Model','Studio XL')+row('Seed',4827-k)+row('Prompt',k==='0'?'Mediterranean fragrance campaign':'A coastal stone arch at sunset')+row('Cost','Local · No API fee')+button('batchReview:'+k,'Review outputs','Images','primary'))
 },
 batchReview:k=>{queue=groups[k].ids.filter(i=>!state.trash.includes(i));cursor=0;if(queue.length)review();else panel.close()}
})
panel.onclose=()=>{if($('#gallery')){selection=selection.filter(i=>!state.trash.includes(i));paint()}}
document.addEventListener('keydown',e=>{
 if(!panel.open||!$('.review'))return
 const a={ArrowLeft:'prev',ArrowRight:'next',p:'Pick',x:'Reject',u:'Clear',f:'fav'}[e.key]
 if(/^[0-5]$/.test(e.key))actions.rate(e.key)
 else if(a){e.preventDefault();if(actions[a])actions[a]();else actions.flag(a)}
})
