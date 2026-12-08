# Pedido: un galeón en el mar, con ciclo de día y noche

Crea una escena 3D animada, muy detallada y bonita, de un galeón navegando en mar abierto, con Three.js. Estilo realista estilizado (no vóxeles). Todo se genera con código: no hay imágenes, modelos ni internet. Tómate el tiempo que necesites para pensar y planificar antes de escribir; importa la calidad, no la rapidez.

## A. El galeón
- A1. Casco curvo (no una caja): proa afilada, popa alta, quilla y tablones visibles en distintos tonos de madera.
- A2. Cubierta de tablas, con castillo de popa elevado, escaleras y barandillas con balaustres.
- A3. Tres mástiles con vergas y cofa, más bauprés en la proa.
- A4. Al menos seis velas curvas, infladas por el viento y con un ondeo suave y continuo.
- A5. Jarcia: cuerdas desde los mástiles al casco y entre mástiles, y escalas de cuerda (flechastes).
- A6. Bandera que ondea en el palo mayor y gallardetes en los otros.
- A7. Detalles de cubierta: timón, barriles, cajas, cañones con sus troneras, ancla, rollos de cuerda.
- A8. Mascarón de proa y ventanas con marco en la popa.
- A9. Al menos dos tripulantes sencillos (uno en el timón).
- A10. Faroles en popa y cubierta.

## B. El mar
- B1. Olas como suma de al menos cuatro ondas (tipo Gerstner) con direcciones, tamaños y velocidades distintas, animadas.
- B2. Las normales se calculan de las olas, para que la luz marque cada cresta y valle.
- B3. Color según altura y ángulo de vista: oscuro y profundo en los valles, más claro y verdoso en las crestas, con reflejo del cielo (efecto Fresnel).
- B4. Espuma en las crestas y alrededor del casco.
- B5. Estela de espuma detrás del barco.
- B6. Camino brillante del sol (de día) y de la luna (de noche) sobre el agua.
- B7. El mar llega hasta el horizonte y se funde con la niebla, sin bordes ni costuras visibles.
- B8. El barco sube, baja, cabecea y se balancea siguiendo la MISMA función de olas que dibuja el agua, sin que el agua entre en la cubierta.

## C. El cielo y las horas del día
- C1. Ciclo continuo: un día completo dura 120 segundos, con transiciones suaves.
- C2. Fases bien distintas: amanecer (5 a 7 h), mañana, mediodía, tarde, atardecer (17 a 19 h), anochecer y noche.
- C3. El sol recorre un arco, con disco y halo; cambia de color (naranja al salir y al ponerse, casi blanco al mediodía).
- C4. Cielo con degradado desde el horizonte al cenit, que cambia con la hora. Guía de colores (cenit / horizonte):
  amanecer #3b4a7a / #ffb27a; mediodía #2f78d6 / #bfe3ff; atardecer #3a2d5c / #ff6a3d; noche #050a1c / #16244a.
- C5. Nubes con forma irregular y volumen, que se desplazan y se tiñen con la luz (rosadas y naranjas al atardecer, grises azuladas de noche).
- C6. La luz de la escena, la niebla y el color del mar cambian junto con el cielo.
- C7. Las sombras o el sombreado del barco siguen la posición del sol.

## D. La noche
- D1. Luna con halo y manchas, en movimiento.
- D2. Muchas estrellas de distinto brillo que titilan, y una franja de vía láctea.
- D3. Estrella fugaz de vez en cuando.
- D4. Faroles y ventanas de popa encendidos con luz cálida que ilumina la cubierta y se refleja en el agua.
- D5. La noche se ve bien: azulada y legible, no una pantalla negra.

## E. Vida y entorno
- E1. De tres a cinco delfines que nadan junto al barco y saltan en arco, girando el cuerpo según la trayectoria, con salpicadura al salir y al entrar.
- E2. Gaviotas que planean y aletean de día y desaparecen de noche.
- E3. Una ballena lejana que asoma el lomo y lanza un chorro cada cierto tiempo.
- E4. Una isla lejana con palmeras y rocas, y un faro cuyo haz gira de noche.
- E5. Algún pez que salte o un banco de peces visible cerca de la superficie.

## F. Cámara, controles y parámetros
- F1. OrbitControls (ratón y dedos), sin que la cámara pueda bajar por debajo del agua.
- F2. Controles en pantalla, usables en un teléfono: barra para elegir la hora, botón pausar/reanudar el ciclo y botones de las cuatro vistas. Muestra la hora actual.
- F3. `?vista=1` general en tres cuartos; `?vista=2` cubierta de cerca; `?vista=3` desde arriba; `?vista=4` a ras del agua con los delfines.
- F4. `?hora=0..24` fija la hora y detiene el ciclo.
- F5. `?t=SEGUNDOS` fija el tiempo de la animación (olas, delfines, velas) para poder comparar capturas.

## G. Requisitos técnicos
- G1. El archivo principal es `barco.html`. Three.js ya está en `./lib` (three.module.js, three.core.js, OrbitControls.js): usa un importmap con "three": "./lib/three.module.js".
- G2. Código en archivos .js separados de menos de 200 líneas (por ejemplo: olas, mar, cielo, ciclo, casco, mastiles_velas, detalles, delfines, fauna, isla, controles, principal).
- G3. Sin errores en la consola, ni errores de shaders.
- G4. Rendimiento fluido en un teléfono: usa instancias para lo que se repite y no superes unos 300 000 triángulos.
- G5. Se adapta al tamaño de la ventana, en horizontal y vertical.

## Cómo trabajar
1. Planifica primero la arquitectura: sobre todo la función de olas compartida entre el shader del mar y el movimiento del barco, y la tabla de colores por hora.
2. Construye por partes, empezando por una versión pequeña que ya funcione (mar, cielo y un casco), y mira el resultado después de cada parte con la herramienta `ver_pagina` (archivo `barco.html`, parámetros como `vista=1&hora=12`).
3. Revisa como mínimo las horas 6, 12, 18 y 0 y las cuatro vistas.
4. Al final recorre los requisitos A1 a G5 uno por uno, corrige lo que falte y entrega la lista indicando con sinceridad cuáles se cumplen, cuáles a medias y cuáles no.
