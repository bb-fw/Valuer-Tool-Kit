import{el,button,field,openPicker,openNote}from'../ui.js';import{CATS,TEMPLATES,TYPES}from'../options.js';
export const template=d=>TEMPLATES[d.template]||TEMPLATES.Default;
export const tags=list=>el('div',{className:'sel-preview'},list?.length?list.map(n=>el('span',{className:'sel-tag'},n)):el('span',{className:'hint'},'None selected'));
export const menu=items=>el('details',{className:'menu'},el('summary',{className:'btn bs bsm',ariaLabel:'More'},'⋮'),el('div',{className:'cat-menu'},items.map(([label,fn,cls=''])=>el('div',{className:'cat-menu-item '+cls,onclick:fn},label))));
export const card=(title,actions,note,edit,list)=>el('div',{className:'flat-sec'},el('div',{className:'flat-hdr'},el('h4',{},title),actions),el('div',{className:'flat-body'},tags(list),note&&el('span',{className:'note-tag',onclick:edit},'📝 '+note)));
export function choose(title,base,store,key,ctx,redraw,custom){openPicker({title,items:[...new Set([...base,...ctx.custom(custom),...(store[key]||[])])],selected:new Set(store[key]||[]),
onPick:(o,on)=>{const s=new Set(store[key]||[]);on?s.add(o):s.delete(o);store[key]=[...s];ctx.save()},onAdd:v=>ctx.addCustom(custom,v),onDone:redraw})}
export const shift=(arr,i,by)=>{const j=i+by;if(j>=0&&j<arr.length)[arr[i],arr[j]]=[arr[j],arr[i]]};
// Category cards for a sheet or a single room. host keeps order and notes.
export function findings(sheet,host,store,ctx,redraw){const order=host.order||template(sheet).cats,notes=host.notes||={};
const change=fn=>{const o=[...order];fn(o);host.order=o;ctx.save();redraw()};
return[...order.map((c,i)=>{const edit=()=>openNote(c+' note',notes[c],v=>{notes[c]=v;ctx.save();redraw()});
return card(c,[button('Edit items',()=>choose(c,CATS[c]||[],store,c,ctx,redraw,c)),menu([['Move up',()=>change(o=>shift(o,i,-1))],['Move down',()=>change(o=>shift(o,i,1))],['Add / edit note',edit],['Remove',()=>confirm('Remove '+c+'?')&&change(o=>o.splice(i,1)),'danger']])],notes[c],edit,store[c])}),
button('+ Add category',()=>openPicker({title:'Add category',single:true,items:Object.keys(CATS).filter(c=>!order.includes(c)),onPick:c=>change(o=>o.push(c))}))]}
export function property(d,ctx,redraw){const s=ctx.save,hdb=(d.template||'').startsWith('HDB');
const t=field('Sheet template',d,'template',()=>{delete d.order;(d.list||[]).forEach(r=>delete r.order);s();redraw()},{options:Object.keys(TEMPLATES)});
return[t,field('Address',d,'address',s),field('Property type',d,'type',s,{options:TYPES}),
field('Occupancy',d,'occupancy',s,{options:['Owner-Occupied','Tenanted','Vacant']}),
field('Condition',d,'condition',s,{options:['New','Very Good','Good','Above Average','Average','Below Average','Fair','Poor','Under Construction']}),
...(hdb?[field('No. of storeys',d,'storeys',s,{type:'number'}),el('div',{className:'r2'},field('Recess area (m²)',d,'recess',s,{type:'number'}),field('Orientation',d,'orientation',s,{options:['North','North-East','East','South-East','South','South-West','West','North-West']})),el('div',{className:'r2'},field('MUP',d,'mup',s,{options:['Yes','No']}),field('SAI',d,'sai',s)),field('Location of unit',d,'unitLocation',s)]:[])]}
// Upgrades version 1 sheets
export const OLD={windows:'Windows',doors:'Doors',gates:'Gates',floors:'Floors',walls:'Internal Walls',ceiling:'Ceiling',fixtures:'Fixtures & Fittings'};
export const rename=f=>Object.fromEntries(Object.entries(f||{}).map(([k,v])=>[OLD[k]||k,v]));
