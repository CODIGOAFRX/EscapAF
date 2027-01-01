# EscapAF · El último tañido

[Jugar en el navegador](https://www.pedrogomez.dev/proyectos/EscapAF/)

Londres, 1893. Elías ha desaparecido. Su última promesa fue esconder una llave en tu celda. Un escape room de terror gótico en primera persona con seis espacios conectados, de los calabozos al campanario.

![La catedral bajo la lluvia](public/londres.webp)

## Segunda edición

Cada sala contiene dos pistas que se pueden consultar en el diario. Las pruebas incluyen deducción por descarte, brújulas acopladas, contrapunto y un reparto de agua con movimientos limitados. Los sellos reunidos en el recorrido vuelven a intervenir en el último mecanismo.

Las seis puertas conducen a una galería abovedada. La cámara cruza el umbral automáticamente antes de cargar la siguiente sala. El motor calcula reflejos sobre el pavimento, sombras, oclusión ambiental y difusión de luz. La resolución se adapta al rendimiento.

## Cómo jugar

- Camina con WASD. Mira con el ratón o arrastra si el navegador deja el cursor libre. También puedes girar con las flechas y mirar arriba y abajo con Re Pág y Av Pág.
- Acércate a los rombos, apunta y pulsa E o haz clic. Con J abres el diario, donde puedes pedir hasta tres pistas por sala. La tercera desvela la solución.
- P abre la pausa, M controla el sonido y F activa la pantalla completa en navegadores compatibles.
- En móvil usa el mando izquierdo, desliza el dedo para girar y toca los objetos o el botón de acción.
- El progreso y los ajustes se guardan en localStorage. Al continuar vuelves a la entrada de la última sala y conservas los mecanismos resueltos, los objetos y las pistas. No hace falta sonido para completar el juego. Las partidas de la primera edición conservan sala y llaves. Los mecanismos en curso se reinician porque cambian las reglas.

## Desarrollo

Se necesita Node.js 22.12 o posterior, npm y un navegador compatible con WebGL 2.

```sh
npm ci
npm run dev
```

El proyecto usa Vite, Three.js y Web Audio. El escenario, la iluminación, los mecanismos, los materiales generados y el sonido se ejecutan en el navegador.

```sh
npm run build
npm test
npm run test:views
```

Antes de abrir el navegador, `npm test` comprueba las soluciones, enumera las permutaciones de las llaves y busca el reparto de agua más corto. Las pruebas de Playwright usan Google Chrome instalado. La primera recorre las seis fases con controles simulados y comprueba la recuperación tras una recarga. La segunda guarda capturas de escritorio y móvil en `captures/`. Con `VIEWS=1` también captura cada estancia. La variable `BASE_URL` permite probar una versión desplegada.

El Worker de Cloudflare sirve `dist/` bajo `/proyectos/EscapAF/`. Las variantes en minúsculas o en singular redirigen a la ruta canónica.

## Créditos

- Modelado y animación por código en Three.js. Vidrieras, inscripciones y tejidos dibujados con Canvas. Efectos y ambiente sintetizados con Web Audio.
- Texturas CC0 de Poly Haven. [Stone Brick Wall 001](https://polyhaven.com/a/stone_brick_wall_001), [Medieval Blocks 03](https://polyhaven.com/a/medieval_blocks_03), [Stone Floor](https://polyhaven.com/a/stone_floor) y [Wood Planks](https://polyhaven.com/a/wood_planks).
- Tipografías Cinzel, Cormorant Garamond y Figtree distribuidas mediante Fontsource. Las licencias de las fuentes y de Three.js están en `public/`.
- Ilustraciones de portada, vidrieras y vista de Londres creadas con el generador de imágenes integrado de OpenAI. [Descripción utilizada](PORTADA.md).

© 2027 Pedro Gómez
