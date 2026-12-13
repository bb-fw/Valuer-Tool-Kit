const open=new Promise((ok,no)=>{const r=indexedDB.open('vtk',1);
r.onupgradeneeded=()=>['cases','presets','meta'].forEach(s=>r.result.createObjectStore(s,{keyPath:'id'}));
r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function run(store,mode,fn){const db=await open;return new Promise((ok,no)=>{const t=db.transaction(store,mode),r=fn(t.objectStore(store));
t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}
export const all=s=>run(s,'readonly',o=>o.getAll());
export const get=(s,id)=>run(s,'readonly',o=>o.get(id));
export const put=(s,v)=>run(s,'readwrite',o=>o.put(v));
export const del=(s,id)=>run(s,'readwrite',o=>o.delete(id));
