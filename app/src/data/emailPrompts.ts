// AP Spanish Language and Culture — Section 2, Part A: Email Reply
// Format: Always formal register. 15 minutes total (read + write combined).
// Student must: greet formally, answer BOTH bulleted questions, ask 1 question back, close formally.
// Rubric: Holistic 1–5 across task completion, vocabulary, grammar, register, and complexity.

export interface EmailPrompt {
  id: string
  theme: string
  subject: string
  senderName: string
  senderTitle: string
  senderOrg: string
  introContext: string  // 2-3 sentence intro before the email body
  body: string
  questions: [string, string]  // Exactly 2 bulleted questions the student must answer
  timeLimitSeconds: number
  modelResponse: string
  rubricTips: string[]
}

export const emailPrompts: EmailPrompt[] = [
  {
    id: 'ep-01',
    theme: 'Las familias y las comunidades',
    subject: 'Celebración del Mes de la Herencia Hispana — su participación',
    senderName: 'Alejandra Montoya',
    senderTitle: 'Directora',
    senderOrg: 'Academia José Martí',
    introContext:
      'Has recibido un correo electrónico de la directora de una academia de español en tu ciudad. La directora está planeando los eventos para el Mes de la Herencia Hispana y te pide tu opinión.',
    body: `Estimado/a estudiante:

Me complace comunicarme con usted para invitarle a contribuir con su opinión en la planificación de los eventos de este año para el Mes de la Herencia Hispana, que se celebrará del 15 de septiembre al 15 de octubre. La Academia José Martí tiene como misión destacar las contribuciones de la comunidad latinoamericana en nuestro país, y cada año organizamos actividades culturales, artísticas y educativas para el público en general.

Este año queremos que nuestra programación sea más representativa y participativa que nunca. Por eso, valoramos especialmente la perspectiva de los jóvenes estudiantes de español, quienes serán parte fundamental de estos eventos.

Le agradecería que nos respondiera a las siguientes preguntas:`,
    questions: [
      '¿Qué actividad sería importante incluir en la celebración de este año y por qué?',
      '¿Cómo podríamos animar a la comunidad estudiantil a participar activamente en la celebración del Mes de la Herencia Hispana?',
    ],
    timeLimitSeconds: 15 * 60,
    modelResponse: `Estimada directora Montoya:

Me dirijo a usted con gran entusiasmo en respuesta a su amable mensaje sobre el Mes de la Herencia Hispana. Es un honor que considere mi opinión en la planificación de estos eventos tan significativos.

En cuanto a las actividades, considero que sería fundamental incluir un festival gastronómico con platos representativos de distintos países latinoamericanos. La comida es uno de los aspectos culturales más accesibles e inmediatos — une a personas de distintas generaciones y orígenes de una manera que pocas cosas logran. Cada plato podría acompañarse de una pequeña tarjeta explicativa con el país de origen y el contexto histórico de la receta.

Para animar a la comunidad estudiantil a participar activamente, recomendaría crear un concurso de vídeos cortos en redes sociales en el que los estudiantes compartan una historia, receta o tradición de su herencia hispana. Los jóvenes de hoy son creadores de contenido naturales, y este formato les daría la libertad de expresarse de una manera que les resulta familiar y motivadora.

¿Podría indicarme si hay posibilidades de que algunos estudiantes puedan presentar sus proyectos personales durante uno de los eventos principales?

En espera de su respuesta, le envío un cordial saludo.

Atentamente,
[Nombre del estudiante]`,
    rubricTips: [
      'Empieza con "Estimada directora Montoya:" — usa el título y el apellido, nunca solo el nombre',
      'Responde las DOS preguntas con detalle y ejemplos concretos — sin elaboración el máximo es un 3',
      'Haz UNA pregunta de seguimiento — es un requisito explícito del examen, no opcional',
      'Cierra con "Atentamente," "Cordialmente," o "En espera de su respuesta," seguido de tu nombre',
      'Usa el subjuntivo: "sería fundamental que...", "recomendaría que...", "espero que..."',
      'Usa "usted" en toda la carta — nunca "tú" ni formas informales',
      '~150–200 palabras es el rango óptimo; menos de 100 arriesga un 2',
    ],
  },
  {
    id: 'ep-02',
    theme: 'La belleza y la estética',
    subject: 'Beca de investigación — Arte, arquitectura e historia',
    senderName: 'Clara Martínez',
    senderTitle: 'Directora de Programas Académicos',
    senderOrg: 'Fundación Arte y Vida',
    introContext:
      'Has recibido un correo electrónico de una fundación internacional que promueve el estudio del arte, la arquitectura y la historia en países hispanohablantes. La directora te ha seleccionado como finalista para una beca de investigación.',
    body: `Estimado/a candidato/a:

Nos complace informarle que ha sido seleccionado/a como finalista para la Beca de Investigación Internacional de la Fundación Arte y Vida. Esta beca cubre todos los gastos de un mes de estudio e investigación en el país hispanohablante de su elección. Los participantes tendrán acceso a museos, archivos históricos y talleres con artistas y arquitectos locales.

Esta beca es otorgada anualmente a estudiantes que demuestran un interés genuino y profundo en la riqueza cultural y artística del mundo hispanohablante. Para continuar con el proceso de selección, necesitamos conocer mejor sus intereses académicos y sus motivaciones.

Le agradecería que respondiera a las siguientes preguntas:`,
    questions: [
      '¿En qué país hispanohablante le gustaría realizar su investigación y por qué?',
      '¿Cuál de las tres áreas académicas — arte, arquitectura o historia — le interesa más y qué espera investigar o aprender durante el programa?',
    ],
    timeLimitSeconds: 15 * 60,
    modelResponse: `Estimada directora Martínez:

Recibo con enorme alegría y gratitud la noticia de haber sido seleccionado/a como finalista para la Beca de Investigación Internacional de la Fundación Arte y Vida. Esta oportunidad representa exactamente el tipo de experiencia que he buscado para profundizar mi comprensión de la cultura hispanohablante.

Si tuviera la oportunidad de elegir, me gustaría realizar mi investigación en México, concretamente en la Ciudad de México y en el estado de Oaxaca. La riqueza cultural de México es extraordinaria: desde las civilizaciones prehispánicas hasta el muralismo del siglo XX, el país ofrece capas históricas y artísticas que resultan fascinantes para cualquier investigador. Además, la convivencia de tradiciones indígenas y la modernidad contemporánea crea un contexto único e irrepetible.

En cuanto al área académica, el arte es el que más me apasiona, en particular el muralismo mexicano de Diego Rivera, José Clemente Orozco y David Alfaro Siqueiros. Estos artistas utilizaron el arte como un instrumento político y social para contar la historia de su pueblo, y me gustaría investigar de qué manera sus obras siguen influyendo en los artistas mexicanos contemporáneos.

¿Podría indicarme si el programa incluye visitas guiadas a los murales originales del Palacio Nacional o del Palacio de Bellas Artes en la Ciudad de México?

Quedo a su disposición y le agradezco sinceramente esta oportunidad.

Atentamente,
[Nombre del candidato/a]`,
    rubricTips: [
      'Responde las dos preguntas en párrafos separados — facilita la lectura del evaluador',
      'Cada respuesta necesita UNA razón + un detalle específico mínimo para un 4; DOS razones + ejemplos para un 5',
      'Tu pregunta de seguimiento debe ser específica y demostrar que leíste la carta con atención',
      'Usa el condicional: "me gustaría", "preferiría", "sería", "esperaría" — demuestra control gramatical avanzado',
      'Conectores discursivos clave: "en cuanto a", "por otro lado", "asimismo", "sin embargo", "de hecho"',
    ],
  },
  {
    id: 'ep-03',
    theme: 'Las familias y las comunidades',
    subject: 'Programa de voluntariado estudiantil — confirmación de interés',
    senderName: 'Raúl Galindo',
    senderTitle: 'Director',
    senderOrg: 'Centro de Voluntariado Comunitario Esperanza',
    introContext:
      'Has recibido un correo electrónico del director de un centro comunitario que trabaja con niños en situación de vulnerabilidad. El director te contacta porque expresaste interés en participar como voluntario/a.',
    body: `Estimado/a estudiante:

Nos hemos comunicado con su escuela para buscar voluntarios estudiantiles para nuestro programa "Juntos por el barrio", dirigido a niños de entre 6 y 12 años de familias de bajos recursos. Los voluntarios participan en talleres de lectura, matemáticas, arte y actividades deportivas durante las tardes y los fines de semana. Su institución nos informó que usted podría estar interesado/a en participar, y nos gustaría conocerle/la mejor.

El compromiso es de cuatro horas semanales durante tres meses, y los voluntarios reciben una certificación oficial al finalizar el programa. Hemos recibido muchas solicitudes este año, por lo que estamos buscando candidatos/as que no solo tengan disponibilidad, sino también una motivación genuina para trabajar con niños.

Para continuar con el proceso, le agradecería que respondiera a las siguientes preguntas:`,
    questions: [
      '¿Qué lo/la motivaría a trabajar como voluntario/a con niños en situación de vulnerabilidad, y qué habilidades o experiencias podría aportar al programa?',
      '¿Cómo cree que esta experiencia lo/la beneficiaría a usted, y qué desafíos anticipa en este tipo de trabajo?',
    ],
    timeLimitSeconds: 15 * 60,
    modelResponse: `Estimado director Galindo:

Me complace recibir su mensaje y confirmar mi interés en participar como voluntario/a en el programa "Juntos por el barrio". La misión del Centro de Voluntariado Comunitario Esperanza resuena profundamente con mis valores personales y con mi convicción de que la educación es la herramienta más poderosa para transformar vidas.

Lo que más me motivaría a trabajar con estos niños es la posibilidad de marcar una diferencia tangible en su desarrollo educativo y personal. Desde hace dos años soy tutor voluntario en mi escuela, ayudando a compañeros con dificultades en matemáticas y lectura. Esa experiencia me ha enseñado que la paciencia, la creatividad y la escucha activa son esenciales cuando se trabaja con jóvenes. También soy jugador/a de fútbol y podría contribuir en las actividades deportivas del programa, que son cruciales para el desarrollo socioemocional de los niños.

Esta experiencia me beneficiaría enormemente: reforzaría mis habilidades de liderazgo y comunicación, y profundizaría mi comprensión de los desafíos socioeconómicos que enfrentan muchas familias. En cuanto a los desafíos, anticipo que puede ser difícil mantener la motivación de los niños en los momentos más complicados. Para superarlo, me esforzaría por conocer los intereses individuales de cada niño y adaptar las actividades a sus necesidades.

¿Podría indicarme si existe la posibilidad de coordinar las sesiones de voluntariado los sábados por la mañana, ya que esa es mi franja horaria más disponible?

En espera de su respuesta, le saludo atentamente.

Atentamente,
[Nombre del estudiante]`,
    rubricTips: [
      'Esta pregunta exige responder CUATRO sub-preguntas (motivación, habilidades, beneficios, desafíos) — organiza el correo en 2 párrafos temáticos',
      'Cada habilidad que menciones debe ser específica: "soy tutor en matemáticas" es mejor que "me gustan los niños"',
      'El desafío que anticipes debe ser realista y la estrategia para superarlo debe ser concreta',
      'Usa el subjuntivo en las estrategias: "para que los niños puedan", "espero que sea posible", "aunque sea difícil"',
      'Usa el condicional para sugerir: "reforzaría", "contribuiría", "adaptaría" — demuestra dominio del modo',
    ],
  },
]
