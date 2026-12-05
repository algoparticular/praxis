// What each place thinks, as Everything's things do: coming near one of the seven places (its card's id), one of these
// is written by hand over it, softly, and goes as he walks away; a different one on every visit (memory.thoughts).
// They are Belén's own words, cut out of the description and the invitation of the place's card (src/data/cards.json),
// in both languages, not new text (each a whole sentence that stands on its own: where one was cut mid-sentence, the
// words round it in the card are kept or joined, 22/11/2026): to change one, change it here (and keep it short: it
// floats over the world).
export const THOUGHTS = {
    // (the places of the worlds of the scale, December 2026: none of the sentences the characters already say, SPEAKS)
    25: [   // Hogar
        { es: 'Es ese espacio en tu interior donde reside tu ser místico, tu sabiduría ancestral.', en: 'It is that space inside you where your mystical being resides, your ancestral wisdom.' },
        { es: 'Recuerda que siempre puedes regresar a tu hogar, porque viaja con vos vayas donde vayas.', en: 'Remember that you can always return to your home because it travels with you wherever you go.' },
        { es: 'Tocar la tierra con tus pies descalzos, o dejar que el agua de lluvia te bañe la cara.', en: 'Touching the earth with your bare feet, or letting the water of rain bathe your face.' },
        { es: '¡Feliz reencuentro!', en: 'Happy reunion!' },
    ],
    5: [    // Khanti
        { es: 'Escuchar la necesidad de tu cuerpo y energía y ser capaz de responder a ella.', en: 'Listen to the needs of your body and energy and be able to respond to them.' },
        { es: 'Khanti te invita a no juzgar, a soltar las culpas y rencores.', en: 'Khanti invites you not to judge, and to let go of guilt and grudges.' },
        { es: 'La mejor manera de acompañar a otros es inspirándolos con tu ejemplo.', en: 'The best way to accompany others is to inspire them with your example.' },
        { es: 'Ser tolerante es abrirle la puerta a la aceptación.', en: 'To be tolerant is to open the door to acceptance.' },
    ],
    4: [    // Viriya
        { es: 'Tu eres la cocreadora de tu vida.', en: 'You are the co-creator of your life.' },
        { es: 'Cada pensamiento, sentimiento y decisión irá construyendo tu propio camino.', en: 'Every thought, feeling, and decision will build your own path.' },
        { es: 'Cada día es una nueva oportunidad.', en: 'Every day is a new opportunity.' },
        { es: 'Jamás olvides que no estás sola.', en: 'Never forget that you are not alone.' },
    ],
    6: [    // Sacca
        { es: '¿Para qué será necesario vivenciar tal circunstancia?', en: 'Why will it be necessary to experience such a circumstance?' },
        { es: 'Todos somos parte de un plan mayor.', en: 'We are all part of a greater plan.' },
        { es: 'Déjate sorprender por las señales y la asistencia de los guías.', en: 'Let yourself be surprised by the signs and the assistance of the guides.' },
        { es: 'En lo más intimo la verdad es una sola.', en: 'Deep down the truth is only one.' },
    ],
    3: [    // Pañña
        { es: 'Confiar en tu saber interior, dejando que tus respuestas te guíen.', en: 'Trust your inner knowledge, letting your answers guide you.' },
        { es: 'Regalate el tiempo y el espacio para descansar, conectar contigo mismo y abrirle la puerta a tu sabiduría.', en: 'Give yourself the time and space to rest, connect with yourself and open the door to your wisdom.' },
        { es: 'Escucha en silencio.', en: 'Listen in silence.' },
        { es: 'Observa la vida desde una perspectiva más amplia.', en: 'See life from a broader perspective.' },
    ],
    31: [   // Vipassana
        { es: 'Ver las cosas tal cual son.', en: 'To see things as they are.' },
        { es: 'Todo pasa… todo cambia constantemente.', en: 'Everything happens… everything changes constantly.' },
        { es: 'Observar desde el corazón con la sabiduría innata que habita en él.', en: 'Observe from the heart with the innate wisdom that dwells in it.' },
        { es: 'Escanea tu cuerpo de ida y vuelta, de pies a cabeza.', en: 'Scan your body back and forth, from head to toe.' },
    ],
    15: [   // Ciclos
        { es: '¿Qué es tiempo de dejar ir?', en: 'What is it time to let go of?' },
        { es: '¿Qué nuevo comienzo anhela tu corazón?', en: 'What new beginning does your heart seek?' },
        { es: 'Todo cierre de ciclo es también una puerta que se abre.', en: 'Closing a cycle also means that a door is opening.' },
        { es: 'Deja que el corazón te guíe.', en: 'Let your heart guide you.' },
    ],
    8: [    // Metta
        { es: 'Tu esencia más íntima es el amor.', en: 'Your most intimate essence is love.' },
        { es: 'Es de amor de lo que estás hecho.', en: 'It is love that you are made of.' },
        { es: 'No podemos dar lo que no tenemos ni recibir lo que no damos.', en: 'We cannot give what we do not have, or receive what we do not give.' },
        { es: 'Metta es la razón y el motivo de estar acá.', en: 'Metta is the reason and the motive for being here.' },
    ],
    9: [    // Upekkha
        { es: 'Todo pasa, todo cambia constantemente.', en: 'Everything passes, everything changes constantly.' },
        { es: 'Este instante, el único tiempo eterno.', en: 'This moment, the only eternal time.' },
        { es: 'Los pensamientos se mueven en dos direcciones, pasado y futuro.', en: 'Thoughts move in two directions, past and future.' },
        { es: 'Aquí y ahora, donde la vida es.', en: 'Here and now, where life is.' },
    ],
    14: [   // Celebración
        { es: 'El solo hecho de despertar cada día ya es una razón para celebrar.', en: 'Merely waking up each day is a reason to celebrate.' },
        { es: 'Cada vez que celebras, no solo existes, vives.', en: 'Every time you celebrate, you not only exist, you live.' },
        { es: 'A veces son los pequeños rituales y detalles los que hacen que el día se vista de encanto.', en: 'Sometimes it is the small rituals and details that make the day look enchanting.' },
        { es: 'Encuentra una razón para celebrar y celebrarTE.', en: 'Find a reason to celebrate and celebrate yourself.' },
    ],
    27: [   // Paciencia
        { es: 'No estás solo, el universo sabe escucharte.', en: 'You are not alone, the universe knows how to listen to you.' },
        { es: 'Cada etapa del camino tiene un valor único y necesario.', en: 'Each stage of the path has a unique and necessary value.' },
        { es: 'Ríndete al proceso.', en: 'Surrender to the process.' },
        { es: 'Observa la naturaleza y sus ciclos.', en: 'Observe nature and its cycles.' },
    ],
    24: [   // Gratitud
        { es: 'La gratitud es la madre de todas las virtudes.', en: 'Gratitude is the mother of all virtues.' },
        { es: 'Un corazón agradecido te invita a la conexión con el ser Divino que habita en tu interior.', en: 'A grateful heart invites you to connect with the Divine being that lives inside you.' },
        { es: 'Al dar las gracias tu Espíritu se ilumina.', en: 'By giving thanks your Spirit lights up.' },
        { es: 'Hoy regálate una pausa.', en: 'Today give yourself a pause.' },
    ],
    32: [   // Transformación
        { es: 'Lo único permanente es la impermanencia de todas las cosas.', en: 'The only thing that is permanent is the impermanence of everything.' },
        { es: 'Cada día nacemos de nuevo.', en: 'Every single day we are born again.' },
        { es: 'Abrazar la calma durante el cambio es encontrar el equilibrio en medio del movimiento.', en: 'Welcoming the calm during change is finding the balance in the midst of the movement.' },
        { es: 'Confía en el fluir de la vida, como el agua de un río que fluye a través de las piedras.', en: 'Trust the flow of life, like the water of a river that flows through the stones.' },
    ],
};

// What the Samas say, coming near them out in the world (sidWorld.js CRITTERS): one of these at random each time. They
// are Belén's own words too, as the places' thoughts, whole sentences of the cards of the Samas' chakra, the sacral
// (Re): Dana, Khanti, Desafío, Paciencia and Transformación (their chords have their root in Re, or name the sacral,
// cardChords.js), chosen by Juan on 29/11/2026
export const SAMAS = [
    // Khanti (5)
    { es: 'Ser tolerante es aceptar que ningún aprendizaje es lineal.', en: 'Being tolerant is accepting that no learning is linear.' },
    { es: 'Cada uno avanza a su tiempo y modos.', en: 'Everyone advances at their own time and in their own way.' },
    { es: 'Hoy se tolerante y paciente contigo. Respeta tus tiempos sin exigencias.', en: 'Today be tolerant and patient with yourself. Respect your time without any demands.' },
    // Desafío (21)
    { es: 'Transforma ese desafío que hoy atraviesas en una oportunidad para tu autoconocimiento.', en: 'Transform that challenge that you are going through today into an opportunity for your self-awareness.' },
    { es: 'Si no existiera cierta cuota de resistencia no podrías descubrir tu propia fuerza.', en: "If there was not a certain amount of resistance, you couldn't discover your own strength." },
    { es: 'Alza la mirada y avanza con confianza.', en: 'Look up and move forward with confidence.' },
    // Paciencia (27)
    { es: 'Observa la naturaleza y sus ciclos, aprende de su paciente sabiduría en cada transición.', en: 'Observe nature and its cycles, learn from its patient wisdom in each transition.' },
    { es: 'No estás solo, el universo sabe escucharte.', en: 'You are not alone, the universe knows how to listen to you.' },
    { es: 'Ríndete al proceso.', en: 'Surrender to the process.' },
    // Transformación (32)
    { es: 'Hoy confia en las transiciones y ciclos de tu vida.', en: 'Today trust in the transitions and cycles of your life.' },
    { es: 'Cada día nacemos de nuevo.', en: 'Every single day we are born again.' },
    { es: 'Regálate la pausa en este instante, respira despacio.', en: 'Treat yourself to the break right now, breathe slowly.' },
];

// The kitten (Kätus, the solar plexus, Mi) says one of the sentences of the cards whose chord stands on his note, as the
// Samas say theirs (Belén's words as they are): Viriya, Addhitthana, Upekkha, Celebración and Coraje. For the four
// characters, each card's invitation rather than its affirmation (asked on 30/11/2026), with a sentence or two of its
// reading; and to the cards whose chord stands on its note, the cards each is drawn in (docs/cartas.md, 30/11/2026),
// but no card twice: a card is only its whose note leads its chord, and none of theirs if no one's does (Confianza)
export const KATUS = [
    // Viriya (4)
    { es: 'Un día a la vez, una cosa a la vez, sin prisa pero sin pausa.', en: 'One day at a time, one thing at a time, slowly but surely.' },
    { es: 'Hoy se diligente con el cambio que anhelas realizar.', en: 'Today be diligent with the change you long to make.' },
    // Addhitthana (7)
    { es: 'Por 21 días comprometete a implementar ese hábito que hace tiempo deseas.', en: 'For 21 days commit to implementing that habit that from long ago you\'ve been wishing to do.' },
    { es: 'Imagina una montaña, firme y majestuosa, anclada en la tierra alcanzando el cielo.', en: 'Imagine a mountain, firm and majestic, anchored in the earth reaching for the sky.' },
    { es: 'Ser determinada es abandonar el ámbito de la comodidad y despertar tu poder personal.', en: 'Being determined is leaving the realm of comfort and awakening your personal power.' },
    // Upekkha (9)
    { es: 'Hoy flui con la corriente de la vida y solta el exceso de control.', en: 'Today, flow with the current of life and let go of excess control.' },
    // Celebración (14)
    { es: 'El solo hecho de despertar cada día ya es una razón para celebrar.', en: 'Merely waking up each day is a reason to celebrate.' },
    { es: 'Hoy encuentra una razón para celebrar y celebrarTE.', en: 'Today, find a reason to celebrate and celebrate yourself.' },
    // Coraje (19)
    { es: 'Inhala coraje. Exhala miedo. Repite, "Inhalo amor. Exhalo miedo."', en: 'Inhale courage. Breathe out fear. Repeat, "I breathe in love. I breathe out fear."' },
    { es: 'Para seguir el camino del corazón hay que tener coraje.', en: 'To follow the path of the heart you have to have courage.' },
];

// Vulpes, the fox (the heart, Fa): Metta, Ciclos and Perdón
export const VULPES = [
    // Metta (8)
    { es: 'Esta semana haz una acción beneficiosa para otro sin esperar nada a cambio.', en: 'This week do an action that will benefit someone else without expecting anything in return.' },
    { es: 'Tu esencia más íntima es el amor.', en: 'Your most intimate essence is love.' },
    { es: 'Es de amor de lo que estás hecho.', en: "It is love what you're made of." },
    // Ciclos (15)
    { es: 'Deja que el corazón te guíe.', en: 'Let your heart guide you.' },
    { es: '¿Qué es tiempo de dejar ir? ¿Qué nuevo comienzo anhela tu corazón?', en: 'What is it time to let go of? What new beginning does your heart seek?' },
    // Perdón (28)
    { es: 'El perdón es un regalo que hacemos a otros y a nosotros mismos.', en: 'Forgiveness is a gift that we give to others and ourselves.' },
    { es: 'Inhalo amor. Exhalo perdón.', en: 'I inhale love. I exhale forgiveness.' },
];

// Aura, the jellyfish (the throat, Sol): Sila, Sacca, Comunicación, Gratitud, Honestidad and Sincronicidad
export const AURA = [
    // Sila (1)
    { es: 'En secreto, busca hacer una acción beneficiosa para otros.', en: 'In secret, seek to do an action that is beneficial to others.' },
    // Sacca (6)
    { es: 'Estate atenta a las sincronicidades que te rodean cuando dejas que la verdad te guíe.', en: 'Pay attention to the synchronicities that surround you when you let the truth guide you.' },
    { es: 'Ir en búsqueda de la verdad es alentarte a encontrar el sentido más profundo de tu existencia.', en: 'Going in search of the truth is encouraging you to find the deepest meaning of your existence.' },
    // Comunicación (17)
    { es: 'Regalate 15\' de silencio meditativo para escuchar tu verdad interior.', en: 'Give yourself 15 minutes of meditative silence to listen to your true self within.' },
    { es: 'El primer paso para comunicarte con honestidad es escucharte a vos mismo.', en: 'The first step to communicating honestly is to listen to yourself.' },
    // Gratitud (24)
    { es: 'Hoy agradecele a ese ser querido especial.', en: 'Today give thanks to that special loved one.' },
    // Honestidad (26)
    { es: 'Hoy dedica 15\' en silencio para escuchar dentro, deja que tu Verdad te cuente.', en: 'Today dedicate 15 minutes to listen to your deeper self, let your truth tell you.' },
    { es: 'Escucha tu verdad acallando voces y patrones externos.', en: 'Listen to your truth by silencing external voices and patterns.' },
    // Sincronicidad (29)
    { es: 'Reconoce el constante fluir de las sincronicidades en tu vida.', en: 'Recognize the constant flow of synchronicities in your life.' },
    { es: 'Abre tus ojos para poder ver el fluir de la sincronicidad en tu vida.', en: 'Open your eyes to see the flow of synchronicity in your life.' },
];

// Since 5 December 2026 every note has its speaker, one in each world, so the rule (each card said by whose note leads
// its chord) gives the cards the Samas, Vulpes and Aura said as cards they are drawn in to the notes that lead them:
// Hogar, Armonía and Creatividad to Sporá (Do), Compromiso to Huit (La), Dana and Esperanza to Particular (Si).

// Sporá (the root, Do), spoken by her tree in Hogar's world: Hogar, Armonía and Creatividad
export const SPORA = [
    // Hogar (25)
    { es: 'Esta semana encuentra un tiempo para descansar en ti, disfrutando de estar en contacto contigo.', en: 'This week find time to rest in you, enjoying being in contact with yourself.' },
    { es: 'El hogar es ese lugar tuyo, único y especial, que viaja con vos vayas donde vayas.', en: 'Home is that place of yours, unique and special, that travels with you wherever you go.' },
    // Armonía (12)
    { es: 'Crea un espacio armonioso y regalate un tiempo de encuentro interior.', en: 'Create a harmonious space and give yourself the gift of finding yourself within.' },
    { es: 'Para poder hacerlo el primer paso es regalarte un tiempo de silencio interior.', en: 'In order to do so, the first step is to give yourself a time of inner silence.' },
    // Creatividad (20)
    { es: 'Hoy dedica al menos 1 hora a crear algo nuevo, de la forma que más disfrutes.', en: 'Today dedicate at least an hour to create something new, in the way that you most enjoy.' },
];

// Huit, the bird (the third eye, La): Pañña, Belleza, Compromiso and Confianza
export const HUIT = [
    // Pañña (3)
    { es: 'Preguntale a tu sabiduria interior, ¿Qué debo hacer frente a esta situación o persona que me esta inquietando? Escucha en silencio.', en: 'Ask your inner wisdom, "What should I do about this situation or person that is disturbing me?" Listen in silence.' },
    { es: 'Observa la vida desde una perspectiva más amplia y desde tu sabiduría abraza la gracia y belleza que te rodea.', en: 'See life from a broader perspective and from your wisdom embrace the grace and beauty that surrounds you.' },
    // Belleza (13)
    { es: 'Hoy encuentra 3 aspectos bellos en ti.', en: 'Today, search for 3 beautiful aspects of yourself.' },
    { es: 'Poder ver lo bello aún en la apariencia más desafiante es un alimento para el alma.', en: 'Being able to see beauty in even the most challenging situations is food for the soul.' },
    // Compromiso (16)
    { es: 'Hoy comprometete a seguir el camino de tu corazón.', en: 'Today, commit to following the path of your heart.' },
    { es: 'Mientras la búsqueda hacia el anhelo del alma esté activa habrá paz.', en: 'While the search to reach your goal is active, there will be peace.' },
    // Confianza (18)
    { es: 'Detente a recordar las veces que superaste adversidades, pon valor en esas experiencias y confia en el poder que habita en ti.', en: 'Stop to remember the times you overcame adversity, put value in those experiences and trust the power that dwells in you.' },
    { es: 'La vida es un viaje de autoconocimiento, por lo que el fin último es regresar a ti mismo, volver al hogar.', en: 'Life is a journey of self-knowledge, so the ultimate goal is to return to yourself, to return home.' },
];

// Particular (the crown, Si), meditating in Vipassana's world: Nekkhamma, Dana, Aceptación, Evolución, Fe, Esperanza and
// Vipassana
export const PARTICULAR = [
    // Nekkhamma (0)
    { es: 'Practica la renunciación, suelta alguna de esas cosas que ya no necesites y busca andar liviano.', en: 'Practice renunciation, let go of some of the things that you no longer need and seek to walk lightly.' },
    { es: 'Nekkhamma te invita a reconocer quién sos en esencia, un alma sagrada haciendo una experiencia humana.', en: 'Nekkhamma invites you to recognize who you are in essence, a sacred soul making a human experience.' },
    // Dana (2)
    { es: 'Hoy práctica tu altruismo y regala algo de tu tiempo y energía aquel que lo necesite.', en: 'Today practice altruism and give the gift of your time and energy to someone who really needs it.' },
    { es: 'Los niños no saben más que amar, no conocen otra cosa que el amor.', en: "Children don't know anything more than giving love, they know nothing but love." },
    { es: 'Tu tiempo y energía es el modo más generoso de entrega.', en: 'Your time and energy is the most generous way of giving.' },
    // Aceptación (11)
    { es: 'Hoy solta el exceso de control y acepta lo que te rodea aquí y ahora.', en: 'Today let go of the control and accept what surrounds you here and now.' },
    { es: 'Al aceptar aquello particular que habita en vos sin comparaciones ni patrones externos, te vuelves más confiado y tu ser divino se revela.', en: 'By accepting that particular thing that lives in you without comparisons or external patterns, you become more confident and your divine being is revealed.' },
    // Evolución Espiritual (22)
    { es: 'Pregúntate, ¿Mi camino tiene corazón?', en: 'Ask yourself, "Does my path have a heart?"' },
    { es: 'El camino espiritual es único y personal, por lo que no lo busques en los demás, cada uno está haciendo su propio recorrido.', en: 'The spiritual path is unique and personal, so do not look for it in others, each one is making their own journey.' },
    // Fe (23)
    { es: 'Realiza ese paso/cambio que hace tiempo esperas con confianza en ti mismo y en la asistencia del universo.', en: 'Make that step/change that you have been waiting for a long time with confidence in yourself and in the assistance of the universe.' },
    { es: 'Regálate una pausa de silencio, te la mereces.', en: 'Treat yourself to a silent break, you deserve it.' },
    // Esperanza (30)
    { es: 'Aquieta tu ansiedad al percibir la presencia de tus guías y ancestros acompañando cada paso. Recuerda, no estás solo.', en: 'Calm your anxiety by perceiving the presence of your guides and ancestors accompanying each step. Remember, you are not alone.' },
    { es: 'Tus ancestros están detrás tuyo alentandote a seguir.', en: 'Your ancestors are behind you encouraging you to continue.' },
    // Vipassana (31)
    { es: 'Detente por 10’ a observarte internamente, escanea tu cuerpo de ida y vuelta, de pies a cabeza. Y volve a empezar...', en: 'Stop for 10 minutes to observe yourself internally, scan your body back and forth, from head to toe. And start again...' },
    { es: 'Todo pasa… todo cambia constantemente.', en: 'Everything happens… everything changes constantly.' },
];

// what each of the beings out in the world says, by who speaks (sidWorld.js CRITTERS, and her tree and Particular)
export const SPEAKS = { samas: SAMAS, cat: KATUS, fox: VULPES, aura: AURA, huit: HUIT, spora: SPORA, particular: PARTICULAR };
