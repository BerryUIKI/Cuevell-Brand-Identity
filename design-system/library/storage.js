function storagePage(){
 const segments=[['Managed media',52,'#416ceb'],['Models',24,'#84aeed'],['Workflow cache',8,'#6e9a8e'],['Previews',2,'#ddb373']]
 shell('storage',title('Storage')+'<p>Illustrative disk usage · No access to your drives</p><div class="split"><div class="card"><h2>Creative library</h2>'+row('<h3>86 GB</h3>','of 128 GB · Example')+'<div class="meter">'+segments.map(([,size,c])=>'<div style="background:'+c+';width:'+size/128*100+'%"></div>').join('')+'</div>'+segments.map(([t,n,c])=>row('<i style="background:'+c+'"></i>'+t,n+' GB')).join('')+'<p>Linked originals stay at their source. Shared files count once.</p></div><div><div class="card"><h3>Trash</h3>'+row(state.trash.length+' items',button('trash','Review','ChevronRight'))+select('days',['30 days','60 days','Manual cleanup'],state.days)+'<p>Preview policy only. Nothing expires here.</p></div><div class="card"><h3>Omera</h3><p>'+(state.connected?'Linked · Sample collection':'Disconnected')+'</p>'+button('omera','Manage connection','ArrowUpRight','outline')+'</div></div></div>')
 $('#days').onchange=e=>{state.days=e.target.value;save()}
}
function trash(){
 shell('trash',title('Trash',button('storage','Retention settings','Settings'))+'<p>Restore removed placements in the sample library. External originals stay untouched.</p>'+(state.trash.length?'<div class="card">'+state.trash.map(i=>row(photo(i)+photos[i],button('restore:'+i,'Restore','History','outline'))).join('')+'</div>':'<div class="empty">Trash is empty</div>'))
}
function omera(){
 shell('omera',title('Omera',state.connected?button('disconnect','Disconnect','','outline'):'')+'<p>Connection preview · Sample content only</p><div class="card"><div class="row"><h2>Coastal archive</h2><span></span><div class="blue">'+(state.connected?'Shared selection · Read only':'Disconnected')+'</div></div><p>Only explicitly selected references are visible. No background scan, database sharing or automatic upload.</p>'+
 (state.connected?'<div class="tiles">'+[3,6,8].map(i=>'<button class="tile" data-a="remote:'+i+'">'+photo(i)+'<div>'+photos[i]+'<br><small>Linked preview</small></div></button>').join('')+'</div>':button('connect','Preview connection','Plus','primary'))+'</div>')
}
Object.assign(actions,{
 storage:storagePage,trash,omera,restore:i=>{state.trash=state.trash.filter(n=>n!==+i);save('Restored to All media');trash()},
 connect:()=>modal('Share an Omera selection?','<p>Preview access to 3 images in Coastal archive. Only the sample selection is shared. No permission to delete originals.</p>'+button('allow','Allow preview','Check','primary')),
 allow:()=>{state.connected=true;panel.close();save();omera()},
 disconnect:()=>{state.connected=false;save('Disconnected · Source unchanged');omera()},
 remote:i=>modal(photos[i],photo(+i)+row('Source','Omera · Read only')+row('Target',select('target',['Native','Chat','Canvas','Agent']))+'<p>Preview only · No external app or model will run.</p>'+button('handoff','Preview handoff','ArrowUpRight','primary')),
 handoff:()=>modal('Handoff preview','<p>'+$('#target').value+' would receive one image reference. No prompt, seed or supported model metadata is available. No file copied.</p>'),
 import:()=>modal('Import preview','<p>Compare handling options before importing. This study never opens your file system.</p>'+select('method',['Link in place','Managed copy','Temporary input'],state.method)+'<p>Links depend on the original file. A copy uses library storage. Temporary input is excluded from the permanent gallery.</p>'+button('remember','Save preference','','primary')),
 remember:()=>{state.method=$('#method').value;panel.close();save('Import preference · '+state.method)}
})
