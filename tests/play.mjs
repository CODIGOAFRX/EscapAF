import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
mkdirSync('captures', { recursive: true })
const p = await browser.newPage({ viewport: { width: 1100, height: 690 } })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log('Error', e)
})
p.on('console', (e) => {
  if (['error', 'warning'].includes(e.type())) console.log(e.text().slice(0, 600))
})
const shot = async (n) => {
  await p.waitForTimeout(330)
  await p.screenshot({ path: 'captures/' + n + '.jpg', quality: 92, timeout: 25000 })
}
const click = (selector) => p.locator(selector).click({ timeout: 8000 })
const act = (a) => click('[data-do="' + a + '"]')
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('escapaf-v1')))
try {
  await p.goto(url)
  await p.waitForSelector('#play')
  await p.evaluate(() => document.fonts.ready)
  await shot('start')
  await click('#play')
  await p.waitForTimeout(1100)
  await shot('intro')
  await act('begin')
  await p.waitForTimeout(1700)
  await shot('cell')
  console.log('locked', await p.evaluate(() => !!document.pointerLockElement), await saved())
  if (process.env.VIEWS) {
    for (let level = 1; level < 6; level++) {
      await p.evaluate((level) => {
        const k = 'escapaf-v1',
          save = JSON.parse(localStorage.getItem(k))
        save.state.level = level
        localStorage.setItem(k, JSON.stringify(save))
      }, level)
      await p.reload()
      await click('#play')
      await p.waitForTimeout(800)
      await shot('room' + level)
    }
  }
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  m.on('pageerror', (e) => errors.push(e.message))
  await m.goto(url)
  await m.waitForTimeout(900)
  await m.screenshot({ path: 'captures/mobile.jpg' })
  await m.tap('#play')
  await m.tap('[data-do="begin"]')
  await m.waitForTimeout(1800)
  await m.screenshot({ path: 'captures/touch.jpg' })
  // Activar el diario en táctil y recuperar una partida de la edición anterior.
  await m.tap('#diary')
  await m.tap('[data-do="hint"]')
  await m.tap('[data-do="resume"]')
  await m.evaluate(() => {
    localStorage.setItem(
      'escapaf-v1',
      JSON.stringify({
        state: {
          level: 2,
          read: true,
          item: false,
          pulled: false,
          unlocked: false,
          wheels: [1, 3, 2],
          jars: [0, 0],
        },
        elapsed: 131,
      }),
    )
  })
  await m.reload()
  await m.tap('#play')
  await m.waitForFunction(() => JSON.parse(localStorage.getItem('escapaf-v1')).state.wheels.length === 4)
  assert.equal((await m.evaluate(() => JSON.parse(localStorage.getItem('escapaf-v1')))).state.level, 2)
  await m.close()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
