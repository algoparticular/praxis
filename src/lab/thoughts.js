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

// The kitten (Kätus, the solar plexus, Mi) says one of the sentences of the cards whose chord stands on his note, as the
// Samas say theirs (Belén's words as they are): Viriya, Addhitthana, Upekkha, Celebración and Coraje
export const KATUS = [
    // Viriya (4)
    { es: 'Escucho mi corazón y sigo su verdad con determinación.', en: 'I listen to my heart and follow its truth with determination.' },
    { es: 'Un día a la vez, una cosa a la vez, sin prisa pero sin pausa.', en: 'One day at a time, one thing at a time, slowly but surely.' },
    { es: 'Hoy se diligente con el cambio que anhelas realizar.', en: 'Today be diligent with the change you long to make.' },
    // Addhitthana (7)
    { es: 'Soy determinada en nutrir hábitos que hagan a mi felicidad y plenitud.', en: 'I am determined in nurturing habits that add to my happiness and plenitude.' },
    { es: 'Imagina una montaña, firme y majestuosa, anclada en la tierra alcanzando el cielo.', en: 'Imagine a mountain, firm and majestic, anchored in the earth reaching for the sky.' },
    { es: 'Ser determinada es abandonar el ámbito de la comodidad y despertar tu poder personal.', en: 'Being determined is leaving the realm of comfort and awakening your personal power.' },
    // Upekkha (9)
    { es: 'Lo único permanente es la impermanencia de todas las cosas.', en: 'The only thing that is permanent is the impermanence of everything.' },
    { es: 'Hoy flui con la corriente de la vida y solta el exceso de control.', en: 'Today, flow with the current of life and let go of excess control.' },
    // Celebración (14)
    { es: 'Celebro la vida, sus tránsitos y este instante particular.', en: 'I celebrate life, its transits, and this particular moment.' },
    { es: 'El solo hecho de despertar cada día ya es una razón para celebrar.', en: 'Merely waking up each day is a reason to celebrate.' },
    { es: 'Hoy encuentra una razón para celebrar y celebrarTE.', en: 'Today, find a reason to celebrate and celebrate yourself.' },
    // Coraje (19)
    { es: 'Reconozco mi valentia y mi fuerza interior guía mis pasos.', en: 'I recognize my bravery and my inner strength guides my steps.' },
    { es: 'Para seguir el camino del corazón hay que tener coraje.', en: 'To follow the path of the heart you have to have courage.' },
    { es: 'Inhala coraje. Exhala miedo.', en: 'Inhale courage. Breathe out fear.' },
];

// Vulpes, the fox (the heart, Fa): Metta, Ciclos and Perdón
export const VULPES = [
    // Metta (8)
    { es: 'Soy Amor infinito, reconozco mi esencia más pura.', en: 'I am infinite Love, I recognize my purest essence.' },
    { es: 'Tu esencia más íntima es el amor.', en: 'Your most intimate essence is love.' },
    { es: 'Es de amor de lo que estás hecho.', en: "It is love what you're made of." },
    // Ciclos (15)
    { es: 'Agradezco quien fui, honro quien soy y proyecto quien quiero ser.', en: 'I appreciate who I was, I honour who I am, and I project who I want to be.' },
    { es: 'Deja que el corazón te guíe.', en: 'Let your heart guide you.' },
    { es: '¿Qué es tiempo de dejar ir? ¿Qué nuevo comienzo anhela tu corazón?', en: 'What is it time to let go of? What new beginning does your heart seek?' },
    // Perdón (28)
    { es: 'Me perdono a mi mismo y a los otros.', en: 'I forgive myself and others.' },
    { es: 'El perdón es un regalo que hacemos a otros y a nosotros mismos.', en: 'Forgiveness is a gift that we give to others and ourselves.' },
    { es: 'Inhalo amor. Exhalo perdón.', en: 'I inhale love. I exhale forgiveness.' },
];

// Aura, the jellyfish (the throat, Sol): Sila, Sacca, Comunicación, Gratitud, Honestidad and Sincronicidad
export const AURA = [
    // Sila (1)
    { es: 'Encuentro paz al hacer el bien en resonancia con la voz de mi alma.', en: 'I find peace in doing good in resonance with the voice of my soul.' },
    { es: 'En secreto, busca hacer una acción beneficiosa para otros.', en: 'In secret, seek to do an action that is beneficial to others.' },
    // Sacca (6)
    { es: 'Me comprometo con mi verdad y le abro la puerta a mi próposito.', en: 'I commit to my truth and open the door to my purpose.' },
    { es: 'Ir en búsqueda de la verdad es alentarte a encontrar el sentido más profundo de tu existencia.', en: 'Going in search of the truth is encouraging you to find the deepest meaning of your existence.' },
    // Comunicación (17)
    { es: 'Escucho mi verdad y desde ella, me comunico con claridad y honestidad.', en: 'I listen to my truth and through her, I communicate with clarity and honesty.' },
    { es: 'El primer paso para comunicarte con honestidad es escucharte a vos mismo.', en: 'The first step to communicating honestly is to listen to yourself.' },
    // Gratitud (24)
    { es: 'Agradezco quién soy y todas las experiencias que me trajeron hasta aquí.', en: 'I am grateful for who I am and all the experiences that brought me here.' },
    { es: 'Hoy agradecele a ese ser querido especial.', en: 'Today give thanks to that special loved one.' },
    // Honestidad (26)
    { es: 'Soy honesta conmigo misma y la Verdad guía mis pasos.', en: 'I am honest with myself and the truth guides my steps.' },
    { es: 'Escucha tu verdad acallando voces y patrones externos.', en: 'Listen to your truth by silencing external voices and patterns.' },
    // Sincronicidad (29)
    { es: 'Estoy en el momento y lugar indicado para mi crecimiento.', en: 'I am in the right moment and place for my self growth.' },
    { es: 'Abre tus ojos para poder ver el fluir de la sincronicidad en tu vida.', en: 'Open your eyes to see the flow of synchronicity in your life.' },
];

// what each of Juan's characters says, by kind (sidWorld.js CRITTERS)
export const SPEAKS = { samas: SAMAS, cat: KATUS, fox: VULPES, aura: AURA };
