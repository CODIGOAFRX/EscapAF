import { furnish, parchment } from './objects.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Optics } from './optics.js'
import { mason } from './gallery.js'
import {
  stone,
  block,
  floor,
  wood,
  oak,
  slate,
  gold,
  iron,
  brass,
  studio,
  soot,
  skyline,
} from './surfaces.js'
import { brocade, glass, scratches, clock, haze } from './art.js'
const pi = Math.PI,
  V = T.Vector3,
  rand = Math.random
const environment = studio()
const materials = new Map()
function mat(color) {
  if (color.isMaterial) return color
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.72 }))
  return materials.get(color)
}
const red = 0x561722,
  black = 0x0b090f
const light = (color, map) => new T.MeshBasicMaterial({ color, map: map || null, transparent: !!map })
const glow = haze(),
  roses = [glass(false), glass(true)],
  chalk = light(0xdfc9a8, scratches()),
  dial = light(0xcbb68c, clock())
const flameMat = light(new T.Color(6, 3.54, 1.63)),
  page = 0xebcd96

const banners = ['#711b22', '#182d42'].map(
  (color) => new T.MeshStandardMaterial({ map: brocade(color, true), alphaTest: 0.5, side: T.DoubleSide }),
)
const carpet = new T.MeshStandardMaterial({ map: brocade('#572129', false), roughness: 1 })
export class World {
  constructor(canvas) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = T.PCFShadowMap
    this.quality = 1
    this.frames = 0
    this.total = 0
    this.cam = new T.PerspectiveCamera(68, 1, 0.045, 65)
    this.fx = new Optics(this.renderer, this.cam)
    this.fx.wetStone(floor)
    this.resize()
  }
  resize() {
    const { renderer: r, cam } = this
    r.setPixelRatio(
      Math.min(devicePixelRatio, 1.65, Math.sqrt(2150000 / (innerWidth * innerHeight))) * this.quality,
    )
    r.setSize(innerWidth, innerHeight, false)
    cam.aspect = innerWidth / innerHeight
    cam.fov = cam.aspect < 1 ? 79 : 68
    cam.updateProjectionMatrix()
    this.fx.resize()
  }
  build(s) {
    if (this.scene) {
      const removed = new Set()
      this.scene.traverse((o) => {
        o.geometry?.dispose()
        o.shadow?.dispose()
        if (o.material?.userData.local) removed.add(o.material)
      })
      removed.forEach((m) => {
        if (m.map !== glow && !roses.includes(m.map)) m.map?.dispose()
        m.dispose()
      })
    }
    const n = s.level,
      W = [3, 4, 4.6, 5, 4, 4.7][n],
      D = [3.5, 4, 5, 6.5, 5, 5][n],
      H = [4.3, 5.4, 6.4, 9, 5.3, 8][n]
    const scene = (this.scene = new T.Scene()),
      ticks = (this.ticks = []),
      spots = (this.spots = []),
      walls = (this.walls = [])
    this.W = W
    this.D = D
    this.time = 0
    this.open = 0
    this.shock = 0
    scene.environment = environment
    scene.environmentIntensity = 0.46
    scene.background = new T.Color(0x0b121a)
    scene.fog = new T.FogExp2(n === 4 ? 0x132520 : 0x10212a, n === 3 ? 0.057 : 0.073)
    function add(p, o, x, y, z) {
      p.add(o)
      o.position.set(x, y, z)
      return o
    }
    function group(p, x = 0, y = 0, z = 0, a = 0, dynamic = false) {
      let g = add(p, new T.Group(), x, y, z)
      g.rotation.y = a
      g.userData.dynamic = dynamic
      return g
    }
    function mesh(p, g, m, x, y, z) {
      return add(p, new T.Mesh(g, mat(m)), x, y, z)
    }
    function box(p, m, x, y, z, w, h, d) {
      const g = new T.BoxGeometry(w, h, d)
      if (m.map) {
        const uv = g.attributes.uv,
          scale = m === wood || m === oak ? 1.4 : m === floor ? 3 : 2.6
        for (let i = 0; i < uv.count; i++) {
          let f = Math.floor(i / 8)
          uv.setXY(i, (uv.getX(i) * (f === 0 ? d : w)) / scale, (uv.getY(i) * (f === 1 ? d : h)) / scale)
        }
      }
      return mesh(p, g, m, x, y, z)
    }
    function cyl(p, m, x, y, z, r, h, bot = r, seg = 16) {
      return mesh(p, new T.CylinderGeometry(r, bot, h, seg), m, x, y, z)
    }
    function ball(p, m, x, y, z, r, ry = r, rz = r) {
      let o = mesh(p, new T.SphereGeometry(1, 14, 10), m, x, y, z)
      o.scale.set(r, ry, rz)
      return o
    }
    function ring(p, m, x, y, z, r, t) {
      return mesh(p, new T.TorusGeometry(r, t, 6, 36), m, x, y, z)
    }
    function beam(p, m, a, b, r) {
      const v = new V(...a),
        u = new V(...b),
        mid = v.clone().lerp(u, 0.5)
      const o = cyl(p, m, ...mid.toArray(), r, v.distanceTo(u), r, 8)
      o.quaternion.setFromUnitVectors(new V(0, 1, 0), u.sub(v).normalize())
      return o
    }
    function local(m) {
      m.userData.local = true
      return m
    }
    function flat(p, m, x, y, z, w, h) {
      return mesh(p, new T.PlaneGeometry(w, h), m, x, y, z)
    }
    function sprite(p, x, y, z, size, color, opacity = 0.6) {
      const o = add(
        p,
        new T.Sprite(
          local(
            new T.SpriteMaterial({
              map: glow,
              color,
              blending: T.AdditiveBlending,
              transparent: true,
              opacity,
              depthWrite: false,
            }),
          ),
        ),
        x,
        y,
        z,
      )
      o.scale.setScalar(size)
      return o
    }
    function pool(p, x, y, z, w, h, color, opacity = 0.4, map = glow) {
      const m = local(
        new T.MeshBasicMaterial({
          map,
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          blending: color === 0 ? T.NormalBlending : T.AdditiveBlending,
        }),
      )
      const plane = flat(p, m, x, y, z, w, h)
      plane.rotation.x = -pi / 2
      return plane
    }
    function solid(x, z, w, d) {
      walls.push([x - w / 2 - 0.28, x + w / 2 + 0.28, z - d / 2 - 0.28, z + d / 2 + 0.28])
      pool(scene, x, 0.012, z, w * 2.35, d * 2.4, 0, 0.92)
    }
    const api = {
      mark,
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
      solid,
      pool,
      chain,
    }
    const decor = mason(api)
    const { portal, passage, stained } = decor
    function mark(p, id, x, y, z, r = 0.43) {
      const g = group(p, x, y, z)
      spots.push({ id, g, r, pos: new V() })
    }
    function lamp(p, x, y, z, color, intensity, reach) {
      const l = add(p, new T.PointLight(color, intensity, reach, 1.7), x, y, z)
      const offset = rand() * 6
      ticks.push(
        (t) =>
          (l.intensity =
            intensity * (1 + 0.055 * Math.sin(t * 7 + offset) + 0.04 * Math.sin(t * 15 + offset * 2))),
      )
    }
    function candles(p, x, y, z, count = 3) {
      for (let i = 0; i < count; i++) {
        let h = 0.13 + rand() * 0.28,
          u = x + ((i % 3) - 1) * 0.134,
          v = z + Math.floor(i / 3) * 0.17 + rand() * 0.07
        cyl(p, 0xb49261, u, y + h / 2, v, 0.04, h, 0.047, 13)
        for (let j = 0; j < 5; j++) {
          const a = j * 2.4,
            drip = 0.008 + rand() * 0.05
          ball(
            p,
            0xd4b68a,
            u + Math.sin(a) * 0.04,
            y + h - drip,
            v + Math.cos(a) * 0.04,
            0.01,
            drip + 0.002,
            0.011,
          )
        }
        ball(p, 0x966d42, u, y + 0.006, v, 0.061, 0.008, 0.063)
        cyl(p, iron, u, y + h, v, 0.008, 0.06)
        let f = ball(p, flameMat, u, y + h + 0.064, v, 0.024, 0.062, 0.024)
        f.userData.dynamic = true
        sprite(p, u, y + h + 0.06, v, 0.66, 0xff8426, 0.44)
        sprite(p, u, y + h + 0.05, v, 0.23, 0xffdc6a, 1)
        ticks.push((t) => {
          f.rotation.z = Math.sin(t * 10 + u * 7) * 0.21
          f.scale.y = 0.055 + Math.sin(t * 13 + v * 9) * 0.01
        })
      }
      pool(p, x, y + 0.007, z, 1.8, 1.5, 0xff7019, 0.55)
    }
    function pillar(p, x, z, height, r) {
      cyl(p, block, x, height / 2, z, r, height, r * 1.14, 10)
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 4
        cyl(p, slate, x + Math.sin(a) * r, height / 2, z + Math.cos(a) * r, r * 0.21, height, r * 0.29, 8)
      }
      for (const y of [0.1, 0.26, 0.38, height - 0.3, height - 0.12, height]) {
        const radius = r * (y === 0.1 || y === height ? 1.85 : 1.55)
        cyl(p, y === height - 0.3 ? gold : slate, x, y, z, radius, 0.14, radius * 0.98, 8)
      }
    }
    function arch(p, x, y, z, r, h, m = slate, thick = 0.09) {
      for (let sign of [-1, 1]) {
        const pts = []
        for (let i = 0; i <= 12; i++) {
          let a = (i * pi) / 36
          pts.push(new V(x + sign * r * (2 * Math.cos(a) - 1), y + (h * Math.sin(a)) / 0.866, z))
        }
        mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, thick, 8), m, 0, 0, 0)
      }
    }
    function windowAt(p, x, y, z, r, warm = false) {
      const tex = roses[+warm]
      flat(p, local(light(0xffffff, tex)), x, y, z, 2 * r, 2 * r)
      for (let i = 0; i < 3; i++)
        ring(p, i === 1 ? gold : slate, x, y, z + 0.03, r * (1 + i * 0.086), r * 0.05)
      for (let i = 0; i < 12; i++) {
        let a = (i * pi) / 6
        ring(p, iron, x + Math.sin(a) * r * 0.77, y + Math.cos(a) * r * 0.77, z + 0.05, r * 0.195, 0.018)
      }
      sprite(p, x, y, z + 0.17, r * 4.4, warm ? 0xff4933 : 0x59acff, 0.38)
    }
    function shaft(p, x, y, r) {
      const length = Math.hypot(y, W)
      const m = local(
        new T.ShaderMaterial({
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: T.DoubleSide,
          vertexShader:
            'varying vec2 v;void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying vec2 v;void main(){float ray=0.60+0.12*sin(v.x*67.)+0.14*sin(v.x*113.);float a=pow(sin(3.14159*v.x),1.25)*ray*v.y; gl_FragColor=vec4(.37,.65,1.,a*.12);}',
        }),
      )
      for (let i = 0; i < 3; i++) {
        const o = flat(p, m, x, y / 2, W / 2, r * 2, length)
        o.rotation.order = 'XYZ'
        o.rotation.x = -Math.atan2(W, y)
        o.rotation.y = (i * Math.PI) / 3
      }
    }
    function banner(x, z, h, length, i) {
      const geo = new T.PlaneGeometry(length * 0.5, length, 32, 14),
        v = geo.attributes.position
      for (let j = 0; j < v.count; j++) v.setZ(j, 0.06 * Math.sin(v.getX(j) * 17 + v.getY(j) * 0.42))
      geo.computeVertexNormals()
      mesh(scene, geo, banners[i], x, h - length * 0.5, z)
      beam(scene, gold, [x - length * 0.31, h, z], [x + length * 0.31, h, z], 0.04)
    }
    function chain(p, x, y, z, length) {
      const g = group(p, x, y, z, 0, true)
      for (let i = 0; i < length; i++) {
        const a = ring(g, iron, 0, -0.116 * i, 0, 0.052, 0.013)
        a.scale.y = 1.6
        a.rotation.y = (i % 2) * 1.45
      }
      ring(g, iron, 0, -0.116 * length - 0.06, 0, 0.12, 0.028)
      const links = g.children.map((o) => {
        o.updateMatrix()
        const geo = o.geometry.toNonIndexed().applyMatrix4(o.matrix)
        o.geometry.dispose()
        return geo
      })
      g.clear()
      mesh(g, mergeGeometries(links), iron, 0, 0, 0)
      links.forEach((l) => l.dispose())
      ticks.push((t) => (g.rotation.z = Math.sin(t * 1.3 + x) * 0.052))
    }
    function table(x, z, a, w = 2, d = 1) {
      const g = group(scene, x, 0, z, a)
      solid(x, z, a ? d : w, a ? w : d)
      for (let i of [-1, 1])
        for (let j of [-1, 1]) {
          const u = i * (w / 2 - 0.12),
            v = j * (d / 2 - 0.12)
          cyl(g, oak, u, 0.43, v, 0.08, 0.86, 0.055, 8)
          for (let h of [0.12, 0.66, 0.77]) cyl(g, h === 0.66 ? gold : wood, u, h, v, 0.1, 0.07, 0.092, 8)
        }
      box(g, oak, 0, 0.81, 0, w - 0.1, 0.22, d - 0.1)
      box(g, wood, 0, 0.96, 0, w, 0.08, d)
      box(g, gold, 0, 0.895, 0, w - 0.015, 0.023, d - 0.015)
      return g
    }
    function book(p, x, y, z) {
      const g = group(p, x, y, z, -0.17)
      g.rotation.x = 0.21
      box(g, red, 0, 0, 0, 0.84, 0.09, 0.55)
      for (let i of [-1, 1]) {
        let a = group(g, i * 0.19, 0.07, 0)
        a.rotation.z = 0.12 * i
        box(a, page, 0, 0, 0, 0.38, 0.06, 0.5)
        flat(a, parchment, 0, 0.032, 0, 0.376, 0.498).rotation.x = -pi / 2
        for (let j = 0; j < 4; j++) box(a, 0xa27d56, 0, 0.017 - j * 0.013, 0, 0.379, 0.002, 0.501)
      }
      box(g, red, 0, 0.105, 0.15, 0.035, 0.01, 0.34)
      mark(g, 'clue', 0, 0.17, 0, 0.59)
    }
    function key(p, x, y, z) {
      const g = group(p, x, y, z)
      ring(g, gold, 0, 0, 0, 0.085, 0.02)
      for (let i of [-1, 1]) ring(g, gold, i * 0.065, 0.075, 0, 0.048, 0.014)
      cyl(g, gold, 0, -0.23, 0, 0.023, 0.34)
      for (let i of [0, 1, 2]) box(g, gold, 0.04, -0.38 + 0.045 * i, 0, 0.12 - (i % 2) * 0.04, 0.025, 0.048)
      return g
    }
    function casket(p, x, y, z) {
      box(p, wood, x, y + 0.14, z, 0.7, 0.28, 0.44)
      box(p, black, x, y + 0.284, z, 0.62, 0.01, 0.37)
      const lid = group(p, x, y + 0.28, z - 0.22, 0, true)
      box(lid, oak, 0, 0.074, 0.22, 0.71, 0.148, 0.45)
      for (let i of [-1, 1]) {
        box(p, gold, x + 0.235 * i, y + 0.14, z, 0.052, 0.29, 0.46)
        box(lid, gold, i * 0.235, 0.072, 0.22, 0.055, 0.16, 0.47)
      }
      box(p, gold, x, y + 0.205, z + 0.24, 0.13, 0.14, 0.045)
      ball(p, black, x, y + 0.2, z + 0.27, 0.021)
      const k = key(p, x, y + 0.69, z)
      k.userData.dynamic = true
      k.visible = false
      ticks.push((t) => {
        lid.rotation.x += ((s.unlocked ? -1.65 : 0) - lid.rotation.x) * 0.14
        k.visible = s.unlocked && !s.item
        k.position.y = y + 0.72 + 0.034 * Math.sin(t * 3)
        k.rotation.y = t * 1.7
      })
      mark(p, 'lock', x, y + 0.36, z + 0.18, 0.59)
    }
    scene.add(new T.HemisphereLight(0xa6c8ed, 0x99827e, n === 4 ? 0.19 : 0.25))
    const moon = add(
      scene,
      new T.SpotLight(0x9bd6ff, n === 3 ? 94 : 49, 2.4 * W, 1.09, 0.67, 1.75),
      W - 0.61,
      H * 0.72,
      -D * 0.47,
    )
    moon.target.position.set(-W * 0.49, 0.3, 0.62)
    scene.add(moon.target)
    moon.castShadow = true
    moon.shadow.mapSize.set(1024, 1024)
    moon.shadow.bias = -0.00027
    moon.shadow.normalBias = 0.021
    moon.shadow.camera.near = 0.23
    moon.shadow.autoUpdate = false
    moon.shadow.needsUpdate = true
    const lantern = add(scene, new T.PointLight(0xffce97, 2.45, 5.1, 1.55), 0, 1, 0)
    ticks.push(() => {
      lantern.position.copy(this.cam.position)
      lantern.position.y -= 0.3
    })
    this.floor = flat(scene, floor, 0, 0, -5.7, 2 * W, 2 * D + 11.4)
    this.floor.rotation.x = -pi / 2
    this.floor.userData.dynamic = true
    const uv = this.floor.geometry.attributes.uv
    for (let j = 0; j < 4; j++) uv.setXY(j, uv.getX(j) * W * 0.73, uv.getY(j) * (2 * D + 11.4) * 0.36)
    box(scene, stone, 0, H + 0.05, 0, W * 2, 0.1, D * 2)
    for (let i = 0; i < 4; i++) {
      let w = i % 2 ? D : W,
        d = i % 2 ? W : D
      const wall = group(scene, [0, -W, 0, W][i], 0, [-D, 0, D, 0][i], (i * pi) / 2)
      const masonry = n === 0 || n === 4 ? stone : block
      if (i === 0) {
        for (let side of [-1, 1]) {
          const span = w - 0.96
          box(wall, masonry, side * (0.96 + span * 0.5), H * 0.5, -0.12, span, H, 0.24)
        }
        box(wall, masonry, 0, (H + 2.55) / 2, -0.12, 1.92, H - 2.55, 0.24)
      } else box(wall, masonry, 0, H / 2, -0.12, w * 2, H, 0.24)
      for (let side of [-1, 1]) {
        const gap = i === 0 ? 0.955 : 0,
          span = w - gap,
          x = side * (gap + span * 0.5)
        for (const h of [0.12, 0.33, H - 0.35])
          box(wall, slate, x, h, 0.05, span, h === 0.12 ? 0.24 : 0.078, 0.18)
        flat(wall, soot, x, 1.23, 0.006, span, 2.46)
        const stain = flat(wall, soot, x, H - 1.6, 0.005, span, 3.2)
        stain.rotation.z = pi
      }
      pool(wall, 0, 0.01, 0, w * 3.5, 2, 0, 0.95)
      if (n === 1 || n === 2) {
        const gap = i === 0 ? 1.06 : 0
        for (let j of [-1, 1]) {
          const span = w - gap,
            center = (gap + span / 2) * j
          box(wall, oak, center, 0.68, 0.054, span, 1.36, 0.1)
          box(wall, wood, center, 1.39, 0.11, span, 0.09, 0.19)
          for (let k = 0; k < span; k += 0.57) box(wall, wood, (gap + k) * j, 0.67, 0.115, 0.067, 1.31, 0.048)
        }
      }
      if (i === 2) {
        windowAt(wall, 0, H * 0.59, 0.06, Math.min(W * 0.48, H * 0.29), n % 2 === 1)
        lamp(wall, 0, H * 0.55, 1, n % 2 ? 0xff5634 : 0x6bbcff, 18, 8)
      }
    }
    for (let z = -D + 0.36; z <= D; z += (2 * D - 0.72) / (n === 3 ? 4 : n === 0 ? 1 : 2)) {
      const y = H * 0.55
      for (let i of [-1, 1]) pillar(scene, i * (W - 0.27), z, y, 0.18)
      arch(scene, 0, y, z, W - 0.27, H - y - 0.08, slate, 0.18)
      arch(scene, 0, y, z, W - 0.27, H - y - 0.28, iron, 0.07)
    }
    const front = group(scene, 0, 0, -D + 0.12)
    for (let i of [-1, 1]) {
      pillar(front, i * 1.13, 0.14, 2.38, 0.165)
      box(front, iron, i * 0.952, 1.25, 0, 0.105, 2.5, 0.19)
      box(front, slate, i * 1.56, 1, 0.29, 0.48, 0.12, 0.52)
      candles(front, i * 1.56, 1.06, 0.31, 4)
      lamp(front, i * 1.56, 1.55, 0.59, 0xff882e, 5, 4.5)
    }
    arch(front, 0, 2.38, 0.14, 1.14, 1.48, slate, 0.15)
    arch(front, 0, 2.38, 0.19, 1, 1.28, gold, 0.034)
    passage(D, n)
    const door = portal(front, n)
    mark(front, 'door', 0, 1.36, 0.41, 1.07)
    if (n === 3) {
      for (let sign of [-1, 1])
        for (let j of [0, 1, 2]) {
          let x = sign * (1.93 + j * 0.98),
            length = 5.9 - j * 0.68
          stained(front, x, 1.55 + length / 2, 0.055, 0.86, length, sign > 0 ? j : 2 - j)
          arch(front, x, 0.8 + length, 0.12, 0.48, 0.92, slate, 0.06)
        }
      lamp(front, 0, 4, 0.93, 0xe54432, 18, 6)
    }
    if (n === 4) {
      for (let sign of [-1, 1]) {
        const x = sign * 2.52
        box(front, slate, x, 2.38, 0.2, 0.29, 3.8, 0.29)
        box(front, slate, x, 3.27, 0.2, 1.63, 0.32, 0.29)
        ring(front, gold, x, 3.27, 0.22, 0.59, 0.056)
        candles(front, x, 0.08, 0.54, 6)
      }
    }
    if (n === 1 || n === 2)
      for (let sign of [-1, 1]) banner(sign * 2.45, -D + 0.23, H - 0.62, 3.2, n === 1 ? 0 : 1)
    if (n === 0 || n === 5) windowAt(front, 0, 2.98, 0.08, 0.355, true)
    ticks.push(() => {
      door.rotation.y = this.open * 1.64
    })
    if (n === 2 || n === 3)
      windowAt(front, 0, H * 0.78, 0.075, Math.min((H - 4.1) * 0.41, 1.55), n === 3 || n === 4)
    for (let side of [-1, 1]) {
      const wall = group(scene, side * (W - 0.055), 0, 0, (-side * pi) / 2)
      if (n === 0 && side === -1) continue
      for (let j of [-1, 1]) {
        const x = j * D * 0.52,
          y = n === 0 ? 2.45 : H * 0.56,
          r = n === 0 ? 0.67 : 1.08
        if (n === 1 || n === 4) stained(wall, x, y, 0.048, 1.21, 2.89, n === 4 ? 1 : j === 1 ? 2 : 0)
        else if (n === 5 || n === 0) {
          const win = flat(wall, skyline, x, y, 0.05, r * 2.36, r * 2.54)
          const uv = win.geometry.attributes.uv
          for (let k = 0; k < 4; k++) uv.setX(k, (j === 1 ? 0.44 : 0.12) + uv.getX(k) * 0.47)
          for (let sign of [-1, 1]) {
            box(wall, slate, x + sign * r * 1.18, y, 0.108, 0.142, 2.56 * r, 0.198)
            box(wall, slate, x, y + sign * r * 1.27, 0.108, 2.55 * r, 0.134, 0.185)
          }
          for (let k of [-1, 1]) box(wall, iron, x, y + k * 0.61 * r, 0.146, r * 2.36, 0.046, 0.054)
          if (n === 5) for (let k of [-1, 0, 1]) cyl(wall, iron, x + k * 0.652, y, 0.165, 0.029, 2.55 * r)
        } else if (n === 3) windowAt(wall, x, y, 0.05, r, j === -1)
        if (n === 3)
          for (let u of [-0.79, 0, 0.79]) stained(wall, x + u, 2.61, 0.045, 0.65, 2.32, Math.sign(u) + 1)
        if (n === 0) {
          for (let z = -2; z < 3; z++) cyl(wall, iron, x + z * 0.245, y, 0.14, 0.027, 1.56)
        }
        if (side === 1) {
          if (n !== 2 && n !== 4) shaft(wall, x, y, r)
          if (n !== 2) pool(wall, x, 0.016, W * 0.83, r * 2.4, W * 2, 0x71a4e8, 0.09, roses[0])
          lamp(wall, x, y, 1, 0x69aeff, 17, 7)
        }
      }
    }
    const props = furnish(api, decor, s, D, W, H)
    if (n === 0) {
      const left = group(scene, -W + 0.025, 0, 0, pi / 2)
      flat(left, chalk, 0, 1.67, 0.016, 4.44, 2.22)
      mark(left, 'clue', -0.44, 1.64, 0.15, 0.89)
      const u = 2.06
      box(left, black, u, 1.01, 0.03, 1.02, 0.92, 0.07)
      const drawer = group(left, u, 0.61, 0.12, 0, true)
      const brick = box(drawer, stone, 0, 0.34, 0, 1, 0.8, 0.24)
      brick.userData.dynamic = true
      ticks.push(() => {
        brick.position.y += ((s.pulled ? -0.19 : 0.34) - brick.position.y) * 0.13
      })
      box(drawer, wood, 0, 0.04, -0.49, 1, 0.09, 0.84)
      casket(drawer, 0, 0.09, -0.5)
      const cord = group(drawer, 0, 1, 0.16, 0, true)
      cyl(cord, 0xb69961, 0, 0, 0, 0.016, 0.59)
      ring(cord, gold, 0, -0.33, 0, 0.089, 0.018)
      box(cord, red, 0, -0.25, 0, 0.061, 0.14, 0.053)
      mark(cord, 'cord', 0, -0.25, 0.04, 0.36)
      ticks.push(() => {
        drawer.position.z += ((s.pulled ? 1.13 : 0.12) - drawer.position.z) * 0.15
        cord.rotation.z = 0.065 * Math.sin(this.time * 2)
        cord.position.y = s.pulled ? 0.4 : 1
      })
      solid(-W + 0.52, -u, 1, 1)
      candles(scene, -W + 0.48, 0, -0.48, 6)
      lamp(scene, -W + 0.85, 0.86, -0.4, 0xff983e, 6, 4)
      solid(W - 0.89, 1.33, 1.25, 2.52)
      for (let i = 0; i < 124; i++) {
        let a = rand() * 4 - 2,
          b = rand() * 5 - 2
        box(scene, 0x87744b, a, 0.019, b, 0.21 * rand() + 0.06, 0.006, 0.009).rotation.y = rand() * pi
      }
      for (let i = 0; i < 4; i++) chain(scene, W - 0.45 - rand() * 0.55, H, -1.7 + rand(), 16 + i * 3)
      chain(scene, -W + 0.34, H, 2.7, 27)
    } else {
      const side = n === 2 || n === 4 ? -1 : 1
      const desk = table(side * (-W + 1.36), n === 3 ? 2.65 : 1.22, (side * pi) / 2, 2.35, 1.1)
      props.desk(desk)
      book(desk, 0, 1.076, 0.05)
      candles(desk, -0.83, 1, 0.03, 4)
      lamp(desk, -0.66, 1.58, 0.08, 0xffa442, 6, 4.8)
      for (let i = 0; i < 3; i++)
        box(desk, i === 1 ? red : oak, 0.81, 1.05 + i * 0.1, 0, 0.43, 0.09, 0.54).rotation.y = i * 0.16
      const station = table(side * (W - 1.42), -0.8, (-side * pi) / 2, 2.54, 1.15)
      props.mechanism(station)
      mark(station, 'puzzle', 0, 1.56, 0.12, 0.92)
      candles(station, -0.98, 1, 0)
      candles(station, 0.98, 1, 0)
      lamp(station, 0.7, 1.78, 0.44, 0xff9348, 7, 5)
      if (n !== 4) {
        for (let j = 0; j < 3; j++)
          flat(scene, carpet, 0, 0.025, ((j - 1) * D * 2) / 3, 2.17, (D * 2) / 3).rotation.x = -pi / 2
        for (let i of [-1, 1])
          for (let x of [0.95, 1.02]) box(scene, gold, x * i, 0.029, 0, 0.017, 0.007, D * 2)
      }
      if (n === 1) {
        box(station, oak, 0, 1.57, -0.27, 1.87, 1.28, 0.1)
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * 0.36
          box(station, wood, x, 1.61, -0.2, 0.332, 1, 0.047)
          ball(station, gold, x, 1.93, -0.1, 0.041)
          const k = key(station, x, 1.86, -0.09)
          k.userData.dynamic = true
          ticks.push((t) => {
            k.rotation.z = 0.07 * Math.sin(t * 2 + i)
            k.visible = !s.item || i !== 4
          })
        }
        for (let j = 0; j < 4; j++) {
          const x = -2.6 + (j % 2) * 1.04,
            z = -D + 1 + Math.floor(j / 2)
          solid(x, z, 0.93, 0.93)
          box(scene, wood, x, 0.5, z, 0.95, 1, 0.95)
          for (let v of [-1, 1]) box(scene, iron, x + v * 0.32, 0.5, z, 0.066, 1.04, 1)
        }
      }
      if (n === 2) {
        for (let side of [-1, 1])
          for (let i of [-1, 1]) {
            const shelf = group(scene, side * (W - 0.42), 0, i * 2.52, (-side * pi) / 2)
            solid(shelf.position.x, shelf.position.z, 0.68, 3.98)
            box(shelf, oak, 0, 2.4, -0.23, 4, 4.8, 0.12)
            for (let j = 0; j < 8; j++) {
              box(shelf, wood, 0, 0.2 + j * 0.59, 0, 4, 0.09, 0.58)
              for (let k = 0; k < 23; k++) {
                const h = 0.29 + rand() * 0.235,
                  u = (k - 11) * 0.167,
                  y = 0.24 + j * 0.59
                box(
                  shelf,
                  [red, 0x1e373b, 0x45231a, 0x715031, 0x383740][Math.floor(rand() * 5)],
                  u,
                  y + h / 2,
                  0.045,
                  0.147,
                  h,
                  0.34,
                )
                box(shelf, gold, u, y + h - 0.08, 0.22, 0.123, 0.021, 0.014)
              }
            }
          }
        box(station, oak, 0, 1.52, -0.22, 1.92, 1.12, 0.15)
        for (let j = 0; j < 4; j++) {
          const x = (j - 1.5) * 0.454
          props.instrument(station, x, 1.59, -0.085, 0.211)
          ring(station, gold, x, 1.59, -0.056, 0.207, 0.012)
          const b = group(station, x, 1.59, 0, 0, true)
          box(b, gold, 0, 0.083, 0, 0.029, 0.162, 0.043)
          ball(b, flameMat, 0, 0.154, 0, 0.021)
          ticks.push(() => (b.rotation.z = (-s.wheels[j] * pi) / 4))
        }
      }
      if (n === 3) {
        for (let sign of [-1, 1])
          for (let j of [-3.6, 0.9, 4.9]) {
            const x = sign * 2.24
            pillar(scene, x, j, 5.25, 0.25)
            solid(x, j, 0.63, 0.63)
            if (sign === 1) arch(scene, 0, 5.25, j, x, 3.45, slate, 0.16)
          }
        for (let z of [-4.7, -2.62, 0.65, 3.97]) {
          for (let sign of [-1, 1]) {
            const x = sign * 1.98
            box(scene, wood, x, 0.51, z, 1.66, 0.14, 0.56)
            box(scene, oak, x, 0.85, z + 0.22, 1.66, 0.64, 0.095)
            for (let i of [-1, 1]) box(scene, wood, x + i * 0.72, 0.38, z, 0.11, 0.76, 0.53)
            solid(x, z, 1.66, 0.56)
          }
        }
        for (let j = -7; j <= 7; j++) {
          let h = 3.88 - Math.abs(j) * 0.34
          cyl(station, gold, j * 0.13, 1 + h / 2, -0.26, 0.058, h)
          cyl(station, iron, j * 0.13, 1.44, -0.26, 0.062, 0.1)
        }
        for (let j = 0; j < 15; j++) {
          box(station, page, (j - 7) * 0.11, 1.065, 0.24, 0.1, 0.12, 0.49)
          if (j % 3 !== 0) box(station, iron, (j - 7) * 0.11 - 0.055, 1.16, 0.11, 0.042, 0.08, 0.23)
        }
      }
      if (n === 4) {
        for (let i of [-1, 1])
          for (let j of [-1, 1]) {
            let x = i * 2.11,
              z = j * 3.35
            box(scene, block, x, 0.45, z, 1.11, 0.9, 2.23)
            box(scene, slate, x, 0.96, z, 1.23, 0.14, 2.31)
            box(scene, gold, x, 1.05, z, 0.085, 0.033, 1)
            box(scene, gold, x, 1.05, z - 0.17, 0.59, 0.034, 0.088)
            solid(x, z, 1.23, 2.31)
            candles(scene, x, 1.03, z + 0.81, 5)
          }
        for (let j = 0; j < 7; j++) chain(scene, rand() * 3 - 1.5, H, rand() * 2 - 1, 12 + j * 2)
        lamp(scene, 0, 2, 0, 0x47d4ab, 8, 6)
      }
      if (n === 5) {
        flat(front, dial, 0, 5.54, 0.14, 3.64, 3.64)
        ring(front, gold, 0, 5.54, 0.16, 1.82, 0.086)
        ring(front, iron, 0, 5.54, 0.18, 1.065, 0.029)
        ball(front, brass, 0, 5.54, 0.328, 0.137)
        for (let j = 0; j < 60; j++) {
          const a = (j * pi) / 30
          ball(
            front,
            j % 5 === 0 ? gold : brass,
            1.82 * Math.sin(a),
            5.54 + 1.82 * Math.cos(a),
            0.25,
            j % 5 === 0 ? 0.046 : 0.024,
          )
        }
        lamp(front, -1.7, 5.43, 1.12, 0xffac5e, 10, 5.3)
        for (let j = 0; j < 2; j++) {
          const hand = group(front, 0, 5.54, 0.22 + j * 0.04, 0, true)
          box(hand, iron, 0, 0.402 + j * 0.18, 0, 0.064, 1.35 + j * 0.36, 0.05)
          ring(hand, iron, 0, 0.956 + j * 0.365, 0, 0.084, 0.026)
          ring(hand, iron, 0, -0.262, 0, 0.072, 0.022)
          cyl(hand, iron, 0, 1.123 + j * 0.36, 0, 0, 0.242, 0.079, 6)
          ticks.push(
            () => (hand.rotation.z = -pi * 2 * (j ? s.minutes / 60 : (s.hour + s.minutes / 60) / 12)),
          )
        }
        for (let i of [-1, 1])
          for (let j = 0; j < 3; j++) {
            const g = group(front, i * (2.45 + (j % 2)), 1.69 + j * 2.14, 0.28, 0, true)
            ring(g, gold, 0, 0, 0, 1, 0.1)
            ring(g, iron, 0, 0, 0, 0.34, 0.12)
            for (let k = 0; k < 20; k++) {
              let a = (k * pi) / 10
              box(g, gold, Math.sin(a) * 1.12, Math.cos(a) * 1.12, 0, 0.14, 0.16, 0.18).rotation.z = -a
              if (k % 4 === 0) beam(g, iron, [0, 0, 0], [Math.sin(a), Math.cos(a), 0], 0.066)
            }
            ticks.push((t) => (g.rotation.z = t * (j % 2 ? 0.13 : -0.13) * i))
            chain(scene, i * 3.54, H, -3 + j * 3, 45)
          }
        for (let i of [-1, 1]) {
          beam(station, gold, [i * 0.44, 1, 0], [i * 0.44, 1.64, 0.18], 0.041)
          ball(station, red, i * 0.44, 1.64, 0.18, 0.11)
        }
        const bell = group(scene, 0, H - 0.3, 0, 0, true)
        cyl(bell, gold, 0, -1.12, 0, 0.42, 1.71, 1.06, 36)
        ball(bell, iron, 0, -2.16, 0, 0.24)
        cyl(bell, gold, 0, -1.98, 0, 1.12, 0.13, 1.16, 36)
        ticks.push((t) => (bell.rotation.z = 0.23 * Math.sin(t * 1.96)))
      }
    }
    // Una figura cruza la salida durante un instante al resolver el mecanismo.
    const ghost = group(scene, 0, 0, -D + 1, 0, true)
    cyl(ghost, black, 0, 0.9, 0, 0.235, 1.75, 0.52)
    ball(ghost, black, 0, 1.85, 0, 0.216, 0.33, 0.23)
    for (let i of [-1, 1]) {
      ball(ghost, local(light(0xff5931)), i * 0.075, 1.87, 0.22, 0.016)
      beam(ghost, black, [i * 0.22, 1.67, 0], [i * 0.48, 0.6, 0.04], 0.078)
    }
    ticks.push(() => {
      if (this.shock < 0 && Math.cos(this.cam.rotation.y) > 0.86) this.shock = 1.1
      ghost.visible = this.shock > 0
      ghost.position.x = (1.1 - this.shock) * 2 - 1
      ghost.position.z = -D + 1 + (1.1 - this.shock) * 1.85
    })
    const positions = Float32Array.from(
      { length: 1020 },
      (_, i) => (rand() - (i % 3 === 1 ? 0 : 0.5)) * [2 * W, H, 2 * D][i % 3],
    )
    const dust = new T.Points(
      new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(positions, 3)),
      local(
        new T.PointsMaterial({
          color: 0xffe6ba,
          size: 0.021,
          map: glow,
          transparent: true,
          opacity: 0.8,
          depthWrite: false,
        }),
      ),
    )
    scene.add(dust)
    ticks.push((t) => {
      dust.position.y = 0.32 * Math.sin(t * 0.38)
      dust.position.x = 0.23 * Math.sin(t * 0.53)
    })
    // Agrupa la arquitectura estática por material y conserva las partes móviles.
    scene.updateMatrixWorld(true)
    function combine(root, shadow) {
      const transform = new T.Matrix4().copy(root.matrixWorld).invert()
      const batches = new Map()
      function batch(o) {
        if (o.userData.dynamic) return
        if (o.isMesh && !o.material.transparent) {
          let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
          g.applyMatrix4(o.matrixWorld).applyMatrix4(transform)
          if (!batches.has(o.material)) batches.set(o.material, [])
          batches.get(o.material).push(g)
          o.removeFromParent()
          o.geometry.dispose()
        } else for (const c of [...o.children]) batch(c)
      }
      for (const node of [...root.children]) batch(node)
      for (const [m, list] of batches) {
        const batchMesh = new T.Mesh(mergeGeometries(list), m)
        batchMesh.castShadow = shadow && m.isMeshStandardMaterial === true
        batchMesh.receiveShadow = m.isMeshStandardMaterial === true
        root.add(batchMesh)
        list.forEach((g) => g.dispose())
      }
    }
    // Las piezas articuladas conservan cada una su pivote y comparten una llamada de dibujo por material.
    const moving = []
    scene.traverse((o) => {
      if (o.isGroup && o.userData.dynamic && (o === door || o.children.length > 3)) moving.push(o)
    })
    moving.forEach((o) => combine(o, false))
    combine(scene, true)
    this.floor.receiveShadow = true
    this.cam.position.set(0, 1.59, n === 0 ? 1.92 : D * 0.67)
    this.cam.rotation.set(n === 5 ? 0.15 : n === 3 ? 0.116 : -0.095, n === 0 ? 0.89 : 0, 0, 'YXZ')
  }
  move(x, z) {
    const p = this.cam.position,
      w = this.W - 0.55,
      d = this.D - 0.55
    const clear = (x, z) =>
      Math.abs(x) < w &&
      Math.abs(z) < d &&
      !this.walls.some(([l, r, a, b]) => x > l && x < r && z > a && z < b)
    if (clear(p.x + x, p.z)) p.x += x
    if (clear(p.x, p.z + z)) p.z += z
  }
  render(dt) {
    if (dt > 0) {
      this.total += dt
      if (++this.frames === 60) {
        const avg = this.total / this.frames
        const q = avg > 0.042 ? Math.max(0.66, this.quality - 0.17) : this.quality
        if (q !== this.quality) {
          this.quality = q
          this.resize()
        }
        this.total = this.frames = 0
      }
    }
    this.time += dt
    if (this.shock > 0) this.shock = Math.max(0, this.shock - dt)
    for (const f of this.ticks) f(this.time)
    this.fx.render(this.scene, this.floor, this.quality)
  }
}
