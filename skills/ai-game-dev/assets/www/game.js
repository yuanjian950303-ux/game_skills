const find = s => document.querySelector(s)
const canvas = find('canvas'), ctx = canvas.getContext('2d')
const panel = find('section'), go = find('#go'), pause = find('#pause')
const score = find('output'), heading = find('h1')
ctx.scale(2, 2)
let state = 'ready', lane = 1, rocks = [], points = 0, delay = 0, last = 0
heading.textContent = document.title
function transition(next) {
  state = next
  panel.hidden = next === 'play'
  pause.hidden = !panel.hidden
  if (next === 'paused' || next === 'over') {
    heading.textContent = next === 'paused' ? '已暂停' : '得分 ' + points
    go.textContent = next === 'paused' ? '继续' : '再来一局'
  }
}
go.onclick = () => {
  if (state !== 'paused') {
    lane = 1
    rocks = []
    score.value = points = delay = 0
  }
  last = performance.now()
  transition('play')
}
pause.onclick = () => { if (state === 'play') transition('paused') }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause.onclick() })
window.addEventListener('blur', pause.onclick)
canvas.onpointerdown = e => {
  if (state !== 'play' || !e.isPrimary) return
  const r = canvas.getBoundingClientRect()
  lane = Math.min(2, Math.max(0, Math.floor(3 * (e.clientX - r.left) / r.width)))
}
window.onkeydown = e => {
  if (e.repeat || state !== 'play') return
  if (e.key === 'ArrowLeft') lane = Math.max(0, lane - 1)
  if (e.key === 'ArrowRight') lane = Math.min(2, lane + 1)
  if (e.key === 'Escape') pause.onclick()
}
function update(dt) {
  delay -= dt
  if (delay <= 0) {
    rocks.push({lane: Math.floor(Math.random()*3), y: -20})
    delay = Math.max(.55, 1.1 - points*.015)
  }
  for (const rock of rocks) {
    rock.y += dt * Math.min(430, 205 + points*6)
    if (lane === rock.lane && Math.abs(rock.y - 510) < 34) return transition('over')
  }
  while (rocks[0]?.y > 622) {
    rocks.shift()
    score.value = ++points
  }
}
function orb(x,y,r,color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fill()
}
function frame(now) {
  if (state === 'play') update(Math.max(0, Math.min(.05, (now-last)/1000)))
  last = now
  ctx.clearRect(0,0,360,600)
  for(let i=1;i<85;i++) orb(i*197%360,i*i*17%599,i%3*.45+.3,'#c1ebff88')
  ctx.fillStyle = '#92eaff25'
  for(const x of [120,240]) ctx.fillRect(x,0,1,600)
  for(const rock of rocks) {
    const x = rock.lane*120+60
    orb(x,rock.y,22,'#ff735833')
    orb(x,rock.y,18,'#ff745e')
    orb(x-5,rock.y-6,5,'#ffb490')
  }
  const x = lane*120+60
  for(let i=6;i>0;i--) orb(x,510+i*8,14-i*2,'#6afde648')
  orb(x,510,16,'#6afde6')
  orb(x,510,8,'white')
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
