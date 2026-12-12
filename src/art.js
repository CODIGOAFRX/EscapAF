import * as T from 'three'
export function paint(w, h, fn) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const c = el.getContext('2d')
  fn(c, w, h)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function haze() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    ;[1, 0.57, 0.29, 0.145, 0.07, 0.03, 0].forEach((a, i) =>
      g.addColorStop(i / 6, 'rgba(255,255,255,' + a + ')'),
    )
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
function stroke(c, x, y, u, v) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
function circle(c, x, y, r) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
  c.stroke()
}
export function glass(red) {
  return paint(1024, 1024, (c) => {
    c.translate(512, 512)
    c.strokeStyle = '#0c1520'
    c.lineWidth = 7
    const palette = red
      ? ['#ec4731', '#92294b', '#ffc971', '#431d42', '#ffdfb4']
      : ['#357cb3', '#6acce5', '#bdfaff', '#675287', '#fff5c3']
    c.fillStyle = '#132638'
    circle(c, 0, 0, 506)
    for (let i = 0; i < 16; i++) {
      c.rotate(Math.PI / 8)
      for (let j = 0; j < 7; j++) {
        c.fillStyle = palette[((i % 2) + j) % 5]
        c.beginPath()
        c.ellipse(0, 450 - 54 * j, 75 - j * 8, 50, 0, 0, 7)
        c.fill()
        c.stroke()
      }
      c.lineWidth = 12
      stroke(c, 0, 125, 0, 480)
      c.lineWidth = 6
      for (const x of [-1, 1])
        for (let j = 0; j < 4; j++) {
          c.fillStyle = palette[(j + 1) % 5]
          circle(c, x * (67 - j * 12), 412 - j * 66, 25 - j * 3)
        }
      c.fillStyle = palette[4]
      circle(c, 0, 420, 32)
    }
    for (let r = 130; r >= 30; r -= 25) {
      c.fillStyle = palette[r % 3]
      circle(c, 0, 0, r)
    }
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6)
      c.fillStyle = palette[4]
      circle(c, 0, 91, 19)
    }
    c.lineWidth = 1.5
    for (let i = 0; i < 2800; i++) {
      const x = Math.random() * 1000 - 500,
        y = Math.random() * 1000 - 500
      if (Math.hypot(x, y) > 490) continue
      c.globalAlpha = Math.random() * 0.55
      stroke(c, x, y, x + Math.random() * 65 - 32, y + Math.random() * 70 - 35)
    }
  })
}
export function scratches() {
  return paint(2048, 1024, (c, w, h) => {
    c.lineCap = 'round'
    c.shadowColor = '#080401'
    c.shadowBlur = 6
    c.shadowOffsetY = 3
    const rand = Math.random
    function cut(x, y, u, v, l = 4) {
      c.lineWidth = l
      c.strokeStyle = '#e2d7b8'
      stroke(c, x, y, u, v)
    }
    function text(s, x, y, size) {
      c.save()
      c.translate(x, y)
      c.rotate(rand() * 0.08 - 0.04)
      c.font = `italic ${size}px Georgia`
      c.fillStyle = '#f0debd'
      c.fillText(s, 0, 0)
      c.restore()
    }
    for (let i = 0; i < 185; i++) {
      const x = rand() * w,
        y = rand() * h
      c.globalAlpha = 0.16 + rand() * 0.45
      if (i % 4 === 0) text(Math.floor(rand() * 96), x, y, 25 + rand() * 42)
      else cut(x, y, x + rand() * 75 - 45, y + rand() * 125, rand() * 3)
    }
    function tally(x, y, n) {
      for (let i = 0; i < n; i++) {
        const p = x + 23 * i
        if (i % 5 === 4) cut(p - 108, y + 60, p, y + 6, 6)
        else cut(p, y + rand() * 12, p - 9 + rand() * 15, y + 55 + rand() * 18, 6)
      }
    }
    for (let i = 0; i < 12; i++) {
      c.globalAlpha = 0.4 + rand() * 0.45
      tally(40 + i * 167, 40 + rand() * 60, 5)
      tally(20 + i * 170, 870 + rand() * 70, 5)
    }
    c.globalAlpha = 1
    text('SIGUE', 32, 338, 62)
    text('el hilo', 72, 404, 58)
    text('NO DUERMAS', 940, 282, 48)
    text('Elías', 1720, 850, 53)
    ;['LUNA', 'ESTRELLA', 'SOL'].forEach((s, i) => {
      const x = 315 + 455 * i
      text(s, x, 495, 54)
      tally(x, 536, [7, 9, 6][i])
      text('− ' + [2, 1, 3][i], x + 240, 599, 68)
    })
    for (const [x, y, a] of [
      [85, 530, 1.1],
      [236, 760, -0.25],
      [520, 715, 0],
      [852, 717, 0.18],
      [1200, 746, -0.08],
      [1570, 700, -0.92],
      [1680, 420, -0.21],
      [1880, 405, 0.94],
    ]) {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      cut(0, 0, 158, -6, 8)
      cut(105, -37, 158, -6, 8)
      cut(121, 32, 158, -6, 8)
      c.restore()
    }
    c.shadowBlur = 0
    c.shadowOffsetY = 0
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 75000; i++) c.fillRect(rand() * w, rand() * h, rand() * 4, rand() * 5)
  })
}
export function clock() {
  return paint(512, 512, (c) => {
    c.translate(256, 256)
    c.fillStyle = '#ecd2a2'
    c.strokeStyle = '#46271a'
    c.lineWidth = 5
    circle(c, 0, 0, 249)
    circle(c, 0, 0, 223)
    circle(c, 0, 0, 157)
    c.fillStyle = '#351d16'
    c.textAlign = 'center'
    c.font = 'bold 40px Georgia'
    ;['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s) => {
      c.fillText(s, 0, -177)
      c.rotate(Math.PI / 6)
    })
    for (let i = 0; i < 60; i++) {
      stroke(c, 0, 228, 0, 241)
      c.rotate(Math.PI / 30)
    }
  })
}
export function storm(canvas) {
  const c = canvas.getContext('2d'),
    drops = Array.from({ length: 400 }, () => [Math.random(), Math.random(), 0.2 + 0.8 * Math.random()])
  let last = 0
  function frame(t) {
    requestAnimationFrame(frame)
    if (canvas.parentElement.hidden || t - last < 32) return
    const dt = Math.min(0.09, (t - last) / 1000)
    last = t
    const w = (canvas.width = innerWidth),
      h = (canvas.height = innerHeight)
    drops.forEach((v, i) => {
      const ember = i % 9 === 0,
        s = v[2]
      v[1] = (1 + v[1] + dt * s * (ember ? -0.09 : 1.04)) % 1
      v[0] = (1 + v[0] - dt * 0.065 * s) % 1
      const x = v[0] * w,
        y = v[1] * h
      if (ember) {
        c.fillStyle = '#ffaf56'
        c.globalAlpha = 0.75 * s * (0.5 + 0.5 * Math.sin(i + t / 1700))
        c.beginPath()
        c.arc(x, y, s * 2.7, 0, 7)
        c.fill()
      } else {
        c.globalAlpha = 0.22 * s * v[0]
        c.strokeStyle = '#d3ecff'
        stroke(c, x, y, x - 3 * s, y + 25 * s)
      }
    })
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(frame)
}
export function brocade(color, flag) {
  return paint(512, 1024, (c, w, h) => {
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    c.strokeStyle = c.fillStyle = '#be9552'
    for (let i of [12, 22, 47, 51]) {
      c.lineWidth = i === 22 ? 6 : 2
      c.strokeRect(i, i, w - 2 * i, h - 2 * i)
    }
    for (let i of [1, -1]) {
      c.save()
      if (i === -1) {
        c.translate(w, h)
        c.rotate(Math.PI)
      }
      for (let j = 40; j < 1000; j += 24) {
        c.save()
        c.translate(34, j)
        c.rotate(Math.PI / 4)
        c.fillRect(-4, -4, 8, 8)
        c.restore()
      }
      c.restore()
    }
    c.translate(256, 512)
    c.lineWidth = 3
    for (let r of [99, 115, 148]) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.stroke()
    }
    for (let j = 0; j < 16; j++) {
      c.beginPath()
      c.ellipse(0, 131, 18, 14, 0, 0, Math.PI * 2)
      c.stroke()
      c.beginPath()
      c.moveTo(-14, 148)
      c.lineTo(0, j % 4 ? 173 : 218)
      c.lineTo(14, 148)
      c.stroke()
      c.rotate(Math.PI / 8)
    }
    c.beginPath()
    c.arc(0, -29, 32, 0, Math.PI * 2)
    c.fill()
    c.beginPath()
    c.moveTo(0, -25)
    c.lineTo(-26, 65)
    c.lineTo(26, 65)
    c.fill()
    c.translate(-256, -512)
    for (let i = 0; i < 80000; i++) {
      c.fillStyle = Math.random() > 0.5 ? '#0004' : '#fff1'
      c.fillRect(Math.random() * w, Math.random() * h, 2, 4)
    }
    if (flag) {
      c.globalCompositeOperation = 'destination-out'
      for (let x = 0; x < w; x++) {
        const d = (110 * Math.abs(x - w / 2)) / 256 + Math.random() * 15 + 10 * Math.sin(x * 0.15)
        c.fillRect(x, h - d, 1, d)
      }
    }
  })
}
export function lancet() {
  return paint(256, 1024, (c, w, h) => {
    c.beginPath()
    c.moveTo(0, h)
    c.lineTo(0, 250)
    c.quadraticCurveTo(0, 100, 128, 0)
    c.quadraticCurveTo(w, 100, w, 250)
    c.lineTo(w, h)
    c.clip()
    c.fillStyle = '#141d32'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 32; j++) {
        c.save()
        c.translate(i * 32 + 16, j * 32)
        c.rotate(Math.PI / 4)
        c.fillStyle = ['#427db1', '#1c376d', '#e3b989', '#962e3a', '#9ccdf9'][Math.floor(Math.random() * 5)]
        c.fillRect(-10, -10, 20, 20)
        c.restore()
      }
    c.lineWidth = 9
    c.strokeStyle = '#191626'
    for (let y of [265, 480, 810]) {
      c.fillStyle = '#d5ad5c'
      circle(c, 128, y, 93)
      c.fillStyle = '#224471'
      circle(c, 128, y, 76)
      c.save()
      c.translate(128, y)
      for (let j = 0; j < 8; j++) {
        c.rotate(Math.PI / 4)
        c.fillStyle = '#cc4960'
        circle(c, 0, 48, 20)
      }
      c.fillStyle = '#fff5ca'
      circle(c, 0, 0, 27)
      c.restore()
    }
    for (let x of [18, 238]) stroke(c, x, 0, x, h)
  })
}
