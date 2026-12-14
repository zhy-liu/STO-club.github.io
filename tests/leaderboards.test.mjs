import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { members, terms } from '../src/data.js'
import { topFive, gameTitles } from '../src/leaderboards.js'

test('Song Yixuan has her own JPEG and does not replace a shared roster avatar', () => {
  const [, , file] = terms[0].find(([name]) => name === '宋怡萱')
  assert.equal(file, 'song-yixuan.jpg')
  assert.equal(
    readFileSync(new URL('../public/assets/avatars/' + file, import.meta.url)).readUInt16BE(),
    0xffd8,
  )
  assert(!members.some((m) => m.face === file))
})
test('each club game ranks five existing members by descending demo points', () => {
  const games = ['pool', 'poker', 'texas', 'landlord', 'truth', 'dinner', 'duel', 'quiz']
  assert.deepEqual(Object.keys(gameTitles).sort(), games.sort())
  const results = new Set()
  for (const kind of games) {
    const rows = topFive(kind)
    assert.equal(rows.length, 5)
    assert.equal(new Set(rows.map((row) => row.member.id)).size, 5)
    for (const [i, { member, score }] of rows.entries()) {
      assert(members.includes(member))
      assert(Number.isInteger(score) && score > 0)
      if (i) assert(rows[i - 1].score >= score)
    }
    assert.deepEqual(rows, topFive(kind))
    results.add(rows.map((row) => row.member.id).join(','))
  }
  assert.equal(results.size, games.length)
  assert.deepEqual(topFive('music'), [])
})
