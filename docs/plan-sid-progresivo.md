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

## Cómo se haría (borrador del 21/12/2026)

Cómo llevar al juego las ideas del benchmark. Sigue siendo un borrador: cada fase se prueba con chicos antes de pasar a la siguiente.

### 1. Sid inquieto, que el chico ayuda a calmarse (de *Breathe, Think, Do with Sesame*)

- **Un número por mundo, `calm`**, de 0 a 1, guardado en `worldMemory.js`. Sube cuando Sid gana un mundo y no baja nunca, porque el cambio es para siempre.
- **Con poca calma, Sid es inquieto:** respira rápido, sus ojos se van para los costados, da saltitos sin que nadie se lo pida y, si se sienta, se levanta solo a los pocos segundos. Todo eso son parámetros que ya existen en `sid/rig.js` y `LabSid.vue` (el ritmo de la respiración, los ojos, cuánto tiempo sigue sentado).
- **Mantener el dedo sobre Sid es respirar con él.** Hoy un toque sobre Sid hace que salude. Con el dedo apoyado, un anillo de luz alrededor suyo se abre durante 4 s y se cierra durante 6 s, como en la meditación guiada. Respiración a respiración, Sid se va aquietando hasta sentarse solo.
- **Nunca se lee como un error del chico:** el Sid inquieto es tierno, no torpe, y nada se pierde por estar inquieto.

### 2. La quietud cambia el mundo (de *Mightier* y *MindLight*, sin sensores)

- **Mientras Sid está sentado y nadie toca la pantalla**, crece una luz alrededor suyo y, con ella, se abren flores, aparecen los seres y el mundo toma color. Ya existen la mancha de color alrededor suyo en loto y el jardín que canta: esto lo vuelve una respuesta visible y gradual.
- **Previsible:** siempre pasa lo mismo, siempre a la misma velocidad. No es un premio sorpresa.
- **Sube de mundo en mundo:** en Do alcanzan unos segundos quieto; en Si hace falta un rato largo.

### 3. Pasar de mundo ganando algo (de *Journey*, *Gris* y la meseta de *Zelda*)

- **No hace falta una pared.** Un mundo que todavía no se ganó está dormido: en tinta, sin seres, con su lugar apagado y sin abrir su carta. Se puede caminar, pero no pasa nada. Lo que se ve es hacia dónde se va.
- **Lo que se gana en cada mundo ya existe: su acorde.** Hoy la octava pide los siete acordes escuchados (`memory.heard`), en cualquier orden. Cerrar el mundo es pedirlos en orden: el acorde de Do despierta Re, el de Re despierta Mi, y así.
- **Al despertar, el color corre por el suelo** desde el borde hacia el mundo nuevo, como en Gris. Es el momento del verbo nuevo de Sid.
- **Quien ya cerró una octava** tiene todo despierto, como hoy.
- **Por resolver:** las filas de atrás de la grilla mezclan mundos (`SHIFT`). Probablemente, mientras no se cierre la octava, las filas de atrás quedan dormidas también.

### 4. Los seres piden algo sin palabras (de *Sago Mini Jinja's Garden*)

- **El ser de cada mundo muestra un globito con un dibujo** de lo que falta: una semilla, Sid sentado, el anillo del lugar. Reemplaza a las pistas que hoy solo llaman con un brillo.
- **Uno por vez**, y solo hasta que se hace una vez (`memory.learned`, como las pistas de hoy).

### 5. Las escondidas, en cada mundo y con el verbo de cada uno

Las escondidas son el juego más querido a esta edad y el único que hoy se juega de a dos. Hoy se llega recién en Vipassana, el último mundo, y en un claro del bosque con la escena de Belleza.

**La propuesta:** en cada mundo, el ser de ese mundo invita a jugar, y la pista que delata al que se esconde es el verbo de ese mundo. Así las escondidas también van de 100 a 0: en los primeros mundos se encuentra corriendo, y en los últimos, quedándose quieto.

| Mundo | Verbo | Qué delata al escondido |
|---|---|---|
| Do, Hogar | Arraigar | Raíces de luz que crecen desde su escondite; cuanto más tiempo pasa, más se ven |
| Re, Khanti | Fluir | Una corriente lleva burbujas desde su escondite |
| Mi, Viriya | Encender | Huellas de brasas que se van apagando |
| Fa, Metta | Dar y recibir | Deja regalos en el camino; los seres miran hacia donde está |
| Sol, Sacca | Resonar | El que busca canta una nota y el escondite contesta; más fuerte cuanto más cerca |
| La, Pañña | Ver | Hilos de luz que solo aparecen con el dedo quieto, como en Belleza |
| Si, Vipassana | Soltar | Solo quedándose quieto se oye su respiración |

- **Quiénes juegan:** Sid y Sad, como hoy. Contra la máquina puede esconderse el ser del mundo, y lo que se le ve es la cola o las orejas, como hoy el pie del que se escondió tarde. Así no hace falta animar a cada ser como títere.
- **No es obligatorio para pasar de mundo:** quien juega solo no puede quedar trabado por un juego de a dos.
- **Cómo se haría:** el claro ya funciona por datos: un fondo (hoy Belleza), unas piezas que son escondites (`PIECES`), una paleta (`MAP`) y una pista (el rocío). Tematizarlo es darle a cada mundo su fondo, sus piezas (ya recortadas en `src/lab/suelo` por `convert-lab-suelo.mjs`), su paleta (la de su zona en `ZONES`) y su pista. Lo caro es la pista de cada verbo y volver a ajustar a la máquina, que hoy se calibró con simulaciones para las huellas.
- **Por dónde empezar:** Hogar, con las raíces, y medir cuánto costó antes de hacer los otros seis.

### 6. Lo demás

- **El rol del adulto:** que el adulto lea en voz alta la invitación de la carta al nacer el rulito, y que las escondidas se jueguen pasándose el teléfono.
- **Los mundos ya ganados quedan libres**, sin presión, para volver a Do cuando el chico necesita movimiento.
- **Revisar los premios al azar** (constelación, mariposa, estrella fugaz): que pasen siempre que se cumple una condición clara, y que la noche no tenga premios propios.
- **Cada sesión termina en calma:** al irse, Sid se sienta y el mundo se apaga despacio.

### Orden

1. **Probar Sid como está hoy con 3 o 4 chicos** de 5 a 8, con su padre o madre.
2. **Hogar completo como prototipo:** Sid inquieto que se calma (1), la quietud que cambia el mundo (2), el pedido de Sporá (4) y las escondidas con raíces (5).
3. **Probarlo con chicos de nuevo.**
4. **Cerrar el mundo** (3) y seguir mundo por mundo.

### Lo que ya está en la rama (22/12/2026, para probar)

En `claude/sid-progresivo`, sin decidir nada todavía:

- **Sid inquieto y respirar con él** (`RESTLESS` en `LabSid.vue`; `/sid?inquieto` olvida la calma).
- **La quietud que extiende el color** (`STILL`).
- **Una guía, de a una cosa por vez** (27/12/2026; reemplaza el pedido del ser, que llegaba tarde y se pisaba con otras frases). Un cartel siempre en el mismo lugar, bajo el encabezado, dice qué hacer *antes* de hacerlo, con una flecha que muestra dónde; al lograrlo festeja y recién ahí viene lo siguiente. Mientras guía, nada más se escribe ni llama. En Hogar: jugar con el honguito, calmar a Sid (dos respiraciones con el dedo en él), plantar la semilla que se ganó, sentarlo en el lugar; después, el camino al próximo mundo. En los otros mundos: calmarlo y sentarlo en el lugar. Calmar y plantar son dos momentos: mientras se lo sostiene no se planta.
- **Un mundo ruidoso, de 100 a 0** (`loud.js`). En Do todo lo que se toca o se roza rebota, toma color, larga chispas y suena; nota a nota responde menos, hasta Si.
- **La carta, sin lectura ni scroll** cuando se abre desde el mundo, con una línea que explica cómo se juega.
- **Para probarlo de cero**: `/sid?desde0`.
- **Las escondidas en Hogar.** Un honguito rosado de Hogar llega a los saltos hasta Sid desde el principio y pide jugar; después vive camino a su lugar. De a dos juegan Sid y Sad; de a uno, Sid contra él (Sporá, que es todas las plantas y los hongos). El claro toma los colores de Hogar y tres de sus escondites son matas de hongos iguales a él. `/sid?escondidas=hogar` entra directo.
  - **Animado como los dibujos animados clásicos** (`src/lab/house/shroom.js`): junta impulso antes de saltar, se estira y se aplasta sin perder volumen, va en arcos, y el sombrero, flojo, llega un poco después. Encontrado, se hace el hongo común, abre un ojo y salta. Escondido, cada tanto se asoma a espiar.
  - **Lo que delata es lo de siempre** (huellas de rocío, la risita, asomarse). Que la pista sea el verbo de cada mundo queda sin decidir: Juan no está seguro.

## Próximos pasos posibles

1. **Probarlo como está hoy con 3 o 4 chicos de 5 a 8**, con su padre o madre al lado, mirando.
2. **Marcar las visitas del equipo** (algo en la dirección, por ejemplo `?equipo`) para que no ensucien los números.
3. **Definir Do** con lo que se vea: qué enseña, cuánto dura, cómo se pasa a Re.
4. **Cerrar el mundo** recién cuando Do funcione.
