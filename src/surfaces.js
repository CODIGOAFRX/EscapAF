import * as T from 'three'
import { paint } from './art.js'
const cache = new Map()
const loader = new T.TextureLoader()
export function bitmap(file, color = true) {
  if (!cache.has(file)) {
    const map = loader.load(import.meta.env.BASE_URL + file)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 6
    if (color) map.colorSpace = T.SRGBColorSpace
    cache.set(file, map)
  }
  return cache.get(file)
}
export function texture(id, color, roughness = 0.9) {
  const arm = bitmap(id + '-arm.jpg', false)
  const normalMap = bitmap(id + '-nor_gl.jpg', false)
  const map = bitmap(id + '-Diffuse.jpg')
  return new T.MeshStandardMaterial({
    color,
    map,
    roughness,
    roughnessMap: arm,
    normalMap,
    normalScale: new T.Vector2(1.3, 1.3),
    aoMap: arm,
    aoMapIntensity: 1.55,
  })
}
export const stone = texture('stone_brick_wall_001', 0xa8a5a1),
  block = texture('medieval_blocks_03', 0x939597),
  floor = texture('stone_floor', 0x777470, 0.62),
  wood = texture('wood_planks', 0x9c674b),
  oak = texture('wood_planks', 0x613823),
  slate = texture('medieval_blocks_03', 0x666366)

const grain = paint(512, 512, (c) => {
  c.fillStyle = '#b29574'
  c.fillRect(0, 0, 512, 512)
  for (let s = 8; s <= 512; s *= 2) {
    let noise = document.createElement('canvas')
    noise.width = noise.height = s
    let src = noise.getContext('2d')
    for (let x = 0; x < s; x++)
      for (let y = 0; y < s; y++) {
        src.fillStyle = Math.random() > 0.5 ? '#fff5cd' : '#221811'
        src.fillRect(x, y, 1, 1)
      }
    c.globalAlpha = 0.31
    c.drawImage(noise, 0, 0, 512, 512)
  }
  for (let j = 0; j < 3200; j++) {
    c.fillStyle = j % 3 ? '#220e08' : '#fff'
    c.fillRect(Math.random() * 512, Math.random() * 512, Math.random() * 11, 0.6)
  }
})
grain.wrapS = grain.wrapT = T.RepeatWrapping
const metallic = (color, metalness, roughness) =>
  new T.MeshStandardMaterial({ color, map: grain, metalness, roughness, bumpMap: grain, bumpScale: 0.0018 })
export const gold = metallic(0xffc674, 0.68, 0.34),
  iron = metallic(0x756e72, 0.64, 0.48),
  brass = metallic(0xca8346, 0.69, 0.43)
export const panes = new T.MeshBasicMaterial({
  map: bitmap('vitral.webp'),
  color: new T.Color(1.52, 1.42, 1.3),
})
export const skyline = new T.MeshBasicMaterial({
  map: bitmap('luna.webp'),
  fog: false,
  color: new T.Color(1.1, 1.56, 1.95),
})
export const soot = new T.MeshBasicMaterial({
  color: 0x100e0c,
  transparent: true,
  opacity: 0.8,
  depthWrite: false,
  map: paint(512, 512, (c) => {
    for (let j = 0; j < 1400; j++) {
      const x = Math.random() * 512,
        y = 512 - Math.pow(Math.random(), 3) * 430
      const g = c.createLinearGradient(x, y, x, 512)
      g.addColorStop(0, '#0000')
      g.addColorStop(1, '#0002')
      c.fillStyle = g
      c.fillRect(x, y, Math.random() * 6 + 1, 512 - y)
    }
  }),
})
// Luz de entorno para las superficies bruñidas. Reflejos fríos arriba y pequeñas luces cálidas a los lados.
export function studio() {
  const w = 256,
    h = 128,
    data = new Float32Array(w * h * 4)
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      const i = (y * w + x) * 4
      const sky = Math.pow(Math.max(0, y / h - 0.3), 2)
      const band = Math.abs((x % 64) - 32)
      const warm = band < 2 && Math.abs(y - 61) < 11 ? 3 : 0
      const cold = band > 27 && y > 74 && y < 103 ? 2 : 0
      data.set(
        [
          0.03 + sky * 0.12 + warm + cold * 0.36,
          0.029 + sky * 0.21 + warm * 0.43 + cold * 0.62,
          0.034 + sky * 0.32 + warm * 0.13 + cold,
          1,
        ],
        i,
      )
    }
  const t = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType)
  t.mapping = T.EquirectangularReflectionMapping
  t.needsUpdate = true
  return t
}
