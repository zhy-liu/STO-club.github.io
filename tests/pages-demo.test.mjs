import { test } from 'node:test'
import assert from 'node:assert/strict'
import { demoTags } from '../src/demo-tags.js'
import { demoProof, demoTag, pagesDemo } from '../src/pages-demo.js'

function storage() {
  const entries = new Map()
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  }
}

test('preview accounts require a matching login and keep separate composer choices', async () => {
  const a = { name: 'flute-fixture', password: crypto.randomUUID() }
  const b = { name: 'viola-fixture', password: crypto.randomUUID() }
  for (const account of [a, b]) {
    demoTags.add(await demoTag(account.name, await demoProof(account.name, account.password)))
  }
  Object.defineProperties(globalThis, {
    localStorage: { value: storage(), configurable: true },
    sessionStorage: { value: storage(), configurable: true },
  })
  assert.equal((await pagesDemo('me')).user, null)
  await assert.rejects(pagesDemo('login', { name: a.name, password: b.password }), /login/)
  await assert.rejects(pagesDemo('login', { name: 'not-on-list', password: a.password }), /login/)
  assert.equal((await pagesDemo('login', a)).user.admin, 0)
  await assert.rejects(pagesDemo('users'), /forbidden/)
  await pagesDemo('symbol', { composer: 0 })
  assert.equal((await pagesDemo('me')).user.composer, '0')
  await pagesDemo('logout')
  await assert.rejects(pagesDemo('symbol', { composer: 1 }), /auth/)
  assert.equal((await pagesDemo('login', b)).user.composer, null)
  await pagesDemo('symbol', { composer: 31 })
  await pagesDemo('logout')
  assert.equal((await pagesDemo('login', a)).user.composer, '0')
  await pagesDemo('logout')
  assert.equal((await pagesDemo('login', b)).user.composer, '31')
})
