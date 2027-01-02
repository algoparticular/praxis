# Avisos del mundo de Sid: inventario

*2 de enero de 2027.* Juan notó que en el mundo de Sid la gente se pierde un poco y que algunas acciones se pisan. Esto es el inventario de todo lo que el mundo hace solo, para decidir qué sobra, qué se junta y en qué orden lo ve una persona nueva. **Es una lectura del código, no una prueba en un teléfono.**

**Qué se leyó:** la escena en `src/lab/LabSid.vue` (los avisos, el escenario de una cosa a la vez, los pensamientos, los secretos del día y de la noche, la libreta, la oferta de meditar). **Qué no se leyó con detalle:** la obertura, el acorde del lugar (`ChordBloom.vue`), la octava (`OctaveBloom.vue`), las escondidas, los personajes que caminan y el juego de los Samas. Eso queda por revisar.

## Cómo está ordenado hoy

`onStage`, `hold`, `busy` y `free` (`LabSid.vue`, líneas 77 a 92) hacen que lo que viene solo espere su turno: palabras a mano, la planta que nace, la chispa a la libreta, un ser que se conoce, un pensamiento de un lugar, un regalo del cielo, un aviso. Eso está bien pensado. Lo que falla es lo que **no** pasa por ahí.

## Lo que el mundo hace solo

| Qué | Cuándo sale | Pasa por `free()` |
|---|---|---|
| **El botón de la semilla llama** (se hincha, brilla, dos anillos) | Cinco motivos distintos, ver abajo | Casi siempre sí, pero no todos |
| **La libreta llama** | 9 s después de que hay algo nuevo, hasta abrirla una vez | Sí |
| **La semilla del suelo llama** (anillos de luz en el suelo) | La primera semilla de la primera visita | No |
| **El anillo de luz bajo los pies** | Siempre que está parado en un lugar | No |
| **Las columnas blancas de la historia** (los laberintitos) | Siempre, de lejos | No |
| **Palabras a mano** (la entrada, la semilla, "siete respiraciones") | Una vez cada una, por toda la vida del dispositivo | Sí |
| **Un pensamiento sobre un lugar, o lo que dice un personaje** | Al acercarse | Sí |
| **La oferta de meditar** (los tres minutos salen del botón) | Una vez por visita, tras 42 s sentado | Sí |
| **Constelación de noche, figura de nubes de día, mariposa, estrella fugaz con semilla** | Sentado un rato, al azar | Sí |
| **Los Samas: la brújula y la luz** | Mientras se juega con ellos | No |
| **Esporas, luciérnagas, abejas, el sol y la luna** | Siempre | No (es el ambiente) |

## El botón de la semilla llama por cinco motivos

Todos con la misma forma: `callButton` en `LabSid.vue`. (Puede haber más llamadas que no vi: se leyó por búsqueda, no línea por línea.)
1. Quedó un rato sin tocarse (4 s en la primera visita, 7 s después), hasta que se sienta una vez en esa visita. Se repite cada unos 8 a 11 s.
2. Entró en el botón la primera semilla (con las palabras "Encontraste una semilla").
3. Lleva semillas y nunca plantó una: cada 20 s.
4. Está parado en un lugar y nunca se sentó en uno: cada 5 s.
5. Volvió junto a los Samas después de jugar con ellos (aquí llama aunque esté sentado).

**El problema:** la persona ve lo mismo cuando tiene que sentarse, plantar, ir a un lugar o volver de los Samas. No puede saber cuál es. Y como cada llamada reinicia la animación, dos motivos seguidos se pisan.

## Lo que se pisa o confunde

1. **Una señal con cinco significados** (arriba).
2. **En un lugar coinciden hasta cuatro cosas a la vez:** el anillo bajo los pies, el botón llamando cada 5 s, un pensamiento en el cielo y, al sentarse, el acorde del lugar que abre su propia pantalla. El anillo y el pensamiento no esperan turno entre sí.
3. **La primera pantalla tiene dos llamadas en el suelo:** la primera semilla, cerca y con anillos, y la primera marca de la historia, más grande, a la vista. Según `CLAUDE.md` las dos están desde el inicio. Queda por probar en un teléfono a cuál va primero la persona.
4. **Los avisos de la primera visita se repiten hasta sentarse** y no tienen tope de cantidad, solo de visita (`satThisVisit`): quien vuelve y no se sienta los vuelve a recibir.
5. **La libreta llama a los 9 s**, en la misma zona de la pantalla donde está el botón de la semilla y con el mismo movimiento.
6. **Los Samas tienen su propio sistema** (brújula, luz, llamada forzada al volver), pensado antes de que el resto existiera. Al pasar a minijuego, esto desaparece.
7. **Lo que viene del plan se suma:** siete anillos en el cielo, una columna de color sobre el próximo lugar y una partícula que va delante. Sin orden, serían tres avisos más.

## Reglas que se proponen

(Para decidir con Juan; no hay nada hecho.)
- **Una señal, un significado.** El botón que late significa solo "sentarte, aquí o ahora". Otros significados piden otra forma: la columna de color dice "ve allá", el anillo bajo los pies dice "aquí", los puntos del cielo dicen "cuánto llevas".
- **Un solo aviso a la vez**, y que todos pasen por `free()`, incluido el anillo bajo los pies y la llamada del suelo.
- **Un tope** de repeticiones por visita para cada aviso, así no se vuelven ruido.
- **Orden para una persona nueva**, una cosa por momento: la obertura, una frase, la semilla del suelo; planta; se queda sentada hasta el primer acorde; aparece el primer anillo; la columna señala el próximo mundo. Las marcas de la historia esperan a que haya brotado la primera planta.
- **Probar con cinco personas nuevas** y anotar, sin ayudar, qué hacen en el primer minuto y dónde dudan.

## Hecho

*2 de enero de 2027* (`callButton`, `callNotebook`, `CALL_MAX` en `LabSid.vue`):
- **Tope:** el botón de la semilla llama como mucho tres veces por visita por cada motivo, y la libreta también. En un lugar, la cuenta empieza de nuevo cada vez que se llega a uno. La llamada al volver de los Samas no tiene tope: se va con el minijuego.
- **Nunca los dos botones a la vez:** la libreta espera a que el de la semilla termine, y al revés. En una prueba llamaban juntos a los 18 s.

*2 de enero de 2027, después de la columna y la partícula:*
- **Una señal, un significado.** El botón de la semilla late solo donde sentarse hace algo: con una semilla para plantar o en un lugar. Ya no llama "porque sí" a quien ya se sentó alguna vez; para saber adónde ir está la partícula de luz, que va hacia allá. Blanco es la historia, la columna de color es el próximo lugar, el anillo bajo los pies es "aquí".
- **El orden de la primera visita** (`guided` en `LabSid.vue`): las palabras; recién después llama la semilla del suelo; planta; se abre la libreta; al cerrarla nace la partícula. Camino al primer lugar no llama nada más: los lugares no piensan en voz alta, las marcas de la historia no están y la libreta calla. Todo eso aparece cuando ya se sentó en su primer lugar, o si anda por su cuenta 90 s.
- **En un lugar** el botón espera a que se vaya el pensamiento escrito en el cielo, y la libreta no llama ahí.
- **La primera marca de la historia** pasó al camino entre el primer lugar y el segundo mundo: antes competía con la semilla en la primera pantalla.
- El anillo bajo los pies queda siempre: no llama, solo dice dónde.

Sigue por hacer: la prueba con cinco personas.
