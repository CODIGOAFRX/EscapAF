import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initial, change, solved, response, capacity, seals } from '../src/story.js'

function permutations(list) {
  return list.length
    ? list.flatMap((i) => permutations(list.filter((j) => i !== j)).map((p) => [i, ...p]))
    : [[]]
}

test('I · la cuenta sigue entre estancias y no descuenta dos veces los días sin pan', () => {
  const s = initial(0)
  let d = 0
  s.code = [7, 9, 6, 10].map(
    (days) => Array.from({ length: days }, () => ++d).filter((d) => d % 3 && d % 5).length,
  )
  assert.equal(d, 32)
  assert.ok(solved(s))
})
test('II · solo una de las 120 ordenaciones respeta el lacre y cinco testimonios', () => {
  const orders = permutations([0, 1, 2, 3, 4]).filter((p) => {
    const [wolf, tower, raven, cross, crown] = [0, 1, 2, 3, 4].map((k) => p.indexOf(k) + 1)
    const truths = [
      wolf < tower,
      Math.abs(tower - raven) === 2,
      cross === crown + 1,
      raven > wolf,
      tower === 1 || tower === 5,
      crown === 3,
    ]
    return wolf + tower === 6 && raven % 2 === 0 && truths.filter(Boolean).length === 5
  })
  assert.equal(orders.length, 1)
  assert.ok(solved({ ...initial(1), order: orders[0] }))
})
test('III · solo hay un reparto posible de las doce pulsaciones', () => {
  const matches = []
  for (let a = 0; a <= 12; a++)
    for (let b = 0; b <= 12 - a; b++)
      for (let c = 0; c <= 12 - a - b; c++) {
        const s = initial(2),
          counts = [a, b, c, 12 - a - b - c]
        counts.forEach((v, i) => {
          for (let k = 0; k < v; k++) change(s, i)
        })
        assert.ok(!change(s, 0))
        if (s.wheels.join('') === '1630') {
          assert.ok(solved(s))
          matches.push(counts)
        }
      }
  assert.deepEqual(matches, [[3, 4, 2, 3]])
})
test('IV · cambio de orden y tres transformaciones', () =>
  assert.deepEqual(response, [3, 4, 2, 4, 1, 3, 1, 3, 4]))
test('V · búsqueda en anchura del reparto más corto, sin perder agua', () => {
  const queue = [initial(4)],
    seen = new Set()
  while (queue.length) {
    const s = queue.shift(),
      id = s.jars.join(',')
    if (seen.has(id)) continue
    seen.add(id)
    if (id === '6,6,0') {
      assert.equal(s.moves.length, 11)
      assert.ok(solved(s))
      assert.ok(!change(s, 1, 0))
      return
    }
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const next = structuredClone(s)
        if (!change(next, i, j)) continue
        assert.equal(
          next.jars.reduce((a, b) => a + b),
          12,
        )
        assert.ok(next.jars.every((a, k) => a >= 0 && a <= capacity[k]))
        queue.push(next)
      }
  }
  assert.fail('Sin salida')
})
test('VI · círculo de sellos y ajuste de la hora reflejada', () => {
  const s = initial(5),
    wheel = [0, 1, 2, 3, 4]
  let i = 0,
    minutes = 720 - 8 * 60 - 20
  while (wheel.length) {
    i = (i + 2) % wheel.length
    const [v] = wheel.splice(i, 1)
    minutes += Number(seals[v].at(-1)) * 5 * (s.order.length % 2 ? -1 : 1)
    s.order.push(v)
  }
  s.hour = Math.floor(minutes / 60)
  s.minutes = minutes % 60
  assert.ok(solved(s))
})
