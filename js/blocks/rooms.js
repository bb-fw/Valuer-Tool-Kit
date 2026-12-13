import{el,button,field,uid,openPicker,openNote}from'../ui.js';import{template,property,rename,findings,menu,shift}from'./shared.js';
export default{type:'rooms',name:'Per-room inspection sheet',version:2,defaults:()=>({template:'Default',list:[]}),
migrate:d=>({...d,template:'Default',list:d.list.map(r=>({...r,cats:rename(r.findings)}))}),
summary:d=>[d.address,d.list.length+' rooms'].filter(Boolean).join(', '),
render(box,d,ctx){const open=new Set();
const draw=()=>{const done=()=>{ctx.save();draw()};
const unit=(r,i)=>{const vals=Object.entries(r.cats).filter(([,v])=>v.length),remarks=()=>openNote(r.name+' remarks',r.remarks,v=>{r.remarks=v;done()});
const toggle=()=>{open.has(r.id)?open.delete(r.id):open.add(r.id);draw()};
return el('div',{className:'unit-card'},el('div',{className:'unit-hdr'},el('h4',{onclick:toggle},r.name,' ',el('span',{className:'hint'},vals.reduce((n,[,v])=>n+v.length,0)+' items '+(open.has(r.id)?'▲':'▼'))),
menu([['Move up',()=>{shift(d.list,i,-1);done()}],['Move down',()=>{shift(d.list,i,1);done()}],['Add / edit remarks',remarks],['Remove room',()=>{if(confirm('Remove '+r.name+'?')){d.list.splice(i,1);done()}},'danger']])),
(vals.length||r.remarks)&&el('div',{className:'unit-preview'},vals.map(([c,v])=>el('div',{},el('b',{},c+': '),v.join(', '))),r.remarks&&el('div',{},el('b',{},'Remarks: '),r.remarks)),
open.has(r.id)&&el('div',{className:'unit-body open'},findings(d,r,r.cats,ctx,draw)))};
box.replaceChildren(el('div',{className:'sectlbl'},'Property information'),...property(d,ctx,draw),el('div',{className:'divider'}),
el('div',{className:'sectlbl'},'Findings per unit / room'),...d.list.map(unit),
button('+ Add unit / room',()=>openPicker({title:'Add unit / room',single:true,items:[...new Set([...template(d).rooms,...ctx.custom('rooms:'+d.template)])],onAdd:v=>ctx.addCustom('rooms:'+d.template,v),onPick:name=>{const r={id:uid(),name,cats:{},remarks:''};d.list.push(r);open.add(r.id);done()}})))};draw()}};
