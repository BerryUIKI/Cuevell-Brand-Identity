const templates=[
 ['Campaign portrait','Prompt',1,'Describe a campaign using a pinned subject, location and light.'],
 ['Golden hour','Preset',10,'Studio XL · 1536 × 1024 · 30 steps · 4 images'],
 ['Product on stone','Workflow',0,'Input image → isolate bottle → compose → upscale'],
 ['Light variations','Custom Tool',2,'Choose a lighting reference and generate four variations.'],
 ['Architectural study','Canvas',9,'Three frames · cover, detail and setting'],
 ['Summer campaign','Work',4,'Brief → concepts → selection → final delivery']]
function templatesPage(){
 shell('templates',title('Templates',button('editor','Edit prompt','BookOpen','primary'))+'<div class="row controls" id="kinds"></div><div class="tiles section" id="library"></div>')
 function show(k){
  $('#kinds').innerHTML=['All',...templates.map(t=>t[1])].map((t,i)=>button('kind:'+i,t,'',i===k?'selected':'')).join('')
  $('#library').innerHTML=templates.map(([t,type,img],i)=>k&&k!==i+1?'':'<button class="tile" data-a="template:'+i+'">'+photo(img)+'<div><h3>'+t+'</h3><small>'+type+' · '+(!i&&state.prompt?'Local edit':'Example')+'</small></div></button>').join('')
 }
 actions.kind=k=>show(+k);show(0)
}
function editor(){
 const ref=state.last||{label:'Mia',v:3,refs:[1,5]}
 const draft=state.prompt||{text:'An editorial photograph of {{subject}} on {{location}}, in {{light}}. Natural linen, soft grain and deep marine blues.',location:'the Amalfi coast',light:'morning light'}
 shell('templates',title('Campaign portrait',button('templates','Templates','ArrowLeft')+button('saveText','Save prompt','Check','primary'))+
 '<div class="workspace"><div><div class="card"><div class="row"><h2>Prompt source</h2><span></span>'+button('mention','@ Asset','','outline')+button('snippet','/ Snippet','','outline')+'</div><textarea id="text" aria-label="Template text">'+esc(draft.text)+'</textarea>'+row('Subject',button('mention','@'+ref.label+' · v'+ref.v,'','selected'))+row('Location','<input id="place" aria-label="Location" value="'+esc(draft.location)+'">')+row('Lighting',select('light',['morning light','golden hour','blue hour'],draft.light))+'</div><div class="card"><h2>Resolved prompt</h2><p id="result"></p><small>Text preview only · No generation or parameter changes</small></div></div><aside class="card"><small>PINNED REFERENCES</small>'+ref.refs.map(i=>photo(i)).join('')+'<p>References stay pinned to the selected revision.</p></aside></div>')
 const read=()=>({text:$('#text').value,location:$('#place').value,light:$('#light').value})
 const refresh=()=>{
  const d=read()
  $('#result').textContent=d.text.replace(/\{\{(subject|location|light)\}\}/g,(_,k)=>k==='subject'?'@'+ref.label:d[k])
 }
 for(const k of ['#text','#place','#light'])$(k).oninput=refresh
 refresh()
 actions.saveText=()=>{state.prompt=read();save('Saved Campaign portrait')}
 actions.mention=()=>modal('Reference an asset',assets().map((a,i)=>button('mentionAsset:'+i,'@'+a.name+' · v'+a.v,'Box')).join(''))
 actions.mentionAsset=i=>{state.prompt=read();actions.use(i)}
 actions.snippet=()=>modal('Insert a snippet',['85mm lens, shallow depth of field','Soft shadows, warm highlights','Fine surface texture, subtle reflections'].map((t,i)=>{actions['insert'+i]=()=>{panel.close();$('#text').value+=' '+t+'.';refresh()};return button('insert'+i,t,'Plus')}).join(''))
 $('#text').onkeydown=e=>{if(['@','/'].includes(e.key)&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing&&e.target.selectionStart===e.target.value.length&&/(^|\s)$/.test(e.target.value)){e.preventDefault();e.key==='@'?actions.mention():actions.snippet()}}
}
Object.assign(actions,{templates:templatesPage,editor,
 template:k=>{const [name,type,img,desc]=templates[k];if(+k===0)return editor();modal(name,photo(img)+'<p>'+type+' · Preview only</p><p>'+desc+'</p>')},
 search:()=>{
  modal('Search library','<input id="query" aria-label="Search library" placeholder="Search images, tags, assets or commands"><div id="results"></div>')
  const list=()=>{
   const q=$('#query').value.trim().toLowerCase()
   const results=[...nav.filter(n=>n[0]).map(([a,t,i])=>[t,'Go to',a,i]),...assets().map((a,i)=>[a.name,a.type,'detail:'+i,'Box']),...templates.map(([t,k],i)=>[t,k,'template:'+i,'BookOpen']),...ids.filter(i=>!state.trash.includes(i)).map(i=>[photos[i],'Media','ref:'+i,'Image',state.tags[i]||''])]
   $('#results').innerHTML=results.filter(([t,k,,,tags])=>[t,k,tags].join(' ').toLowerCase().includes(q)).map(([t,k,a,i])=>button('find:'+a.replace(':','~'),t+' · '+k,i)).join('')||'<p>No matches</p>'
  }
  $('#query').oninput=list;$('#query').onkeydown=e=>{if(e.key==='Enter')$('#results button')?.click()};list();$('#query').focus()
 },
 find:key=>{const [a,i]=key.split('~');if(['ref','template'].includes(a)&&i!=='0')actions[a](i);else{panel.close();actions[a](i)}}
})
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!panel.open){e.preventDefault();actions.search()}})
