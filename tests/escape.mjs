import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
mkdirSync('captures', { recursive: true })
const p = await browser.newPage({ viewport: { width: 720, height: 480 }, deviceScaleFactor: 0.75 })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log('Error', e)
})
p.on('console', (e) => {
  if (e.type() === 'error') {
    const msg = e.text().slice(0, 600)
    console.log(msg)
    if (msg.includes('THREE.WebGL')) errors.push(msg)
  }
})
const shot = async (n) => p.screenshot({ path: 'captures/' + n + '.jpg', animations: 'disabled' })
const click = (selector) => p.locator(selector).click({ timeout: 8000 })
const act = (a) => click('[data-do="' + a + '"]')
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('escapaf-v1')))
const wait = async (n) =>
  p.evaluate(async (n) => {
    while (n-- > 0) await new Promise((r) => requestAnimationFrame(r))
  }, n)
const many = async (...list) => {
  for (const a of list) await act(a)
}
let x, z, yaw, pitch
const step = 0.09 * 2.65
async function turn(a, b = 0) {
  await p.evaluate(
    ([dx, dy]) => {
      const c = document.querySelector('canvas'),
        pt = (name, x, y) =>
          c.dispatchEvent(
            new PointerEvent(name, { clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse' }),
          )
      pt('pointerdown', 360, 240)
      pt('pointermove', 360 + dx, 240 + dy)
      pt('pointercancel', 360 + dx, 240 + dy)
    },
    [(yaw - a) / 0.003, (pitch - b) / 0.003],
  )
  yaw = a
  pitch = b
  await wait(1)
}
async function go(X, Z) {
  await turn(0)
  for (let [d, key, opposite] of [
    [Z - z, 'KeyS', 'KeyW'],
    [X - x, 'KeyD', 'KeyA'],
  ]) {
    let frames = Math.round(d / step)
    if (!frames) continue
    if (key === 'KeyS') z += frames * step
    else x += frames * step
    await p.evaluate(
      async ([code, n]) => {
        const press = (name) => window.dispatchEvent(new KeyboardEvent(name, { code }))
        await new Promise((r) => requestAnimationFrame(r))
        press('keydown')
        for (let j = 0; j < n; j++) await new Promise((r) => requestAnimationFrame(r))
        press('keyup')
      },
      [frames > 0 ? key : opposite, Math.abs(frames)],
    )
  }
}
async function use(X, Y, Z, text) {
  await turn(Math.atan2(x - X, z - Z), Math.atan2(Y - 1.59, Math.hypot(X - x, Z - z)))
  const label = await p.textContent('#target')
  console.log(text, label)
  assert.ok(label.includes(text))
  await p.keyboard.press('e')
}
try {
  await p.addInitScript(() => {
    let t = performance.now(),
      last = 0
    const frame = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (cb) =>
      frame((now) => {
        if (last !== now) {
          last = now
          t += 100
        }
        cb(t)
      })
    HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject()
    HTMLCanvasElement.prototype.setPointerCapture = () => {}
  })
  await p.goto(url)
  await click('#play')
  for (let n = 0; n < 6; n++) {
    const W = [3, 4, 4.6, 5, 4, 4.7][n],
      D = [3.5, 4, 5, 6.5, 5, 5][n],
      side = n === 2 || n === 4 ? -1 : 1
    x = 0
    z = n === 0 ? 1.92 : D * 0.67
    yaw = n === 0 ? 0.89 : 0
    pitch = n === 5 ? 0.15 : n === 3 ? 0.116 : -0.095
    await act('begin')
    await wait(3)
    assert.equal((await saved()).state.level, n)
    const clues = [
      [1.83, 0.74, 0.61],
      [-1.56, 1.08, -2],
      [0, 1.29, D - 0.425],
      [-1.56, 1.97, -D + 0.36],
      [-2.27, 1.134, 3.03],
      [0, 1.29, D - 0.5],
    ]
    if (n === 1 || n === 3) await go(0, n === 1 ? -0.7 : -D + 1.9)
    if (n === 4) await go(-0.72, 3.34)
    await use(...clues[n], 'E  ·')
    await act('resume')
    assert.ok((await saved()).state.found)
    await go(0, n === 0 ? 1.92 : D * 0.67)
    if (!n) {
      await p.keyboard.press('j')
      await many('hint', 'resume')
      await go(-1.43, 0.25)
      await use(-2.82, 1.64, 0.44, 'marcas')
      await act('resume')
      await go(-1.43, -0.95)
      await use(-2.65, 1.36, -2.06, 'cuerda')
      await wait(16)
      await use(-2.16, 1.06, -2.06, 'candado')
      await shot('candado')
      await act('try')
      assert.ok(await p.textContent('#feedback'))
      await many(
        ...[
          'plus0',
          'plus0',
          'plus0',
          'plus0',
          'minus1',
          'minus1',
          'minus1',
          'minus1',
          'minus1',
          'plus2',
          'plus2',
          'plus2',
          'minus3',
          'minus3',
          'minus3',
          'minus3',
          'try',
        ],
      )
      await wait(10)
      await shot('key')
      await use(-2.16, 1.06, -2.06, 'llave')
      await go(0, -0.95)
    } else {
      const desk = n === 3 ? 2.65 : 1.22
      await go(-side * 1.43, desk)
      await use(-side * (W - 1.3), 1.25, desk, 'E  ·')
      await act('resume')
      assert.ok((await saved()).state.read)
      await go(0, desk)
      await go(side * 1.43, -0.8)
      await use(side * (W - 1.54), 1.56, -0.8, 'E  ·')
      await shot('acertijo' + n)
      if (n === 1) await many('pick0', 'pick2', 'pick4', 'pick3', 'pick1', 'try')
      if (n === 2) await many('turn1', 'undo', 'turn2', 'reset')
      if (n === 2)
        await many(
          'turn0',
          'turn0',
          'turn0',
          'turn1',
          'turn1',
          'turn1',
          'turn1',
          'turn2',
          'turn2',
          'turn3',
          'turn3',
          'turn3',
          'try',
        )
      if (n === 3) {
        await act('listen')
        await p.waitForTimeout(5100)
        await many(...[3, 4, 2, 4, 1, 3, 1, 3, 4].map((i) => 'note' + i))
      }
      if (n === 4) await many('pour01', 'undo')
      if (n === 4)
        await many(
          ...['01', '12', '20', '12', '01', '12', '20', '12', '01', '12', '20'].map((v) => 'pour' + v),
          'try',
        )
      if (n === 5)
        await many(
          'pick2',
          'pick0',
          'pick4',
          'pick1',
          'pick3',
          'plus0',
          'plus0',
          'plus0',
          'plus0',
          'plus1',
          'plus1',
          'plus1',
          'plus1',
          'plus1',
          'try',
        )
      await go(0, -0.8)
    }
    assert.ok((await saved()).state.item)
    if (n === 1) {
      await p.reload()
      await click('#play')
      await wait(3)
      assert.ok((await saved()).state.item)
      x = 0
      z = D * 0.67
      yaw = 0
      pitch = -0.095
    }
    await go(0, -D + 1.9)
    await use(0, 1.36, -D + 0.53, 'Abrir')
    await wait(22)
    assert.ok(await p.isHidden('#hud'))
    await shot('passage' + n)
    await p.locator('#dialog[open]').waitFor({ timeout: 30000 })
  }
  await p.getByText('Has escapado').waitFor({ timeout: 10000 })
  assert.equal(await saved(), null)
  assert.deepEqual(errors, [])
  console.log('Seis fases superadas en', url)
} catch (e) {
  await shot('failure')
  console.log(x, z, yaw, pitch, await saved())
  throw e
} finally {
  await browser.close()
  server.httpServer.close()
}
