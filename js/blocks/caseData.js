import{field}from'../ui.js';
export default{type:'caseData',name:'Case data',version:1,defaults:()=>({valuer:''}),
summary:d=>[d.client,d.date&&d.date.replace('T',' ')].filter(Boolean).join(', '),
render(box,d,{save}){box.append(field('Client',d,'client',save),field('Inspection date and time',d,'date',save,{type:'datetime-local'}),
field('Valuer-in-charge',d,'valuer',save),field('Notes',d,'notes',save,{type:'area'}))}};
