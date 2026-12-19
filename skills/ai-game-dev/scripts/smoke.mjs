// Only for the unmodified starter. Run from a trusted Playwright tools directory.
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('playwright-core')
const [out = 'smoke-' + Date.now(), port = '8080'] = process.argv.slice(2)
assert(/^\d+$/.test(port) && +port > 0 && +port <= 65535)
mkdirSync(out)
const browser = await chromium.launch({ channel: 'chrome' })
async function test([width,height]) {
  const touch = width < 1000
  const page = await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const errors = [], trace = []
  const snapshot = () => page.evaluate(() => ({state,lane,points,rocks,delay}))
  async function capture(label) {
    trace.push({label,...await snapshot()})
    await page.screenshot({path:join(out,width+'-'+label+'.png')})
  }
  const press = selector => touch ? page.tap(selector) : page.click(selector)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  page.on('requestfailed',r=>errors.push(r.url()))
  page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url())})
  page.setDefaultTimeout(9000)
  try {
    await page.addInitScript(()=>{Math.random=()=>.5})
    await page.goto('http://127.0.0.1:'+port+'/')
    const box=await page.locator('canvas').boundingBox()
    assert(box.width>0 && box.height>0 && box.x>=-1 && box.y>=-1 &&
      box.x+box.width<=width+1 && box.y+box.height<=height+1)
    await capture('ready')
    await press('#go')
    if(touch) await page.touchscreen.tap(box.x+box.width/6,box.y+box.height*.8)
    else await page.keyboard.press('ArrowLeft')
    await page.waitForFunction(()=>state==='play' && lane===0 && rocks[0]?.y>70)
    await capture('play')
    await press('#pause')
    const frozen=await snapshot()
    assert.equal(frozen.state,'paused')
    await capture('paused')
    await page.evaluate(()=>new Promise(resolve=>{
      let frames=12
      function tick(){if(--frames) requestAnimationFrame(tick); else resolve()}
      requestAnimationFrame(tick)
    }))
    assert.deepEqual(await snapshot(),frozen,'暂停时世界仍在变化')
    await press('#go')
    await page.waitForFunction(()=>state==='play' && points===1 && document.querySelector('output').value==='1')
    if(touch) await page.touchscreen.tap(box.x+box.width/2,box.y+box.height*.8)
    else await page.keyboard.press('ArrowRight')
    await page.getByText('再来一局').waitFor()
    const end=await snapshot()
    assert.equal(end.state,'over')
    assert(end.rocks.some(r=>r.lane===end.lane && Math.abs(r.y-510)<34))
    await capture('over')
    await press('#go')
    const reset=await snapshot()
    assert.deepEqual([reset.state,reset.lane,reset.points],['play',1,0])
    assert(reset.rocks.every(r=>r.y<150))
    assert.equal(await page.textContent('output'),'0')
    await capture('restart')
    assert.deepEqual(errors,[])
    return {width,height,passed:true,trace,errors}
  } catch(e) {
    await page.screenshot({path:join(out,width+'-failure.png')}).catch(()=>{})
    return {width,height,passed:false,trace,errors:[...errors,String(e)]}
  } finally {await page.close()}
}
try {
  const reports=await Promise.all([[390,844],[844,390],[1280,720]].map(test))
  writeFileSync(join(out,'smoke.json'),JSON.stringify(reports,null,2))
  for(const report of reports) {
    console.log(report.width,report.height,report.passed?'passed':report.errors)
    if(!report.passed) process.exitCode=1
  }
  console.log(out)
} finally {await browser.close()}
