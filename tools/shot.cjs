// node tools/shot.cjs url out.png --w 1280 --h 720 --wait 1500 --eval "js" --ready "window.__ready" --mobile
const {chromium}=require('playwright');const a=process.argv.slice(2);const o={w:1280,h:720,wait:1200};const pos=[];
for(let i=0;i<a.length;i++){if(a[i].startsWith('--')){const k=a[i].slice(2);if(k==='mobile')o.mobile=1;else o[k]=a[++i]}else pos.push(a[i])}
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
try{const c=await b.newContext({viewport:{width:+o.w,height:+o.h},deviceScaleFactor:+(o.dpr||1),...(o.mobile?{hasTouch:true,isMobile:true}:{})});const p=await c.newPage();
p.on('console',m=>{if(['error','warning','log'].includes(m.type())&&!/GL Driver|GPU stall/.test(m.text()))console.log('['+m.type()+']',m.text().slice(0,400))});p.on('pageerror',e=>console.log('[pageerror]',e.stack.slice(0,600)));
await p.goto(pos[0]);await p.waitForFunction(o.ready||'window.__ready',null,{timeout:40000}).catch(()=>console.log('ready timeout'));
if(o.eval){const r=await p.evaluate(o.eval);if(r!==undefined)console.log('eval:',JSON.stringify(r).slice(0,3000))}
await p.waitForTimeout(+o.wait);await p.screenshot({path:pos[1]||'/tmp/shot.png',timeout:60000});}finally{await b.close()}})().catch(e=>{console.error(e.message);process.exit(1)});
