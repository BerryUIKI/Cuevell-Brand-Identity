s.payer ??= 'Cuevell Credits'
const sources=['Cuevell Credits','CowBot','Provider key']
const blocked=()=>s.privacy==='Local Only'||(s.payer==='CowBot'&&!s.linked)||(s.payer==='Provider key'&&!s.byok)
const billingSummary=()=>row('Billing source',b('go:providers',s.payer),blocked()?'Cloud requests blocked · No fallback':'No automatic switching')
pages.providers=()=>title('Providers','Choose who handles the next cloud request.',b('go:credits','Usage'))+
 card('Connections',row('Cuevell Cloud','Available','Shared gateway · Cuevell Credits')+
 row('API.COWBOT',b('link',s.linked?'Unlink':'Link account'),s.linked?'Linked · Separate balance':'Recommended · Requires explicit linking')+
 row('Direct provider',b('key',s.byok?'Remove key':'Set up BYOK'),'Independent billing · No CowBot account required'))+
 card('Billing source',billingSummary()+sources.map((name,i)=>row(name,s.payer===name?'Selected':b('payer:'+i,'Choose'))).join(''))
pages.credits=()=>title('Credits & usage','This month · Sample balances',b('go:providers','Providers'))+
 '<div class="tiles">'+[['Available','12,480'],['Reserved','120'],['Settled','400']].map(([label,n])=>card(label,'<h1>'+n+'</h1>Cuevell Credits')).join('')+'</div>'+
 card('Monthly spending limit',row('Cuevell Credits',b('limit','Edit limit'),'520 settled or reserved / '+(s.limit||2000))+
 '<progress value="520" max="'+(s.limit||2000)+'"></progress><p>New reservations above the limit are blocked. Agent still requires separate budget and action approval.</p>')+
 card('Activity',row('Portrait batch','120 reserved','Awaiting settlement')+row('Product studies','400 settled','10 images'))+
 card('Other accounts',row('CowBot',s.linked?'$18.20 available':'Unlinked','Independent ledger · No credit transfers')+row('Direct provider','Billed externally'))
Object.assign(act,{
 link:()=>review(s.linked?'Unlink CowBot':'Link CowBot','Use the shared identity for account access. Billing selection stays unchanged.','toggleLink'),
 toggleLink:()=>update({linked:!s.linked}),
 key:()=>review(s.byok?'Remove sample key':'Use a sample key','Preview the OS credential store with a fictional key. No secrets are collected.','toggleKey'),
 toggleKey:()=>update({byok:!s.byok}),
 payer:i=>{
  if(i==='1'&&!s.linked||i==='2'&&!s.byok)return modal('Connection required','<p>Connect '+sources[i]+' first. Your billing source is unchanged.</p>')
  review('Change billing source','Future cloud requests will use '+sources[i]+'. Existing reservations stay with their original payer.','choose:'+i)
 },
 choose:i=>update({payer:sources[i]}),
 limit:()=>review('Monthly limit','Include existing reservations.<br>'+opts('cap',['520','1000','2000','5000'],String(s.limit||2000))+' Credits','cap','Save limit'),
 cap:()=>update({limit:+$('#cap').value})
})
