import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const root=new URL('pets/',import.meta.url)
const ids=fs.readdirSync(root)
assert(ids.length)
for(const id of ids){
  assert.match(id,/^[a-z0-9-]+$/)
  const base=new URL(id+'/character/',root)
  const m=JSON.parse(fs.readFileSync(new URL('manifest.json',base)))
  assert.equal(m.id,id)
  assert.match(m.atlas,/^[a-z0-9_-]+\.png$/i)
  const b=fs.readFileSync(new URL(m.atlas,base))
  assert.equal(createHash('sha256').update(b).digest('hex'),m.sha256)
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20),m.cell.width,m.cell.height,m.columns,m.rows],[1536,2288,192,208,8,11])
  assert.deepEqual(m.states.map(s=>s.id),'idle running-right running-left waving jumping failed waiting running review'.split(' '))
  for(const [i,s] of m.states.entries()){
    assert.equal(s.row,i)
    assert(s.durationsMs.length>0 && s.durationsMs.length<=8)
    assert(s.durationsMs.every(ms=>Number.isInteger(ms)&&ms>=40&&ms<=3000))
  }
  assert.equal(m.look.poses.length,16)
  m.look.poses.forEach(({row,column,degrees},i)=>assert.deepEqual([row,column,degrees],[9+(i>>3),i%8,i*22.5]))
  for(const file of ['ATTRIBUTION.md','LICENSE.txt']) assert(fs.statSync(new URL('../'+file,base)).size>0)
  console.log(id,m.version,m.sha256)
}
