import { chromium } from 'playwright-core';
const browser = await chromium.launch({headless:true,executablePath:'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
await page.goto('http://127.0.0.1:8771/',{waitUntil:'networkidle'});
await page.click('#fullscreen-gate'); await page.waitForSelector('#main-menu:not(.hidden)'); await page.click('#btn-new-game'); await page.waitForSelector('#country-select:not(.hidden)'); await page.click('[data-country="he"]'); await page.click('#btn-start-game'); await page.waitForSelector('#game:not(.hidden)'); await page.waitForTimeout(300);
console.log(await page.evaluate(()=>{const el=document.querySelector('.sidebar.left'); const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return {r:r.toJSON(),w:cs.width,max:cs.maxWidth,display:cs.display,top:cs.top,bottom:cs.bottom,pad:cs.padding, pos:cs.position, html:el.innerText.slice(0,80)}}));
await browser.close();
