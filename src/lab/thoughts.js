// What each place thinks, as Everything's things do: coming near one of the seven places (its card's id), one of these
// is written by hand over it, softly, and goes as he walks away; a different one on every visit (memory.thoughts).
// They are Belén's own words, cut out of the description and the invitation of the place's card (src/data/cards.json),
// in both languages, not new text (each a whole sentence that stands on its own: where one was cut mid-sentence, the
// words round it in the card are kept or joined, 22/11/2026): to change one, change it here (and keep it short: it
// floats over the world).
export const THOUGHTS = {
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
    // Dana (2)
    { es: 'Escucho al niño que llevo dentro y soy feliz al dar sin esperar nada a cambio.', en: 'I listen to the child within me and I am happy giving without expecting anything in return.' },
    { es: 'Los niños no saben más que amar, no conocen otra cosa que el amor.', en: "Children don't know anything more than giving love, they know nothing but love." },
    { es: 'Tu tiempo y energía es el modo más generoso de entrega.', en: 'Your time and energy is the most generous way of giving.' },
    // Khanti (5)
    { es: 'Ser tolerante es aceptar que ningún aprendizaje es lineal.', en: 'Being tolerant is accepting that no learning is linear.' },
    { es: 'Cada uno avanza a su tiempo y modos.', en: 'Everyone advances at their own time and in their own way.' },
    { es: 'Respeta tus tiempos sin exigencias.', en: 'Respect your time without any demands.' },
    // Desafío (21)
    { es: 'Respondo a mis desafíos con confianza y descubro nuevos talentos.', en: 'I respond to my challenges with confidence and I discover new talents.' },
    { es: 'Si no existiera cierta cuota de resistencia no podrías descubrir tu propia fuerza.', en: "If there was not a certain amount of resistance, you couldn't discover your own strength." },
    { es: 'Alza la mirada y avanza con confianza.', en: 'Look up and move forward with confidence.' },
    // Paciencia (27)
    { es: 'Soy paciente conmigo mismo y descubro milagros a cada instante.', en: 'I am patient with myself and discover miracles every moment.' },
    { es: 'No estás solo, el universo sabe escucharte.', en: 'You are not alone, the universe knows how to listen to you.' },
    { es: 'Ríndete al proceso.', en: 'Surrender to the process.' },
    // Transformación (32)
    { es: 'Mi corazón fluye con alegría en el transcurso del cambio.', en: 'My heart flows with joy in the course of the change.' },
    { es: 'Cada día nacemos de nuevo.', en: 'Every single day we are born again.' },
    { es: 'Regálate la pausa en este instante, respira despacio.', en: 'Treat yourself to the break right now, breathe slowly.' },
];
