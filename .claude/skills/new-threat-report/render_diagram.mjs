import fs from 'fs'; import vm from 'vm';
const [,, editor, jsonPath, outPath] = process.argv;
const html = fs.readFileSync(editor,'utf8');
const m = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
let code = m.map(x=>x[1]).join('\n'); code = code.replace('window.__labdiagram=', 'window.__bs=function(s){S=s;if(!S.theme)S.theme="light";return buildSvg();};window.__labdiagram=');
function stub(){ const f=function(){}; return new Proxy(f,{get:(t,k)=> k===Symbol.toPrimitive? ()=>'' : k==='length'?0 : k==='style'||k==='dataset'||k==='classList'||k==='children'? stub(): stub(), apply:()=>stub(), construct:()=>stub(), set:()=>true}); }
const doc = stub();
const ctx = { location:{hash:'',search:'',href:'',protocol:'file:'}, document: doc, window: {matchMedia:()=>({matches:false,addEventListener(){}}), addEventListener(){}, location:{hash:'',search:''}}, localStorage:{getItem:()=>null,setItem(){},removeItem(){}}, navigator:{userAgent:'',platform:'',language:'en'}, console, setTimeout, clearTimeout, URL:{createObjectURL(){return ''}}, Blob:function(){}, FileReader:function(){}, requestAnimationFrame(){}, getComputedStyle:()=>({}) };
ctx.window.document=doc; vm.createContext(ctx);
try { vm.runInContext(code, ctx); } catch(e){ console.error('load err', e.stack.split('\n').slice(0,4).join(' / ')); }
const st = JSON.parse(fs.readFileSync(jsonPath,'utf8'));
const svg = ctx.window.__bs(st);
fs.writeFileSync(outPath, svg); console.log('wrote', outPath, svg.length);
