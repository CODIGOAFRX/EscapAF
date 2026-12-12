export const rooms = [
  {
    name: 'La celda',
    entry:
      'Londres, 1893. Elías, tu compañero de celda, ha desaparecido. Antes de que se lo llevaran, te prometió esconder una llave entre estas piedras.',
    clue: 'Los días de Elías',
    text: '«Cuatro estancias seguidas, una raya por día. La estrella vino justo después de la luna. El sol llegó después de la estrella y antes de la cruz. Sigue el hilo.»',
    extra: '<p>Sol · 6 &nbsp; Luna · 7 &nbsp; Cruz · 10 &nbsp; Estrella · 9</p>',
    relic: 'El forro del jergón',
    note: '«El primer día fue el 1. No volví a empezar la cuenta al cambiar de celda. Cada tercer día y cada quinto me dejaron sin pan. En cada rueda anoté cuántos días comí en esa estancia, de la primera a la última.»',
    hints: [
      'Sigue las flechas de la pared hasta el tirador. Lee las marcas y registra el jergón del otro lado de la celda.',
      'Luna, estrella, sol y cruz abarcan los días 1–7, 8–16, 17–22 y 23–32. Tacha los múltiplos de tres o de cinco. El día 15 solo se tacha una vez.',
      'Quedan 4, 5, 3 y 6 días con pan. Introduce 4536, recoge la llave y abre la reja.',
    ],
  },
  {
    name: 'La sala del guardia',
    entry:
      'La reja cede. En la sala del guardia, la cera aún está caliente. Esta noche alguien ha dejado el puesto sin relevo.',
    clue: 'Declaraciones juradas',
    text: '«De las seis declaraciones, exactamente una es falsa. Los guardias numeran los ganchos del uno al cinco, de izquierda a derecha. La llave maestra se suelta cuando todas recuperan su lugar.»',
    extra:
      '<ol class="evidence"><li>El lobo está a la izquierda de la torre.</li><li>Hay un solo gancho entre la torre y el cuervo.</li><li>La cruz está justo a la derecha de la corona.</li><li>El cuervo está a la derecha del lobo.</li><li>La torre ocupa un extremo.</li><li>La corona ocupa el centro.</li></ol>',
    relic: 'Lacre del capitán',
    note: '«Dos hechos comprobados al sellar las cajas. El lobo y la torre están a la misma distancia del centro, en lados opuestos. El cuervo ocupa un puesto par. Mi sello queda fuera de las seis declaraciones.»',
    puzzle: 'El llavero',
    hints: [
      'Revisa el libro y el sello de las cajas. Busca una declaración incompatible con ambos hechos del capitán.',
      'Si la torre estuviese en el puesto 2 o 4, el lobo ocuparía el otro puesto par y no habría sitio para el cuervo. Por tanto, la segunda declaración es falsa.',
      'De izquierda a derecha coloca Lobo, Cuervo, Corona, Cruz y Torre.',
    ],
  },
  {
    name: 'El archivo',
    entry:
      'La llave maestra gira sin ruido. En el archivo hay un acta de defunción a tu nombre. La fecha es mañana.',
    clue: 'Atlas de los errantes',
    text: '«Traza el último recorrido del cortejo. Empezó en la fosa, pasó por el olmo, el pozo y el puente, en ese orden, y acabó en la torre. Una aguja por tramo. Los cuatro rumbos deben quedar fijados en doce pulsaciones.»',
    relic: 'Plano de los enterradores',
    note: '«Cada punto se lee como columna y fila. Las columnas crecen hacia el este y las filas hacia el norte. El puente está en (5, 1), la torre en (5, 6), la fosa en (3, 2), el pozo en (1, 5) y el olmo en (6, 5).»',
    puzzle: 'Las brújulas',
    hints: [
      'Consulta el libro y el plano colgado al fondo, frente a la puerta. Dibuja el recorrido en una cuadrícula.',
      'Los rumbos son NE, O, SE y N. Si pulsas la cuarta tres veces, la primera ya habrá avanzado seis posiciones. Calcula qué falta en cada aguja, de izquierda a derecha.',
      'Restablece y pulsa I tres veces, II cuatro veces, III dos veces y IV tres veces.',
    ],
  },
  {
    name: 'La capilla',
    entry:
      'El muro del archivo se abre a una capilla. El órgano toca solo. Reconoces la canción que Elías tarareaba en la celda.',
    clue: 'Partitura del responso',
    text: '«Tres voces de tres notas. Oirás primero al lirio, luego a la llave y por último al farol. Al contestar, el lirio canta sus notas de atrás hacia delante. La llave cambia cada tecla por su reflejo en el teclado. El farol sube cada nota una tecla, y de la IV vuelve a la I.»',
    relic: 'Inscripción del presbiterio',
    note: '«La luz guía la procesión. Después llega la flor. Quien abre la puerta la cierra al final. Respeta este orden para devolver las tres voces.»',
    puzzle: 'El órgano',
    hints: [
      'Consulta la partitura y el grabado a la izquierda de la puerta. Escucha y separa las voces en grupos de tres.',
      'Devuelve primero el farol, después el lirio y al final la llave. Subir II, III, I da III, IV, II. Para la llave intercambia I con IV y II con III.',
      'Toca III IV II · IV I III · I III IV.',
    ],
  },
  {
    name: 'La cripta',
    entry:
      'Al apagarse la última nota, una losa se aparta. En la cripta reconoces unas iniciales recién talladas en la piedra. Son las de Elías.',
    clue: 'El diezmo de agua',
    text: '«La fuente se secó. Las doce medidas que quedan pertenecen por igual a dos almas. La vasija más pequeña debe quedar vacía al final. Al inclinar una vasija, vierte hasta vaciarla o llenar la otra.»',
    relic: 'Epitafio de los hermanos',
    note: '«Que el agua quede repartida al sonar la undécima campanada. Cada trasvase hace sonar la campana una vez. Ni una más ni una menos.»',
    puzzle: 'Las vasijas',
    hints: [
      'Lee el libro y examina el sepulcro cerca de la entrada. El reparto final debe ser 6, 6 y 0 en once vertidos.',
      'Llama A, B y C a las vasijas de 12, 7 y 5. Empieza con A → B, B → C, C → A, B → C. Quedan dos medidas en C. Repite el ciclo.',
      'Haz dos veces la serie A → B, B → C, C → A, B → C. Termina con A → B, B → C, C → A.',
    ],
  },
  {
    name: 'El campanario',
    entry:
      'La piedra se hunde bajo el agua. Subes los peldaños del campanario. Al otro lado de la puerta, por primera vez, oyes la lluvia.',
    clue: 'La última carta',
    text: '«Vi el reloj en un espejo. El reflejo marcaba las ocho y veinte. Parte de la hora real. Los cinco sellos del diario alteran esa hora en el orden en que salen de la rueda. Cada punto vale cinco minutos. El primero adelanta, el siguiente atrasa y así, alternando, hasta el último.»',
    relic: 'La rueda del sacristán',
    note: '«Coloca los sellos en círculo siguiendo el orden de las salas, en sentido horario. Cuenta la luna como uno. Al llegar a tres, retira ese sello y anótalo. Reanuda la cuenta desde uno en el siguiente sello que quede. Salta los huecos. Repite hasta que no quede ninguno.»',
    puzzle: 'El reloj de la torre',
    hints: [
      'El libro y la rueda de la pared de entrada son las dos mitades de este mecanismo. Empieza con el círculo Luna, Corona, Faro, Lirio, Cáliz.',
      'Salen primero Faro y Luna. Al quitar la Luna, cuenta Corona, Lirio, Cáliz. La hora real antes de los ajustes es 3 y 40.',
      'El orden es Faro, Luna, Cáliz, Corona, Lirio. La suma alterna 7 − 4 + 5 − 2 + 3 da 9. Adelanta 45 minutos y fija las 4 y 25.',
    ],
  },
]
export const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI']
export const seals = ['Luna · 4', 'Corona · 2', 'Faro · 7', 'Lirio · 3', 'Cáliz · 5']
export const keys = ['Lobo', 'Torre', 'Cuervo', 'Cruz', 'Corona']
export const hymn = [3, 1, 4, 4, 2, 1, 2, 3, 1]
export const response = [
  ...hymn.slice(6).map((i) => (i % 4) + 1),
  ...hymn.slice(0, 3).reverse(),
  ...hymn.slice(3, 6).map((i) => 5 - i),
]
export const directions = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
export const gears = [
  [1, 1, 0, 0],
  [0, 1, -1, 0],
  [0, 0, 1, 1],
  [2, 0, 0, 1],
]
export const capacity = [12, 7, 5]
export const initial = (level) => ({
  level,
  read: false,
  found: false,
  pulled: false,
  unlocked: false,
  item: false,
  wheels: [0, 7, 5, 3],
  jars: [12, 0, 0],
  moves: [],
  order: [],
  code: [0, 0, 0, 0],
  hour: 12,
  minutes: 0,
  hints: 0,
})
export function task(s) {
  if (s.item)
    return s.level === 5
      ? 'Cruza la puerta del campanario.'
      : s.level === 0
        ? 'Abre la reja con la llave.'
        : 'Abre la puerta del fondo.'
  if (s.level === 0 && s.unlocked) return 'Recoge la llave de Elías.'
  const clues = Number(s.read) + Number(s.found)
  const goal = [
    'Busca la llave de Elías.',
    'Encuentra la llave maestra.',
    'Orienta las cuatro brújulas.',
    'Responde al canto del órgano.',
    'Entrega la ofrenda de agua.',
    'Averigua la hora de apertura.',
  ][s.level]
  return goal + ' · ' + clues + '/2 pistas'
}
export function change(s, i, j) {
  if (s.moves.length >= (s.level === 2 ? 12 : 11)) return false
  if (s.level === 2) {
    s.moves.push(s.wheels)
    s.wheels = s.wheels.map((v, k) => (v + gears[i][k] + 8) % 8)
  } else {
    const q = Math.min(s.jars[i], capacity[j] - s.jars[j])
    if (!q || i === j) return false
    s.moves.push(s.jars)
    s.jars = [...s.jars]
    s.jars[i] -= q
    s.jars[j] += q
  }
  return true
}
export function solved(s) {
  switch (s.level) {
    case 0:
      return s.code.join('') === '4536'
    case 1:
      return s.order.join('') === '02431'
    case 2:
      return s.wheels.join('') === '1630' && s.moves.length === 12
    case 4:
      return s.jars.join(',') === '6,6,0' && s.moves.length === 11
    case 5:
      return s.order.join('') === '20413' && s.hour === 4 && s.minutes === 25
    default:
      return false
  }
}
