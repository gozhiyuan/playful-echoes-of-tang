import fs from 'fs';const R=new URL('../src/books/tang/', import.meta.url).pathname;const o={...(await import(R+'poems.js')).default};
for(const f of fs.readdirSync(R+'chapters').filter(f=>f.endsWith('.js'))){try{const c=(await import(R+'chapters/'+f)).default;Object.assign(o,c.add?.poems||{})}catch(e){console.log(f,e.message.slice(0,100))}}
fs.writeFileSync(process.argv[2] || 'poems.json',JSON.stringify(o));console.log(Object.entries(o).map(([k,p])=>k+':'+p.title+'/'+p.author).join(' '));
