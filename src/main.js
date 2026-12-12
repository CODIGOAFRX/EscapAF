import * as T from 'three'
import { World } from './world.js'
import { storm } from './art.js'
import { rooms, initial, numerals, hymn, pour, task } from './story.js'
import { audio, thud, tone, creak, bell } from './audio.js'
const $ = (id) => document.getElementById(id)
const canvas = $('world'),
  dialog = $('dialog'),
  panel = $('panel'),
  coarse = matchMedia('(pointer:coarse)').matches
const saveKey = 'escapaf-v1'
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k))
  } catch {
    return null
  }
}
function write(k, o) {
  try {
    localStorage.setItem(k, JSON.stringify(o))
  } catch {
    notify('El navegador no permite guardar la partida.')
  }
}
let cfg = { sound: true, volume: 0.55, sense: 1, brightness: 1, marks: true, ...read('escapaf-options') }
let save = read(saveKey),
  s,
  world,
  playing = false,
  busy = false,
  modal = '',
  target = '',
  tick = 0,
  timer = null,
  elapsed = 0,
  steps = 0,
  sequence = [],
  code = [0, 0, 0],
  version = 0
let keys = new Set(),
  drag = null,
  joy = [0, 0]
const btn = (a, t, cl = '') => `<button data-do="${a}" class="${cl}">${t}</button>`
const main = (a, t) => btn(a, t, 'main')
const stack = (...rows) => `<div class="stack">${rows.join('')}</div>`
const row = (...rows) => `<div class="row">${rows.join('')}</div>`
const level = () => rooms[s.level]
const live = () => playing && !busy && !dialog.open
const sound = () => {
  audio(cfg.sound && !document.hidden, cfg.volume)
  $('sound')
    .querySelector('use')
    .setAttribute('href', cfg.sound ? '#volume' : '#muted')
  $('sound').title = cfg.sound ? 'Silenciar (M)' : 'Activar sonido (M)'
}
const toggle = () => {
  cfg.sound = !cfg.sound
  write('escapaf-options', cfg)
  sound()
}
function notify(msg) {
  clearTimeout(timer)
  $('toast').textContent = msg
  timer = setTimeout(() => ($('toast').textContent = ''), 3700)
}
function update() {
  $('phase').textContent = 'Fase ' + numerals[s.level] + ' / VI'
  $('room').textContent = level().name
  $('task').textContent = task(s)
  save = { state: s, elapsed }
  write(saveKey, save)
}
function home() {
  playing = false
  busy = false
  dismiss()
  $('menu').hidden = false
  canvas.hidden = $('hud').hidden = $('pause').hidden = $('diary').hidden = true
  $('again').hidden = !save
  $('play').textContent = save ? 'Continuar' : 'Nueva partida'
  $('toast').textContent = ''
}
function reset() {
  keys.clear()
  joy = [0, 0]
  $('stick').firstChild.style.transform = ''
  drag = null
}
function show(id, label, title, html, close = true) {
  reset()
  modal = id
  version++
  if (document.pointerLockElement) document.exitPointerLock()
  $('close').hidden = !close
  panel.innerHTML = `<div class="small">${label}</div><h2 id="heading">${title}</h2>${html}`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function dismiss() {
  version++
  dialog.close()
  modal = ''
  reset()
}
function lock() {
  if (!coarse && live() && !document.pointerLockElement) {
    try {
      canvas.requestPointerLock()?.catch(() => {})
    } catch {}
  }
}
function resume() {
  dismiss()
  lock()
}
function back() {
  if (['settings', 'guide', 'confirm'].includes(modal) && playing) return pause()
  if (modal === 'entry') return resume()
  if (modal === 'end') return home()
  resume()
}
function pause() {
  show(
    'pause',
    'EscapAF · ' + numerals[s.level],
    level().name,
    stack(
      btn('resume', 'Reanudar'),
      btn('journal', 'Diario y pistas'),
      btn('guide', 'Cómo jugar'),
      btn('settings', 'Ajustes'),
      btn('home', 'Guardar y salir'),
    ),
  )
}
function guide() {
  show(
    'guide',
    'EscapAF',
    'Cómo jugar',
    `<p>Recorre las seis salas y busca una salida. Los rombos señalan objetos que puedes examinar de cerca.</p>
 <p><b>Ordenador</b><br>Camina con WASD. Mueve el ratón para mirar. Si el cursor queda libre, arrastra para girar. Apunta y pulsa E o haz clic. Usa J para el diario y P para la pausa.</p>
 <p><b>Pantalla táctil</b><br>Camina con el mando izquierdo, desliza para mirar y toca un objeto o pulsa ✧ para usarlo.</p>
 <p>La partida se guarda en este navegador. El diario ofrece tres pistas por sala.</p>${main('back', 'Volver')}`,
  )
}
function settings() {
  const range = (k, t, min, max) =>
    `<label>${t}<input data-set="${k}" type="range" min="${min}" max="${max}" step="0.05" value="${cfg[k]}"></label>`
  const check = (k, t) =>
    `<label>${t}<input data-set="${k}" type="checkbox" ${cfg[k] ? 'checked' : ''}></label>`
  show(
    'settings',
    'EscapAF',
    'Ajustes',
    check('sound', 'Sonido') +
      range('volume', 'Volumen', 0, 1) +
      range('sense', 'Sensibilidad', 0.25, 2.4) +
      range('brightness', 'Brillo', 0.75, 1.8) +
      check('marks', 'Señalar objetos') +
      main('back', 'Volver'),
  )
}
panel.oninput = (e) => {
  const el = e.target,
    k = el.dataset.set
  if (!k) return
  cfg[k] = el.type === 'checkbox' ? el.checked : Number(el.value)
  sound()
  canvas.style.filter = `brightness(${cfg.brightness})`
  write('escapaf-options', cfg)
}
function journal() {
  const l = level()
  show(
    'journal',
    'Diario · ' + numerals[s.level],
    l.name,
    `<p><b>${task(s)}</b></p>${s.read ? '<blockquote>' + l.text + '</blockquote>' + (l.extra || '') : '<p>Aún no has encontrado la pista de esta sala.</p>'}${l.hints
      .slice(0, s.hints)
      .map((t, i) => '<p><b>' + numerals[i] + ' · </b>' + t + '</p>')
      .join(
        '',
      )}${s.hints < 3 ? btn('hint', s.hints === 2 ? 'Ver solución' : 'Pedir una pista') : ''}<br>${main('resume', 'Volver')}`,
  )
}
function start(fresh) {
  sound()
  if (!world) {
    try {
      world = new World(canvas)
    } catch {
      show(
        'error',
        'EscapAF',
        'Falta WebGL 2',
        '<p>Activa la aceleración gráfica del navegador y vuelve a cargar la página.</p>',
      )
      return
    }
  }
  s = fresh ? initial(0) : save.state
  elapsed = fresh ? 0 : save.elapsed
  enter(fresh)
}
function enter(intro) {
  world.build(s)
  code = [0, 0, 0]
  sequence = []
  target = ''
  steps = 0
  $('menu').hidden = true
  $('hud').hidden = canvas.hidden = $('diary').hidden = $('pause').hidden = false
  canvas.style.filter = `brightness(${cfg.brightness})`
  playing = true
  busy = false
  update()
  $('markers').replaceChildren()
  for (const spot of world.spots) {
    spot.el = document.createElement('i')
    spot.el.className = 'point'
    $('markers').append(spot.el)
  }
  $('target').textContent = ''
  $('toast').textContent = ''
  world.render(0)
  if (intro) {
    bell()
    show(
      'entry',
      'Fase ' + numerals[s.level] + ' de VI',
      level().name,
      `<blockquote>${level().entry}</blockquote>${main('begin', 'Entrar')}`,
      false,
    )
  } else resume()
}
function finish() {
  const mins = Math.floor(elapsed / 60),
    seconds = Math.floor(elapsed % 60)
  save = null
  write(saveKey, null)
  bell(220)
  show(
    'end',
    'Londres · Amanecer',
    'Has escapado',
    `<blockquote>Se abre la verja. Al pie del puente hay dos faroles encendidos. Coges uno. El otro se levanta a tu lado, y juntos cruzáis el Támesis.</blockquote><p>Seis salas · ${mins} min ${seconds} s</p>${main('home', 'Volver al inicio')}`,
    false,
  )
}
function leave() {
  busy = true
  reset()
  creak()
  $('toast').textContent = ''
  document.exitPointerLock?.()
  const fade = $('fade')
  fade.hidden = false
  setTimeout(() => fade.classList.add('on'), 530)
  setTimeout(() => {
    if (s.level === 5) {
      busy = false
      finish()
    } else {
      s = initial(s.level + 1)
      enter(true)
    }
    fade.classList.remove('on')
    setTimeout(() => (fade.hidden = true), 670)
  }, 1300)
}
const actions = () => ({
  clue: s.level === 0 ? 'Examinar las marcas' : level().clue,
  door: s.item ? 'Abrir la puerta' : s.level === 0 ? 'Examinar la reja' : 'Examinar la puerta',
  cord: 'Tirar de la cuerda',
  lock: s.unlocked ? 'Coger la llave' : 'Examinar el candado',
  puzzle: level().puzzle,
})
function interact(id = target) {
  if (!live() || !id) return
  if (id === 'far') {
    notify('Acércate un poco más.')
    return
  }
  sound()
  if (id === 'door') {
    if (s.item) leave()
    else {
      thud()
      notify(s.level < 2 ? 'Está cerrada con llave.' : 'El cerrojo sigue echado.')
    }
  } else if (id === 'clue') {
    s.read = true
    update()
    tone(330, 0.22, 0.07)
    show(
      'clue',
      level().name,
      level().clue,
      `<blockquote>${level().text}</blockquote>${level().extra || ''}<p>Guardado en el diario</p>${main('resume', 'Volver')}`,
    )
  } else if (id === 'cord') {
    s.pulled = true
    creak()
    update()
    notify('Un cajón se desliza fuera del muro.')
  } else if (id === 'lock' && s.unlocked) solve()
  else puzzle()
}
function puzzle() {
  const previous = modal === 'puzzle' ? document.activeElement?.dataset.do : null
  const scroll = dialog.scrollTop
  const extra = '<p id="feedback" aria-live="polite"></p>'
  const clue = s.read
    ? `<details><summary>${level().clue}</summary><p>${level().text}</p>${level().extra || ''}</details>`
    : ''
  const dial = (i, v) =>
    `<div class="dial">${btn('plus' + i, '＋')}<div>${v}</div>${btn('minus' + i, '−')}</div>`
  let html = ''
  switch (s.level) {
    case 0:
      html =
        '<p>Luna &nbsp; · &nbsp; Estrella &nbsp; · &nbsp; Sol</p>' +
        row(...code.map((v, i) => dial(i, v))) +
        main('try', 'Abrir')
      break
    case 1:
      html =
        '<p>Cada gancho lleva una inscripción.</p>' +
        stack(
          ...[
            'Lobo · «Es la de la torre»',
            'Torre · «Es la del lobo o la cruz»',
            'Cuervo · «No es la del cuervo»',
            'Cruz · «Es la del cuervo»',
          ].map((t, i) => btn('pick' + i, t)),
        )
      break
    case 2:
      html =
        '<p>El norte está arriba. Cada giro avanza un cuarto de vuelta hacia la derecha.</p>' +
        row(...s.wheels.map((v, i) => btn('turn' + i, '↑→↓←'[v], 'note'))) +
        btn('reset', 'Restablecer') +
        '<br>' +
        main('try', 'Comprobar')
      break
    case 3:
      html =
        btn('listen', 'Escuchar') +
        row(...numerals.slice(0, 4).map((t, i) => btn('note' + (i + 1), t, 'note'))) +
        '<div id="melody">— — — — —</div>'
      break
    case 4:
      html =
        row(
          ...s.jars.map(
            (v, i) => `<div class="jar" style="--fill:${(100 * v) / [5, 3][i]}%">${v} / ${[5, 3][i]}</div>`,
          ),
        ) +
        [0, 1]
          .map((i) =>
            row(
              btn('fill' + i, 'Llenar ' + [5, 3][i]),
              btn('empty' + i, 'Vaciar ' + [5, 3][i]),
              btn('pour' + i, i ? '3 → 5' : '5 → 3'),
            ),
          )
          .join('') +
        main('try', 'Entregar')
      break
    case 5:
      html =
        '<p>Horas &nbsp; · &nbsp; Minutos</p>' +
        row(dial(0, s.hour), dial(1, String(s.minutes).padStart(2, '0'))) +
        main('try', 'Dar la hora')
      break
  }
  show('puzzle', level().name, level().puzzle || 'El candado', html + extra + clue)
  if (previous) {
    panel.querySelector('[data-do="' + previous + '"]')?.focus({ preventScroll: true })
    dialog.scrollTop = scroll
  }
}
function fail(msg = 'El mecanismo no cede.') {
  thud()
  $('feedback').textContent = msg
}
function solve() {
  s.item = true
  update()
  resume()
  bell(293.66)
  if (s.level === 2 || s.level === 4) {
    world.shock = -1
    tone(127, 2.2, 0.31, 0, 32)
  }
  notify(
    [
      'Has recogido la llave de Elías.',
      'Tienes la llave maestra.',
      'Algo se mueve junto a la puerta.',
      'El último acorde levanta el cerrojo.',
      'La piedra se ha movido.',
      'Se oye la lluvia al otro lado.',
    ][s.level],
  )
}
function playNote(i) {
  bell([0, 220, 261.63, 329.63, 392][i])
  const el = panel.querySelector('[data-do="note' + i + '"]')
  el?.classList.add('light')
  setTimeout(() => el?.classList.remove('light'), 340)
}
function handle(a) {
  if (a === 'resume' || a === 'begin') {
    resume()
    if (a === 'begin' && s.level === 0 && coarse) notify('Desliza para mirar y usa el mando para caminar.')
    return
  }
  if (a === 'back') return back()
  if (a === 'home') {
    if (modal !== 'end') update()
    home()
    return
  }
  if (a === 'guide') return guide()
  if (a === 'settings') return settings()
  if (a === 'restart') return start(true)
  if (a === 'journal') return journal()
  if (a === 'hint') {
    s.hints++
    update()
    return journal()
  }
  if (modal !== 'puzzle') return
  const i = Number(a.slice(-1)),
    d = a.startsWith('plus') ? 1 : -1
  if (a === 'listen') {
    const v = ++version
    sequence = []
    $('feedback').textContent = 'Escucha el canto…'
    $('melody').textContent = ''
    panel.querySelectorAll('button').forEach((b) => (b.disabled = true))
    hymn.forEach((v2, j) =>
      setTimeout(() => {
        if (version !== v) return
        playNote(v2)
        $('melody').textContent += numerals[v2 - 1] + ' '
      }, j * 680),
    )
    setTimeout(() => {
      if (version !== v) return
      panel.querySelectorAll('button').forEach((b) => (b.disabled = false))
      $('feedback').textContent = 'Tu turno.'
    }, hymn.length * 680)
    return
  }
  if (a.startsWith('note')) {
    playNote(i)
    sequence.push(i)
    $('feedback').textContent = sequence.map((j) => numerals[j - 1]).join(' · ')
    if (sequence.length === 5) {
      const ok = sequence.join('') === [...hymn].reverse().join('')
      sequence = []
      if (ok) solve()
      else fail('El eco se apaga. Inténtalo otra vez.')
    }
    return
  }
  tone(186, 0.09, 0.16, 0, 92)
  if (a === 'try') {
    switch (s.level) {
      case 0:
        if (code.join('') !== '583') return fail()
        s.unlocked = true
        update()
        resume()
        creak()
        notify('El candado se abre. Hay algo dentro.')
        return
      case 2:
        if (s.wheels.join('') !== '013') return fail()
        break
      case 4:
        if (s.jars[0] !== 4) return fail('El peso no es el correcto.')
        break
      case 5:
        if (s.hour !== 4 || s.minutes !== 15) return fail('Las agujas tiemblan. La puerta sigue cerrada.')
        break
    }
    return solve()
  }
  if (a.startsWith('pick')) {
    return i === 2 ? solve() : fail('La llave se atasca. Prueba otra inscripción.')
  }
  if (a === 'reset') s.wheels = [1, 3, 2]
  else if (a.startsWith('turn')) {
    for (let j = i; j < Math.min(3, i + 2); j++) s.wheels[j] = (s.wheels[j] + 1) % 4
  } else if (a.startsWith('fill')) s.jars[i] = [5, 3][i]
  else if (a.startsWith('empty')) s.jars[i] = 0
  else if (a.startsWith('pour')) pour(s.jars, i)
  else if (!s.level) code[i] = (code[i] + d + 10) % 10
  else if (i) s.minutes = (s.minutes + 5 * d + 60) % 60
  else s.hour = ((s.hour - 1 + d + 12) % 12) + 1
  update()
  puzzle()
}
panel.onclick = (e) => {
  const el = e.target.closest('button')
  if (el) handle(el.dataset.do)
}
$('close').onclick = back
dialog.oncancel = (e) => {
  e.preventDefault()
  back()
}
$('play').onclick = () => start(!save)
$('again').onclick = () =>
  show(
    'confirm',
    'EscapAF',
    '¿Empezar de nuevo?',
    `<p>Se perderá el progreso guardado.</p>${row(btn('back', 'Cancelar'), btn('restart', 'Nueva partida'))}`,
  )
$('guide').onclick = guide
$('options').onclick = settings
$('sound').onclick = toggle
$('pause').onclick = pause
$('diary').onclick = journal
$('full').hidden = !document.fullscreenEnabled
$('full').onclick = () => {
  ;(document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
  ).catch(() => notify('Pantalla completa no disponible.'))
}

const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
function look(dx, dy) {
  const r = world.cam.rotation,
    scale = 0.003 * cfg.sense
  r.y -= dx * scale
  r.x = clamp(r.x - dy * scale, -1.34, 1.34)
}
function aim(x = 0, y = 0, paint = true) {
  let nearest = Infinity,
    choice = ''
  const cam = world.cam
  for (const a of world.spots) {
    const { id, el, pos } = a
    if (
      (id === 'cord' && s.pulled) ||
      (id === 'lock' && (!s.pulled || s.item)) ||
      (id === 'puzzle' && s.item)
    ) {
      el.hidden = true
      continue
    }
    a.g.getWorldPosition(pos)
    const dist = pos.distanceTo(cam.position)
    pos.project(cam)
    if (pos.z > 1 || pos.z < 0 || Math.abs(pos.x) > 1.1 || Math.abs(pos.y) > 1.1) {
      el.hidden = true
      continue
    }
    const near = dist < (id === 'door' ? 2.9 : id === 'clue' ? 3.1 : 2.55)
    const delta = Math.hypot((pos.x - x) * cam.aspect, pos.y - y)
    const range = clamp(a.r / (dist * Math.tan((cam.fov * Math.PI) / 360)), 0.115, 0.76)
    if (delta < range && delta < nearest) {
      choice = near ? id : 'far'
      nearest = delta
    }
    if (paint) {
      el.hidden = !cfg.marks
      el.style.left = 50 + pos.x * 50 + '%'
      el.style.top = 50 - pos.y * 50 + '%'
      el.classList.toggle('near', near)
    }
  }
  if (paint) {
    target = choice
    $('target').textContent = choice
      ? choice === 'far'
        ? ''
        : (coarse ? '✧  ' : 'E  ·  ') + actions()[choice]
      : ''
  }
  return choice
}
function loop(t) {
  requestAnimationFrame(loop)
  const dt = Math.min(0.09, (t - tick) / 1000)
  tick = t
  if (!playing || dialog.open) return
  if (busy) {
    world.open = Math.min(1, world.open + dt * 1.6)
    world.render(dt)
    return
  }
  elapsed += dt
  const down = (c) => Number(keys.has(c)),
    p = world.cam
  const f = down('KeyW') - down('KeyS') + down('ArrowUp') - down('ArrowDown') - joy[1],
    r = down('KeyD') - down('KeyA') + joy[0]
  p.rotation.y += (down('ArrowLeft') - down('ArrowRight')) * dt * 1.78
  p.rotation.x = clamp(p.rotation.x + (down('PageUp') - down('PageDown')) * dt, -1.34, 1.34)
  const a = p.rotation.y,
    speed = (dt * 2.65) / Math.max(1, Math.hypot(r, f))
  if (f || r) {
    world.move((r * Math.cos(a) - f * Math.sin(a)) * speed, (-f * Math.cos(a) - r * Math.sin(a)) * speed)
    steps += dt * 2.05
    if (steps % 1 < dt * 2.05) tone(88, 0.19, 0.085, 0, 39)
  }
  p.position.y = 1.59 + (f || r ? 0.027 * Math.sin(steps * 2 * Math.PI) : 0.005 * Math.sin(t * 0.002))
  world.render(dt)
  aim()
}
window.onresize = () => world?.resize()
window.onkeydown = (e) => {
  if (e.repeat || dialog.open || busy) return
  if (e.code === 'KeyM') return toggle()
  if (e.code === 'KeyF') return $('full').click()
  if (!playing) return
  keys.add(e.code)
  if (e.code === 'KeyE' || (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON')) {
    e.preventDefault()
    interact()
  }
  if (e.code === 'KeyJ' || e.code === 'KeyH') journal()
  if (e.code === 'KeyP' || e.code === 'Escape') pause()
}
window.onkeyup = (e) => keys.delete(e.code)
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && live()) pause()
}
window.onblur = () => {
  reset()
  if (live()) pause()
}
document.onvisibilitychange = () => {
  if (document.hidden && live()) pause()
  if (playing || document.hidden) sound()
}
document.onmousemove = (e) => {
  if (document.pointerLockElement && live()) look(e.movementX, e.movementY)
}
canvas.onpointerdown = (e) => {
  if (!live() || e.button !== 0) return
  if (document.pointerLockElement) {
    interact()
    return
  }
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, d: 0 }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId || !live() || document.pointerLockElement) return
  let dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  drag.d += Math.abs(dx) + Math.abs(dy)
  drag.x = e.clientX
  drag.y = e.clientY
  const scale = e.pointerType === 'touch' ? 1.8 : 1
  look(dx * scale, dy * scale)
}
canvas.onpointercancel = () => {
  drag = null
}
canvas.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId || !live()) return
  if (drag.d < 9) {
    let id = aim((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, false)
    if (id) interact(id)
    else if (e.pointerType === 'mouse') lock()
  }
  drag = null
}
$('use').onclick = () => interact()
const stick = $('stick')
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  stick.onpointermove(e)
}
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return
  const b = stick.getBoundingClientRect(),
    x = e.clientX - b.left - 55,
    y = e.clientY - b.top - 55,
    d = Math.max(36, Math.hypot(x, y))
  joy = [x / d, y / d]
  stick.firstChild.style.transform = `translate(${(36 * x) / d}px,${(36 * y) / d}px)`
}
stick.onlostpointercapture = () => {
  joy = [0, 0]
  stick.firstChild.style.transform = ''
}
home()
storm($('weather'))
requestAnimationFrame(loop)
if (!cfg.sound) $('sound').querySelector('use').setAttribute('href', '#muted')
