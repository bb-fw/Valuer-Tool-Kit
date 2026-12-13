import{el,button,field,uid}from'../ui.js';import{CATS,ROOMS,chips,property}from'./shared.js';
const KEYS=['floors','walls','ceiling','windows','doors','fixtures'];
export default{type:'rooms',name:'Per-room inspection sheet',version:1,defaults:()=>({list:[]}),
summary:d=>[d.address,d.list.length+' rooms'].filter(Boolean).join(', '),
render(box,d,ctx){const list=el('div'),roll=el('div');let openId;
const rollup=()=>{roll.replaceChildren(...KEYS.map(k=>{const v=[...new Set(d.list.flatMap(r=>r.findings[k]||[]))];return v.length&&el('p',{},el('strong',{},CATS[k][0]+': '),v.join(', '))}).filter(Boolean),
el('p',{},el('strong',{},'Accommodation: '),d.list.map(r=>r.name).join(', ')))};
const draw=()=>list.replaceChildren(...d.list.map(r=>{const det=el('details',{open:r.id===openId},el('summary',{className:'head'},r.name),
field('Room name',r,'name',ctx.save),...KEYS.map(k=>chips(k,r.findings,ctx)),field('Remarks',r,'remarks',ctx.save,{type:'area'}),
button('Remove room',()=>{if(confirm('Remove '+r.name+'?')){d.list=d.list.filter(x=>x!==r);ctx.save();draw()}}));return det}));
const add=el('select',{ariaLabel:'Add a room'},el('option',{value:''},'Add a room'),ROOMS.map(r=>el('option',{value:r},r)));
add.addEventListener('change',()=>{const r={id:uid(),name:add.value,findings:{},remarks:''};d.list.push(r);openId=r.id;add.value='';ctx.save();draw()});
const all=el('details',{},el('summary',{className:'head'},'Combined summary'),roll);all.addEventListener('toggle',rollup);
draw();box.append(...property(d,ctx.save),list,add,all)}};
