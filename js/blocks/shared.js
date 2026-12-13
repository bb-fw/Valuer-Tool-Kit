import{el,button,field}from'../ui.js';
// Chip lists shared by every sheet type
export const CATS={windows:['Windows',['Aluminium Framed','Aluminium Grilles','Timber Framed']],
doors:['Doors',['Timber','Glass','Aluminium']],gates:['Gates',['Nil','Metal','Timber']],
floors:['Floors',['Homogeneous Tiles','Marble','Timber','Timber Decks','Mosaic Tiles','Vinyl']],
walls:['Internal walls',['Plaster and Paint','Wallpaper','Timber Panels','Homogeneous Tiles','Polished Homogeneous Tiles','Mosaic Tiles']],
ceiling:['Ceiling',['Plaster and Paint','False Ceiling','Downlights']],
fixtures:['Fixtures and fittings',['Split Unit Air-Conditioning System','Ceiling Fan','Cabinets','Shelves','Wardrobes','Bay Window Settee','TV Console','High- and Low-Level Kitchen Cabinets','Solid Worktop','Cooker Hob','Cooker Hood','Oven','Hot Water Supply','Vanity Tops with Undercounter Cabinets','Vanity Cabinets with Mirrors','Shower Screens','Intercom System']]};
export const ROOMS=['Living','Dining','Master Bedroom','Master Bathroom','Other Bedroom','Common Bathroom','Kitchen','Yard','Utility','Store','Toilet','Planter','Balcony'];
export function chips(cat,store,ctx){const box=el('div',{className:'row'});
const draw=()=>{const sel=store[cat]||[];
box.replaceChildren(...[...new Set([...CATS[cat][1],...ctx.custom(cat),...sel])].map(o=>{const b=button(o,()=>{const s=new Set(store[cat]||[]);s.has(o)?s.delete(o):s.add(o);store[cat]=[...s];b.setAttribute('aria-pressed',s.has(o));ctx.save()});
b.setAttribute('aria-pressed',sel.includes(o));return b}),
button('+ Add',async()=>{const v=(prompt('New item for '+CATS[cat][0])||'').trim();if(!v)return;await ctx.addCustom(cat,v);store[cat]=[...new Set([...(store[cat]||[]),v])];ctx.save();draw()}))};
draw();return el('div',{},el('h2',{},CATS[cat][0]),box)}
export const property=(d,save)=>[field('Address',d,'address',save),
field('Property type',d,'type',save,{options:['Condominium / Apartment','Executive Condominium','HDB','Landed','Commercial','Industrial']}),
field('Occupancy',d,'occupancy',save,{options:['Owner-Occupied','Tenanted','Vacant']}),
field('Condition',d,'condition',save,{options:['Excellent','Above Average','Average','Below Average','Poor']})];
