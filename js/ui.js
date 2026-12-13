export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export function el(tag,props={},...kids){const n=document.createElement(tag);n.append(...kids.flat().filter(k=>k!=null&&k!==false));
for(const[k,v]of Object.entries(props)){if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k in n)n[k]=v;else n.setAttribute(k,v)}return n}
export const button=(text,onclick,props={})=>el('button',{type:'button',onclick,className:'btn bs bsm',...props},text);
export function field(label,obj,key,save,{type='text',options}={}){
const input=options?el('select',{},[...new Set(['',...options,obj[key]||''])].map(o=>el('option',{value:o},o||'Select'))):type==='area'?el('textarea',{rows:3}):el('input',{type});
input.value=obj[key]||'';input.addEventListener('input',()=>{obj[key]=input.value;save()});
return el('div',{className:'fg'},el('label',{className:'fl'},label),input)}

function sheet(body,foot){const ov=el('div',{className:'overlay open'},el('div',{className:'sheet'},el('div',{className:'sheet-body'},body),foot));document.body.append(ov);return ov}
// Bottom-sheet list picker: search and Done sit within thumb reach
export function openPicker({title,items,selected=new Set(),single,onPick,onAdd,onDone}){
const list=el('div'),find=el('input',{type:'text',placeholder:'Search...',oninput:()=>draw()}),custom=el('input',{type:'text',placeholder:'Add custom...'});
const close=()=>{ov.remove();onDone?.()};
const pick=o=>{if(single){ov.remove();return onPick(o)}selected.has(o)?selected.delete(o):selected.add(o);onPick(o,selected.has(o));draw()};
const draw=()=>list.replaceChildren(...items.filter(o=>o.toLowerCase().includes(find.value.toLowerCase())).map(o=>el('div',{className:'picker-item'+(selected.has(o)?' selected':'')+(single?' single-sel':''),onclick:()=>pick(o)},el('span',{className:'picker-check'},selected.has(o)?'✓':''),o)));
const add=async()=>{const v=custom.value.trim();if(!v)return;custom.value='';if(!items.includes(v)){items.push(v);await onAdd?.(v)}selected.has(v)&&!single?draw():pick(v)};
const ov=sheet(list,el('div',{className:'sheet-footer',style:'display:block'},el('div',{className:'row'},el('div',{className:'grow'},custom),button('Add',add,{className:'btn bp bsm'})),el('div',{className:'row'},find),el('div',{className:'row'},el('strong',{className:'grow'},title),button('Done',close,{className:'btn bp bsm'}))));draw()}
export function openNote(title,text,onSave){const ta=el('textarea',{rows:5,value:text||''});
const ov=sheet([el('h3',{},title),ta],el('div',{className:'sheet-footer'},button('Cancel',()=>ov.remove()),button('Save note',()=>{ov.remove();onSave(ta.value.trim())},{className:'btn bp grow'})));ta.focus()}
