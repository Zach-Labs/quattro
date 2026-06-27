// Self-contained warmup questions — NO passage required, fully bilingual explanations.
// Tier 1 (sessions 0–9):  absolute beginner, all questions/answers in English
// Tier 2 (sessions 10–24): novice, introduces Spanish terms with English support
// Tier 3 (sessions 25+):  intermediate, Spanish questions with English explanations

export interface WarmupQuestion {
  id: string
  tier: 1 | 2 | 3
  question: string
  choices: { letter: 'A' | 'B' | 'C' | 'D'; text: string }[]
  answer: 'A' | 'B' | 'C' | 'D'
  explanation: string
}

export const warmupQuestions: WarmupQuestion[] = [
  // ── TIER 1 — Absolute beginner ──────────────────────────────────────────
  {
    id: 'w1-01',
    tier: 1,
    question: 'What does "hola" mean in English?',
    choices: [
      { letter: 'A', text: 'Goodbye' },
      { letter: 'B', text: 'Hello' },
      { letter: 'C', text: 'Thank you' },
      { letter: 'D', text: 'Please' },
    ],
    answer: 'B',
    explanation: '"Hola" is the standard Spanish greeting, equivalent to "hello." It works at any time of day.',
  },
  {
    id: 'w1-02',
    tier: 1,
    question: 'How do you say "thank you" in Spanish?',
    choices: [
      { letter: 'A', text: 'De nada' },
      { letter: 'B', text: 'Por favor' },
      { letter: 'C', text: 'Gracias' },
      { letter: 'D', text: 'Perdón' },
    ],
    answer: 'C',
    explanation: '"Gracias" means "thank you." "De nada" means "you\'re welcome," "por favor" means "please," and "perdón" means "sorry/excuse me."',
  },
  {
    id: 'w1-03',
    tier: 1,
    question: 'Which Spanish phrase do you use in the morning to greet someone?',
    choices: [
      { letter: 'A', text: 'Buenas noches' },
      { letter: 'B', text: 'Buenos días' },
      { letter: 'C', text: 'Buenas tardes' },
      { letter: 'D', text: 'Hasta luego' },
    ],
    answer: 'B',
    explanation: '"Buenos días" = Good morning. "Buenas tardes" = Good afternoon. "Buenas noches" = Good evening/night. "Hasta luego" = Goodbye.',
  },
  {
    id: 'w1-04',
    tier: 1,
    question: 'What does "rojo" mean?',
    choices: [
      { letter: 'A', text: 'Blue' },
      { letter: 'B', text: 'Green' },
      { letter: 'C', text: 'Yellow' },
      { letter: 'D', text: 'Red' },
    ],
    answer: 'D',
    explanation: '"Rojo" = red. The other colors: azul = blue, verde = green, amarillo = yellow.',
  },
  {
    id: 'w1-05',
    tier: 1,
    question: 'How do you say the number 5 in Spanish?',
    choices: [
      { letter: 'A', text: 'Cuatro' },
      { letter: 'B', text: 'Seis' },
      { letter: 'C', text: 'Cinco' },
      { letter: 'D', text: 'Tres' },
    ],
    answer: 'C',
    explanation: 'uno, dos, tres, cuatro, cinco (5), seis, siete, ocho, nueve, diez. "Cinco" = five.',
  },
  {
    id: 'w1-06',
    tier: 1,
    question: 'What does "sí" mean in English?',
    choices: [
      { letter: 'A', text: 'No' },
      { letter: 'B', text: 'Maybe' },
      { letter: 'C', text: 'Yes' },
      { letter: 'D', text: 'If' },
    ],
    answer: 'C',
    explanation: '"Sí" (with an accent) = yes. "Si" (without accent) = if. The accent is the only difference in writing.',
  },
  {
    id: 'w1-07',
    tier: 1,
    question: 'Which letter in the Spanish alphabet is NOT in the English alphabet?',
    choices: [
      { letter: 'A', text: 'Q' },
      { letter: 'B', text: 'Ñ' },
      { letter: 'C', text: 'W' },
      { letter: 'D', text: 'Y' },
    ],
    answer: 'B',
    explanation: 'The Spanish alphabet has 27 letters — the same 26 as English plus Ñ (eñe). It makes the "ny" sound as in "canyon." Example: año = year.',
  },
  {
    id: 'w1-08',
    tier: 1,
    question: 'How do you say "Monday" in Spanish?',
    choices: [
      { letter: 'A', text: 'Martes' },
      { letter: 'B', text: 'Miércoles' },
      { letter: 'C', text: 'Domingo' },
      { letter: 'D', text: 'Lunes' },
    ],
    answer: 'D',
    explanation: 'Days of the week: lunes (Mon), martes (Tue), miércoles (Wed), jueves (Thu), viernes (Fri), sábado (Sat), domingo (Sun).',
  },
  {
    id: 'w1-09',
    tier: 1,
    question: 'What does "¿Cómo te llamas?" mean?',
    choices: [
      { letter: 'A', text: 'How old are you?' },
      { letter: 'B', text: 'Where are you from?' },
      { letter: 'C', text: 'What is your name?' },
      { letter: 'D', text: 'How are you?' },
    ],
    answer: 'C',
    explanation: '"¿Cómo te llamas?" literally means "What do you call yourself?" — the standard way to ask someone\'s name in informal Spanish.',
  },
  {
    id: 'w1-10',
    tier: 1,
    question: 'What does "agua" mean?',
    choices: [
      { letter: 'A', text: 'Fire' },
      { letter: 'B', text: 'Earth' },
      { letter: 'C', text: 'Air' },
      { letter: 'D', text: 'Water' },
    ],
    answer: 'D',
    explanation: '"Agua" = water. It\'s a feminine noun but uses the masculine article "el" in singular (el agua) because it starts with a stressed "a" sound — this avoids awkward "a-a" pronunciation.',
  },
  {
    id: 'w1-11',
    tier: 1,
    question: 'In Spanish, every noun is either masculine or feminine. What article goes with masculine nouns?',
    choices: [
      { letter: 'A', text: 'La' },
      { letter: 'B', text: 'El' },
      { letter: 'C', text: 'Un' },
      { letter: 'D', text: 'Los' },
    ],
    answer: 'B',
    explanation: '"El" is the masculine singular definite article (= "the"). "La" is feminine. "Un/una" are indefinite (= "a/an"). Most nouns ending in -o are masculine, most ending in -a are feminine.',
  },
  {
    id: 'w1-12',
    tier: 1,
    question: 'How do you say "I am from the United States" in Spanish?',
    choices: [
      { letter: 'A', text: 'Soy de los Estados Unidos.' },
      { letter: 'B', text: 'Estoy en los Estados Unidos.' },
      { letter: 'C', text: 'Tengo los Estados Unidos.' },
      { letter: 'D', text: 'Voy a los Estados Unidos.' },
    ],
    answer: 'A',
    explanation: '"Soy de..." = "I am from..." using the verb SER. "Estoy en" = "I am in" (location). "Tengo" = "I have." "Voy a" = "I am going to."',
  },

  // ── TIER 2 — Novice (some experience) ───────────────────────────────────
  {
    id: 'w2-01',
    tier: 2,
    question: 'Spanish has two verbs meaning "to be": SER and ESTAR. Which one do you use for permanent characteristics like nationality?',
    choices: [
      { letter: 'A', text: 'Estar' },
      { letter: 'B', text: 'Ser' },
      { letter: 'C', text: 'Tener' },
      { letter: 'D', text: 'Haber' },
    ],
    answer: 'B',
    explanation: 'SER is used for permanent/defining traits: nationality, profession, personality, origin. ESTAR is used for temporary states: mood, location, health. "Soy americano" (I am American) uses SER.',
  },
  {
    id: 'w2-02',
    tier: 2,
    question: 'How do you conjugate HABLAR (to speak) for "I" (yo) in the present tense?',
    choices: [
      { letter: 'A', text: 'Hablas' },
      { letter: 'B', text: 'Hablo' },
      { letter: 'C', text: 'Habla' },
      { letter: 'D', text: 'Hablan' },
    ],
    answer: 'B',
    explanation: 'Present tense -AR verbs: yo habl-O, tú habl-AS, él/ella habl-A, nosotros habl-AMOS, ellos habl-AN. "Yo hablo" = I speak.',
  },
  {
    id: 'w2-03',
    tier: 2,
    question: 'What is the plural of "el libro" (the book)?',
    choices: [
      { letter: 'A', text: 'La libros' },
      { letter: 'B', text: 'Los libro' },
      { letter: 'C', text: 'Los libros' },
      { letter: 'D', text: 'Las libros' },
    ],
    answer: 'C',
    explanation: 'To make a noun plural: add -S to words ending in a vowel (libro → libros). The article also changes: el → los (masculine plural). "Los libros" = the books.',
  },
  {
    id: 'w2-04',
    tier: 2,
    question: 'Which sentence uses ESTAR correctly?',
    choices: [
      { letter: 'A', text: 'Ella está médica.' },
      { letter: 'B', text: 'Él está americano.' },
      { letter: 'C', text: 'Estoy cansado.' },
      { letter: 'D', text: 'Estamos inteligentes.' },
    ],
    answer: 'C',
    explanation: '"Estoy cansado" = I am tired (a temporary state → ESTAR). Nationality (americano) and profession (médica) use SER. Personality traits like "inteligente" typically use SER too.',
  },
  {
    id: 'w2-05',
    tier: 2,
    question: 'What does "tener" mean?',
    choices: [
      { letter: 'A', text: 'To go' },
      { letter: 'B', text: 'To have' },
      { letter: 'C', text: 'To want' },
      { letter: 'D', text: 'To come' },
    ],
    answer: 'B',
    explanation: '"Tener" = to have. Key conjugations: tengo (I have), tienes (you have), tiene (he/she has). Common phrases: tengo hambre (I\'m hungry), tengo sed (I\'m thirsty), tengo 20 años (I\'m 20 years old).',
  },
  {
    id: 'w2-06',
    tier: 2,
    question: 'In Spanish, adjectives must agree with the noun in gender and number. Which is correct?',
    choices: [
      { letter: 'A', text: 'La casa blanco' },
      { letter: 'B', text: 'La casa blanca' },
      { letter: 'C', text: 'El casa blanca' },
      { letter: 'D', text: 'Los casa blancas' },
    ],
    answer: 'B',
    explanation: '"Casa" (house) is feminine, so the adjective must also be feminine: "blanca" (not "blanco"). "La casa blanca" = The White House. This gender agreement is mandatory in Spanish.',
  },
  {
    id: 'w2-07',
    tier: 2,
    question: 'How do you ask "How much does it cost?" in Spanish?',
    choices: [
      { letter: 'A', text: '¿Cuándo cuesta?' },
      { letter: 'B', text: '¿Dónde cuesta?' },
      { letter: 'C', text: '¿Cuánto cuesta?' },
      { letter: 'D', text: '¿Cómo cuesta?' },
    ],
    answer: 'C',
    explanation: '"¿Cuánto cuesta?" = How much does it cost? Key question words: qué (what), quién (who), cuándo (when), dónde (where), cuánto (how much), cómo (how), por qué (why).',
  },
  {
    id: 'w2-08',
    tier: 2,
    question: 'Which verb means "to go" in Spanish?',
    choices: [
      { letter: 'A', text: 'Venir' },
      { letter: 'B', text: 'Ir' },
      { letter: 'C', text: 'Traer' },
      { letter: 'D', text: 'Llevar' },
    ],
    answer: 'B',
    explanation: '"Ir" = to go. It\'s highly irregular: voy, vas, va, vamos, van. "Venir" = to come. "Traer" = to bring. "Llevar" = to carry/take.',
  },
  {
    id: 'w2-09',
    tier: 2,
    question: 'What is "me llamo" the conjugation of?',
    choices: [
      { letter: 'A', text: 'Llamar (to call someone else)' },
      { letter: 'B', text: 'Llamarse (to be called / reflexive)' },
      { letter: 'C', text: 'Llevar (to carry)' },
      { letter: 'D', text: 'Llegar (to arrive)' },
    ],
    answer: 'B',
    explanation: '"Llamarse" is a reflexive verb meaning "to be named." "Me llamo" = I am called / my name is. Reflexive verbs use reflexive pronouns: me, te, se, nos, os, se.',
  },
  {
    id: 'w2-10',
    tier: 2,
    question: 'Which is the correct way to say "I eat breakfast every morning" in Spanish?',
    choices: [
      { letter: 'A', text: 'Como el desayuno cada mañana.' },
      { letter: 'B', text: 'Desayuno cada mañana.' },
      { letter: 'C', text: 'Tengo el desayuno cada mañana.' },
      { letter: 'D', text: 'Hago el desayuno cada mañana.' },
    ],
    answer: 'B',
    explanation: '"Desayunar" (to eat breakfast) is a single verb in Spanish. "Desayuno" = I eat breakfast. Option A ("como el desayuno") is also understandable but "desayunar" is the standard verb.',
  },
  {
    id: 'w2-11',
    tier: 2,
    question: 'What does "pero" mean?',
    choices: [
      { letter: 'A', text: 'Because' },
      { letter: 'B', text: 'Also' },
      { letter: 'C', text: 'But' },
      { letter: 'D', text: 'Then' },
    ],
    answer: 'C',
    explanation: '"Pero" = but. Essential connectors: y (and), o (or), pero (but), porque (because), también (also/too), sin embargo (however). These are critical for the AP essay section.',
  },
  {
    id: 'w2-12',
    tier: 2,
    question: 'In Spanish, how do you form a simple negative sentence?',
    choices: [
      { letter: 'A', text: 'Put "nunca" at the end of the sentence' },
      { letter: 'B', text: 'Put "no" directly before the verb' },
      { letter: 'C', text: 'Change the verb ending to -no' },
      { letter: 'D', text: 'Put "no" at the beginning of the sentence only' },
    ],
    answer: 'B',
    explanation: 'To negate in Spanish, place "no" directly before the conjugated verb: "No hablo español" (I don\'t speak Spanish). Unlike English, no extra words like "don\'t" are needed.',
  },

  // ── TIER 3 — Intermediate ────────────────────────────────────────────────
  {
    id: 'w3-01',
    tier: 3,
    question: '¿Cuál es la diferencia entre el pretérito y el imperfecto?',
    choices: [
      { letter: 'A', text: 'No hay diferencia; son intercambiables.' },
      { letter: 'B', text: 'El pretérito = acción completada; el imperfecto = acción continua/habitual en el pasado.' },
      { letter: 'C', text: 'El pretérito = presente; el imperfecto = futuro.' },
      { letter: 'D', text: 'El pretérito se usa solo en España; el imperfecto en América Latina.' },
    ],
    answer: 'B',
    explanation: 'Preterite = completed action with a clear endpoint ("Comí pizza" = I ate pizza). Imperfect = ongoing, habitual, or background past ("Comía pizza todos los viernes" = I used to eat pizza every Friday).',
  },
  {
    id: 'w3-02',
    tier: 3,
    question: 'En el email formal del AP, ¿qué tratamiento (usted/tú) debes usar?',
    choices: [
      { letter: 'A', text: 'Tú — para sonar amigable y cercano.' },
      { letter: 'B', text: 'Usted — es el tratamiento formal requerido.' },
      { letter: 'C', text: 'Vos — es el más formal en América Latina.' },
      { letter: 'D', text: 'Cualquiera; el AP no lo evalúa.' },
    ],
    answer: 'B',
    explanation: 'The AP Email Reply REQUIRES usted (formal "you") throughout. Switching to tú costs points. Usted uses third-person conjugations: usted habla, usted tiene, etc.',
  },
  {
    id: 'w3-03',
    tier: 3,
    question: 'Which phrase correctly triggers the subjunctive mood?',
    choices: [
      { letter: 'A', text: 'Sé que ella trabaja mucho.' },
      { letter: 'B', text: 'Es obvio que él llega tarde.' },
      { letter: 'C', text: 'Espero que ellos lleguen a tiempo.' },
      { letter: 'D', text: 'Dicen que el evento es mañana.' },
    ],
    answer: 'C',
    explanation: '"Espero que" + subjunctive. The subjunctive follows expressions of hope, doubt, emotion, and desire: esperar que, querer que, dudar que, alegrarse de que. Indicative follows certainty: saber que, es obvio que.',
  },
  {
    id: 'w3-04',
    tier: 3,
    question: 'What does "sin embargo" mean?',
    choices: [
      { letter: 'A', text: 'Therefore' },
      { letter: 'B', text: 'In addition' },
      { letter: 'C', text: 'However / Nevertheless' },
      { letter: 'D', text: 'As a result' },
    ],
    answer: 'C',
    explanation: '"Sin embargo" = however / nevertheless. Critical AP essay connectors: por lo tanto (therefore), además (furthermore), sin embargo (however), en cambio (on the other hand), por consiguiente (consequently).',
  },
  {
    id: 'w3-05',
    tier: 3,
    question: '¿Cuál es la forma correcta del condicional de HABLAR para "yo"?',
    choices: [
      { letter: 'A', text: 'Hablaba' },
      { letter: 'B', text: 'Hablaré' },
      { letter: 'C', text: 'Hablaría' },
      { letter: 'D', text: 'Hablara' },
    ],
    answer: 'C',
    explanation: 'Conditional = would + verb. For -AR/-ER/-IR verbs, add endings to the infinitive: -ía, -ías, -ía, -íamos, -ían. "Hablaría" = I would speak. "Hablaré" = future (I will speak). "Hablaba" = imperfect. "Hablara" = past subjunctive.',
  },
  {
    id: 'w3-06',
    tier: 3,
    question: 'For the AP Cultural Comparison speaking task, what CANNOT earn a score of 5?',
    choices: [
      { letter: 'A', text: 'Mentioning a specific country name.' },
      { letter: 'B', text: 'A response that does not explicitly compare your community with a Spanish-speaking community.' },
      { letter: 'C', text: 'Using only present tense.' },
      { letter: 'D', text: 'Exceeding the 2-minute time limit.' },
    ],
    answer: 'B',
    explanation: 'Official AP rule: no explicit comparison = cannot earn a 5. You MUST directly compare your community with a target-culture community. Naming specific places and using analytical language ("whereas," "in contrast") is essential.',
  },
  {
    id: 'w3-07',
    tier: 3,
    question: '¿Qué significa "aunque"?',
    choices: [
      { letter: 'A', text: 'Before' },
      { letter: 'B', text: 'Because' },
      { letter: 'C', text: 'Even though / Although' },
      { letter: 'D', text: 'Since / Given that' },
    ],
    answer: 'C',
    explanation: '"Aunque" = even though / although / even if. It can take indicative or subjunctive: "Aunque llueve, salgo" (even though it\'s raining, I\'m going out — fact). "Aunque llueva, saldré" (even if it rains — hypothetical).',
  },
  {
    id: 'w3-08',
    tier: 3,
    question: 'What is the main purpose of the AP Argumentative Essay?',
    choices: [
      { letter: 'A', text: 'To summarize each of the three sources provided.' },
      { letter: 'B', text: 'To state and defend a clear position using all three sources as evidence.' },
      { letter: 'C', text: 'To describe a personal experience related to the topic.' },
      { letter: 'D', text: 'To compare two cultures using the source materials.' },
    ],
    answer: 'B',
    explanation: 'The AP essay requires an arguable thesis supported by evidence from all three sources (article, chart/infographic, audio). Merely summarizing sources earns a low score. You must analyze and integrate evidence.',
  },
  {
    id: 'w3-09',
    tier: 3,
    question: 'En la conversación simulada del AP, ¿cuánto tiempo tienes para responder a cada turno?',
    choices: [
      { letter: 'A', text: '10 segundos' },
      { letter: 'B', text: '30 segundos' },
      { letter: 'C', text: '20 segundos' },
      { letter: 'D', text: '60 segundos' },
    ],
    answer: 'C',
    explanation: 'Simulated Conversation: 5 turns, 20 seconds each. Strategy: start immediately (no hesitation), acknowledge what was said, answer fully, and extend (add a question or extra detail) to use all 20 seconds.',
  },
  {
    id: 'w3-10',
    tier: 3,
    question: '¿Qué frase introduce una conclusión en un ensayo formal?',
    choices: [
      { letter: 'A', text: 'Por otro lado...' },
      { letter: 'B', text: 'Sin embargo...' },
      { letter: 'C', text: 'En conclusión / En resumen...' },
      { letter: 'D', text: 'Además...' },
    ],
    answer: 'C',
    explanation: 'Essay structure connectors: "En conclusión" or "En resumen" introduce the conclusion. "Por otro lado" = on the other hand. "Sin embargo" = however. "Además" = furthermore. Use these to organize your AP essay clearly.',
  },
]

export function getWarmupTier(totalCompleted: number): 1 | 2 | 3 {
  if (totalCompleted < 10) return 1
  if (totalCompleted < 25) return 2
  return 3
}

export function getWarmupQuestions(totalCompleted: number, count = 5): WarmupQuestion[] {
  const tier = getWarmupTier(totalCompleted)

  // Include current tier and one tier below (for review), weighted toward current
  const pool = warmupQuestions.filter((q) => {
    if (tier === 1) return q.tier === 1
    if (tier === 2) return q.tier <= 2
    return true // tier 3: all questions
  })

  // Shuffle pool deterministically-ish using totalCompleted as seed offset
  const shuffled = [...pool].sort((a, b) => {
    const hashA = (a.id.charCodeAt(a.id.length - 1) + totalCompleted) % 7
    const hashB = (b.id.charCodeAt(b.id.length - 1) + totalCompleted) % 7
    return hashA - hashB
  })

  return shuffled.slice(0, Math.min(count, shuffled.length))
}
