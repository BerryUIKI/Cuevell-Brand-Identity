const baseAssets=[
 {name:'Sirocco',type:'Brand',refs:[0,7,4],v:2,desc:'Sun-warmed limestone, amber glass and marine blues. Keep the product silhouette and black cap intact.',variants:['Summer campaign','Studio edition']},
 {name:'Mia',type:'Character',refs:[1,5],v:3,desc:'Short dark bob, gold hoops and an ivory linen blouse. Keep the profile and hair length consistent.',variants:['Coastal linen','Warm studio']},
 {name:'No. 01',type:'Product',refs:[7,0],v:1,desc:'Square amber bottle with a black cylindrical cap.'},
 {name:'Villa Alba',type:'Scene',refs:[10,12],v:1,desc:'Travertine arches, a reflecting pool and an open ocean horizon.'},
 {name:'Caustics',type:'Style',refs:[2],v:1,desc:'Bright rippling light with teal shadows.'},
 {name:'Coastline',type:'General',refs:[3],v:1,desc:'Capri shoreline and a single white sail.'}]
const assets=()=>baseAssets.concat(state.created)
const types=['Brand','Character','Product','Scene','Style','General']
let assetIndex=0,assetFilter='All',tab='Overview'
function cards(){
 const a=assets()[assetIndex]
 $('#cards').innerHTML=assets().map((item,i)=>assetFilter!=='All'&&item.type!==assetFilter?'':'<button class="tile '+(i===assetIndex?'selected':'')+'" data-a="inspect:'+i+'">'+photo(item.refs[0])+'<div><h3>'+esc(item.name)+'</h3><small>'+item.type+' · v'+item.v+'</small></div></button>').join('')
 $('#inspector').innerHTML='<small>INSPECTOR</small>'+photo(a.refs[0])+'<h2>'+esc(a.name)+'</h2><p>'+a.type+' · v'+a.v+' · '+a.refs.length+' references</p><p>'+esc(a.desc)+'</p>'+button('detail:'+assetIndex,'Open workspace','ArrowUpRight','outline')+button('use:'+assetIndex,'Use asset','Plus','primary')
}
function library(){
 shell('assets',title('Assets',select('type',['All',...types],assetFilter)+button('addAsset','New asset','Plus','primary'))+'<div class="workspace"><div id="cards"></div><aside class="card" id="inspector"></aside></div>')
 $('#type').onchange=e=>{assetFilter=e.target.value;document.querySelector('#cards').replaceChildren();assetIndex=Math.max(0,assets().findIndex(a=>a.type===assetFilter));cards()}
 cards()
}
function detail(){
 const a=assets()[assetIndex],v=a.v
 const version=Array.from({length:v},(_,i)=>row('v'+(v-i),i?'Previous revision':'Current · Pinned on use')).join('')
 const content={
 Overview:'<h2>'+a.type+' identity</h2><p>'+esc(a.desc)+'</p>'+(a.type==='Brand'?'<h3>Campaign palette</h3><div class="row palette">'+['#133c55','#87bfcf','#eddcca','#b96421','#211b15'].map(c=>'<div style="background:'+c+'" title="'+c+'"></div>').join('')+'</div>':'')+'<h3>Recommended direction</h3><p>Natural light · Mediterranean editorial</p>',
 References:'<h2>Reference set</h2><p>'+a.refs.length+' images · Local library</p>',
 Variants:(a.variants||[]).map((t,i)=>row(t,button('ref:'+a.refs[i],'View','Image'))).join('')||'<p>No variants yet.</p>',
 Versions:version,Usage:state.last?.index===assetIndex?'<p>Prompt editor · v'+state.last.v+'</p>':'<p>No uses in this study yet.</p>'}
 shell('assets',title(esc(a.name),button('assets','All assets','ArrowLeft')+button('use:'+assetIndex,'Use asset','Plus','primary'))+
 '<div class="row controls">'+Object.keys(content).map(t=>button('tab:'+t,t,'',tab===t?'active':'')).join('')+'</div><div class="assetDetail">'+photo(a.refs[0])+'<div class="card"><small>'+a.type+'　/　v'+v+'</small>'+content[tab]+'<div class="refs">'+a.refs.map(i=>photo(i,'','ref:'+i)).join('')+'</div></div></div>')
}
Object.assign(actions,{
 assets:library,inspect:i=>{assetIndex=+i;cards()},
 detail:i=>{assetIndex=+i;tab='Overview';detail()},tab:t=>{tab=t;detail()},
 ref:i=>{queue=[+i];cursor=0;review()},
 addAsset:()=>{browse();notify('Select media, then choose Create asset')},
 promote:()=>modal('Create asset','<p>'+selection.length+' selected references · First image becomes the cover</p><div class="row"><input id="assetName" placeholder="Asset name">'+select('kind',types,'General')+'</div><textarea id="description" placeholder="Describe the identity or constraints…"></textarea>'+button('create','Create version 1','Check','primary')),
 create:()=>{
  const name=$('#assetName').value.trim()
  if(!name||assets().some(a=>a.name.toLowerCase()===name.toLowerCase()))return $('#assetName').focus()
  state.created.push({name,type:$('#kind').value,refs:[...selection],v:1,desc:$('#description').value})
  save();panel.close();assetFilter='All';assetIndex=assets().length-1;library()
 },
 use:i=>{
  const a=assets()[i]
  modal('Use @'+a.name+' · v'+a.v,'<p>Pin this revision in the prompt editor. Pick a reference set.</p>'+select('variant',['All references',...(a.variants||[])])+'<p>No model or dimensions will change.</p>'+button('bind','Insert reference','Plus','primary'))
  actions.bind=()=>{const n=$('#variant').selectedIndex;state.last={index:+i,v:a.v,label:a.name+(n?' / '+a.variants[n-1]:''),refs:n?[a.refs[n-1]]:a.refs};save();panel.close();actions.editor()}
 }
})
main.ondblclick=e=>{const el=e.target.closest('[data-a^="inspect:"]');if(el)actions.detail(el.dataset.a.split(':')[1])}
