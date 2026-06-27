import { parseMCQLesson, type MCQSet, type AudioSource } from './parseMCQ'

const rawModules = import.meta.glob('../../../lessons/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function getRaw(slug: string): string {
  const key = Object.keys(rawModules).find((k) => k.includes(`/${slug}.md`))
  return key ? rawModules[key] : ''
}

export const readingSet: MCQSet = parseMCQLesson(
  241,
  'Interpretive Reading Practice',
  '1A',
  40 * 60,
  getRaw('241-mock-exam-section-1-multiple-choice-set-1'),
)

const listeningAudioSources: AudioSource[] = [
  {
    sourceNumber: 4,
    title: 'Source 4 — Radio broadcast',
    description: 'News bulletin from Costa Rica national radio about a FAO report on food insecurity in Central America.',
    questionStart: 19,
    questionEnd: 24,
    script: `Buenos días. Las principales noticias de este mediodía.

Un nuevo informe de la Organización de las Naciones Unidas para la Alimentación y la Agricultura, la FAO, revela que el 38% de la población rural de Centroamérica enfrenta inseguridad alimentaria moderada o grave. El informe, publicado esta semana, señala que las zonas del Corredor Seco — que comprende partes de Guatemala, Honduras y El Salvador — son las más afectadas, con tasas de inseguridad alimentaria que superan el 50% en algunas comunidades.

La principal causa identificada en el informe es la combinación de sequías prolongadas asociadas al fenómeno climático de El Niño y la degradación del suelo por prácticas agrícolas no sostenibles. Según el documento, en el año 2023 la producción de maíz y frijol — los cultivos de subsistencia más importantes de la región — cayó en promedio un 24% respecto al año anterior.

La FAO recomienda como medida prioritaria la distribución de semillas resistentes a la sequía entre pequeños agricultores, acompañada de programas de capacitación en técnicas de conservación del agua. El organismo solicita además a los gobiernos de la región una inversión adicional equivalente al 0.5% del PIB en infraestructura agrícola rural.

En otros temas: el gobierno de Costa Rica anunció esta mañana…`,
  },
  {
    sourceNumber: 5,
    title: 'Source 5 — Personal conversation',
    description: 'Informal conversation between two Colombian university friends (Rodrigo and Valentina) about bilingualism and the pressure to use English in academia.',
    questionStart: 25,
    questionEnd: 30,
    script: `[Rodrigo] Oye, ¿viste que ahora todos los seminarios de postgrado son en inglés? Me parece absurdo. Yo sé inglés, pero no es lo mismo pensar en inglés que pensar en español. Siento que mis ideas salen a medias cuando las tengo que expresar en otro idioma.

[Valentina] Yo entiendo lo que dices, pero la verdad es que el inglés abre puertas. No lo digo porque me encante el imperialismo lingüístico — que no me encanta — sino porque es la realidad del mercado laboral. Si no lo tenés bien, te quedás atrás.

[Rodrigo] Sí, pero eso es exactamente el problema. ¿Por qué tenemos que aceptar esa realidad sin cuestionarla? Que el inglés "abra puertas" no significa que sea la única forma de ser inteligente o competente. Y en la universidad se trata al español como si fuera un idioma de segunda clase.

[Valentina] Mira, en eso sí estamos de acuerdo. La devaluación del español en la academia me molesta muchísimo. Hay investigación brillante que se publica solo en español y la academia internacional la ignora. Eso es un problema real. Pero para mí la solución no es rechazar el inglés — es exigir que el español sea reconocido al mismo nivel.

[Rodrigo] Bueno, en eso sí. La pelea no es contra el inglés, es contra la jerarquía que lo pone por encima de todo lo demás.`,
  },
  {
    sourceNumber: 6,
    title: 'Source 6 — Radio interview',
    description: 'Cultural radio program from Mexico City. Host interviews don Aurelio López, a 70-year-old Oaxacan artisan who makes Zapotec wool rugs using pre-Hispanic techniques.',
    questionStart: 31,
    questionEnd: 36,
    script: `[Conductora] Don Aurelio, bienvenido a nuestro programa. ¿Cuántos años lleva usted en este oficio?

[Don Aurelio] Cincuenta y cinco años, señorita. Empecé a los quince, de la mano de mi padre, que aprendió de su padre. Y así viene la cadena.

[Conductora] ¿Y qué hace a un tapete zapoteca diferente de cualquier otro?

[Don Aurelio] Todo, si me permite. Los colores los hacemos nosotros mismos con plantas y con insectos — el añil para el azul, la cochinilla para el rojo. No hay dos iguales. Una máquina puede hacer cien tapetes en un día, pero todos van a ser idénticos. El mío tarda tres semanas en hacerse, pero cuenta una historia. Tiene vida. Eso no se puede imitar.

[Conductora] ¿Y cuál es su mayor preocupación mirando al futuro?

[Don Aurelio] Que los jóvenes no quieran aprender. Es un trabajo duro, lento, y no paga igual que otros trabajos. Muchos se van a la ciudad o al norte. Entiendo por qué lo hacen — yo también querría que mis hijos tuvieran una vida más fácil. Pero si nadie aprende, esto muere con nosotros.

[Conductora] ¿Y cómo está transmitiendo usted el oficio?

[Don Aurelio] Tengo un taller donde enseño a quien quiera aprender — jóvenes del pueblo, pero también de otros lados. Este año vinieron cuatro estudiantes de la universidad a aprender. No todos van a quedarse, pero algo se llevan.

[Conductora] ¿Es usted optimista?

[Don Aurelio] Soy terco. Y un hombre terco no puede ser pesimista. Mientras yo viva, esto sigue. Y espero que cuando yo no esté, alguien más lo siga. No pido que todos lo hagan — con que unos pocos lo mantengan vivo, es suficiente.`,
  },
]

const listeningBase = parseMCQLesson(
  242,
  'Interpretive Listening Practice',
  '1B',
  55 * 60,
  getRaw('242-mock-exam-section-1-multiple-choice-set-2'),
)

export const listeningSet: MCQSet = {
  ...listeningBase,
  audioSources: listeningAudioSources,
}

export const mcqSets: MCQSet[] = [readingSet, listeningSet]
