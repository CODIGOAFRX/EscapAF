import * as T from 'three'
import { paint } from './art.js'
import { stone, block, wood, oak, slate, brass, gold, iron } from './surfaces.js'

const pi = Math.PI
const wax = new T.MeshStandardMaterial({ color: 0x781817, roughness: 0.43 })
export const parchment = new T.MeshStandardMaterial({
  map: paint(512, 690, (c) => {
    const g = c.createRadialGradient(255, 320, 30, 255, 320, 412)
    g.addColorStop(0, '#deb980')
    g.addColorStop(0.83, '#b4844d')
    g.addColorStop(1, '#56381b')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 690)
    c.strokeStyle = '#5e301a'
    c.lineWidth = 4
    c.strokeRect(28, 22, 456, 646)
    c.strokeRect(40, 34, 432, 622)
    c.fillStyle = '#883119'
    c.textAlign = 'center'
    c.font = '42px Georgia'
    c.fillText('✧  LONDINIUM  ✧', 255, 112)
    c.fillStyle = '#3e2118'
    c.font = 'italic 25px Georgia'
    for (let i = 0; i < 12; i++) {
      let row = ''
      for (let j = 0; j < 24; j++) row += 'esntiliaorum   '[Math.floor(Math.random() * 15)]
      c.fillText(row, 256, 172 + i * 33)
    }
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = '#48230f22'
      c.fillRect(Math.random() * 512, Math.random() * 690, Math.random() * 4, 3)
    }
  }),
})
const velvet = new T.MeshStandardMaterial({
  color: 0x433029,
  roughness: 1,
  bumpMap: wood.map,
  bumpScale: 0.036,
  side: T.DoubleSide,
})
const verde = new T.MeshStandardMaterial({
  color: 0x1b4943,
  roughness: 0.35,
  metalness: 0.38,
  bumpMap: stone.map,
  bumpScale: 0.007,
})
export function furnish(api, decor, s, D, W, H) {
  const { scene, group, box, ball, cyl, mesh, ring, beam, flat, candles, lamp, mark, local, ticks, pool } =
    api
  const { seal, lantern, curve, spire, stained } = decor
  const n = s.level
  function turn(p, m, x, y, z, profile, segments = 32) {
    return mesh(
      p,
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        segments,
      ),
      m,
      x,
      y,
      z,
    )
  }
  function letter(p, x, y, z, angle = 0, tilt = -pi / 2, relic = true) {
    const g = group(p, x, y, z, angle)
    g.rotation.x = tilt
    const geo = new T.PlaneGeometry(0.332, 0.438, 14, 12),
      v = geo.attributes.position
    for (let j = 0; j < v.count; j++)
      v.setZ(j, 0.012 * Math.cos(v.getX(j) * 21) * Math.sin(v.getY(j) * 12) + 0.015)
    geo.computeVertexNormals()
    mesh(g, geo, parchment, 0, 0, 0)
    ball(g, wax, 0.057, -0.155, 0.035, 0.041, 0.039, 0.014)
    ring(g, brass, 0.057, -0.155, 0.049, 0.021, 0.003)
    if (relic) mark(g, 'relic', 0, 0, 0.048, 0.53)
  }
  function instrument(p, x, y, z, r) {
    cyl(p, brass, x, y, z, r, 0.038, r, 32).rotation.x = pi / 2
    ring(p, gold, x, y, z + 0.03, r * 0.961, 0.017)
    ring(p, iron, x, y, z + 0.031, r * 0.768, 0.008)
    for (let j = 0; j < 32; j++) {
      const a = (j * pi) / 16
      box(
        p,
        iron,
        x + r * 0.85 * Math.sin(a),
        y + r * 0.85 * Math.cos(a),
        z + 0.025,
        0.011,
        r * (j % 4 ? 0.067 : 0.195),
        0.022,
      ).rotation.z = -a
    }
  }
  function burial() {
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        const g = group(scene, i * 2.11, 0, j * 3.35)
        for (let h of [0.066, 0.786, 0.888]) box(g, slate, 0, h, 0, 1.25, 0.11, 2.38)
        for (let k of [-1, 1]) {
          for (let l of [-1, 1]) {
            cyl(g, slate, 0.51 * k, 0.415, l * 1.065, 0.104, 0.7, 0.117, 8)
            cyl(g, brass, 0.51 * k, 0.736, l * 1.065, 0.123, 0.052, 0.131, 8)
          }
          const side = group(g, 0.56 * k, 0, 0, (k * pi) / 2)
          for (let u of [-0.64, 0, 0.64]) seal(side, u, 0.435, 0.006, 0.219)
          seal(g, 0, 0.431, k * 1.156, 0.202)
        }
        if (i < 0 && j > 0) letter(g, -0.16, 1.08, -0.32, -0.17)
      }
  }
  function chandelier() {
    const g = group(scene, 0, n === 3 ? 4.99 : 3.66, n === 3 ? 1.31 : -0.39)
    const r = n === 3 ? 1.13 : 0.76
    cyl(g, iron, 0, (H - g.position.y) / 2, 0, 0.027, H - g.position.y)
    for (let i of [0, 0.12]) ring(g, brass, 0, i, 0, r, 0.028).rotation.x = pi / 2
    for (let j = 0; j < 12; j++) {
      const a = group(g, 0, 0, 0, (j * pi) / 6)
      cyl(a, gold, r, 0.082, 0, 0.018, 0.2)
      if (j % 3 === 0) beam(a, iron, [r, 0, 0], [0, 1.24, 0], 0.014)
      curve(
        a,
        brass,
        [
          [r, 0, 0],
          [r - 0.18, -0.21, 0],
          [r - 0.29, -0.15, 0],
          [r - 0.25, -0.094, 0],
        ],
        0.012,
        8,
      )
      if (j % 2 === 0) {
        cyl(a, brass, r, 0.15, 0, 0.108, 0.061, 0.043)
        candles(a, r + 0.134, 0.19, -0.03, 1)
      }
    }
    lantern(g, 0, -0.35, 0, 1.23)
    lamp(g, 0, -0.55, 0, 0xffac5e, 6.1, 5.7)
  }
  function cell() {
    const bed = group(scene, W - 0.89, 0, 1.33)
    box(bed, oak, 0, 0.356, 0, 1.29, 0.168, 2.55)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        const x = i * 0.583,
          z = j * 1.184
        cyl(bed, iron, x, 0.362, z, 0.042, 0.72)
        ball(bed, brass, x, 0.725, z, 0.053)
      }
    for (let i of [-1, 1]) {
      box(bed, iron, 0.629 * i, 0.436, 0, 0.031, 0.088, 2.51)
      for (let k = 0; k < 11; k++) ball(bed, brass, 0.647 * i, 0.431, -1.15 + 0.23 * k, 0.02)
    }
    box(bed, 0x6a5941, 0, 0.495, 0, 1.184, 0.134, 2.388)
    ball(bed, 0x746550, 0, 0.641, 0.868, 0.5, 0.136, 0.307)
    const cloth = new T.PlaneGeometry(1.65, 1.73, 54, 46),
      v = cloth.attributes.position
    for (let j = 0; j < v.count; j++) {
      const u = v.getX(j),
        z = v.getY(j) - 0.27
      const fold =
        0.021 * Math.cos(z * 17 + u * 5) +
        0.013 * Math.sin(u * 19 + z * 6) +
        0.009 * Math.sin(u * 29 - z * 13)
      const drape = Math.max(0, Math.abs(u) - 0.573)
      v.setXYZ(
        j,
        Math.min(0.676, Math.abs(u)) * Math.sign(u) + fold * 0.37,
        0.613 + fold - drape * 1.59,
        z + u * 0.098,
      )
    }
    cloth.computeVertexNormals()
    mesh(bed, cloth, velvet, 0, 0, 0)
    letter(bed, -0.283, 0.688, -0.72, 0.59)
    const bucket = group(scene, W - 1.11, 0, -1.39)
    turn(
      bucket,
      wood,
      0,
      0,
      0,
      [
        [0.168, 0.004],
        [0.241, 0.425],
        [0.212, 0.431],
        [0.151, 0.065],
        [0, 0.065],
      ],
      14,
    )
    for (let h of [0.077, 0.354]) cyl(bucket, iron, 0, h, 0, 0.183 + h * 0.169, 0.034)
    ring(bucket, iron, 0, 0.385, 0, 0.229, 0.011)
    pool(scene, W - 1.11, 0.011, -1.39, 1.23, 1.23, 0, 0.92)
    for (let k = 0; k < 155; k++) {
      const x = (Math.random() > 0.5 ? 1 : -1) * (W - 0.42 - Math.random() ** 3 * 1.4),
        z = (Math.random() - 0.5) * (2 * D - 0.36)
      const r = 0.014 + 0.052 * Math.random()
      const geo = new T.DodecahedronGeometry(r)
      const o = mesh(scene, geo, k % 3 ? slate : block, x, 0.012, z)
      o.scale.set(1, 0.52, 1.6)
      o.rotation.y = k
    }
    const chain = group(scene, -W + 0.415, H, 2.49)
    for (let j = 0; j < 17; j++) {
      const a = ring(chain, iron, 0, -j * 0.121, 0, 0.059, 0.012)
      a.scale.y = 1.6
      a.rotation.y = (j % 2) * 1.47
    }
    lantern(chain, 0, -2.36, 0, 0.96)
    lamp(chain, 0.22, -2.3, 0.04, 0xff9a54, 3.8, 3.2)
  }
  function jar(p, x, i) {
    const g = group(p, x, 1, 0)
    g.scale.setScalar([1, 0.83, 0.68][i])
    turn(g, verde, 0, 0, 0, [
      [0, 0],
      [0.196, 0],
      [0.196, 0.047],
      [0.126, 0.094],
      [0.131, 0.132],
      [0.204, 0.203],
      [0.251, 0.32],
      [0.268, 0.461],
      [0.242, 0.58],
      [0.154, 0.685],
      [0.134, 0.704],
      [0.134, 0.784],
      [0.178, 0.82],
      [0.162, 0.844],
      [0.12, 0.816],
      [0.115, 0.714],
      [0.21, 0.552],
      [0.234, 0.43],
      [0.176, 0.274],
      [0, 0.184],
    ])
    for (let [r, h] of [
      [0.186, 0.042],
      [0.148, 0.168],
      [0.268, 0.443],
      [0.263, 0.491],
      [0.166, 0.683],
      [0.177, 0.825],
    ])
      ring(g, brass, 0, h, 0, r, 0.013).rotation.x = pi / 2
    for (let k of [-1, 1])
      curve(
        g,
        gold,
        [
          [0.142 * k, 0.752, 0],
          [0.32 * k, 0.78, 0],
          [0.338 * k, 0.663, 0],
          [0.243 * k, 0.534, 0],
        ],
        0.023,
      )
    for (let j = 0; j < 16; j++) {
      const a = group(g, 0, 0.396, 0, (pi * j) / 8)
      ball(a, brass, 0, 0, 0.257, 0.012, 0.029, 0.012)
    }
    const water = cyl(g, local(new T.MeshBasicMaterial({ color: 0x60b5c5 })), 0, 0.796, 0, 0.123, 0.01)
    water.userData.dynamic = true
    ticks.push(() => (water.visible = s.jars[i] > 0))
  }
  function mechanism(station) {
    if (n === 4) {
      burial()
      for (let j = 0; j < 3; j++) jar(station, (j - 1) * 0.68, j)
    }
    if (n === 1) {
      const boxStack = group(scene, -1.56, 1.01, -2)
      letter(boxStack, 0, 0.008, 0.01, 0.16)
      for (let j of [-1, 1])
        for (let i of [-1, 1]) {
          const g = group(scene, -2.08 + j * 0.52, 0, -2.5 + i * 0.5)
          for (let k of [-1, 1]) {
            box(g, oak, 0, 0.51 + k * 0.391, 0.49, 0.966, 0.083, 0.05)
            for (let l of [-1, 1]) ball(g, brass, 0.32 * l, 0.51 + k * 0.391, 0.523, 0.024)
          }
          box(g, oak, 0, 0.51, 0.49, 1.102, 0.087, 0.046).rotation.z = 0.763
        }
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.36
        box(station, brass, x, 1.277, -0.14, 0.287, 0.109, 0.032)
        const names = ['LOBO', 'TORRE', 'CUERVO', 'CRUZ', 'CORONA']
        const mat = local(
          new T.MeshStandardMaterial({
            map: paint(256, 96, (c) => {
              c.fillStyle = '#c39855'
              c.fillRect(0, 0, 256, 96)
              c.textAlign = 'center'
              c.fillStyle = '#291607'
              c.font = 'bold 48px Georgia'
              c.fillText(names[i], 128, 65, 231)
            }),
          }),
        )
        flat(station, mat, x, 1.277, -0.12, 0.28, 0.099)
      }
    }
    if (n === 2 || n === 5) {
      const g = group(scene, 0, 0, D - 0.24, pi)
      box(g, oak, 0, 1.286, 0, 1.22, 1.37, 0.13)
      for (let i of [-1, 1]) {
        box(g, brass, i * 0.55, 1.286, 0.096, 0.043, 1.27, 0.065)
        box(g, brass, 0, 1.286 + i * 0.616, 0.096, 1.1, 0.051, 0.065)
      }
      if (n === 2) {
        letter(g, 0, 1.287, 0.138, 0, 0)
        for (let j of [-1, 1]) seal(g, j * 0.359, 1.287, 0.134, 0.121)
        chandelier()
      } else {
        instrument(g, 0, 1.286, 0.151, 0.498)
        seal(g, 0, 1.286, 0.215, 0.334)
        mark(g, 'relic', 0, 1.286, 0.26, 0.655)
      }
    }
    if (n === 3) {
      const altar = group(scene, -1.56, 1.97, -D + 0.23)
      box(altar, oak, 0, 0, 0, 0.643, 0.729, 0.102)
      letter(altar, 0, 0, 0.08, 0, 0)
      chandelier()
      for (let z of [-4.7, -2.62, 0.65, 3.97])
        for (let sign of [-1, 1]) {
          const p = group(scene, sign * 1.98, 0, z)
          for (let i of [-1, 1]) {
            box(p, wood, 0, i * 0.241 + 0.85, 0.288, 1.64, 0.041, 0.044)
            box(p, oak, i * 0.82, 0.51, 0, 0.09, 0.855, 0.54)
            cyl(p, wood, i * 0.819, 0.841, 0.214, 0.057, 0.67)
            ball(p, brass, i * 0.819, 1.225, 0.214, 0.073)
          }
          for (let j of [-1, 0, 1]) {
            box(p, wood, j * 0.511, 0.85, 0.282, 0.043, 0.54, 0.037)
          }
        }
    }
    if (n === 5) {
      for (let sign of [-1, 1]) {
        box(station, oak, 0.44 * sign, 1.1, 0, 0.594, 0.2, 0.693)
        for (let k of [-1, 1]) box(station, brass, 0.44 * sign + 0.208 * k, 1.187, 0, 0.029, 0.061, 0.681)
        instrument(station, 0.44 * sign, 1.406, -0.15, 0.202)
      }
    }
  }
  function desk(p) {
    const ink = group(p, 0.54, 1, 0.273)
    turn(ink, iron, 0, 0, 0, [
      [0, 0],
      [0.082, 0],
      [0.087, 0.1],
      [0.044, 0.14],
      [0.044, 0.18],
      [0.035, 0.18],
      [0.035, 0.1],
    ])
    cyl(ink, gold, 0, 0.143, 0, 0.051, 0.02)
    const pen = group(ink, 0, 0.173, 0)
    pen.rotation.z = -0.49
    cyl(pen, brass, 0, 0.235, 0, 0.004, 0.51)
    for (let j = 0; j < 23; j++) {
      const u = 0.144 + j * 0.014
      for (let k of [-1, 1])
        beam(pen, 0x927c62, [0, u, 0], [k * 0.051 * Math.sin((j / 23) * pi), u + 0.042, 0], 0.006)
    }
    for (let i = 0; i < 3; i++) {
      const x = -0.566 + i * 0.13
      cyl(p, 0xb58a5b, x, 1.047, -0.173, 0.048, 0.46).rotation.x = pi / 2
      cyl(p, wax, x, 1.047, -0.173, 0.052, 0.037).rotation.x = pi / 2
    }
  }
  if (!n) cell()
  return { mechanism, desk, instrument }
}
