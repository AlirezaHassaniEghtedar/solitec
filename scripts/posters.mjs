import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.4});
 page.on('pageerror',e=>console.error(e.message));
 await page.goto(process.env.BASE_URL||'http://127.0.0.1:3140',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('.webgl.loaded canvas',{timeout:90000});
 await mkdir('public/story',{recursive:true});await mkdir('.qa',{recursive:true});
 for(const [prefix,width,height] of [['',1440,900],['mobile-',390,844]]){await page.setViewportSize({width,height});
 for(const [name,p] of [['closed',0],['open',.53],['final',.93]]){
 await page.evaluate(p=>{const s=document.querySelector('.story'),v=document.querySelector('.stage');scrollTo(0,s.offsetTop-parseFloat(getComputedStyle(v).top)+(s.offsetHeight-v.offsetHeight)*p)},p);
 await page.waitForTimeout(350);
 const url=await page.locator('canvas').evaluate(c=>c.toDataURL('image/webp',.95));await writeFile('public/story/'+prefix+name+'.webp',Buffer.from(url.split(',')[1],'base64'));
 await page.screenshot({path:'.qa/first-'+prefix+name+'.png'});}}
}finally{await browser.close()}
