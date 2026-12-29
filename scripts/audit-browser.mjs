import fs from 'node:fs';
const site = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4175/';
const debug = process.env.CHROME_DEBUG_URL || 'http://127.0.0.1:9224';
(async()=>{
const t=await (await fetch(debug+'/json/new?about:blank',{method:'PUT'})).json();
const w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);
let i=0;const q=new Map(),errors=[],failed=[],results=[];
w.onmessage=e=>{let m=JSON.parse(e.data);if(m.id){let p=q.get(m.id);q.delete(m.id);m.error?p[1](m.error):p[0](m.result)}else if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '));else if(m.method==='Network.responseReceived'&&m.params.response.status>=400)failed.push(m.params.response.url+' '+m.params.response.status)};
const send=(method,params={})=>new Promise((a,b)=>{let id=++i;q.set(id,[a,b]);w.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const check=(name,ok,detail='')=>{results.push({name,ok,detail});if(!ok) console.log('FAIL',name,detail)};
await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
for(const width of [320,375,390,430,621,768,850,1024,1366,1920]){
 await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:site});await sleep(250);
 const layout=await ev(`JSON.stringify({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,menu:getComputedStyle(document.querySelector('.menu-toggle')).display,hero:document.querySelector('.hero').getBoundingClientRect().width,canvas:document.querySelector('canvas').getBoundingClientRect().width})`);
 const o=JSON.parse(layout);check('layout '+width,o.scroll<=width&&o.body<=width&&o.canvas>0,layout);
 const mobile=o.menu!=='none';
 for(const hash of ['#about','#projects','#skills','#experience','#education','#contact','#top']){
  if(mobile){await ev("document.querySelector('.menu-toggle').click()");await sleep(25);}
  await ev(`document.querySelector('.site-nav a[href="${hash}"]').click()`);await sleep(120);
  const nav=JSON.parse(await ev(`JSON.stringify({hash:location.hash,active:document.querySelector('.site-nav [aria-current]')?.getAttribute('href'),open:document.querySelector('.menu-toggle').getAttribute('aria-expanded')})`));
  check('nav '+width+' '+hash,nav.hash===hash&&nav.active===hash&&nav.open==='false',JSON.stringify(nav));
 }
 if(width===390||width===1366){
  await ev("document.querySelector('#about').scrollIntoView();document.querySelector('.portrait-image img').loading='eager'");await sleep(250);
  const photo=await ev("document.querySelector('.portrait-image img').complete && document.querySelector('.portrait-image img').naturalWidth===578");
  check('portrait '+width,photo);
  const filters=await ev("Array.from(document.querySelectorAll('.filters button')).map(b=>b.textContent.trim())");
  for(let n=0;n<filters.length;n++){
   await ev(`document.querySelectorAll('.filters button')[${n}].click()`);await sleep(40);
   const count=await ev("document.querySelectorAll('.case-card').length");
   check('filter '+width+' '+n,count===[5,2,2,1][n],String(count));
  }
  await ev("document.querySelectorAll('.filters button')[0].click()");await sleep(30);
  const disclosures=await ev(`(()=>{const ds=[...document.querySelectorAll('details')];return ds.map(d=>{d.querySelector('summary').click();const open=d.open;d.querySelector('summary').click();return open&&!d.open})})()`);
  check('disclosures '+width,disclosures.length>=12&&disclosures.every(Boolean),String(disclosures.length));
  const links=await ev(`Array.from(document.querySelectorAll('a[href]')).map(a=>({href:a.getAttribute('href'),download:a.hasAttribute('download'),target:a.target}))`);
  check('links '+width,links.length>20);
  const anchorsExist = await ev("Array.from(document.querySelectorAll('a[href^=\"#\"]')).every(a=>!!document.getElementById(a.getAttribute('href').slice(1)))");
  check('anchors '+width,anchorsExist && links.some(l=>l.href.startsWith('mailto:')));
  const cv=await ev("fetch(document.querySelector('.nav-cv').href).then(async r=>({status:r.status,prefix:(await r.text()).slice(0,4)}))");
  check('CV '+width,cv.status===200&&cv.prefix==='%PDF',JSON.stringify(cv));
  check('external links '+width,links.filter(l=>l.href.startsWith('https:')).every(l=>l.target==='_blank')&&links.filter(l=>l.href.startsWith('https:')).length>=16);
  check('contact '+width,await ev("document.querySelector('.contact-actions a').getAttribute('href')==='mailto:saivishwababu@gmail.com'"));
  await ev("document.querySelector('.back-top').click()");await sleep(100);
  check('back to top '+width,await ev("scrollY<5"));
  if(width===390){await ev("document.querySelector('.menu-toggle').click()");await sleep(30);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await sleep(40);check('menu escape',await ev("document.querySelector('.menu-toggle').getAttribute('aria-expanded')==='false'"));}
 }
}
await send('Emulation.setDeviceMetricsOverride',{width:1366,height:900,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:site});await sleep(300);
await ev("document.querySelector('canvas').focus()");
const before=await ev("document.querySelector('canvas').toDataURL()");
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await sleep(400);
const after=await ev("document.querySelector('canvas').toDataURL()");
check('keyboard sculpture',before!==after);
const rect=await ev("document.querySelector('canvas').getBoundingClientRect().toJSON()");
await send('Input.dispatchMouseEvent',{type:'mousePressed',x:rect.x+rect.width/2,y:rect.y+rect.height/2,button:'left',clickCount:1});
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:rect.x+rect.width/2+80,y:rect.y+rect.height/2+30,button:'left',buttons:1});
await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:rect.x+rect.width/2+80,y:rect.y+rect.height/2+30,button:'left',clickCount:1});await sleep(400);
check('drag released',await ev("!document.querySelector('canvas').classList.contains('is-dragging')"));
await sleep(1000);const a=await ev("document.querySelector('canvas').toDataURL()");await sleep(300);const b=await ev("document.querySelector('canvas').toDataURL()");
check('reduced motion static',a===b);
console.log('RESULTS',results.length,'PASS',results.filter(x=>x.ok).length,'ERRORS',errors,'HTTP_FAILURES',failed);
if(process.env.AUDIT_REPORT) fs.writeFileSync(process.env.AUDIT_REPORT,JSON.stringify({results,errors,failed},null,2));
w.close();
if(results.some(r=>!r.ok)||errors.length||failed.length) process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
