import{el,button,field}from'../ui.js';import{CATS,ROOMS,chips,property}from'./shared.js';
export default{type:'general',name:'General inspection sheet',version:1,defaults:()=>({findings:{},rooms:{},remarks:''}),
summary:d=>[d.address,d.condition].filter(Boolean).join(', '),
render(box,d,ctx){const acc=ROOMS.map(r=>{const n=el('strong',{},String(d.rooms[r]||0));
const step=x=>{d.rooms[r]=Math.max(0,(d.rooms[r]||0)+x);n.textContent=d.rooms[r];ctx.save()};
return el('div',{className:'row'},el('span',{className:'grow'},r),button('−',()=>step(-1),{className:'step',ariaLabel:'Remove '+r}),n,button('+',()=>step(1),{className:'step',ariaLabel:'Add '+r}))});
const remarks=field('General remarks',d,'remarks',ctx.save,{type:'area'});
const quick=['Toilet removed',"1 bdrm amal'd into living"].map(t=>button(t,()=>{d.remarks=[d.remarks,t].filter(Boolean).join(', ');remarks.querySelector('textarea').value=d.remarks;ctx.save()}));
box.append(...property(d,ctx.save),...Object.keys(CATS).map(c=>chips(c,d.findings,ctx)),el('h2',{},'Accommodation'),...acc,remarks,el('div',{className:'row'},quick))}};
