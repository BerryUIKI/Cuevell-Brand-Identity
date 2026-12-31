const presets=[],favorites=new Set([0])
const templates=['Long shadows at golden hour, warm stone and amber reflections.','Blue hour, cool shadows and a thin line of light on the horizon.','Diffuse morning mist, pale plaster and soft ocean reflections.']
let pending=null
function selectModel(i,nextMode=mode){
  if(!models[i].modes.includes(nextMode))return
  const change=()=>{
    mode=nextMode;model=i;controls()
    $('#status').textContent='Settings retained · Only visible controls apply'
  }
  if(model!==i){
    modal('Switch model?', '<p>'+models[i].name+' · '+models[i].type+'</p><p>Keep the exact prompt and dimensions. Unsupported controls are stored but excluded from this run.</p>'+button('accept','Switch to '+models[i].name,'Check')+button('close','Cancel'))
    actions.accept=change
  }else change()
}
function picker(nextMode=mode){
  modal('Select model','<input id="query" placeholder="Search models" aria-label="Search models"><div class="seg" id="types">'+['All','Local','Cloud','Favorites'].map(s=>'<button>'+s+'</button>').join('')+'</div><div id="choices"></div><small>Illustrative catalog · No live provider connection</small>')
  let filter=0
  const list=()=>{
    mark('types',filter)
    $('#choices').innerHTML=models.map((m,i)=>{
      if(!m.name.toLowerCase().includes($('#query').value.toLowerCase())||![true,i<2,i>=2,favorites.has(i)][filter])return ''
      const ok=m.modes.includes(nextMode)
      return '<div class="row choice"><button data-c="select:'+i+'" '+(ok?'':'disabled')+'><div><strong>'+m.name+' · '+m.type+'</strong><br><span>'+m.modes.map(k=>modes[k]).join(' / ')+'<br>'+(ok?(i<2?'Local · no API fee':'Cloud · $0.06 / image'):'Unavailable for '+modes[nextMode])+'</span></div></button><button class="star" aria-label="Favorite '+m.name+'" aria-pressed="'+favorites.has(i)+'">'+(favorites.has(i)?'★':'☆')+'</button></div>'
    }).join('')||'<p>No matching models</p>'
    all('.star').forEach(b=>b.onclick=()=>{
      const i=+b.previousElementSibling.dataset.c.split(':')[1]
      if(favorites.has(i))favorites.delete(i);else favorites.add(i)
      list()
    })
  }
  actions.select=i=>selectModel(+i,nextMode)
  group('types',i=>{filter=i;list()});$('#query').oninput=list;list()
}
group('modes',i=>models[model].modes.includes(i)?selectModel(model,i):picker(i))
function refPicker(file){
  pending=file||{name:names[selected()],img:selected()}
  modal('Image purpose','<p>'+esc(pending.name)+'</p>'+['Reference','Input','Mask','Style'].map((n,i)=>button('role:'+i,n,'Images')).join('')+button('upload','Choose a local file…','Upload')+button('clear','Remove image','X'))
}
const file=document.createElement('input')
file.type='file';file.accept='image/*'
file.onchange=()=>{if(file.files[0])refPicker({name:file.files[0].name});file.value=''}
document.ondragover=e=>e.preventDefault()
document.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f?.type.startsWith('image/'))refPicker({name:f.name})}
function editor(){
  modal('Prompt editor','<textarea id="draft" rows="10" aria-label="Expanded prompt"></textarea>'+button('applyText','Apply exact text','Check')+button('close','Discard edits','X'))
  $('#draft').value=$('#prompt').value;$('#draft').focus()
}
function saveText(s){
  $('#prompt').value=s
}
Object.assign(actions,{
  models:()=>picker(),expand:editor,applyText:()=>saveText($('#draft').value),
  templates:()=>modal('Prompts',templates.map((s,i)=>button('text:'+i,s,'BookOpen')).join('')+'<h3>Recent</h3>'+[...new Set(batches.map(b=>b.prompt))].map(s=>button('text:'+(templates.length+batches.findIndex(b=>b.prompt===s)),s,'History')).join('')),
  text:id=>{editor();$('#draft').value=templates[id]??batches[id-templates.length].prompt},
  preset:()=>modal('Session presets',button('save','Save current settings','Plus')+presets.map((s,i)=>button('load:'+i,'Preset '+(i+1)+' · '+models[s.model].name+' · '+s.w+' × '+s.h,'Bookmark')).join('')),
  save:()=>{presets.push(snapshot());$('#status').textContent='Saved preset '+presets.length},
  load:id=>apply(presets[id]),
  ref:()=>refPicker(),use:()=>refPicker(),upload:()=>file.click(),
  clear:()=>{reference=null;controls()},
  role:i=>{reference={...pending,role:['Reference','Input','Mask','Style'][i]};controls()},
  experiment:()=>modal('Experiment · Planned','<p>Compare a matrix of models and steps with a fixed prompt, seed and resolution.</p><p>3 models × 3 step counts = 9 outputs. This feature is reserved for a later release.</p>'),
})
