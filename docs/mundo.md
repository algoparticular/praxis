# Mundo

Pestaña de "Anima GDD", la tercera (con sus Juegos, de `verbos-y-dinamicas.md`, y sus Textos): el mundo de Sid (`/sid`). Es el juego de Anima: el oráculo queda como oráculo (sacar una carta y leerla, la carta viva pero sin juego) y los juegos se juegan acá, al meditar en el lugar de una carta (decidido el 23 de noviembre; por ahora también desde "Las cartas"). Los mundos y sus juegos se van largando de a poco. El detalle de cómo se fue armando está en `mundo-semiabierto.md`; qué pedirle a la ilustradora, en `sid-en-piezas.md`; el código, en `src/lab/` (y el punto "Sid's world" de `CLAUDE.md`).

## Qué es

Sid camina un mundo dibujado en tinta que toma color a su paso. Encuentra semillas y los fragmentos de su historia, se sienta a meditar, planta un jardín que canta y, en el lugar de cada zona, abre su carta y la juega. Sin puntaje, sin tiempo, sin perder: lo que se gana es el rulito, una semilla, una planta nueva, un pedazo de la historia.

Todavía no está decidido qué es en el fondo: un mapa de las cartas, un camino de aprendizaje o un jardín para estar. Se va viendo jugando con él, de a una pieza por vez, probando cada una en el teléfono.

Está en `/sid` y en la app se llama "Sid" (hasta el 20 de noviembre de 2026 fue "el laboratorio de Sid", `/lab/sid`, que sigue llevando ahí). Hoy se llega desde el laberinto del footer de Inicio y desde el mismo ícono en el menú.

## El bucle

1. **Caminar.** Sid recorre el mundo y lo que pisa, y lo que lo rodea cuando medita, toma los colores de la carta de esa zona.
2. **Encontrar.** Semillas en el suelo, esporas de luz que pasan con el viento, los laberintitos de luz de la Bitácora, y el lugar de cada zona.
3. **Sentarse.** Lejos de los lugares, planta la semilla que lleva; junto a una de sus plantas, la cuida; en un lugar, se abre su carta.
4. **Jugar la carta.** Completar su juego hace nacer el rulito: Sid vuelve al mundo con él sobre la cabeza, la afirmación de la carta y una semilla de esa carta.
5. **Crecer.** Cada planta crece cuando Sid vuelve a ella, y también mientras nadie está: un paso por cada día real desde que se sembró (en una semana está grande); canta su nota; la libreta se llena: la Bitácora con la historia, el Herbario con las plantas, la Partitura con los seres y los acordes.
6. **Volver.** Todo queda guardado en el teléfono: la próxima visita sigue donde estaba el jardín.

## Cómo se juega

- **Caminar.** Un toque en el suelo lo manda ahí; con el dedo apoyado se lo guía, y lejos un rato, trota. En la computadora, flechas o WASD. Camina pose por pose, como dibuja un caminar *The Animator's Survival Kit*, y gira en el espacio.
- **Un solo botón**, la semilla de Algo Particular: lo sienta en loto y lo levanta. Mientras está sentado la pantalla no se apaga. Tocar a Sid lo hace saludar.
- **Meditar de verdad.** Un toque largo en la semilla (o M) abre un menú, como el toque largo del iPhone: 1, 3 o 5 minutos. Suena un cuenco, Sid respira lento (4 s al entrar, 6 s al salir), el tiempo que queda es una línea de luz alrededor de la semilla, y al final suena el cuenco otra vez. Levantarse lo termina. Mientras dura es silencio: la música se apaga, solo se oye una respiración suave, y no se planta, no crece ni canta nada, no se abre ninguna carta y la noche guarda sus secretos. A quien se sienta un rato sin usarlo, el menú le asoma una vez, sin palabras.
- **Pistas sin palabras.** La semilla llama (se infla, brilla y sale de ella un anillo de luz): si nadie la toca, hasta que Sid se sienta (4 s en la primera visita, 7 s después); cuando entra la primera semilla, hasta que se planta una; y parado en un lugar, donde además hay un anillo de luz a sus pies, hasta que medita en uno. La libreta llama igual cada 9 s mientras tenga algo nuevo y nunca se haya abierto. Cada pista deja de aparecer para siempre una vez hecho lo que pide.
- **La primera visita enseña una sola cosa**, en orden: "Y de una partícula, un mundo."; una semilla a unos pasos que llama con anillos de luz en el suelo; al recogerla, "Lo que se siembra en calma, florece." y el botón llama: sentado, la planta. Hasta plantarla no aparecen las frases de los lugares ni los laberintitos de la Bitácora.

## Los sistemas

### Zonas y lugares
**Desde diciembre de 2026, un mundo por nota:** Do Hogar (Sporá), Re Khanti (Samas), Mi Viriya (Kätus), Fa Metta (Vulpes), Sol Sacca (Aura), La Pañña (Huit) y Si Vipassana (Particular, que es Sid): en cada uno el acorde de su carta está parado sobre esa nota y su verbo es el de ese personaje. Van en orden de escala hacia la derecha (de Si se vuelve a Do) y hacia el fondo suben de a tercera, como se arma un acorde (Do, Mi, Sol, Si…). La primera visita empieza en Hogar. Las plantas del herbario se repartieron entre ellos con nombres nuevos (`herbarium.js`) y cada uno tiene su constelación nueva. Los siete primeros (Ciclos, Upekkha, Paciencia, Gratitud, Transformación, Celebración) quedan guardados con sus lugares para cuando estén las 33; el árbol de la ilustradora, con Ciclos. Por ahora solo Metta tiene su lugar; los de los demás vienen de a uno.

Siete zonas, una por carta. Cada una cambia todo: la tinta, el cielo de día y de noche, el suelo, el sol, las plantas y la música, que toma el acorde de su carta. Son una grilla a lo ancho y hacia el fondo, cada carta una vez por fila y por columna; siete zonas después, para cualquier lado, se vuelve al mismo lugar. El orden se sortea en la primera visita y después queda (`memory.order`), y cada visita arranca donde quedó Sid la anterior (`memory.where`): el mundo se encuentra como se lo dejó. Cada mundo tiene siempre el mismo paisaje.

En el medio de cada zona hay un lugar armado con las capas de su carta y sus personajes, que están quietos en tinta y, cuando llega Sid, se colorean y se animan cada uno a su manera, lo miran y saltan. Al alejarse vuelven a la tinta.

### Las cartas en los lugares
Sentado en loto en un lugar, la cámara se acerca a Sid y se abre la carta de esa zona, con su escena y su lectura, como en su página. El laberinto (o Escape) vuelve al mundo. Si se completó el juego, Sid vuelve con el rulito y la afirmación escrita a mano, y gana una semilla de esa carta (una por lugar por visita; el rulito y la afirmación, siempre). Sin WebGL, meditar ahí hace nacer el rulito.

### El jardín y el Herbario
- **De dónde salen:** la mayoría se ganan en los lugares; unas pocas están en el suelo; de vez en cuando pasa con el viento una espora de luz que se atrapa caminando debajo; y sentado de noche, una estrella fugaz cercana deja una semilla de luz, de ninguna carta.
- **Plantar:** sentado lejos de los lugares, Sid planta la primera que encontró. La semilla vuela del botón a su corazón, lo atraviesa como pura luz, sigue bajo tierra como un brillo y nace de la tierra con una explosión de partículas. Suena como la ley de octava: el acorde de su carta sube nota a nota a lo largo de todo el camino, y al brotar suena entero una octava arriba.
- **Crecer:** brota una planta de su carta, con sus colores (la de Transformación, el helecho de luz que sale de su semilla gigante, con su lucecita). Crece un paso cuando Sid vuelve a ella después de haberse ido y otro cuando medita a su lado, una vez por visita cada uno, hasta 1,4 veces su tamaño (o 2 si su dibujo lo aguanta); después, a su lado, baila.
- **Cantar:** cada planta tiene una nota del acorde de su carta (si choca con el mundo donde crece, la más cercana que encaja; más grave o más aguda según cuánto creció). Canta cuando Sid pasa cerca y al tocarla; mientras medita entre sus plantas, cantan por turno, de izquierda a derecha.
- **El Herbario:** la primera planta de cada tipo vuela a la libreta y entra al Herbario, su página de plantas: 13 tipos, cada uno en sus colores y con su nombre (los que faltan, siluetas). Al tocar en la libreta una planta ya sembrada, suena su nota y se mueve (una silueta solo tiembla). Una semilla crece primero en un tipo que todavía no está; la de estrella da cualquiera que falte, así meditar de noche es el comodín. Completarlo lleva al menos tres visitas.

### La historia y la Bitácora
La historia de Sid, en 18 fragmentos de las notas de Algo Particular (y entre ellos el principio de correspondencia de *El Kybalion*, "Como es arriba, es abajo"). Cada uno está en un laberintito de luz blanco y crema, el ícono que abre el mundo, que flota lejos de los lugares con una columna de luz para verlo de lejos; nunca dos juntos. Al pasar Sid por debajo, una luz lo recorre de afuera hacia el centro, sube y se va, y se escribe a mano un fragmento de los que faltan, al azar. Sus letras vuelan a la libreta y entra a la Bitácora, su página de la historia: los 18 en siete párrafos por tema (los que faltan, una línea de estrellitas), que se completa salteada. Si sobre un lugar estaba escrita su frase, se va primero, para que no se pisen.

**La libreta** es el botón chico al lado del de la semilla: aparece cuando hay algo adentro, brilla mientras haya algo nuevo y, al abrirla, sus tres páginas (Bitácora, Herbario y Partitura) se escriben en el cielo; deslizar el dedo pasa de una a otra.

### La obertura y la Partitura

Pedido el 3 de diciembre de 2026: quienes probaron el mundo (amigos y familia) no tenían paciencia para explorarlo sin palabras, y lo que suena por detrás (cada personaje una nota, cada zona un acorde) sorprende cuando se cuenta pero no se nota solo. Se eligió contarlo así (de tres opciones: una obertura, una página de la libreta y un guía que hable; se hicieron las dos primeras):

- **La obertura** (`src/lab/Overture.vue`): una sola vez, antes del mundo, unos 20 s. Empieza como la entrada del landing (`LandingIntro.vue`): lo oscuro, una partícula de luz que respira, anillos de luz que llaman a tocarla y "Y de una partícula, un mundo.". Sin botones: tocar la partícula prende el sonido (es el gesto que el navegador necesita) y la hace estallar. Está hecha toda con partículas (three.js) y las palabras entran de a una (Motion). De la explosión salen las estrellas hacia sus lugares y los puntos vuelan hacia todos lados, un universo que se abre. Ahí se juntan en siete núcleos que viajan por lo oscuro hacia una escala que sube por la pantalla, cada uno un átomo cada vez más complejo mientras viaja (se le abren órbitas alrededor, una tras otra) y tomando el color de su chakra; algunos puntos quedan sueltos, como polvo del universo: "Cada partícula, una nota.". Llegan uno tras otro, como una escala, y cada nota suena al llegar. Cada átomo se vuelve su ser, dibujado con puntos y con su línea nítida encima (armado con todas sus piezas, como lo dibujó Juan: Aura con sus tentáculos, el gatito y Vulpes con su cola, el Sama con su bastón; Sporá es un arbolito, el de Ciclos; Particular es Sid entero; Huit sigue siendo un átomo hasta que esté dibujado): "Cada nota, un ser.". Brillan y suenan los seres del acorde de la zona donde empieza, los otros se apagan: "Juntas, un mundo.". Y todo cae al mundo mientras se levanta el velo. Ya estallada, un toque o Escape la saltea. `/sid?obertura` la muestra de nuevo. Sus palabras (en `OVERTURE`, `src/lab/score.js`) son un borrador: Belén y Juan tienen la última palabra.
- **La Partitura** (tercera página de la libreta, `src/lab/score.js`): las siete notas como una escala que sube, cada una un ser en su color; los que no se conocieron todavía son su átomo, en su color, girando. Particular es Sid, así que está desde el principio; Sporá son todas las plantas y los hongos, y llega con la primera semilla plantada; los Samas, Kätus, Vulpes y Aura, la primera vez que cada uno le habla (cada vez que hablan cantan su nota; la primera vez, sobre el personaje se junta su átomo, suena su nota y se abre en su figura hecha de puntos, como en la obertura, y esos puntos vuelan a la libreta, que aparece con ellos y brilla hasta que se abre: ya no se abre sola). Huit espera su dibujo. Un toque en uno canta su nota y dice quién es: su nota, su nombre, su chakra y su lema (de las BIOs, en `teoria.md`). Abajo, el acorde de cada mundo escuchado: la carta, el acorde, sus notas en sus colores, qué da su tipo (mayor: se abre; menor: mira hacia adentro; séptima: una tensión que busca resolverse; séptima mayor: se abre en calma; menor séptima: mira hacia adentro, con una puerta abierta) y qué chakra manda (y su ser, si ya se conoció); un toque lo toca nota por nota. Un acorde entra cuando se escuchó de verdad: cuando se forma sobre Sid en el lugar de su mundo (o, donde no puede formarse, sin WebGL o con movimiento reducido, cuando se abre su carta o nace su rulito ahí); entonces puntos en los colores de su acorde vuelan de Sid a la libreta, después de la carta si se abrió una (antes, 5 de diciembre de 2026, entraba con solo pisar la zona). Se cuenta como "así suena este mundo", no como una tradición antigua (`teoria.md`, "De dónde viene este sistema").

**Un solo idioma** (5 de diciembre de 2026). La obertura, conocer a un personaje, la Partitura y el acorde de un lugar cuentan lo mismo de la misma manera: un átomo es una nota que todavía no se conoce y un ser es una nota conocida. La obertura lo presenta (siete átomos que se vuelven seres); al conocer a un personaje pasa lo mismo en chiquito, sobre él (`BeingBloom.vue`); la Partitura muestra el estado de ese camino (átomos y seres), y el acorde de un lugar muestra exactamente lo que dice la Partitura. Antes, al conocer al primero la libreta se abría sola en la Partitura, y eso cortaba el paseo.

### El acorde del lugar (prueba, 4 de diciembre de 2026)

Al sentarse en loto en el lugar de cualquiera de los siete mundos (empezó en Hogar, Sacca, Khanti y Pañña; desde el 5 de diciembre en los siete), antes de que se abra la carta, se forma sobre Sid el acorde de ese mundo, como en la obertura (`src/lab/ChordBloom.vue`, su propio chunk; `CHORD_BLOOM` en `LabSid.vue`). Salen puntos de luz de su corazón y se juntan en un átomo por nota, que suben a su lugar desde la fundamental dejando una estela de luz y suenan al llegar, con un anillo de su luz que se abre. Quedan como se escribe un acorde: apiladas, las más agudas más arriba, una a cada lado, grandes en el teléfono (en una pantalla ancha, una fila, cada nota un poco más alta); cada una en un halo de su color que respira, y unas estrellas lejanas en el velo. Los átomos de los seres que Sid ya conoció se vuelven esos seres hechos de puntos; los demás quedan como átomos. Después el acorde hace lo que hace su tipo, sin palabras:
- **Mayor** (Hogar, Do: Sporá, Kätus y Aura): se abren hacia afuera y el acorde sube (`converge`).
- **Séptima de dominante** (Sacca, Sol7: Aura, Particular, Samas y Vulpes): se deshacen en átomos que tiemblan (más la séptima y la sensible) y se resuelve una quinta abajo (`resolve`). Cada voz va a su nota más cercana de Do mayor y toma el color de su ser: Si sube a Do, el paso de la octava; Re baja a Do, así que dos voces se vuelven una (Sporá); Fa baja a Mi (Kätus); Sol se queda. De ahí salen los seres de Do.

Todo vuelve a su corazón en espiral, de la nota más aguda a la más grave, y su corazón late con cada una y abre un anillo con la última; entonces se abre la carta: unos 10 s en Hogar y 14 s en Sacca. Si se levanta, se va. Se forma una vez en cada lugar (`memory.blooms`, guardado recién cuando se formó entero), y otra vez cuando Sid conoció a un ser de ese acorde que no conocía la última vez que se formó ahí (`memory.bloomSaw`, `bloomDue` en `LabSid.vue`), así los átomos que vio se vuelven los seres que conoce; si no, la carta se abre enseguida. `/sid?acorde` lo forma siempre, para probarlo. Los colores son los de los chakras (el idioma de la Partitura, el mismo en todos los mundos), con el mundo oscurecido y desenfocado detrás, en azul noche, como detrás de la libreta (5 de diciembre: con un velo suave solo alrededor no se veían). Los seres son grandes, como en la obertura, y el acorde queda entero en la pantalla aunque Sid esté a un costado. **Cómo se ve la música** (5 de diciembre, también en Khanti, Re maj7, y Pañña, La m7). Desde que llega la última nota, cada átomo tiene una manecilla, un punto brillante con su estela que gira a su alrededor tan rápido como suena su nota contra la fundamental, en las proporciones justas de su acorde: mayor 4:5:6, menor 10:12:15, séptima mayor 8:10:12:15, menor séptima 10:12:15:18 y séptima de dominante 36:45:54:64 (su tritono, 45:64, es la tensión). Es el movimiento diferencial de John Whitney (*Digital Harmony*, 1980): cosas que giran a velocidades en proporciones armónicas vuelven a encontrarse cada tanto, más seguido cuanto más simple es la proporción, como las figuras de Lissajous de los intervalos. Arrancan juntas arriba; entre dos átomos cuyas manecillas coinciden se prende un hilo de puntos, y cuando coinciden todas el acorde destella y se rasguea (`star`). Un acorde mayor se encuentra cada 2 s, una séptima mayor cada 4, una menor séptima cada 5, y una séptima de dominante nunca: recién cuando resuelve, en el mayor una quinta abajo, sus manecillas salen juntas otra vez. Los mayores y la séptima mayor se abren (`converge`, la séptima mayor más despacio: "se abre en calma"); los menores y la menor séptima se recogen (`inhale`: "mira hacia adentro"). Una alteración (Fa#, Do#) conserva su ser pero está entre dos chakras (`musica.md`: el sostenido es del de abajo, el bemol del de arriba): su color se corre un tercio hacia el chakra vecino.

Los colores de los chakras son los mismos en todos los mundos por ahora; más adelante podrían ajustarse a cómo se vería cada uno en su mundo. Falta probarlo en un teléfono.

### Lo que piensa cada lugar
Al acercarse a un lugar, sobre él se escribe a mano una frase de su carta, y se va al alejarse. En cada visita, la siguiente. Son 28, cuatro por lugar, frases de Belén enteras.

### Un ser en cada mundo (5 de diciembre de 2026)
Cada personaje suelto vive solo en el mundo de su nota: los Samas en Khanti (Re), el gatito, Kätus, en Viriya (Mi), el zorro, Vulpes, en Metta (Fa) y Aura en Sacca (Sol). El ser de Hogar (Do) es Sporá, todas las plantas y los hongos, y lo representa el árbol de la ilustradora, el que era el lugar de Ciclos: se para a un costado del lugar de Hogar y atrás, tranquilo (debajo de él no se abre ninguna carta ni piensa en voz alta). En Pañña (La) vive Huit, el pajarito que dibujó Juan el 5 de diciembre: salta de un lugar a otro y picotea el pasto. En Vipassana (Si), Particular medita en algún lugar: es Sad, el Sid lila de las escondidas, dibujado en código sentado en loto (`drawLotus` en `sid/rig.js`), respirando con los ojos cerrados, en la tinta del mundo hasta que Sid llega y después en su lila, el de la corona (`MEDITATOR` en `sidWorld.js`; antes era el Sid de Upekkha recortado de su carta). Así conocer a cada ser es descubrir su mundo. El árbol y Particular también hablan y se conocen como los demás (la primera vez se forma su átomo sobre ellos). Con un ser por nota, cada carta la dice solo el ser cuya nota manda su acorde: el árbol (Sporá) dice Hogar, Armonía y Creatividad; Huit, Pañña, Belleza, Compromiso y Confianza; Particular, Nekkhamma, Dana, Aceptación, Evolución, Fe, Esperanza y Vipassana; los Samas dejaron Dana, Compromiso y Hogar, Vulpes dejó Esperanza y Aura dejó Armonía y Creatividad (`SPEAKS` en `thoughts.js`, frases de Belén tal cual: la invitación de cada carta y una frase de su lectura).

### Los Samas y el gatito
Dibujados por Juan en capas (`originales/anima`, pasados a `src/lab/anima` por `scripts/convert-lab-anima.mjs`), andan por todo el mundo, uno de cada uno en cada celda de la grilla, lejos del lugar y del laberintito: los dos Samas juntos, caminando despacio en un ocho (el chico sigue de cerca al grande), y el gatito solo, sentado junto a unos hongos rojizos, que cada tanto salta a otro lugar cerca de ellos. Como los personajes de los lugares, están quietos en tinta hasta que llega Sid; ahí toman sus colores (pálidos, como en la impresión: los Samas durazno con una sombra coral del lado de sus rayitas, el gatito amarillo), se frenan, lo miran y saltan una vez. Caminando, cada pie sube por turno, los brazos se balancean y el bastón va con ellos; quietos, respiran y las antenas se mecen; el gatito mueve la cola y parpadea. Su línea siempre es la tinta de Sid en esa zona. Al acercarse, los Samas dicen una frase al azar de las cartas de su chakra, el sacro (Re): Dana, Khanti, Desafío, Paciencia y Transformación (`SAMAS` en `src/lab/thoughts.js`, frases de Belén tal cual). Juan también dibujó unas piedras (una pila sobre dos grandes, con pasto), que van sueltas por el mundo entre las de la ilustradora, y tres plantas para el Herbario: los Hongos rojizos de Celebración (en lugar de los Hongos gemelos, que eran de Desafío), el Abanico rosado de Metta y la Fronda de Paciencia (nombres para revisar). Después redibujó cinco que, recortadas de las cartas, se veían pobres: el Farolito, el Hongo del estanque, el Pasto en rulo, el Abanico turquesa y, en lugar de los Hongos de la fogata, una Lengua de suegra. Sus plantas, dibujadas al tamaño de Sid, crecen hasta algo más de como las dibujó; después redibujó también el Abanico del ocaso, la Flor de luz y la Palmera agradecida, y sumó un Arbolito para Ciclos: solo el Helecho de luz de Transformación sigue recortado de su carta, y crece todo lo que su imagen permite, así el jardín es de un solo tamaño. En los hongos amarillos de Upekkha se pintan solo sus sombreros y sus pies, no los huecos entre ellos.

El cuerpo de los Samas, sus ojos, la marca y el bastón son los dibujos de Juan; sus piernitas y bracitos se dibujan en código como los de Sid (`SAMA_LIMBS` en `sidWorld.js`): trazos gruesos de puntas redondas, del grosor con que Juan los dibujó, con rodilla y codo, que caminan con los mismos pasos que Sid (el cuerpo baja sobre la rodilla doblada, así el pie apoyado no patina). El brazo libre del grande se balancea al revés que las piernas y el otro sostiene el bastón, que va con la mano. Se espejan hacia donde caminan. (El 29/11/2026 se probó dibujarlos enteros en código, primero como una bola de pelo en 3D y después como un huevo durazno con el pelo cayendo en el contorno; no se sentían como los dibujos de Juan.)

**Vulpes y Aura, y lo que dice el gatito** (30/11/2026). Con las capas que Juan subió el 29 (`originales/vulpes`, `originales/aura`) andan también por cada celda el zorrito, Vulpes, que cada tanto trota hasta otro lugar cerca de su casa y entre trote y trote olfatea el pasto, moviendo la cola desde donde sale del cuerpo, y Aura, la medusa, que flota sobre el pasto en una vuelta lenta, con su sombra abajo, su campana que late como la de una medusa y cada uno de sus seis tentáculos ondulando por su cuenta. Sus colores son versiones pálidas del color de su chakra (corazón, garganta), como el durazno de los Samas y el amarillo del gatito: para revisar con Juan. La cola del gatito se mueve más y cada tanto da un latigazo. Y como los Samas, cada uno dice al acercarse Sid una frase de sus cartas: las de su chakra (las cartas cuyo acorde arranca en su nota) y aquellas donde está dibujado, sin repetir ninguna carta: una carta que es de dos queda solo en el que tiene su nota liderando el acorde, y Confianza (La, de Huit) en ninguno. Los Samas, de Dana, Khanti, Desafío, Paciencia y Transformación, y Compromiso y Hogar; el gatito, Kätus (plexo, Mi), de Viriya, Addhitthana, Upekkha, Celebración y Coraje; Vulpes (corazón, Fa), de Metta, Ciclos y Perdón, y Esperanza; Aura (garganta, Sol), de Sila, Sacca, Comunicación, Gratitud, Honestidad y Sincronicidad, y Armonía y Creatividad (`SPEAKS` en `src/lab/thoughts.js`, frases de Belén tal cual: de cada carta su invitación, no su afirmación, y una o dos frases de su lectura; también los Samas).

**Ojos vivos** (30/11/2026). Los ojos de los Samas, el gatito, Vulpes y Aura se dibujan en código, como los de Sid, en lugar de sus piezas (`EYES_AT` en `sidWorld.js`): abiertos son puntitos que parpadean y miran alrededor; a ratos se cierran un tiempo en la mirada calma de los dibujos de Juan (los arquitos), y el Sama grande y Aura empiezan así; cuando Sid se acerca los abren y lo miran, y si medita junto a ellos los cierran con él.

Si Sid medita junto a los Samas, a los 3 s una luz sale de su corazón hacia ellos y uno pasa a jugarlos: el grande camina con los mismos controles que Sid y el chico lo sigue, con una luz suave de su color. Sid se queda meditando y el mundo sigue su tiempo. Solo pasean (no juntan nada, nada crece por ellos, no abren cartas), pueden ir a cualquier parte del mundo, y saltan si se los toca. Para volver, se los lleva hasta Sid (si él queda fuera de la pantalla, su cabecita flota en el borde, del lado donde está, como la brújula de un juego, y tocarla los lleva hasta él): la semilla llama, y un toque en él, la semilla o la barra espaciadora le devuelven la luz y se levanta.

### Día, noche y secretos
El día y la noche son los de quien juega, en tiempo real (diciembre de 2026): con el reloj del teléfono, el sol sale a las 6:30 y se pone a las 19:30 todo el año (no se pide ubicación); `/sid?hora=22` lo abre a otra hora, para probar la noche de día. Sol y luna que salen y se ponen; de día mariposas y abejas de luz, de noche luciérnagas, esporas y estrellas fugaces. Mientras Sid medita, el tiempo del mundo casi se detiene (el viento, las nubes), pero el sol sigue al de afuera. Sentado de noche un rato, solo de 20 a 24 y de 4 a 6:30, a veces (como mucho una vez por visita) la cámara mira al cielo y las estrellas forman la constelación de la carta de la zona. El día tiene sus dos secretos en espejo, porque quien viene solo de día quizá nunca vea la noche: sentado de día un rato, solo en las horas doradas (de 6:30 a 8 y de 18 a 19:30), a veces (una vez por visita) la cámara mira al cielo y las nubes se juntan en la misma figura de la carta, como formas de nubes, y se deshacen al levantarse o al caer la tarde; y a veces una mariposa de luz baja y se le posa en la cabeza, respira con él (las alas al ritmo de su respiración) y al irse le deja una semilla de luz a los pies, como la estrella fugaz de noche.

## Las siete zonas

Desde diciembre de 2026, los siete mundos de la escala (en orden hacia la derecha). Cada lugar es la escena de su carta puesta sobre el suelo del mundo, con piezas recortadas de sus capas por `scripts/convert-lab-suelo.mjs` (`PLACES` en `sidWorld.js`); donde la carta dibuja a Sid (Viriya, Sacca, Pañña, Vipassana), queda afuera: Sid es el que camina, y el que medita en el lugar. Se hicieron de a uno, mirando capturas de teléfono (4/12/2026). Lo aprendido: lo que está de pie es una pieza; lo que está acostado en el suelo (la laguna de Hogar, la red de Khanti, el claro de Viriya) se dibuja en código, proyectado sobre el piso, y tiene que ser poco profundo, porque el piso del mundo se ve estirado en profundidad (si no, parece parado); y mejor piezas sueltas pintadas con los colores de la carta (`palette` en el conversor) que recortes de la carta superpuestos, y nada espejado.

| Nota | Zona | El lugar | Quiénes están | La constelación | Sus piezas sueltas | Sus plantas en el herbario |
|---|---|---|---|---|---|---|
| Do | Hogar | Su célula como una laguna acostada en el suelo, con las partecitas de la célula flotando adentro y sus antenas alrededor, rodeada por una ronda de hongos sueltos pintados con los colores de su corona (más bajos adelante, así se ve la laguna) | Su larva, parada al borde | La célula con su corona | Los hongos de Celebración y de Desafío | *Arbuscula domestica*, *Fungus radicatus* |
| Re | Khanti | La chakana de su signo flotando sola en el medio, girando como una moneda; en el suelo, sus nueve frascos con corcho, vacíos, unidos al medio por sus tubos lilas, donde la carta los tiene (todo en código) | | Un frasco con corcho | Los rulos de pasto de Paciencia (su hermana en la paciencia) | *Herba patiens*, *Frons lenta* |
| Mi | Viriya | Un claro del durazno de su acantilado, con el bastón del caminante clavado al fondo (sin su brazo) y sus tres cactus y tres plantas oscuras en ronda: al meditar, su espiral se enciende y una llamita va de ella a cada planta, que se prende | | El bastón con su espiral | Sus cactus y sus plantas oscuras con flor amarilla | *Abanicus vesperalis*, *Lingua ardens* |
| Fa | Metta | El nido de hongos | Seis seres, un zorro y un gatito | El corazón | Sus florcitas de luz | *Lucernula benevola*, *Abanicus tenerum* |
| Sol | Sacca | La barca flotando sobre sus dos dunas, con el vigía en su cofa y sus nubecitas alrededor | | La barca | La planta pálida de Gratitud y piedritas de Upekkha | *Abanicus verus*, *Palmula vigil* |
| La | Pañña | Solo sus plantas (el ser verde de la carta es Sid): la cama de hongos rosas atrás, sus cuatro tallos con su lucecita en el anillo, saliendo de entre helechos de la ilustradora en tinta, como el marco de la carta, y sus hojas verdes; al meditar, un hilo de puntos dorados baja del sol (de la luna, de noche) a su tercer ojo, que se enciende | | El ojo | Sus hojas en abanico, paradas, y los hongos de Upekkha | *Lucifera sagax*, *Fungus sapiens* |
| Si | Vipassana | Sus propias células (los dibujos de su escena) flotando alrededor a distintas alturas, siempre en su color, con células borrosas al fondo, hebras que ondulan y anillitos rosas; al meditar, Sid flota como en la carta (las rodillas afuera, las manos en la panza, medido sobre la carta), con sus colores corridos (aberración cromática, difuminada) y la hélice de puntos rosas saliéndole de la cabeza | | El ocho | Los cristales y hongos de Upekkha | *Filix perspicua*, *Crystallus clarus*, *Filix contemplans* |

Vipassana no tiene plantas propias (su escena se dibuja en código), así que trae dos de Upekkha, la carta de ver pasar sin aferrarse: sus cristales lilas (*Crystallus clarus*) y su helecho grande con la flor de luz (*Filix contemplans*). El herbario pasa a tener 15 tipos. Lo que la gente ya tenía se conserva: el herbario cuenta por dibujo (los 13 de antes siguen, con su nombre nuevo) y los fragmentos no cambiaron. Lo plantado en un mundo que ahora descansa (Ciclos, Upekkha, Paciencia, Gratitud, Transformación, Celebración) aparece en el mundo al que su tipo pertenece ahora en el herbario, en el mismo lugar de su celda (`homeOf` en `sidWorld.js`): el abanico del ocaso en Viriya, la palmera en Sacca; lo que no es de ningún tipo, en uno de los siete, siempre el mismo.

**El cuerpo de Sid** (4/12/2026) se probó llevado a mitad de camino hacia el Sid de la carta de Vipassana (cabeza redonda como un huevo, cuello marcado, panza redonda; lo leía de la carta `scripts/make-sid-body.mjs`, en la historia de git), y se volvió al de antes, el calcado del Sid de Nekkhamma: el cuello quedaba largo y el cuerpo dejaba de ser orgánico. Se mantiene igual en todo el mundo, en la casa y en su cabecita.

Los siete mundos de antes (Ciclos, Upekkha, Paciencia, Gratitud, Transformación, Celebración) descansan en el código con sus lugares hasta que el mundo llegue a las 33 cartas.

## Progresión y memoria

- **Lo que queda en el teléfono**, sin cuentas: las visitas, las semillas que lleva, lo plantado (por zona, así se encuentra aunque las zonas cambien de lugar), qué frase toca en cada lugar, los fragmentos encontrados, lo que ya se vio en la libreta y las pistas ya aprendidas.
- **Lo que se completa:** la Bitácora (18 fragmentos), el Herbario (13 tipos, al menos tres visitas) y la Partitura (seis de los siete seres, hasta que llegue Huit, y los siete acordes).
- **Lo que crece de visita en visita:** las plantas, un paso al volver y otro al meditar a su lado.
- **Empezar de nuevo:** el laberinto del menú, apretado 3 s, olvida todo, como en una primera visita.
- **Volver al mundo:** si el teléfono cierra la app instalada en segundo plano, al abrirla vuelve al mundo (si se estuvo en él en las últimas 6 horas).

## Cómo va

Desde el 20 de noviembre de 2026 el mundo tiene su analítica (`world_entered`, `world_left` y los momentos de adentro; la lista en `analitica.md`). Hasta el 23 de noviembre: 48 visitas entraron; en 18 Sid se sentó, en 19 se plantó una semilla, en 11 se encontró un fragmento y en 15 se abrió la libreta; solo en 4 se abrió la carta de un lugar. Hay que sentarse justo en el lugar: es lo primero a mirar.

## Textos

Todo lo que el mundo escribe, en español e inglés, está relevado en la subpestaña "Textos" de esta pestaña del GDD. Se escribe en el código, no en `src/json`: las palabras de la historia en `STORY` (`src/lab/LabSid.vue`), los fragmentos en `src/lab/story.js` (y el título "Bitácora", "Logbook" en inglés, en `LabSid.vue`), lo que piensa cada lugar en `src/lab/thoughts.js` (frases de Belén sacadas de la descripción y la invitación de cada carta) y las afirmaciones en `src/data/cards.json`. El botón de la semilla se llama "Loto" ("Lotus" en inglés) para el lector de pantalla.

## Por decidir

Las decisiones del mundo están en `abierto.md`: qué es en el fondo, cuántos mundos, el mapa fijo y su lugar en Inicio. Para esta última, las opciones pensadas, ninguna elegida:

Hoy se llega solo desde el laberinto del footer de Inicio y del menú: está escondido. Inicio tiene tres bloques: el hero (el personaje y su espiral, que lleva al oráculo), el oráculo (mazo completo o Los Nueve) y la frase final.

| Opción | Cómo sería | A favor | En contra |
|---|---|---|---|
| **Bloque propio** | Un bloque nuevo después del oráculo: Sid vivo caminando su mundo como vista previa, y un toque para entrar | Al mismo nivel que el oráculo; la vista previa lo muestra sin explicarlo | Inicio crece; dibujar a Sid vivo en Inicio suma peso y batería (habría que cargarlo solo al llegar al bloque) |
| **Tercer modo del oráculo** | Junto a "mazo completo" y "Los Nueve", con su constelación | Ya existe el lugar y el gesto | Lo pone bajo "Deja que tu intuición te guíe", y el mundo no es sacar una carta al azar |
| **En el hero** | La primera pantalla ya es Sid en su mundo; el oráculo viene después | Lo más visible; si el mundo es el juego, es lo que se ve primero | Cambia qué es Anima para quien llega (hoy, un oráculo); es la decisión más grande y la más cara de deshacer |
| **Seguir en el amanecer, por ahora** | Como hoy: el amanecer coral con su título ("Y de una partícula, un mundo."), el laberinto y "Sumérgete", midiendo primero | No compromete nada mientras el mundo todavía no sabe qué es | Sigue al final de Inicio, aunque ya con título |

### Impacto visual: la obertura y el acorde (pendiente, 6/12/2026)

A la obertura y al acorde del lugar les falta impacto visual. Dos referencias para sus transiciones, guardadas en `docs/referencias/`:

- `aberracion-ondas.webp`: anillos de agua que se abren desde un centro naranja, sobre un fondo desenfocado de rosa a azul, con aberración cromática (cada canal de color corrido, así los bordes se separan en rosa, naranja y azul).
- `aberracion-cinta.webp`: una cinta hecha de cientos de líneas finas que se curva sobre negro, con un degradé de naranja a violeta y azul, como el brillo de una pompa de jabón.

Las dos se pueden hacer en código con shaders de WebGL (onda que desplaza lo de atrás y lee cada canal con otro corrimiento; líneas finas sobre una superficie curva con un degradé espectral), y animadas.

**Un solo gesto (6/12/2026).** Probado todo junto (ondas en cada nota, pulsos al encontrarse las agujas, la cinta), quedó cargado. Se quedó un solo gesto, con un solo sentido: **colores corridos = desafinado; foco = armonía**, y solo donde la música cuenta eso. `useStardust.js` tiene para eso una pasada más, con `{ waves: true }`, que solo se dibuja mientras hay algo encendido: `aberrate(cantidad, x, y, …)` abre los colores de las partículas en un espectro (de azul y violeta a naranja y rosa) y `ripple(x, y, …)` manda una onda con su cresta de luz. El fondo queda navy.

- **Obertura:** el estallido manda un golpe de anillos y corre los colores; siguen corridos mientras los átomos viajan y hacen foco un poco con cada nota que encuentra su lugar, hasta quedar nítidos con la escala en fila (`HOLD_SPLIT` en `Overture.vue`). Después, nada más.
- **Acorde del lugar:** solo en un dominante (Sacca; Sila y Creatividad cuando tengan lugar): con la tensión los colores se corren y tiemblan cada vez más, y al resolver hacen foco de golpe y sale una onda. Los acordes mayores y menores no lo usan: ya tienen su gesto (abrirse, recogerse) y las agujas de Whitney.
- **Al sentarse y al levantarse:** un instante. El mundo se corre y hace foco en sus primeras respiraciones (3 s al sentarse y 1,8 s al levantarse): la mente que se aquieta. Solo esos segundos, porque el mundo se dibuja en Canvas 2D y el corrimiento lo dibuja tres veces más (`splitWorld` en `LabSid.vue`, a la mitad de su tamaño, así también se desenfoca un poco). Mientras medita, nada: sería decoración, y gastaría batería con la pantalla siempre prendida.
- **La cinta** (`aberracion-cinta.webp`) quedó afuera, guardada como parche en `docs/referencias/cinta.patch` (una cinta de líneas finas que enhebraba la escala de Do a Si en la obertura y entraba en espiral a su corazón en el acorde), hasta que tenga un momento propio que no compita con la aberración.

### Plantar en calma (6/12/2026)

Antes plantaba a los 1,5 s de sentarse: sentarse y plantar eran lo mismo, y quien se sentaba solo para parar un momento gastaba una semilla sin querer. Ahora planta después de unas respiraciones (`PLANT_AFTER`, 9 s): la calma viene primero y plantar llega por quedarse. Mientras tanto la semilla se asoma en el botón (su brillo en la luz de la semilla crece con su respiración, `--ready`), y si se levanta antes de que salga, no se gasta.

### El herbario: repensarlo y redibujarlo

**Lo que hay hoy.** 11 plantas de 7 cartas (`src/lab/herbarium.js`, y en `SEED_PLANTS` de `sidWorld.js` lo que da cada semilla), todas recortadas de las capas de las escenas, ninguna dibujada para el herbario:

| Carta | Plantas |
|---|---|
| Ciclos | *Abanicus occasus* (Abanico del ocaso) (redibujado por Juan), *Arbuscula temporum* (Arbolito) (de Juan) |
| Metta | *Lucernula benevola* (Farolito) (redibujado por Juan), *Abanicus tenerum* (Abanico rosado) (de Juan) |
| Upekkha | *Fungus aequanimus* (Hongo del estanque) y *Lucifera stagni* (Flor de luz) (redibujados por Juan; el Brote del estanque salió el 29/11/2026) |
| Paciencia | *Herba patiens* (Pasto en rulo) (redibujado por Juan), *Frons lenta* (Fronda) (de Juan) |
| Gratitud | *Abanicus gratum* (Abanico turquesa) y *Palmula grata* (Palmera agradecida) (redibujados por Juan) |
| Celebración | *Lingua festiva* (Lengua de suegra) (de Juan, en lugar de los Hongos de la fogata), *Fungus festivus* (Hongos rojizos) (de Juan, en lugar de los Hongos gemelos) |
| Transformación | *Filix lucifera* (Helecho de luz) |

Desde el 30/11/2026 cada planta se llama en el herbario por un nombre en latín, como en las etiquetas de un herbario real, el mismo en los dos idiomas y en cursiva: un latín al estilo botánico inventado para ellas (no son especies reales), elegido con Juan (*Abanicus* para los abanicos). Entre paréntesis, sus nombres de antes.

**Lo que no anda:**
- Desparejo: Upekkha tiene 3 y casi todas las demás 1, así que llenarlo lleva por lo menos 3 visitas solo por Upekkha.
- Se repiten: tres hongos parecidos y dos abanicos (Ciclos y Gratitud).
- Los "Hongos gemelos" de Celebración son los hongos rosados de Desafío (`caps`, de `desafio/mushrooms`).
- Son chicos (de 72 a 470 px): en la libreta se muestran a lo sumo a su tamaño sobre 1,5 (`HERB_SCALE` en `LabSid.vue`) para no verse borrosos.

**Cuántas pueden ser.** No hay límite técnico: cada planta es una entrada en `herbarium.js` y una línea en `SEED_PLANTS`. El límite es de diseño: las semillas salen sobre todo de los lugares, una por lugar por visita, y hoy hay 7 zonas. Opciones:
- **1 por carta:** 7 hoy, 33 con todas las cartas. Cada carta tiene su planta firma; el herbario se puede llenar en una visita.
- **2 por carta (la que propuse):** 14 hoy. Lleva 2 visitas y cada zona sigue teniendo algo por descubrir.
- **3 por carta:** 21 hoy, 3 visitas.

Sale de las escenas de cada carta, para elegir: los abanicos y el pasto de Ciclos, las flores de luz de Metta, el helecho con su flor y los cristales de Upekkha, los rulos y la piña de Paciencia, la palmera y la planta pálida de Gratitud, los hongos de Celebración, el helecho y la semilla de Transformación.

**Cómo dibujarlas (para la ilustradora):**
- **Tamaño:** con Sid de referencia, `docs/referencias/sid-referencia.png`: un lienzo de 3240 x 4050 px (el de sus originales), transparente (en 3840 x 2160, a la misma escala: `sid-de-pie-3840.png` y `sid-loto.png`, sentado en loto), con Sid de pie de 1100 px de alto (su línea, unos 20 px). Cada planta, del tamaño que tendría al lado de él, con un pincel de ese grosor. A esa escala puede crecer al doble en el mundo (`mostOf`, `SEED_GROWTH.top`) y verse nítida en la libreta del teléfono. (El árbol se dibujó más chico: a esa escala Sid mediría unos 665 px, y por eso crece menos sin perder nitidez.)
- **Trazo negro**, en su propia capa: el mundo empieza en tinta sobre crema y la línea se tiñe en código. Los contornos que llevan color, cerrados.
- **Color plano** en otra capa, debajo de la línea: sin sombras ni degradados, en los colores de su carta. De ahí sale la planta en sus colores (`NAME-colour.webp`) y cada parte (pétalo, tallo, sombrero) puede tener el suyo. Hoy el código pinta lo de adentro de una pieza de un solo color (`NAME-fill.webp`): hay que enseñarle al converter a leer esa capa (es poco).
- **Sin fondo:** cada planta en su capa, PNG transparente. El cielo, el suelo y el fondo de la libreta se pintan en código.

**Decidido (22 de noviembre): 2 por carta.** 14 con los 7 mundos de hoy, 66 con las 33 cartas. Hay que sacar una planta a Upekkha (tiene 3) y sumar una a Ciclos, Metta, Paciencia y Transformación; Gratitud y Celebración ya tienen 2, aunque los "Hongos gemelos" de Celebración son de Desafío y conviene cambiarlos por una planta suya.

**A decidir al sentarnos:** cuáles dos de cada carta, sus nombres (los de hoy están "para revisar") y si la semilla de luz sigue dando cualquier planta que falte.

### Sumar mundos

Hoy hay 7 mundos (zonas), cada uno con su carta, su lugar, sus personajes y sus piezas. La grilla es de 7 por 7 y cada fila corre las mismas 7 cartas dos lugares (`SHIFT`), así cada carta está una vez en cada fila y en cada columna. Cada zona mide 8000 de ancho, unos 19 s caminando.

**Propuesta: llegar a las 33, pero de a tandas de 6 o 7.** Que estén todas tiene sentido: el mundo pasa a ser el mapa del mazo, cada carta tiene su lugar y su juego se abre desde ahí. Pero cada mundo nuevo pide trabajo:
- su paleta y su cielo (`ZONES`),
- su lugar y sus personajes, recortados de las capas de la escena (`PLACES`, `convert-lab-suelo.mjs`),
- sus piezas sueltas por el suelo,
- sus 2 plantas del herbario,
- sus pensamientos (`thoughts.js`) y su constelación (`constellations.js`),
- y peso: cada tanda suma imágenes al trozo del mundo, que se mide en `check:budget`.

Además, con muchas cartas el mundo se hace largo: una fila de 33 son unos 10 minutos caminando. Con 7 se vuelve a la misma carta en unos 2 minutos.

**A decidir al sentarnos:**
- El orden de las tandas. Por ejemplo, primero las escenas que ya tienen sus piezas y personajes por separado (más fáciles de recortar), o agruparlas por verbo o por acorde.
- Cómo se arma el mapa con más de 7. Hoy el orden se baraja en cada visita. Para las 33 ya estaba anotado un mapa fijo, por ejemplo una grilla de 6x6 que se cierra sobre sí misma (en `abierto.md`). Una grilla de 6x6 tiene 36 lugares para 33 cartas: quedan 3 libres, y uno podría ser el mundo oculto, Viljandi-sama (idea, sin decidir).

### El mundo oculto

Mundo oculto: Viljandi-sama. Es el mural (3240x1080): las colinas con el castillo, la fogata con Sid, el campo de Samas, el río y el arcoíris que se hace noche. Ya no está en el repo; se recupera con `git show 0655455^:public/assets/mural.jpg > mural.jpg` (hay una versión chica, `muralito.jpg`, en `7699947^`).

Técnico, sin apuro: si Sid pasa del Canvas 2D a la escena WebGL común (`useLayerStage.js`), como el resto de las escenas.
