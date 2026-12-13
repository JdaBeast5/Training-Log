const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs=require('fs'),path=require('path');
const [dir, out, ...pairs] = process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:900}});
const rows = pairs.map(n=>`<div class=r><h3>${n}</h3><figure><figcaption>before</figcaption><img src="before-${n}.png"></figure><figure><figcaption>after (CSS override mock)</figcaption><img src="after-${n}.png"></figure></div>`).join('');
fs.writeFileSync(path.join(dir,"_sheet.html"),`<style>body{background:#111;color:#eee;font:14px system-ui;margin:16px}.r{display:flex;gap:16px;align-items:flex-start;margin-bottom:20px}h3{width:150px}img{width:380px}figure{margin:0}</style>${rows}`); await p.goto("file://"+path.join(dir,"_sheet.html"));
await p.waitForTimeout(500); await p.screenshot({path:out, fullPage:true}); await b.close(); })();
