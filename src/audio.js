let ctx,
  master,
  noise,
  active = false
export function audio(enabled, volume) {
  if (!enabled && !ctx) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const air = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter()
    filter.frequency.value = 310
    air.buffer = noise
    air.loop = true
    air.connect(filter).connect(master)
    air.start()
    for (const f of [55, 55.25, 82.4, 110.12]) {
      let o = ctx.createOscillator(),
        gain = ctx.createGain()
      o.frequency.value = f
      gain.gain.value = 0.036
      o.connect(gain).connect(master)
      o.start()
    }
  }
  active = enabled
  if (enabled) ctx.resume().catch(() => {})
  master.gain.setTargetAtTime(enabled ? volume * 0.68 : 0, ctx.currentTime, 0.075)
}
export function tone(f, d = 0.5, v = 0.16, delay = 0, end = f) {
  if (!active) return
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + delay
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(end, t + d)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(v, t + 0.016)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + d)
}
export function bell(f = 146.83) {
  ;[1, 2.01, 2.96, 4.21, 6.15].forEach((a, i) => tone(a * f, 4 - i * 0.64, 0.21 / (1 + i)))
}
export function thud() {
  tone(93, 0.28, 0.3, 0, 31)
  tone(132, 0.13, 0.06, 0, 58)
}
export function creak() {
  thud()
  tone(247, 1.35, 0.09, 0.08, 78)
  tone(246.4, 1.4, 0.08, 0.08, 77)
  tone(55, 1.95, 0.36, 0.15, 26)
}
