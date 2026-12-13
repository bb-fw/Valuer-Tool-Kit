export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export function el(tag,props={},...kids){const n=document.createElement(tag);n.append(...kids.flat().filter(k=>k!=null&&k!==false));
for(const[k,v]of Object.entries(props)){if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k in n)n[k]=v;else n.setAttribute(k,v)}return n}
export const button=(text,onclick,props={})=>el('button',{type:'button',onclick,...props},text);
export function field(label,obj,key,save,{type='text',options}={}){
const input=options?el('select',{},['',...options].map(o=>el('option',{value:o},o||'Select'))):type==='area'?el('textarea',{rows:3}):el('input',{type});
input.value=obj[key]||'';input.addEventListener('input',()=>{obj[key]=input.value;save()});
return el('label',{},label,input)}
