# Plan: un mundo de Sid más progresivo

Conversado el 15 al 21 de diciembre de 2026. **Son ideas para probar, no decisiones:** nada de esto está implementado ni decidido. Lo que se decida pasa a `mundo.md` y `abierto.md`.

## De dónde sale

- **Lo que se vio jugando** (Juan, mirando a gente jugar): no tienen paciencia para sentarse y quedarse; no saben qué pueden hacer y caminan para cualquier lado; cambian de mundo sin darse cuenta y se pierden los detalles de cada uno; las escenas no se explican solas, no se entiende que ahí hay un minijuego, y al scrollear aparece la lectura de la carta, que no tiene que ver con el juego.
- **Lo que dice PostHog** (30 días hasta el 18/12/2026, solo algoparticular.com, con visitas del equipo mezcladas que no se pueden separar; las primeras visitas son 21 y, desde la obertura, solo 5):
  - De 91 visitas, 40 se van antes de 30 s; la mediana es 41 s. En las primeras visitas, 12 de 21 se van antes de 1 minuto.
  - Sentarse no es el problema: 37 de 91 se sentaron (mediana, a los 19 s) y 29 plantaron.
  - Llegar al lugar sí: solo 10 meditaron en un lugar, 10 abrieron su carta y 5 ganaron un rulito. De las cartas cerradas, la mitad se ganó.
  - 41 de 91 pasaron a otro mundo y 31 cruzaron uno entero caminando.
  - La meditación de 1, 3 o 5 minutos se eligió 8 veces.

## La idea

Que el mundo lleve a Sid (y a quien juega) **de 100 a 0**: de alguien inquieto que quiere todo ya a alguien en calma. Los siete mundos ya están en ese orden: de Do (Hogar, la raíz) a Si (Vipassana, la corona).

### Público (inclinación, no decisión)

- **Chicos de 5 a 8 años jugando con su padre o madre.** Si un adulto sin hijos lo disfruta, mejor.
- **Un solo mundo en capas, sin elegir modo al entrar:** el chico juega la superficie (caminar, tocar, plantar, personajes, el juego de cada carta, el rulito); el adulto encuentra la profundidad (la libreta: Bitácora, Herbario, Partitura; las constelaciones; la meditación con tiempo).
- Se descartó elegir "niño" o "adulto" al entrar: un chico de esa edad no elige ni lee, y serían dos juegos.

### Mundo cerrado, de Do a Si

- No se pasa a Re sin haber vivido lo que Do tiene. Caminar ya no cambia de mundo; hay que pasarlo.
- **La libertad es el premio:** al cruzar la octava el mundo se abre entero y queda calmo, como es hoy.
- El progreso es para siempre: quien vuelve sigue donde estaba.
- Referencias: la meseta del comienzo de Zelda: Breath of the Wild (cerrada hasta tener el planeador, después se abre todo); los siete reinos de Sky: Children of the Light, que se abren uno tras otro.

### Tres perillas que bajan mundo a mundo

| | Do (Hogar) | → | Si (Vipassana) |
|---|---|---|---|
| Cuánto tarda el premio | Al instante | | Solo quedándose quieto |
| Cuánto estímulo hay | Mucho: partículas, sonido, personajes que reaccionan | | Casi silencio |
| Cómo es Sid | Inquieto: corre, se distrae, se levanta solo | | Flota, como en su carta |

- **Sid como espejo:** no hay barra de progreso; se ve a Sid cambiar. El Sid inquieto tiene que leerse con ternura, nunca como un error de quien juega.
- **Dos arcos:** uno largo entre mundos (la vida de Sid) y uno corto en cada visita, que empieza más rápido y termina en calma.

### Cada mundo

1. Su ser muestra su verbo en chiquito, en el mundo abierto (por ejemplo, Kätus frota algo y se prende).
2. Se prueba en el mundo.
3. Sentado en el lugar, se juega la carta: **solo la escena, sin scroll ni lectura**.
4. Nace el rulito.
5. Se abre el camino a la nota siguiente.

La condición para pasar tiene que ser concreta y verse qué falta, sin texto.

### Para chicos con su padre o madre

- Las palabras del mundo son para que el adulto las lea en voz alta.
- **Un mundo por sesión** (5 a 10 minutos), con un final claro: "mañana seguimos".
- **Cada sesión termina en calma.** Si se usa antes de dormir, el final es lo más importante.
- **Nada que enganche a la fuerza:** sin rachas, avisos para volver ni premios al azar. Ya no hay cuentas, cookies ni publicidad.
- **Las escondidas, mucho antes:** se juegan de a dos pasándose el teléfono y a esa edad es el juego más querido. Hoy están al final, en Vipassana.
- **Lo espiritual, implícito en la superficie** (colores, notas, seres, respirar) y explícito en la capa del adulto.

## Por resolver

- **Qué muestra la escena al entrar y al salir:** hoy, al volver con el rulito, se escribe la afirmación; sin WebGL, la afirmación es lo único que pasa. Propuesta: nada al entrar, la afirmación como premio al salir. Las invitaciones son tareas para la vida real ("Esta semana…"), no explican el juego.
- **El borde de un mundo cerrado:** algo del mundo que devuelva suave (niebla, viento, Sid que se da vuelta), no una pared invisible.
- **La grilla:** hoy cada fila de atrás tiene otros mundos (`SHIFT`); un mundo cerrado probablemente muestra uno por vez hasta cruzar la octava. Es un cambio grande en `sidWorld.js`.
- **Quien juega una sola vez solo va a ver Do:** Do tiene que ser la mejor vidriera y su lección, corta (2 o 3 minutos).
- **El oráculo es para adultos y el mundo pasaría a ser para chicos con su padre:** Inicio tendría que hablarle a los dos.

## Lo que trajo el benchmark (21/12/2026)

Informe completo en `reports/Benchmark juegos de calma.md` (fuera del repo por ahora). Puntos que tocan este plan:

- **El lugar vacío:** casi todo lo que hay para calmar chicos es audio o video narrado (meditaciones, cuentos para dormir, yoga). Lo interactivo es poco: Breathe, Think, Do with Sesame (tocar la panza del monstruo para que respire), los juegos de biofeedback (Mightier, MindLight). Pok Pok es lo más cercano en espíritu (sin palabras, sin ganar ni perder), pero no enseña a calmarse. Un juego sin palabras que enseñe a calmarse no aparece.
- **Sago Mini Jinja's Garden** (plantar, cosechar, cocinar; Apple Design Award 2026): empezó completamente abierto y los chicos preguntaban qué hacer; le sumaron pedidos suaves y listas dentro del mundo. Apoya enseñar una sola cosa por vez.
- **Bajar los premios de a poco funciona si el cambio se nota y es gradual.** Los premios al azar son los que más enganchan: los regalos sorpresa de Sid (constelación, mariposa, estrella fugaz) son de ese tipo, aunque suaves. Con chicos, conviene volverlos más previsibles.
- **Respirar guiado y corto es lo que tiene mejor evidencia en chicos chicos** (un minuto con una animación bajó el ritmo cardíaco en chicos de unos 7 años). Los chicos no marcan el ritmo solos: Sid respirando 4 s y 6 s es la guía. Sin prometer efectos sobre la salud.
- **Pantallas a la hora de dormir:** la evidencia y la Academia Americana de Pediatría dicen cortar al menos una hora antes. Si el final calmo es para antes de dormir, conviene que sea guiado por el adulto o casi solo sonido. Los secretos de noche (de 20 a 24 y de 4 a 6:30) habría que repensarlos para chicos.
- **Reglas:** apuntado a chicos de 5 a 8, cuenta como dirigido a chicos (COPPA en EE. UU.; el código del Reino Unido aplica ya si es probable que lo usen chicos). En la categoría Kids de Apple, PostHog probablemente tendría que irse o alojarse en servidor propio, y compartir o abrir enlaces necesitaría una puerta para adultos. Ser **una app para toda la familia**, no vendida como "para chicos", evita parte de eso. Hace falta revisión legal antes de decidir.

## Próximos pasos posibles

1. **Probarlo como está hoy con 3 o 4 chicos de 5 a 8**, con su padre o madre al lado, mirando.
2. **Marcar las visitas del equipo** (algo en la dirección, por ejemplo `?equipo`) para que no ensucien los números.
3. **Definir Do** con lo que se vea: qué enseña, cuánto dura, cómo se pasa a Re.
4. **Cerrar el mundo** recién cuando Do funcione.
