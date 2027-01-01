// Create a local file:// copy of the static site after running publish.cjs.
const fs=require('node:fs'),path=require('node:path');
const src=path.join(__dirname,'docs'),out=path.resolve(process.argv[2]||path.join(__dirname,'..','Companion Preview'));
const read=name=>fs.readFileSync(path.join(src,name),'utf8');
if(path.resolve(out)===path.resolve(src))throw Error('Use a separate folder');
fs.mkdirSync(out,{recursive:true});
for(const f of ['media','style.css','gear.js','icons.js','planner.js','planner.html'])fs.cpSync(path.join(src,f),path.join(out,f),{recursive:true});
const app=read('app.js').replace("let r=await fetch('./catalog.json',{cache:'no-store'});if(!r.ok)throw Error('Catalog unavailable');return r.json()",()=> 'return '+read('catalog.json').trim())
.replace("new Worker('./stats-worker.js')",()=> 'new Worker(URL.createObjectURL(new Blob(['+JSON.stringify(read('stats-worker.js'))+'],{type:"text/javascript"})))');
fs.writeFileSync(path.join(out,'app.js'),app);
fs.writeFileSync(path.join(out,'index.html'),read('index.html').replace('<script src="app.js">','<script>if(!location.hash)location.hash="wiki/items";</script><script src="app.js">'));
