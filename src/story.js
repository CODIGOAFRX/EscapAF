export const rooms = [
  {
    name: 'La celda',
    entry:
      'Londres, 1893. Elías, tu compañero de celda, ha desaparecido. Antes de que se lo llevaran, te prometió esconder una llave entre estas piedras.',
    clue: 'Los días de Elías',
    text: '«Cada raya es un día. Resta los que pasé sin pan. La luna se alza, nace la primera estrella y al fin sale el sol. Sigue las flechas.»',
    extra:
      '<p>Luna &nbsp; <b>7 rayas</b> − 2<br>Estrella &nbsp; <b>9 rayas</b> − 1<br>Sol &nbsp; <b>6 rayas</b> − 3</p>',
    hints: [
      'Las flechas de la pared izquierda terminan en una anilla. Acércate a ella.',
      'Tira de la cuerda. Mira dentro del cajón y resta los días sin pan de cada grupo de rayas.',
      'Gira los discos hasta 5 · 8 · 3. Coge la llave del cofre y úsala en la reja.',
    ],
  },
  {
    name: 'La sala del guardia',
    entry:
      'La reja cede. En la sala del guardia, la cera aún está caliente. Esta noche alguien ha dejado el puesto sin relevo.',
    clue: 'Libro de guardia',
    text: '«El capellán ha vuelto a cambiar los rótulos del llavero. De las cuatro inscripciones, solo una dice la verdad. La llave maestra abre el archivo.»',
    puzzle: 'El llavero',
    hints: [
      'Lee el libro sobre la mesa de la izquierda y examina los cuatro rótulos a la derecha.',
      'Las dos últimas frases se contradicen. Una de ellas tiene que ser la única verdadera.',
      'Las dos primeras deben ser falsas. Descarta la torre, el lobo y la cruz. Toma la llave del cuervo.',
    ],
  },
  {
    name: 'El archivo',
    entry:
      'La llave maestra gira sin ruido. En el archivo hay un acta de defunción a tu nombre. La fecha es mañana.',
    clue: 'Atlas de los errantes',
    text: '«Tres agujas guían a los difuntos. La primera busca el norte. La segunda, el sol naciente. La última, el ocaso. Cada rueda arrastra a su vecina de la derecha.»',
    puzzle: 'Las brújulas',
    hints: [
      'Busca el atlas del atril y examina las tres brújulas.',
      'Orienta las agujas de izquierda a derecha. El amanecer está al este y el ocaso al oeste.',
      'Desde el inicio, pulsa tres veces la primera, tres la segunda y dos la tercera. Deben señalar ↑ → ←.',
    ],
  },
  {
    name: 'La capilla',
    entry:
      'El muro del archivo se abre a una capilla. El órgano toca solo. Reconoces la canción que Elías tarareaba en la celda.',
    clue: 'Partitura del responso',
    text: '«La memoria de los muertos camina hacia atrás. Escucha el canto completo. Devuélvelo empezando por su última nota.»',
    puzzle: 'El órgano',
    hints: [
      'La partitura explica cómo responder al órgano. Puedes ver las notas sin sonido.',
      'Pulsa Escuchar, apunta los cinco números y tócalos en orden inverso.',
      'El eco correcto es II · IV · II · I · III.',
    ],
  },
  {
    name: 'La cripta',
    entry:
      'Al apagarse la última nota, una losa se aparta. En la cripta reconoces unas iniciales recién talladas en la piedra. Son las de Elías.',
    clue: 'El diezmo de agua',
    text: '«El custodio exige cuatro medidas exactas en la vasija mayor. Llena hasta el borde o vacía por completo. Al verter, detente solo si el destino rebosa o si se agota el origen.»',
    puzzle: 'Las vasijas',
    hints: [
      'La inscripción del libro indica cuánta agua acepta el custodio.',
      'Llena la de cinco y vierte en la de tres. Vacía la pequeña y guarda en ella las dos medidas que quedan.',
      'Con dos en la pequeña y cero en la grande, llena la grande y vierte en la pequeña. Quedarán cuatro.',
    ],
  },
  {
    name: 'El campanario',
    entry:
      'La piedra se hunde bajo el agua. Subes los peldaños del campanario. Al otro lado de la puerta, por primera vez, oyes la lluvia.',
    clue: 'La última carta',
    text: '«Vi el reloj en un espejo. En el reflejo, la aguja corta acababa de pasar las ocho y la larga señalaba el cuatro. La puerta se abrió treinta y cinco minutos después de la hora real. Pon esa hora de apertura. Nos vemos fuera.»',
    extra: '<p>— Elías</p>',
    puzzle: 'El reloj de la torre',
    hints: [
      'Busca la carta de Elías. El reloj reflejado en el espejo marca las 8 y 20.',
      'Resta 8 horas y 20 minutos de las 12 en punto. A la hora real debes sumarle el tiempo de espera.',
      'La hora real era 3 y 40. Suma 35 minutos y ajusta el reloj a las 4 y cuarto.',
    ],
  },
]
export const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI']
export const hymn = [3, 1, 2, 4, 2]
export const initial = (level) => ({
  level,
  read: false,
  pulled: false,
  unlocked: false,
  item: false,
  wheels: [1, 3, 2],
  jars: [0, 0],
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
  if (s.level === 0)
    return s.unlocked
      ? 'Recoge la llave de Elías.'
      : s.pulled
        ? 'Descifra el candado del cofre.'
        : 'Busca la llave que escondió Elías.'
  return [
    '',
    'Encuentra la llave maestra.',
    'Orienta las tres brújulas.',
    'Responde al canto del órgano.',
    'Entrega la ofrenda de agua.',
    'Averigua la hora de apertura.',
  ][s.level]
}
export function pour(jars, i) {
  const j = 1 - i,
    q = Math.min(jars[i], [5, 3][j] - jars[j])
  jars[i] -= q
  jars[j] += q
}
