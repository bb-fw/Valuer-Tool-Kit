import*as db from'./db.js';import{el,button,uid}from'./ui.js';import{BLOCKS}from'./registry.js';
const app=document.getElementById('app');let current,editing=false,timer,options={id:'options',custom:{}};
const mount=(...kids)=>app.replaceChildren(...kids.filter(Boolean));
const g=(name,...types)=>({name,types});
const BUILTIN=[{id:'std',name:'Standard',groups:[g('Case','caseData'),g('Property 1','general')]},
{id:'room',name:'Per-room',groups:[g('Case','caseData'),g('Property 1','rooms')]},
{id:'multi',name:'5 properties',groups:[g('Case','caseData'),...[1,2,3,4,5].map(n=>g('Property '+n,'general'))]}];
const block=type=>({id:uid(),type,v:BLOCKS[type]?.version||1,collapsed:false,data:BLOCKS[type]?.defaults()||{}});
const flush=async()=>{if(!timer)return;clearTimeout(timer);timer=null;current.updated=Date.now();
try{await db.put('cases',current)}catch(e){alert('Could not save: '+e.message)}};
const save=()=>{clearTimeout(timer);timer=setTimeout(flush,400)};
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',flush);
const ctx={save,custom:c=>options.custom[c]||[],addCustom:(c,v)=>{(options.custom[c]||=[]).push(v);return db.put('meta',options)}};
const text=(obj,key,label,extra={})=>el('input',{value:obj[key],ariaLabel:label,placeholder:label,oninput:e=>{obj[key]=e.target.value;save()},...extra});

const theme=t=>{document.documentElement.dataset.theme=t;try{localStorage.setItem('vtk-theme',t)}catch{}};
try{theme(localStorage.getItem('vtk-theme')||'light')}catch{}
const header=(title,below)=>el('div',{className:'top'},el('div',{className:'app-header'},el('span',{className:'logo'},'VTK'),el('strong',{className:'grow'},title),button('◐',()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark'),{className:'hbtn',ariaLabel:'Toggle dark mode'})),below);

async function home(){const[cases,mine]=await Promise.all([db.all('cases'),db.all('presets')]);
const list=el('div'),search=el('input',{type:'search',placeholder:'Search cases',ariaLabel:'Search cases'});
const draw=()=>{const q=search.value.toLowerCase();const hit=cases.filter(c=>(c.title+' '+c.ref).toLowerCase().includes(q)).sort((a,b)=>b.updated-a.updated);
list.replaceChildren(...(hit.length?hit.map(c=>button([c.title||'Untitled case',el('br'),el('small',{},c.ref||'No ref')],()=>location.hash=c.id,{className:'proj-card'})):[el('p',{className:'dim'},cases.length?'No matching cases.':'No cases yet. Pick a preset above to start one.')]))};
search.oninput=draw;draw();
const create=async p=>{const c={id:uid(),title:'',ref:'',updated:Date.now(),groups:p.groups.map(x=>({id:uid(),name:x.name,blocks:x.types.map(block)}))};await db.put('cases',c);location.hash=c.id};
const file=el('input',{type:'file',accept:'.json',hidden:true,onchange:restore});
mount(header('Cases'),el('div',{className:'pgw'},el('div',{className:'sectlbl'},'New case'),
el('div',{className:'row'},[...BUILTIN,...mine].map(p=>button(p.name,()=>create(p),{className:'btn bp bsm'}))),
mine.length>0&&el('div',{className:'row'},mine.map(p=>button('Delete preset: '+p.name,async()=>{if(confirm('Delete '+p.name+'?')){await db.del('presets',p.id);home()}}))),
el('h2',{},'Cases'),search,list,el('h2',{},'Backup'),el('div',{className:'row'},button('Export data',backup),button('Import data',()=>file.click()),file)))}

async function backup(){const[cases,presets,meta]=await Promise.all(['cases','presets','meta'].map(db.all));
const url=URL.createObjectURL(new Blob([JSON.stringify({app:'VTK',version:1,cases,presets,meta})],{type:'application/json'}));
el('a',{href:url,download:'vtk-backup-'+new Date().toISOString().slice(0,10)+'.json'}).click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
async function restore(e){try{const d=JSON.parse(await e.target.files[0].text());
if(d.app!=='VTK'||!['cases','presets','meta'].every(s=>Array.isArray(d[s])))throw Error('This is not a VTK backup file.');
if(!confirm('Import '+d.cases.length+' cases? Matching cases will be overwritten.'))return;
for(const s of['cases','presets','meta'])for(const v of d[s])await db.put(s,v);await start()}catch(err){alert('Import failed: '+err.message)}}

function move(arr,i,by){const j=i+by;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];save();page()}
const tools=(arr,i,label)=>[button('↑',()=>move(arr,i,-1),{ariaLabel:'Move '+label+' up'}),button('↓',()=>move(arr,i,1),{ariaLabel:'Move '+label+' down'}),
button('Remove',()=>{if(confirm('Remove '+label+' and its data?')){arr.splice(i,1);save();page()}})];

function blockView(group,b,i){const def=BLOCKS[b.type],body=el('div',{hidden:b.collapsed});
if(def&&b.v<def.version){b.data=def.migrate(b.data,b.v);b.v=def.version;save()}
const sum=el('span',{className:'hint'}),chev=el('span',{className:'chev'},'▼');
const show=()=>{sum.textContent=b.collapsed&&def?def.summary(b.data):'';chev.classList.toggle('open',!b.collapsed)};
const head=el('button',{type:'button',className:'blockhdr',onclick:()=>{b.collapsed=!b.collapsed;body.hidden=b.collapsed;show();save()}},el('span',{className:'sectlbl grow'},def?.name||'Unsupported block (data kept)'),sum,chev);show();
def?.render(body,b.data,ctx);
return el('section',{},head,editing&&el('div',{className:'row'},tools(group.blocks,i,def?.name||'block')),body,el('div',{className:'divider'}))}

function page(){const y=scrollY,c=current;
const groups=c.groups.map((gr,gi)=>{const add=el('select',{ariaLabel:'Add block'},el('option',{value:''},'+ Add block'),Object.values(BLOCKS).map(d=>el('option',{value:d.type},d.name)));
add.onchange=()=>{gr.blocks.push(block(add.value));save();page()};
return el('section',{className:'group',id:'g'+gr.id},el('div',{className:'row'},el('div',{className:'grow'},text(gr,'name','Group name',{type:'text'})),editing&&tools(c.groups,gi,gr.name)),
gr.blocks.map((b,i)=>blockView(gr,b,i)),editing&&add)});
mount(header(c.title||'Case',el('nav',{className:'jump'},c.groups.map(gr=>button(gr.name||'Group',()=>document.getElementById('g'+gr.id).scrollIntoView())))),
el('div',{className:'pgw'},el('div',{className:'fg'},text(c,'title','Case title',{type:'text'})),el('div',{className:'fg'},text(c,'ref','Reference no.',{type:'text',inputMode:'numeric'})),
groups,editing&&el('div',{className:'row'},
button('+ Add property',()=>{const last=c.groups.at(-1),types=last&&last.blocks.map(b=>b.type).filter(t=>t!=='caseData');
c.groups.push({id:uid(),name:'Property '+(c.groups.filter(x=>x.name.startsWith('Property')).length+1),blocks:(types?.length?types:['general']).map(block)});save();page()}),
button('Save as preset',async()=>{const name=(prompt('Preset name')||'').trim();if(name)await db.put('presets',{id:uid(),name,groups:c.groups.map(x=>g(x.name,...x.blocks.map(b=>b.type)))})}),
button('Delete case',async()=>{if(confirm('Delete this case permanently?')){clearTimeout(timer);timer=null;await db.del('cases',c.id);location.hash=''}},{className:'btn brd bsm'}))),
el('div',{className:'bar'},button(editing?'Done editing':'Edit layout',()=>{editing=!editing;page()}),button('Close',()=>location.hash='',{className:'btn bp grow'})));
scrollTo(0,y)}

async function route(){document.querySelectorAll('.overlay').forEach(o=>o.remove());await flush();editing=false;const id=location.hash.slice(1);current=id&&await db.get('cases',id);scrollTo(0,0);current?page():await home()}
async function start(){options=await db.get('meta','options')||options;await route()}
addEventListener('hashchange',route);
start().catch(e=>app.textContent='Could not open storage: '+e.message);
navigator.serviceWorker?.register('sw.js');navigator.storage?.persist?.();
