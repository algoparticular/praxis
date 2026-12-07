# Música

Pestaña de "Anima GDD", entre lo común a las dos partes. Todo lo de música en un lugar: la teoría y cómo la usamos en Anima. El acorde de cada carta, con su razón, está en `cartas.md`. El código vive en `src/data/cardChords.js` y el sonido en `src/audio/synth.js`.

# Primera parte: teoría musical

## Las notas

Do, Re, Mi, Fa, Sol, La, Si y el Do de la octava siguiente, como un piano. Cada tecla negra tiene dos nombres, Do# o Re♭, y suena igual con los dos: está entre dos chakras, y como sostenido es del de abajo y como bemol, del de arriba.

## Cómo se arma un acorde

Cada acorde tiene la impronta raíz de su nota principal y los matices de sus terceras y quintas.

| Posición | Qué aporta |
|---|---|
| Fundamental | El chakra que manda: la base energética del acorde. |
| Tercera | El carácter: la mayor ilumina, la menor mira hacia adentro. |
| Quinta | La estabilidad: sostiene la estructura. |
| Séptima | Un chakra más. En la séptima dominante es una tensión que resuelve en el acorde una quinta abajo; en la mayor y la menor es un color estable. |

- **7 mayores:** energía expansiva y positiva, para equilibrar chakras.
- **7 menores:** introspectiva y emocional, para liberar bloqueos.
- **28 séptimas:** energía compleja y rica, para trabajar más profundo. Solo la dominante es tensión y va hacia otro acorde; la mayor y la menor son estables y resuenan como cualquier otro acorde.

El "Uso" de cada acorde que usan las cartas se lee en el mundo de Sid: la Partitura de la libreta lo muestra bajo cada acorde, y al tocarlo escribe qué le da cada nota según su lugar (ver `mundo.md`). Esos textos están copiados, con su traducción al inglés, en `USE` y `TOWARD` de `src/lab/score.js`: si se corrige un uso acá, hay que corregirlo también ahí.

Siete acordes básicos, 12 si usamos todas las tonalidades cromáticas. 42 acordes en total, 72 con todas las tonalidades. Las cartas usan 28 de los 42.

## Los 42 acordes
Esta sección resume la conversación de teoría musical de la que sale todo el sistema, con su contenido tal como vino. Cada acorde trae sus notas con sus chakras, los colores de esos chakras, dos aromas y su uso.

### Acordes mayores

Tienen una energía expansiva y positiva. Promueven confianza, claridad y conexión.

| Acorde | Notas → chakras | Color | Aroma | Uso |
|---|---|---|---|---|
| Do mayor (C) | Do (raíz), Mi (plexo solar), Sol (garganta) | rojo, amarillo, azul claro | sándalo (estabilidad), bergamota (confianza) | Refuerza seguridad, expresión auténtica y poder personal. |
| Re mayor (D) | Re (sacro), Fa# (corazón), La (tercer ojo) | naranja, verde, índigo | ylang-ylang (creatividad), lavanda (intuición) | Fomenta creatividad, apertura emocional y visión clara. |
| Mi mayor (E) | Mi (plexo solar), Sol# (garganta), Si (corona) | amarillo, azul claro, violeta | limón (energía), incienso (trascendencia) | Empodera, favorece comunicación y conexión espiritual. |
| Fa mayor (F) | Fa (corazón), La (tercer ojo), Do (raíz) | verde, índigo, rojo | rosa (amor), pachuli (conexión terrenal) | Abre el corazón mientras se cultiva estabilidad e intuición. |
| Sol mayor (G) | Sol (garganta), Si (corona), Re (sacro) | azul claro, violeta, naranja | menta (claridad), jazmín (creatividad) | Potencia expresión, creatividad y conexión espiritual. |
| La mayor (A) | La (tercer ojo), Do# (raíz), Mi (plexo solar) | índigo, rojo, amarillo | romero (foco), cítricos (vitalidad) | Equilibra la intuición con energía y confianza. |
| Si mayor (B) | Si (corona), Re# (sacro), Fa# (corazón) | violeta, naranja, verde | mirra (espiritualidad), neroli (apertura emocional) | Facilita conexión trascendental y creatividad emocional. |

### Acordes menores

Tienen una energía introspectiva, ideal para liberar emociones retenidas y sanar bloqueos.

| Acorde | Notas → chakras | Color | Aroma | Uso |
|---|---|---|---|---|
| Do menor (Cm) | Do (raíz), Mib (plexo solar), Sol (garganta) | rojo, amarillo apagado, azul claro | cedro (estabilidad), lavanda (calma) | Ayuda a sanar inseguridades y a fortalecer la comunicación. |
| Re menor (Dm) | Re (sacro), Fa (corazón), La (tercer ojo) | naranja, verde, índigo | canela (pasión), rosa (amor) | Facilita el flujo emocional y la introspección creativa. |
| Mi menor (Em) | Mi (plexo solar), Sol (garganta), Si (corona) | amarillo, azul claro, violeta | eucalipto (limpieza), sándalo (centrado) | Empodera desde la introspección y el equilibrio espiritual. |
| Fa menor (Fm) | Fa (corazón), Lab (tercer ojo), Do (raíz) | verde oscuro, índigo apagado, rojo | geranio (armonía), pachuli (estabilidad) | Ayuda a liberar heridas emocionales profundas. |
| Sol menor (Gm) | Sol (garganta), Sib (corona), Re (sacro) | azul claro, violeta oscuro, naranja | albahaca (claridad), incienso (intuición) | Promueve comunicación introspectiva y creatividad emocional. |
| La menor (Am) | La (tercer ojo), Do (raíz), Mi (plexo solar) | índigo, rojo, amarillo apagado | salvia (purificación), limón (vitalidad) | Facilita claridad mental y confianza desde un lugar introspectivo. |
| Si menor (Bm) | Si (corona), Re (sacro), Fa# (corazón) | violeta oscuro, naranja apagado, verde oscuro | jazmín (apertura), mirra (trascendencia) | Potencia la conexión espiritual con raíces emocionales. |

### Acordes de séptima

Aportan riqueza y complejidad, ideales para desbloquear energía y trabajar la transformación personal. Se arman agregando a un acorde una cuarta nota, la séptima. Hay cuatro tipos, y en los siete acordes naturales dan 28.

La conversación detalla solo **Do7** y da el uso de **Mi7**. Todo lo demás de esta sección está **inferido** con el mismo método que usa la conversación en los acordes que sí describe:
- **Colores:** los de los chakras de sus notas. Las notas rebajadas de un acorde menor o disminuido van con el color "apagado" u "oscuro", como en los menores del chat.
- **Aroma:** uno del chakra de la fundamental y otro del chakra de la nota que caracteriza al acorde, que en las séptimas es la propia séptima. Es el patrón de los mayores del chat (Do mayor: sándalo de la raíz y bergamota del plexo).
- **Uso:** lo decide la ley de cada tipo, no una regla única para todas las séptimas. La **dominante** es una tensión que resuelve: va al acorde que está una quinta abajo, y su séptima baja un paso. Su uso es el del acorde base en camino hacia ese destino. La **mayor** y la **menor** son estables: no piden ir a ningún lado, así que su uso es el del acorde base con el color que suma el chakra de la séptima, y resuenan como cualquier otro acorde. La **disminuida** es la tensión sin centro.

**Aromas por chakra**, tal como los usa la conversación:

| Chakra | Aromas |
|---|---|
| raíz | sándalo, pachuli, cedro |
| sacro | ylang-ylang, jazmín, canela |
| plexo solar | limón, bergamota, cítricos |
| corazón | rosa, neroli, geranio |
| garganta | menta, eucalipto, albahaca |
| tercer ojo | lavanda, romero, salvia |
| corona | incienso, mirra |

**Qué aporta cada posición dentro del acorde:**
- **Fundamental:** el chakra que manda, la base energética.
- **Tercera:** el carácter. La mayor ilumina y la menor mira hacia adentro.
- **Quinta:** estabilidad, sostiene la estructura.
- **Séptima:** el chakra que se suma. En la séptima dominante es una tensión que pide resolver; en la mayor y en la menor es un color estable, que no pide ir a ningún lado.

Una nota con alteración conserva el chakra de su letra. Por eso, en los siete acordes naturales, las cuatro séptimas que se arman sobre una misma fundamental tocan los mismos cuatro chakras. Lo que cambia es cómo se relacionan entre sí.

#### Séptima dominante (7): mayor con séptima menor

Es una tensión que pide resolverse: transformación en movimiento, empuja hacia lo próximo. Las cartas usan seis acordes de este tipo; también usan la séptima mayor y la menor.

**La ley de resolución** es lo que permite inferir su uso: el acorde va al que está una quinta abajo (Sol7 va a Do), su séptima baja un paso (Fa baja a Mi) y su tercera, la sensible, sube a la fundamental del destino (Si sube a Do). Así que cada séptima dominante es su acorde base en camino hacia otro chakra. Do7 y Mi7 traen su uso del chat; acá se les suma el destino.

| Acorde | Notas → chakras | Color | Aroma | Uso | Cartas |
|---|---|---|---|---|---|
| Do7 (C7) | Do (raíz), Mi (plexo), Sol (garganta), Sib (corona) | rojo, amarillo, azul claro, violeta | bergamota, sándalo | Expansión creativa con estabilidad y confianza. *(chat)* Va a Fa mayor: el corazón. | Creatividad |
| Re7 (D7) | Re (sacro), Fa# (corazón), La (tercer ojo), Do (raíz) | naranja, verde, índigo, rojo | ylang-ylang, sándalo | *Inferido (resolución):* va a Sol mayor, la garganta. La creatividad y la apertura emocional de Re mayor piden decirse. Su séptima, Do (raíz), baja a Si (corona): lo que estaba aferrado se suelta hacia arriba. | Desafío |
| Mi7 (E7) | Mi (plexo), Sol# (garganta), Si (corona), Re (sacro) | amarillo, azul claro, violeta, naranja *(inferido)* | limón, jazmín *(inferido)* | Integra la fuerza interior con la expresión espiritual. *(chat)* Va a La mayor: el tercer ojo. | Coraje |
| Fa7 (F7) | Fa (corazón), La (tercer ojo), Do (raíz), Mib (plexo) | verde, índigo, rojo, amarillo | rosa, bergamota | *Inferido (resolución):* va a Sib mayor, la corona. El amor anclado de Fa mayor empuja hacia lo trascendente. Su séptima, Mib (plexo), baja a Re (sacro): la voluntad se ablanda en emoción. Cerrar un ciclo desde el corazón para abrir el siguiente más arriba. | Ciclos |
| Sol7 (G7) | Sol (garganta), Si (corona), Re (sacro), Fa (corazón) | azul claro, violeta, naranja, verde | menta, rosa | *Inferido (resolución):* va a Do mayor, la raíz. La expresión y la conexión espiritual de Sol mayor bajan a tierra. Su séptima, Fa (corazón), baja a Mi (plexo): lo que se siente se vuelve fuerza para actuar. La voz del alma hecha acto. | Sila, Sacca |
| La7 (A7) | La (tercer ojo), Do# (raíz), Mi (plexo), Sol (garganta) | índigo, rojo, amarillo, azul claro | romero, menta | *Inferido (resolución):* va a Re mayor, el sacro. La intuición con confianza de La mayor se vuelve movimiento y emoción. Su séptima, Sol (garganta), baja a Fa# (corazón): lo que se dice se ablanda en el corazón. | — |
| Si7 (B7) | Si (corona), Re# (sacro), Fa# (corazón), La (tercer ojo) | violeta, naranja, verde, índigo | mirra, salvia | *Inferido (resolución):* va a Mi mayor, el plexo. La conexión trascendental de Si mayor baja a la voluntad y al fuego. Su séptima, La (tercer ojo), baja a Sol# (garganta): la visión se vuelve palabra. La evolución espiritual que se encarna. | Evolución Espiritual |

#### Séptima mayor (maj7): mayor con séptima mayor (inferido)

La séptima queda medio tono debajo de la octava. Suena luminosa y contemplativa, con una nostalgia serena: es expansión en calma, como un sueño despierto. La usan Khanti (Remaj7), Metta (Famaj7), Armonía (Domaj7), Celebración (Mimaj7), Gratitud (Solmaj7), Belleza (Lamaj7) y Vipassana (Simaj7). Es estable: no pide resolver, así que resuena como cualquier otro acorde, con el color de su séptima.

| Acorde | Notas → chakras | Color | Aroma | Uso |
|---|---|---|---|---|
| Domaj7 (Cmaj7) | Do (raíz), Mi (plexo), Sol (garganta), Si (corona) | rojo, amarillo, azul claro, violeta | sándalo, incienso | Seguridad y expresión que se abren con calma a lo espiritual. |
| Remaj7 (Dmaj7) | Re (sacro), Fa# (corazón), La (tercer ojo), Do# (raíz) | naranja, verde, índigo, rojo | ylang-ylang, cedro | Creatividad y visión que echan raíz sin apuro. |
| Mimaj7 (Emaj7) | Mi (plexo), Sol# (garganta), Si (corona), Re# (sacro) | amarillo, azul claro, violeta, naranja | limón, ylang-ylang | Poder personal suave, que se disfruta en vez de imponerse. |
| Famaj7 (Fmaj7) | Fa (corazón), La (tercer ojo), Do (raíz), Mi (plexo) | verde, índigo, rojo, amarillo | rosa, bergamota | Amor sereno que confía en sí mismo. |
| Solmaj7 (Gmaj7) | Sol (garganta), Si (corona), Re (sacro), Fa# (corazón) | azul claro, violeta, naranja, verde | menta, neroli | Expresión que nace del corazón con calma y apertura. |
| Lamaj7 (Amaj7) | La (tercer ojo), Do# (raíz), Mi (plexo), Sol# (garganta) | índigo, rojo, amarillo, azul claro | romero, eucalipto | Intuición que se dice con claridad y sin urgencia. |
| Simaj7 (Bmaj7) | Si (corona), Re# (sacro), Fa# (corazón), La# (tercer ojo) | violeta, naranja, verde, índigo | mirra, lavanda | Contemplación trascendental, la ensoñación de la visión interior. |

#### Séptima menor (m7): menor con séptima menor (inferido)

Es la introspección del acorde menor, más tibia y menos melancólica: una reflexión serena que deja una puerta abierta. La usan Pañña (Lam7), Honestidad (Solm7), Esperanza (Sim7) y Transformación (Rem7). También es estable: resuena como cualquier otro acorde, con el color de su séptima.

| Acorde | Notas → chakras | Color | Aroma | Uso |
|---|---|---|---|---|
| Dom7 (Cm7) | Do (raíz), Mib (plexo), Sol (garganta), Sib (corona) | rojo, amarillo apagado, azul claro, violeta oscuro | cedro, incienso | Sanar inseguridades abriéndose a algo más grande. |
| Rem7 (Dm7) | Re (sacro), Fa (corazón), La (tercer ojo), Do (raíz) | naranja, verde, índigo, rojo | canela, pachuli | Un flujo emocional que se asienta y encuentra suelo. |
| Mim7 (Em7) | Mi (plexo), Sol (garganta), Si (corona), Re (sacro) | amarillo, azul claro, violeta, naranja | eucalipto, jazmín | Fuerza interior desde la introspección, con lugar para el disfrute. |
| Fam7 (Fm7) | Fa (corazón), Lab (tercer ojo), Do (raíz), Mib (plexo) | verde oscuro, índigo apagado, rojo, amarillo apagado | geranio, bergamota | Liberar heridas profundas mientras se recupera la fuerza propia. |
| Solm7 (Gm7) | Sol (garganta), Sib (corona), Re (sacro), Fa (corazón) | azul claro, violeta oscuro, naranja, verde | albahaca, rosa | Una comunicación introspectiva que escucha al corazón. |
| Lam7 (Am7) | La (tercer ojo), Do (raíz), Mi (plexo), Sol (garganta) | índigo, rojo, amarillo apagado, azul claro | salvia, menta | Claridad mental que, desde adentro, encuentra palabras. |
| Sim7 (Bm7) | Si (corona), Re (sacro), Fa# (corazón), La (tercer ojo) | violeta oscuro, naranja apagado, verde oscuro, índigo | jazmín, lavanda | Conexión espiritual con raíces emocionales, guiada por la intuición. |

#### Séptima disminuida (dim7): cuatro notas a igual distancia (inferido)

Es la tensión más suspendida: no tiene un centro claro y puede ir hacia cualquier lado. Es un umbral, el momento de incertidumbre justo antes de una transformación. Todos sus colores van apagados. La app no la usa.

| Acorde | Notas → chakras | Color | Aroma | Uso |
|---|---|---|---|---|
| Dodim7 (Cdim7) | Do (raíz), Mib (plexo), Solb (garganta), Sibb (corona) | rojo oscuro, amarillo apagado, azul apagado, violeta apagado | cedro, incienso | Atravesar el miedo cuando falta el suelo. |
| Redim7 (Ddim7) | Re (sacro), Fa (corazón), Lab (tercer ojo), Dob (raíz) | naranja apagado, verde oscuro, índigo apagado, rojo oscuro | canela, cedro | Emociones intensas que todavía no encuentran cauce. |
| Midim7 (Edim7) | Mi (plexo), Sol (garganta), Sib (corona), Reb (sacro) | amarillo apagado, azul apagado, violeta oscuro, naranja apagado | limón, canela | La voluntad en crisis, buscando una nueva dirección. |
| Fadim7 (Fdim7) | Fa (corazón), Lab (tercer ojo), Dob (raíz), Mibb (plexo) | verde oscuro, índigo apagado, rojo oscuro, amarillo apagado | geranio, limón | El duelo, el corazón en el umbral antes de sanar. |
| Soldim7 (Gdim7) | Sol (garganta), Sib (corona), Reb (sacro), Fab (corazón) | azul apagado, violeta oscuro, naranja apagado, verde oscuro | albahaca, geranio | Lo que todavía no se puede decir. |
| Ladim7 (Adim7) | La (tercer ojo), Do (raíz), Mib (plexo), Solb (garganta) | índigo apagado, rojo oscuro, amarillo apagado, azul apagado | salvia, albahaca | La confusión antes de la claridad: no ver todavía. |
| Sidim7 (Bdim7) | Si (corona), Re (sacro), Fa (corazón), Lab (tercer ojo) | violeta oscuro, naranja apagado, verde oscuro, índigo apagado | mirra, salvia | La noche oscura del alma, la desconexión antes de la reconexión. |

### Cómo trabajan las notas dentro de un acorde

En un acorde, la fundamental es la base energética. La tercera define su carácter: la tercera mayor lo ilumina y la tercera menor le da su tono introspectivo y melancólico. La quinta le da estabilidad. La conversación analiza dos acordes en detalle.

**Re menor (Re, Fa, La):**
- **Re, sacro, la fundamental.** Es la base emocional del acorde: deseo, flujo y capacidad de sentir.
- **Fa, corazón, la tercera menor.** Define el carácter introspectivo del acorde. Ayuda a que la energía cruda del sacro encuentre suavidad y empatía, e integra las emociones personales con un amor más universal.
- **La, tercer ojo, la quinta.** Lleva la creatividad del sacro a un nivel más consciente: transforma emociones crudas en inspiración o visión. Le agrega claridad y perspectiva a lo que el corazón procesa.
- **Juntos:** es un acorde para la introspección emocional. Sirve para liberar bloqueos creativos o transformar emociones intensas en intuición e inspiración.

**Fa mayor (Fa, La, Do):**
- **Fa, corazón, la fundamental.** Pone la energía principal: amor, apertura y equilibrio emocional.
- **La, tercer ojo, la tercera mayor.** Le da al acorde una cualidad luminosa: la intuición guiada por el amor.
- **Do, raíz, la quinta.** Ancla el amor y la intuición para que se expresen de manera estable y práctica.
- **Juntos:** es un acorde para la apertura emocional con claridad mental y estabilidad. Sirve para la compasión hacia uno mismo y hacia otros.

# Segunda parte: cómo suena Anima

## Cómo se elige el acorde de una carta

1. **El texto de la carta manda.** La descripción, la afirmación y la invitación dicen qué chakra se trabaja y con qué energía (abrir, mirar hacia adentro, transformar). De ahí sale el acorde.
2. **Los personajes de la ilustración no deciden el acorde.** Particular, Sporá, Samas, Kätus, Vulpes, Aura y Huit son expresiones de lo mismo, partículas que evolucionaron en el universo, y Particular es el protagonista de todo el viaje. Que su nota esté o no en el acorde es solo una pista, nunca una condición.
3. **Las cartas que resuenan pueden compartir acorde.** Es mejor respetar esa afinidad que forzar un acorde distinto para cada una. Hoy 33 cartas usan 28 acordes: se repiten Si menor (Nekkhamma, Aceptación), Sol7 (Sila, Sacca), Si mayor (Dana, Fe), Mi mayor (Viriya, Addhitthana) y Sol mayor (carta 10, Sincronicidad).

El acorde de cada carta, con su razón, está en `cartas.md`.

## El acorde de base: Sol mayor

Fuera de las cartas, toda la app suena en **Sol mayor**: Sol (garganta, Aura), Si (corona, Particular) y Re (sacro, Samas). Según la teoría, ese acorde potencia la expresión, la creatividad y la conexión espiritual. Hay dos razones más:
- **Aura:** su elemento es el **sonido**, y con ella nació la idea de organizar el universo por chakras.
- **Particular:** es el protagonista y representa la conexión con el Todo (el rulito).

También es la base que mejor se lleva con las cartas. Comparte al menos una nota con el acorde de 27 de las 33, así que entrar a una carta casi siempre es una entrada suave. Las seis que no comparten ninguna son Metta (Famaj7), Belleza (Lamaj7), Ciclos (Fa7), Compromiso (La mayor), Confianza (La menor) y Perdón (Fa menor): el texto manda antes que la suavidad de la entrada.

## Cómo suena

Todo se sintetiza en el momento, salvo los cuencos: cada campanita y cada nota de cuenco de los efectos suena en un vibráfono tocado con mazas blandas. Son seis notas grabadas, una cada quinta de Fa3 a Mi6, de la Versilian Community Sample Library (dominio público, CC0); cada nota se toca con la grabación más cercana, afinada a la altura justa, así que los acordes, las melodías y los tiempos son los de siempre. Pesan 288 KB y se bajan recién cuando alguien prende el sonido; mientras llegan, y para las notas que quedan lejos de su rango, suena el cuenco sintetizado de antes. El toque en el agua (`ripple`) se quedó con el cuenco sintetizado: ahí gustó más. Se probaron también el vibráfono con arco, la kalimba, el arpa folk y el glockenspiel, y once notas del vibráfono a más calidad (781 KB), que no se oían mejor.

- **Fuera de las cartas** suena Sol mayor: un colchón de fondo, campanitas en pentatónica y gotas de agua.
- **Al tomar una carta en el oráculo**, el fondo empieza a moverse hacia el acorde de esa carta. Las notas de `pick` suben por la fundamental, la quinta y la octava. `flip` cae en la tercera, la nota que define si el acorde es mayor o menor, así la carta "muestra su color" al darse vuelta.
- **Dentro de la carta**:
  - El fondo y las campanitas quedan en el acorde de la carta.
  - Cada toque (`tap`) cae en una nota del acorde, así que tocar varias veces arma una melodía.
  - Cada estrella (`star`) rasguea el acorde. El mayor brilla, el menor es más lento y suave, y la séptima "late".
  - Cuando aparece el rulito de un juego suena `rulito`: el acorde sube de la fundamental a la fundamental de arriba y ahí suena entero, una octava sobre el de la carta (la ley de octava).
  - En Encender (Evolución Espiritual), antes del rulito suena `resolve`: el acorde de la carta, Si7, suena una vez como la tensión que es y se resuelve en Mi mayor, el acorde una quinta abajo, que es lo que pide una séptima de dominante. Mi es la nota de Kätus, el dueño del verbo: la carga de fuego se libera en el plexo. Después el rulito vuelve a subir en Si7, una octava arriba: lo que se completa empieza de nuevo.
  - Creatividad también tiene séptima de dominante (Do7), así que al completar la melodía se resuelve igual: Do7 va a Fa mayor, el corazón (Vulpes). La carta dice que "la creatividad no es un movimiento solitario": lo creado vuelve al corazón. Después el rulito sube en Do7, una octava arriba.
  - Sacca está en Sol7: al completar el eco se resuelve en Do mayor, la raíz (Sporá). La verdad que se escucha y se sigue echa raíz; después el rulito sube en Sol7, una octava arriba.
  - Sila comparte Sol7 con Sacca y se resuelve igual, en Do mayor: el bien que se hace en resonancia con el alma echa raíz.
  - Viriya está en Mi mayor, sin séptima: no hay nada que resolver. Al encender lo último del camino el fuego crece y el acorde se junta (`ignite`, `converge`), y el rulito sube en Mi mayor, una octava arriba.
  - En Resonar las notas son el juego. En Sincronicidad el brillo suena muy suave en cada burbuja (`pulse`) para que se oiga el pulso, y tocar a tiempo hace sonar la nota de la burbuja (`resonate`); fuera de tiempo es una gota apagada (`miss`); con las cuatro, el fuego que crece se oye (`ignite`). En Sila el pulso es el corazón de Sid: dos golpes graves y suaves en Fa, la séptima de Sol7 y el corazón (`heartbeat`), y hablar a tiempo es `resonate`, subiendo Sol, Si, Re, Fa. En Creatividad cada coral o alga encendido es la lengüeta de una caja de música (`tine`): un punteo brillante con un golpecito de metal, en una nota de Do7 que depende de lo alto que cuelga; las algas son los graves.
- **Al salir de la carta**, el sonido vuelve a Sol mayor.

### Cuánto suena cada cosa (7 de diciembre de 2026)

Juan escuchaba saturados algunos sonidos en el teléfono. `scripts/sound-levels.mjs` (se corre a mano: `node scripts/sound-levels.mjs [efecto…]`) renderiza cada efecto sin parlantes, en Chromium, con el vibráfono cargado, en el acorde de cada uno de los siete mundos y sobre el ambiente, y dice su pico a la salida, cuánto entra al limitador del master (que empieza a −12 dBFS) y qué parte de su energía cae entre 2 y 6 kHz, la zona más áspera de un parlante chico. Lo que encontró:

- **En lo digital nada recorta**: el pico más alto es −7,4 dBFS. Casi todo pasa por debajo del limitador sin tocarlo.
- **El más fuerte era `pick`**, la carta elegida en el oráculo (tres notas de cuenco a 0,13, 0,11 y 0,07; las del jardín son de 0,032 a 0,045). El mundo de Sid lo usaba para todo lo que se junta: cada semilla y cada cosa que entra a la libreta, y la primera vez que aparece la libreta entran varias casi juntas. Eso era lo que Juan oía. Ahora el mundo tiene su propio sonido para juntar, `gather`: dos notas suaves, la fundamental y la quinta, y si se juntan varias seguidas, una nota cada una, subiendo por el acorde y cada vez más bajo (cinco seguidas llegan a −16 dBFS; una nota repetida en la misma altura se suma al doble, por eso suben). El `pick` del oráculo quedó como estaba.
- **Los más ásperos** son `sprout` (la planta que nace, 20 % de su energía en esa zona) y `rulito` (10 %): tocan el acorde entero una octava arriba. Por eso la octava del mundo no sube nada de forma permanente (ver "La octava" en `mundo.md`).
- Lo que el script no puede ver: lo que hace el parlante mismo del teléfono con las notas graves fuertes, y varios efectos sonando juntos en el mundo. Eso sigue probándose de oído.

## Secuencias para trabajar en uno mismo

De las 42 escenas posibles, intercambiables, algunas cuentan una historia o guían una secuencia de pasos, acciones y reflexiones para liberar una mejor versión. La app todavía no las usa.

La conversación propone tres progresiones, parte de la misma teoría:

1. **Estabilidad y confianza:** Do → Fa → Sol → Do. Establece una base firme, abre el corazón y fomenta la expresión.
2. **Liberar emociones:** Re menor → La menor → Mi menor → Fa mayor. Invita a fluir con las emociones y a conectar con la intuición.
3. **Conexión espiritual:** Si menor → Sol mayor → Mi7 → La menor. Promueve introspección, expresión y conexión trascendental.

### La ley de octava (Gurdjieff)

Gurdjieff describe toda evolución como una octava que sube de do a do (la ley de siete). Hay dos lugares, **mi-fa** y **si-do**, donde el proceso no puede seguir con su propia energía: necesita un "choque" que venga de afuera. El de si-do tiene que ser más fuerte, porque las vibraciones son más altas. En la escala de Do mayor esos son justo los dos semitonos: en un piano, los dos lugares donde no hay una tecla negra entre dos blancas.

En nuestro mapa (esto es lectura nuestra, no algo que Gurdjieff diga de los chakras):
- **Mi-fa** es el paso de Kätus (plexo, la voluntad propia) a Vulpes (corazón). Y el verbo de Vulpes es Dar y recibir: lo que hace falta para cruzar viene de otro.
- **Si-do** es el paso de Particular (corona) a la octava siguiente: el do de arriba, la raíz de un nivel nuevo.

Qué hace con esto la app y qué podría hacer:
- **El rulito suena en la octava siguiente** (hecho, `rulito` en `src/audio/synth.js`): completar un gesto es llegar al do de arriba, así que el cierre es el acorde de la carta subiendo hasta su fundamental una octava más alta.
- **Cerrar la octava en el mundo de Sid** (hecho, 7 de diciembre de 2026, ver "La octava" en `mundo.md`): cada mundo es una nota, y con el acorde de los siete escuchado, sentado bajo el árbol de Sporá, sube la escala de Do a Si nota por nota y nace el Do de arriba. El salto si-do suena como el intervalo solo, el Do y el Do de arriba juntos (`octave` en `synth.js`), sin acorde encima.
- **Secuencias** (por hacer): una secuencia de acordes que suba por los chakras necesitaría un gesto distinto en los dos pasos sin tecla negra; mi-fa podría pedir algo de otro (dar y recibir).
