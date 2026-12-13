import{el,button,field,uid,openNote,openPicker}from'../ui.js';import{LEVELS}from'../options.js';import{template,property,rename,findings,card,menu,choose,shift}from'./shared.js';
const level=(name='Accommodation',rooms=[])=>({id:uid(),name,rooms,notes:''});
const head=t=>el('div',{className:'sectlbl'},t);
export default{type:'general',name:'General inspection sheet',version:2,
defaults:()=>({template:'Default',cats:{},notes:{},levels:[level()],remarks:''}),
migrate:d=>({...d,template:'Default',cats:rename(d.findings),notes:{},levels:[level('Accommodation',Object.entries(d.rooms||{}).filter(([,n])=>n).map(([r,n])=>n>1?r+' x '+n:r))]}),
summary:d=>[d.address,d.condition].filter(Boolean).join(', '),
render(box,d,ctx){const draw=()=>{const done=()=>{ctx.save();draw()};
box.replaceChildren(head('Property information'),...property(d,ctx,draw),el('div',{className:'divider'}),
head('Inspection findings'),...findings(d,d,d.cats,ctx,draw),el('div',{className:'divider'}),
head('Accommodations'),...d.levels.map((l,i)=>{const edit=()=>openNote(l.name+' note',l.notes,v=>{l.notes=v;done()});
return card(l.name,[button('Edit rooms',()=>choose('Rooms',template(d).rooms,l,'rooms',ctx,draw,'rooms:'+d.template)),menu([['Move up',()=>{shift(d.levels,i,-1);done()}],['Move down',()=>{shift(d.levels,i,1);done()}],['Add / edit note',edit],['Remove level',()=>{if(confirm('Remove '+l.name+'?')){d.levels.splice(i,1);done()}},'danger']])],l.notes,edit,l.rooms)}),
button('+ Add level',()=>openPicker({title:'Add level',single:true,items:[...new Set([...LEVELS,...ctx.custom('levels')])],onAdd:v=>ctx.addCustom('levels',v),onPick:n=>{d.levels.push(level(n));done()}})),
el('div',{className:'divider'}),field('General remarks',d,'remarks',ctx.save,{type:'area'}))};draw()}};
