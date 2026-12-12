import * as T from 'three'
import { stone, block, slate, wood, oak, iron, brass, gold, skyline, panes, soot } from './surfaces.js'
const pi = Math.PI
export function mason(api) {
  const {
    scene,
    group,
    box,
    mesh,
    cyl,
    ring,
    beam,
    ball,
    flat,
    sprite,
    arch,
    pillar,
    local,
    ticks,
    candles,
    lamp,
  } = api

  function curve(p, m, points, t = 0.014, steps = 16) {
    const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
    return mesh(p, new T.TubeGeometry(path, steps, t, 6), m, 0, 0, 0)
  }
  function spire(p, x, y, z, h) {
    const g = group(p, x, y, z)
    g.scale.setScalar(h)
    cyl(g, slate, 0, 0.14, 0, 0.102, 0.28, 0.12, 8)
    cyl(g, slate, 0, 0.58, 0, 0.009, 0.68, 0.131, 8)
    for (let j = 0; j < 4; j++)
      cyl(g, j === 0 ? brass : slate, 0, 0.25 + j * 0.145, 0, 0.14 - 0.026 * j, 0.033, 0.15 - 0.026 * j, 8)
    ball(g, brass, 0, 0.93, 0, 0.041, 0.067, 0.041)
  }
  function stained(p, x, y, z, w, h, index) {
    // Recorta cada lanceta en geometría para que el remate conserve la silueta de arco.
    const g = new T.PlaneGeometry(w, h, 32, 1),
      v = g.attributes.position,
      uv = g.attributes.uv
    for (let i = 0; i < v.count; i++) {
      const u = uv.getX(i),
        cut = 1 - 0.209 * (1 - Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1))))
      const top = uv.getY(i) * cut
      uv.setXY(i, (index + 0.012 + u * 0.976) / 3, top)
      v.setY(i, h * (top - 0.5))
    }
    mesh(p, g, panes, x, y, z)
    for (let side of [-1, 1]) {
      const u = x + side * w * 0.53
      cyl(p, slate, u, y - h * 0.102, z + 0.014, 0.049, h * 0.808)
      cyl(p, brass, u, y - h * 0.102, z + 0.067, 0.012, h * 0.808)
      spire(p, u, y + h * 0.26, z + 0.023, w * 0.64)
    }
    arch(p, x, y + h * 0.291, z + 0.016, w * 0.53, h * 0.211, slate, 0.055)
    box(p, slate, x, y - h * 0.5, z, w * 1.15, 0.095, 0.25)
    for (let i of [0.22, 0.56, 0.81]) box(p, iron, x, y + h * (i - 0.5), z + 0.025, w, 0.019, 0.018)
  }
  function lantern(p, x, y, z, scale = 1) {
    const g = group(p, x, y, z)
    g.scale.setScalar(scale)
    cyl(g, iron, 0, -0.24, 0, 0.173, 0.089, 0.092, 6)
    cyl(g, brass, 0, -0.183, 0, 0.168, 0.034, 0.168, 6)
    cyl(g, iron, 0, 0.243, 0, 0.043, 0.15, 0.217, 6)
    cyl(g, brass, 0, 0.169, 0, 0.201, 0.026, 0.188, 6)
    const hot = local(new T.MeshBasicMaterial({ color: new T.Color(4, 1.52, 0.38) }))
    cyl(g, hot, 0, 0, 0, 0.177, 0.34, 0.143, 6)
    for (let j = 0; j < 6; j++) {
      const u = group(g, 0, 0, 0, (j * pi) / 3)
      beam(u, iron, [0, -0.18, 0.15], [0, 0.18, 0.192], 0.016)
    }
    ring(g, iron, 0, 0.365, 0, 0.065, 0.016)
    sprite(g, 0, 0, 0, 1.8 * scale, 0xff882f, 0.45)
    sprite(g, 0, 0, 0.18, 0.73 * scale, 0xffbe5a, 0.63)
  }
  function sconce(p, x, y, z, dir) {
    const g = group(p, x, y, z, dir)
    box(g, iron, 0, 0.23, 0.04, 0.143, 0.59, 0.08)
    beam(g, iron, [0, 0.56, 0.09], [0, 0.56, 0.51], 0.026)
    curve(
      g,
      brass,
      [
        [0, 0.07, 0.07],
        [0, 0.3, 0.16],
        [0, 0.5, 0.29],
        [0, 0.56, 0.51],
      ],
      0.017,
    )
    lantern(g, 0, 0.134, 0.5, 0.98)
  }
  function seal(p, x, y, z, r) {
    ring(p, brass, x, y, z, r, 0.014)
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4
      const q = ring(p, gold, x + Math.sin(a) * r * 0.58, y + Math.cos(a) * r * 0.58, z, r * 0.181, 0.008)
      q.scale.y = 2
      q.rotation.z = -a
    }
    ball(p, brass, x, y, z, 0.04, 0.04, 0.027)
  }
  function portal(front, n) {
    // Jambas, dovelas y nervios concéntricos.
    box(front, slate, 0, 2.573, -0.064, 2.11, 0.135, 0.38)
    box(front, iron, 0, 2.51, 0.151, 1.93, 0.074, 0.09)
    for (let j = 0; j < 4; j++)
      arch(
        front,
        0,
        2.33,
        0.12 - j * 0.04,
        1.25 + j * 0.065,
        1.59 + j * 0.057,
        j === 1 ? brass : slate,
        0.047,
      )
    for (let i of [-1, 1]) {
      for (let j = 0; j < 9; j++) {
        const a = ((j + 0.5) * pi) / 27
        const x = i * 1.29 * (2 * Math.cos(a) - 1),
          y = 2.33 + 1.89 * Math.sin(a)
        box(front, block, x, y, 0.016, 0.42, 0.252, 0.24).rotation.z = i * Math.atan(1.37 * Math.tan(a))
      }
      for (let j = 0; j < 8; j++) {
        box(front, j % 2 ? block : slate, i * 1.178, 0.154 + 0.303 * j, -0.016, 0.402, 0.294, 0.438)
      }
      spire(front, i * 1.13, 2.44, 0.165, 1.06)
      for (let j of [-1, 1]) spire(front, i * 1.13 + j * 0.16, 2.44, 0.142, 0.62)
      for (let j = 0; j < 4; j++)
        cyl(front, slate, i * 1.56, 0.932 - j * 0.087, 0.265, 0.27 - 0.048 * j, 0.09, 0.223 - 0.048 * j, 8)
    }
    if (n > 0 && n < 5) seal(front, 0, 2.99, 0.155, 0.325)
    const pivot = group(front, -0.925, 0, 0.09, 0, true)
    const door = group(pivot)
    if (n !== 0) {
      for (let j = 0; j < 12; j++) {
        const x = 0.077 + j * 0.154
        box(door, j % 2 ? oak : wood, x, 1.252, 0, 0.152, 2.5, 0.118)
      }
      for (let i of [-1, 1]) {
        const cx = 0.925 + i * 0.415
        for (let y of [0.66, 1.81]) {
          box(door, oak, cx, y, 0.062, 0.729, 0.96, 0.069)
          for (let k of [-1, 1]) {
            box(door, wood, cx + k * 0.344, y, 0.11, 0.053, 0.989, 0.06)
            box(door, wood, cx, y + k * 0.449, 0.11, 0.693, 0.071, 0.06)
            box(door, brass, cx + k * 0.3, y, 0.107, 0.013, 0.83, 0.018)
          }
          arch(door, cx, y + 0.05, 0.113, 0.265, 0.354, brass, 0.019)
          for (let k of [-1, 1]) cyl(door, brass, cx + k * 0.264, y - 0.155, 0.113, 0.018, 0.411)
          seal(door, cx, y - 0.048, 0.12, 0.17)
        }
      }
    } else {
      for (let i = 0; i < 11; i++) {
        const x = 0.185 * i
        cyl(door, iron, x, 1.251, 0, 0.034, 2.5, 0.036, 10)
        for (let y of [0.25, 1.25, 2.25]) {
          cyl(door, brass, x, y, 0, 0.057, 0.137, 0.057, 8)
          for (let k of [-1, 1]) cyl(door, iron, x, y + k * 0.083, 0, 0.059, 0.032, 0.061, 8)
        }
        if (i < 10)
          for (let y of [0.47, 2.03]) {
            const q = ring(door, iron, x + 0.0925, y, 0, 0.086, 0.013)
            q.scale.y = 1.54
          }
      }
    }
    const z = n ? 0.137 : 0.051
    for (let y of [0.25, 1.25, 2.25]) {
      box(door, iron, 0.923, y, z, 1.86, 0.13, 0.082)
      for (let k of [-1, 1]) box(door, brass, 0.923, y + k * 0.051, z + 0.042, 1.84, 0.01, 0.014)
      for (let i = 0; i <= 10; i++) ball(door, brass, i * 0.177 + 0.034, y, z + 0.042, 0.029, 0.029, 0.019)
      cyl(door, brass, 0.021, y, 0.045, 0.064, 0.287)
      for (let k of [-1, 1]) {
        curve(
          door,
          iron,
          [
            [0.13, y, z + 0.025],
            [0.36, y + 0.116 * k, z + 0.03],
            [0.455, y + 0.14 * k, z + 0.03],
            [0.492, y + 0.091 * k, z + 0.03],
            [0.445, y + 0.067 * k, z + 0.03],
          ],
          0.023,
        )
      }
    }
    box(door, brass, 1.564, 1.196, z + 0.06, 0.248, 0.313, 0.066)
    box(door, iron, 1.564, 1.196, z + 0.096, 0.194, 0.264, 0.017)
    ring(door, gold, 1.564, 1.221, z + 0.119, 0.044, 0.008)
    ball(door, 0x080708, 1.564, 1.221, z + 0.11, 0.028)
    ring(door, brass, 1.564, 1.076, z + 0.155, 0.093, 0.017)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) ball(door, gold, 1.564 + i * 0.106, 1.196 + j * 0.132, z + 0.095, 0.014)
    return pivot
  }
  function passage(D, n) {
    const hall = group(scene, 0, 0, -D)
    const length = 11.4
    for (let i of [-1, 1]) {
      box(hall, stone, i * 1.816, 2, -length / 2, 0.27, 4, length)
      box(hall, slate, i * 1.64, 0.18, -length / 2, 0.24, 0.36, length)
      for (let j = 0; j < 4; j++) {
        const z = -1.52 - 2.66 * j
        const side = group(hall, 1.665 * i, 0, z, (-i * pi) / 2)
        flat(side, soot, 0, 1.48, 0.01, 2.6, 2.94)
        if (j % 2 === (i === 1 ? 0 : 1)) {
          sconce(side, 0, 1.7, 0, 0)
        } else {
          stained(side, 0, 1.85, 0.024, 0.89, 2.3, (j + n) % 3)
        }
      }
    }
    box(hall, stone, 0, 3.98, -length / 2, 3.4, 0.15, length)
    for (let j = 0; j < 5; j++) {
      const z = -0.34 - 2.66 * j
      for (let i of [-1, 1]) {
        pillar(hall, i * 1.42, z, 2.32, 0.153)
        if (j < 4) {
          const aisle = group(hall, i * 1.42, 0, z - 1.33, pi / 2)
          arch(aisle, 0, 2.32, 0, 1.33, 1.4, slate, 0.113)
        }
      }
      arch(hall, 0, 2.32, z, 1.42, 1.44, slate, 0.126)
      arch(hall, 0, 2.32, z + 0.02, 1.31, 1.33, brass, 0.027)
      if (j === 2 || j === 4) {
        cyl(hall, iron, 0, 3.49, z, 0.016, 0.68)
        lantern(hall, 0, 2.845, z, 0.87)
      }
    }
    for (let j = 0; j < 7; j++) {
      box(hall, block, 0, 0.061 * (j + 1), -8.6 - j * 0.413, 3.31, 0.119 * (j + 1), 0.42)
    }
    for (let side of [-1, 1]) {
      candles(hall, 1.16 * side, 0, -3.53, 4)
      candles(hall, 1.21 * side, 0.834, -11.03, 4)
      for (let j = 0; j < 14; j++) {
        const x = side * (0.21 + j * 0.096)
        cyl(hall, iron, x, 1.19, -11, 0.017, 0.84)
        cyl(hall, brass, x, 1.61, -11, 0.003, 0.175, 0.038)
      }
    }
    // El horizonte queda más allá de la barandilla, con paralaje durante el avance.
    flat(hall, skyline, 0, 0.88, -14.5, 12, 6)
    lamp(hall, -1.03, 1.68, -2.36, 0xff8c39, 7.3, 5.1)
    lamp(hall, 0.91, 2.05, -5.35, 0x8ddaff, 14, 6.6)
    lamp(hall, 0, 2.1, -9.6, 0xffb257, 11, 7)
    sprite(hall, 0, 2.34, -10.65, 5, 0x98dcff, 0.41)
  }
  return { portal, passage, spire, seal, sconce, lantern, stained, curve }
}
