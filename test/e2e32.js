// Date of birth from the COSMED file (0.33.9): read as dd/mm/yyyy into the report form and the client report.
// Client report heart rate at VT1/VT2 (0.33.8): for gas thresholds it matches the Summary table (recorded heart rate
// 15 s either side of each threshold), not a line through the stages.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const url='file://'+path.resolve(__dirname,'../dist/lab-cpet-tool.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok ':'  FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await chromium.launch(),pg=await (await b.newContext({viewport:{width:1200,height:1000},acceptDownloads:true})).newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(url);await pg.click('#bExample');await pg.waitForSelector('#pv .main-svg');
 await pg.click('[data-tab=summary]');await pg.waitForTimeout(800);
 const sum=await pg.$$eval('table tr',rs=>{const o={};rs.forEach(r=>{const c=[...r.cells].map(x=>x.innerText.trim());const i=c.indexOf('VT1')>=0?'vt1':c.indexOf('VT2')>=0?'vt2':'';if(i&&c[0]==='incremental')o[i]=+c.at(-1);});return o;});
 ok(sum.vt1>0&&sum.vt2>sum.vt1,'Summary gives heart rate at VT1 and VT2: '+sum.vt1+', '+sum.vt2);
 await pg.evaluate(()=>{document.querySelector('details[data-fold=rep]').open=true;});
 ok(await pg.$eval('#rDob',e=>e.value)==='05/03/1995','date of birth from the file fills the report form as dd/mm/yyyy');
 if(await pg.$('#rSrc')){await pg.selectOption('#rSrc','gas');await pg.waitForTimeout(300);}
 const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#rClient')]);const txt=fs.readFileSync(await dl.path()).toString('utf8').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 ok(txt.includes('05/03/1995'),'client report shows the date of birth');
 const zt=txt.slice(txt.indexOf('Moderate')).replace(/&lt;/g,'<').replace(/&gt;/g,'>'),m=zt.match(/Heavy \S+ – \S+ (\d+) – (\d+)/)||[];
 // the Summary shows one decimal place, the report whole numbers: allow for rounding
 ok(m[1]&&Math.abs(m[1]-sum.vt1)<=0.55&&Math.abs(m[2]-sum.vt2)<=0.55,`report heart-rate domains match the Summary (${sum.vt1}, ${sum.vt2}): ${(zt.match(/Moderate.{0,90}/)||[''])[0]}`);
 console.log(' errors:',errs.length?errs.join(' | '):'none');if(errs.length)fail++;await b.close();console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);})();
