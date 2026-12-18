import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const read = name => fs.readFileSync(new URL(name, import.meta.url))
const model = JSON.parse(read('model.json'))
const distance = ([x,y], [a,b]) => Math.hypot(x-a, y-b)
const totals = []
const joints = { shoulder: [], hip: [] }
const panels = []
for (const [name, pose] of Object.entries(model.poses)) {
  const {axis, paws, hero, size:[w,h]} = pose
  const png = read(name+'.png')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [w,h])
  const webp = read(name+'.webp')
  const scene = read('yanqing-'+name+'.svg').toString()
  assert(scene.includes('data:image/webp;base64,'+webp.toString('base64')+'"'), name+' embedded art')
  assert(scene.includes('id="still"') && scene.includes('prefers-reduced-motion'), name+' reduced motion')
  for (const [ext,data] of Object.entries({png, webp})) {
    assert.equal(createHash('sha256').update(data).digest('hex'), pose.sha256[ext], name+'.'+ext)
  }
  const visible = Object.values(paws).filter(Boolean)
  assert.equal(Object.keys(paws).length, model.feet)
  assert.equal(visible.length, name === 'sunward' ? 4 : 3)
  for (const [x,y] of [...axis, ...visible, pose.pivot, pose.blink]) {
    assert(x >= 0 && x < w && y >= 0 && y < h)
  }
  const length = axis.slice(1).reduce((sum, point, i) => sum + distance(axis[i],point), 0)
  const landmarks = Object.entries(joints).map(([joint, positions]) => {
    const i = pose.joints[joint]
    assert(Number.isInteger(i) && i > 1 && i < axis.length - 1)
    const [x,y] = axis[i]
    const fraction = axis.slice(1, i+1).reduce((sum, p, n) => sum + distance(axis[n],p), 0) / length
    positions.push(fraction)
    console.log(name, joint, (fraction*100).toFixed(1)+'%')
    return `<g transform="translate(${x} ${y})"><circle r="19" fill="#ffd883" stroke="#132e36" stroke-width="6"/>
      <path d="M0 -20V-64" stroke="#ffecba" stroke-width="5"/>
      <rect x="-102" y="-130" width="204" height="72" rx="12" fill="#102632"/>
      <text y="-74" font-size="48" text-anchor="middle" fill="#fff4da">${joint === 'hip' ? '胯' : '肩'} ${Math.round(fraction*100)}%</text></g>`
  }).join('')
  const units = length / distance(axis[0],axis[1])
  const display = length * hero[2]
  totals.push(display)
  assert(Math.abs(units - model.length) < 0.6, name+' proportion')
  console.log(name, units.toFixed(2)+' U', display.toFixed(1)+' / 1200')
  const label = name === 'moonlit' ? '望月' : '逐日'
  const marks = visible.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="37"/>`).join('')
  const points = axis.map(([x,y]) => x+','+y).join(' ')
  panels.push(`<figure>
    <svg role="img" aria-label="砚青${label}" viewBox="0 0 ${w} ${h}" style="width:${w*hero[2]/4.35}%">
      <image width="${w}" height="${h}" href="data:image/webp;base64,${webp.toString('base64')}"/>
      <g class="guide" stroke-linejoin="round" fill="none">
        <polyline points="${points}" stroke="#112f3b" stroke-width="12"/>
        <polyline points="${points}" stroke="#ffe3a6" stroke-width="6" stroke-dasharray="15 10"/>
        <g stroke="#d85930" stroke-width="8" fill="#fff6da" fill-opacity=".6">${marks}</g>
        ${landmarks}
      </g>
    </svg>
    <figcaption><b>${label}</b> ${units.toFixed(1)} U　·　${name==='moonlit'?'双爪伏岩，后足收拢':'前足探出，后足屈蹬'}</figcaption>
  </figure>`)
}
assert(Math.max(...totals) / Math.min(...totals) < 1.01, 'hero length mismatch')

for (const [joint, positions] of Object.entries(joints)) {
  assert(Math.max(...positions) - Math.min(...positions) < 0.03, joint+' position mismatch')
}

if (process.argv[2]) {
  const page = `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>砚青 · 日月双境</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:5vw;background:#faf5e9;color:#193740;max-width:1500px;font:16px/1.8 system-ui}
header,footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px}
h1,b{font-family:SimSun,serif;letter-spacing:.12em}h1{font-size:clamp(26px,4vw,50px);margin:0}small{font:13px Georgia;letter-spacing:.26em;color:#95502b}
label{cursor:pointer}input{accent-color:#a64a2e}main{display:grid;grid-template-columns:1fr 1fr;margin:28px 0;border-block:1px solid #c5b89b}
figure{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 0}
svg{margin:auto 0}figure:first-child{background:#112331;color:#faf5e9}figure:last-child{background:#ffe5c5}
figcaption{padding-top:20px;font-size:clamp(12px,1.2vw,16px)}b{font-size:1.4em;margin-right:1em}footer{font-size:13px;color:#516268}
a{color:inherit}body:not(:has(input:checked)) .guide{display:none}
@media(max-width:740px){main{grid-template-columns:1fr}}
</style><header><div><small>YANQING　 /　 CHARACTER STUDY</small><h1>砚青 · 日月双境</h1></div>
<label><input type="checkbox"> 显示身线、肩胯与足位</label></header>
<main>${panels.join('')}</main>
<footer><span>1 U 为鼻尖至近侧瞳心的距离。百分比表示从鼻尖沿身线到肩、胯的估算位置。红圈标出可见足位。</span>
<span>砚青 © hongmengchen · AI 辅助重绘 · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span></footer></html>`
  fs.writeFileSync(process.argv[2],page,{flag:'wx'})
}
