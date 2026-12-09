import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.BASE_URL||'http://127.0.0.1:3140';
const dir='artifacts';
await mkdir(dir,{recursive:true});await mkdir('.qa',{recursive:true});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const errors=[];
function watch(page){page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.failure()?.errorText+' '+r.url())})}
async function seek(page,p){await page.evaluate(p=>{const el=document.querySelector('.story'),s=document.querySelector('.stage');scrollTo(0,el.offsetTop-parseFloat(getComputedStyle(s).top)+(el.offsetHeight-s.offsetHeight)*p)},p);await page.waitForTimeout(100)}
async function frame(page){return page.locator('canvas').evaluate(canvas=>{const c=document.createElement('canvas');c.width=180;c.height=78;const ctx=c.getContext('2d');ctx.drawImage(canvas,0,0,180,78);return Array.from(ctx.getImageData(0,0,180,78).data)})}
const diff=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length;
async function touch(session,x1,y1,x2,y2,steps=12){await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y:y1}]});for(let i=1;i<=steps;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps}]});await new Promise(r=>setTimeout(r,22))}await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
try{
 for(const mobile of [false,true]){
 const tag=mobile?'mobile':'desktop',viewport=mobile?{width:390,height:844}:{width:1440,height:900};
 const ctx=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,recordVideo:{dir:'.qa',size:viewport}});
 const page=await ctx.newPage();watch(page);
 await page.goto(base);await page.waitForSelector('.webgl.loaded canvas');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
 await page.screenshot({path:dir+'/'+tag+'-closed.png'});const session=await ctx.newCDPSession(page);
 const threshold=await page.evaluate(()=>document.querySelector('.story').offsetHeight-document.querySelector('.stage').offsetHeight);
 let last=0;
 // Coarse real input followed by an exact progress sample makes the stops reproducible.
 for(const [name,target] of [['opening',.29],['open',.52],['closing',.78],['interactive',.93]]){
 if(mobile){await touch(session,190,700,190,390,9)}else await page.mouse.wheel(0,Math.round((target-last)*threshold*.45));
 await page.waitForTimeout(120);let start=await page.evaluate(()=>scrollY);let end=target*threshold;
 for(let i=1;i<=7;i++){await page.evaluate(y=>scrollTo(0,y),start+(end-start)*i/7);await page.waitForTimeout(55)}
 await seek(page,target);await page.waitForTimeout(name==='open'?450:170);await page.screenshot({path:dir+'/'+tag+'-'+name+'.png'});last=target;
 if(name==='opening'){const held=await frame(page);await page.waitForTimeout(220);assert.equal(diff(held,await frame(page)),0);await seek(page,.24);assert.ok(diff(held,await frame(page))>.3);await seek(page,target);assert.ok(diff(held,await frame(page))<.5)}
 }
 assert.equal(await page.locator('.story').getAttribute('data-mode'),'assembled-interactive');const model=page.locator('.modelspace'),bounds=await model.boundingBox();const x=bounds.x+bounds.width*.18,y=bounds.y+bounds.height*.5;const before=await frame(page),preDragY=await page.evaluate(()=>scrollY);
 if(mobile)await touch(session,x,y,x+252,y+1);else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+260,y+10,{steps:24});await page.mouse.up()}
 await page.waitForTimeout(180);const after=await frame(page);assert.ok(diff(before,after)>2,'drag must rotate the model');assert.ok(Math.abs(preDragY-await page.evaluate(()=>scrollY))<5);
 await page.screenshot({path:dir+'/'+tag+'-rotated.png'});
 if(mobile){await touch(session,bounds.x+bounds.width*.5,y+45,bounds.x+bounds.width*.5,y-100);await page.waitForTimeout(160);assert.ok(await page.evaluate(()=>scrollY)>preDragY+50,'vertical touch on Canvas must scroll')}
 else await page.mouse.wheel(0,Math.round(threshold*.28));
 await page.locator('#selection').scrollIntoViewIfNeeded();await page.waitForTimeout(450);await page.screenshot({path:dir+'/'+tag+'-comparison.png'});
 const video=page.video();await page.close();await video.saveAs(dir+'/'+tag+'.webm');await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1440,height:900}});const page=await ctx.newPage();watch(page);await page.goto(base);await page.waitForSelector('.webgl.loaded canvas');
 await seek(page,.95);await page.locator('.modelspace').focus();for(let i=0;i<14;i++)await page.keyboard.press('ArrowRight');await seek(page,.874);const last=await frame(page);await seek(page,.871);assert.ok(diff(last,await frame(page))<3,'manual handoff must be continuous');await seek(page,.5);assert.equal(await page.locator('.story').getAttribute('data-mode'),'scroll-story');await page.reload();await page.waitForSelector('.webgl.loaded canvas');await page.waitForTimeout(260);assert.ok(await page.locator('.pins').evaluate(x=>x.classList.contains('show')),'refresh should restore chapter');await seek(page,.95);await page.locator('.modelspace').focus();await page.keyboard.press('Home');await page.getByRole('button',{name:'بزرگ‌نمایی'}).click();await page.getByRole('button',{name:'بازنشانی نما'}).click();
 for(const [w,h] of [[360,780],[390,844],[768,1024],[1024,768],[1440,900],[1920,1080],[844,390],[1366,590]]){
 await page.setViewportSize({width:w,height:h});await seek(page,0);await page.waitForTimeout(120);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w);
 const calc=await page.evaluate(()=>{const c=document.querySelector('canvas'),box=c.getBoundingClientRect(),txt=document.querySelector('.storycopy').getBoundingClientRect(),foot=document.querySelector('.storyfoot').getBoundingClientRect();const tmp=document.createElement('canvas');tmp.width=230;tmp.height=100;const ctx=tmp.getContext('2d');ctx.drawImage(c,0,0,230,100);const data=ctx.getImageData(0,0,230,100).data;let x0=230,x1=0,y0=100,y1=0;for(let y=0;y<100;y++)for(let x=0;x<230;x++)if(data[(y*230+x)*4+3]>40){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}return {x0,x1,top:box.top+box.height*y0/100,bottom:box.top+box.height*y1/100,textEnd:txt.bottom,footStart:foot.top}});
 assert.ok(calc.x0>0&&calc.x1<229&&calc.x1-calc.x0>100,'model framing '+JSON.stringify([w,h,calc]));assert.ok(calc.top>=calc.textEnd-3&&calc.bottom<=calc.footStart+3,'model/text overlap '+JSON.stringify([w,h,calc]));await page.screenshot({path:'.qa/size-'+w+'x'+h+'.png'});
 }
 await page.locator('.story .skip').focus();await page.keyboard.press('Enter');assert.ok((await page.locator('#selection').boundingBox()).y<innerHeightSafe());function innerHeightSafe(){return 590}
 await ctx.close();
 for(const reduced of [true,false]){const ctx=await browser.newContext({reducedMotion:reduced?'reduce':'no-preference',viewport:{width:390,height:844}});if(!reduced)await ctx.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type.startsWith('webgl'))return null;return original.call(this,type,...args)}});const p=await ctx.newPage();watch(p);await p.goto(base);await p.waitForSelector('.staticstory');assert.equal(await p.locator('.stillgrid figure').count(),3);assert.equal(await p.locator('.story').count(),0);await ctx.close()}
 assert.deepEqual(errors,[]);console.log('Desktop, touch, 8 viewport checks, reverse handoff, refresh, keyboard, static fallbacks and both recordings passed.');
}finally{await browser.close()}
