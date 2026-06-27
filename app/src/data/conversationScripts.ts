export interface ConversationTurn {
  turnNumber: number
  outline: string       // What student sees on the printed outline
  partnerLine: string   // What the partner says (TTS)
  modelResponse: string // Shown after timer expires
}

export interface ConversationScript {
  id: string
  title: string
  context: string
  interlocutorName: string
  interlocutorContext: string
  preparationSeconds: number
  responseSeconds: number
  turns: ConversationTurn[]
}

export const conversationScripts: ConversationScript[] = [
  {
    id: 'cs-01',
    title: 'El intercambio cultural',
    context:
      'Vas a participar en una conversación simulada. Tu amiga mexicana, Valeria, acaba de llegar de intercambio a tu escuela. Ella quiere saber cómo es la vida en los Estados Unidos. Tú tienes un minuto para leer el esquema de la conversación.',
    interlocutorName: 'Valeria',
    interlocutorContext: 'Estudiante de intercambio de Oaxaca, México',
    preparationSeconds: 60,
    responseSeconds: 20,
    turns: [
      {
        turnNumber: 1,
        outline: 'Valeria te saluda y te pregunta cómo te sientes al tenerla de visita.',
        partnerLine:
          '¡Hola! Estoy muy emocionada de estar aquí. ¿Cómo te sientes de tener una estudiante de intercambio en tu casa y en tu escuela?',
        modelResponse:
          '¡Hola, Valeria! Me alegra mucho tenerte aquí. Estoy emocionado de que puedas conocer nuestra escuela y nuestra forma de vida. Creo que va a ser una experiencia muy interesante para los dos.',
      },
      {
        turnNumber: 2,
        outline:
          'Valeria te pregunta qué le recomiendas ver o hacer para entender mejor la cultura estadounidense.',
        partnerLine:
          'Oye, ¿qué me recomiendas hacer o ver para entender de verdad cómo es la cultura aquí? No quiero quedarme solo con lo que veo en las películas.',
        modelResponse:
          'Te recomendaría ir a un partido de fútbol americano — es una experiencia muy representativa de la cultura aquí. También te diría que visites un mercado de granjeros el fin de semana para ver cómo la gente compra y convive. Y sobre todo, habla con personas de diferentes edades — eso te dará una visión mucho más completa que cualquier película.',
      },
      {
        turnNumber: 3,
        outline:
          'Valeria menciona que extraña la comida de su casa y te pregunta qué haces cuando extrañas algo de tu cultura.',
        partnerLine:
          'La verdad es que extraño mucho la comida de mi mamá. Los tamales, el mole... aquí no es lo mismo. ¿Tú qué haces cuando extrañas algo de tu cultura o de tu familia?',
        modelResponse:
          'Entiendo perfectamente ese sentimiento. Cuando extraño algo, primero trato de recrearlo en casa — mi mamá y yo cocinamos platos que nos recuerdan a los viajes que hemos hecho. También llamo a mis abuelos para hablar con ellos. Y a veces simplemente acepto que extrañar algo es parte de crecer y vivir nuevas experiencias.',
      },
      {
        turnNumber: 4,
        outline:
          'Valeria te pregunta en qué crees que se parece y en qué se diferencia la vida de los jóvenes en México y en los Estados Unidos.',
        partnerLine:
          '¿En qué crees que nos parecemos más, los jóvenes mexicanos y los estadounidenses? ¿Y en qué crees que somos más diferentes?',
        modelResponse:
          'Creo que nos parecemos en muchas cosas: todos usamos las redes sociales, escuchamos música similar, y nos preocupamos por el futuro. La diferencia quizás más grande es el papel de la familia: en México, por lo que entiendo, la familia extendida tiene mucho más peso en las decisiones cotidianas. Aquí tendemos a ser más individualistas. Pero eso también varía mucho de persona a persona.',
      },
      {
        turnNumber: 5,
        outline:
          'Valeria te agradece la conversación y te pregunta qué esperas aprender o ganar tú de su visita.',
        partnerLine:
          'Muchas gracias por todo lo que me has contado. De verdad te lo agradezco. ¿Y tú qué esperas aprender o ganarte de que yo esté aquí?',
        modelResponse:
          'Para mí es una oportunidad increíble. Espero mejorar mi español conversacional — no el de la clase, sino el de la vida real. Pero sobre todo espero ampliar mi perspectiva. Crecer con alguien de otra cultura, aunque sea por unos meses, te cambia la manera de ver el mundo. Así que te lo agradezco yo también a ti por estar aquí.',
      },
    ],
  },
  {
    id: 'cs-02',
    title: 'El voluntariado y la comunidad',
    context:
      'Vas a participar en una conversación simulada. Tu primo colombiano, Andrés, está visitándote. Él quiere saber sobre el trabajo voluntario en tu comunidad y qué piensas sobre el servicio a la sociedad.',
    interlocutorName: 'Andrés',
    interlocutorContext: 'Tu primo de Bogotá, Colombia, en visita por el verano',
    preparationSeconds: 60,
    responseSeconds: 20,
    turns: [
      {
        turnNumber: 1,
        outline:
          'Andrés te pregunta si haces algún tipo de trabajo voluntario en tu comunidad.',
        partnerLine:
          'Oye, ¿tú haces trabajo voluntario o algún servicio comunitario? Aquí en Estados Unidos parece que es muy común entre los jóvenes. ¿Cómo es eso?',
        modelResponse:
          'Sí, en mi escuela tenemos un requisito de servicio comunitario, pero la verdad es que me gusta hacerlo más allá de lo obligatorio. Ahora mismo hago voluntariado en un banco de alimentos los sábados por la mañana. Empaqué comida para familias que no tienen suficientes recursos. Es algo que me da mucha satisfacción.',
      },
      {
        turnNumber: 2,
        outline:
          'Andrés te pregunta por qué crees que es importante hacer voluntariado y si crees que los jóvenes tienen una responsabilidad especial.',
        partnerLine:
          '¿Y por qué crees que es importante hacer ese tipo de trabajo? ¿Crees que los jóvenes tienen una responsabilidad especial de ayudar a la comunidad?',
        modelResponse:
          'Creo que todos tenemos esa responsabilidad, jóvenes y adultos por igual. Pero los jóvenes tenemos energía, tiempo y perspectivas frescas que pueden marcar una diferencia real. Además, las problemáticas que afectan a nuestras comunidades hoy — la desigualdad, el acceso a la educación, la salud — son problemas que nosotros vamos a heredar. Tiene sentido que empecemos a trabajar en ellos ahora.',
      },
      {
        turnNumber: 3,
        outline:
          'Andrés menciona que en Colombia el voluntariado no es tan común entre los jóvenes y te pregunta a qué crees que se debe esa diferencia.',
        partnerLine:
          'Interesante. En Colombia, por lo menos en mi círculo, no es tan común. La gente trabaja mucho y el tiempo libre es escaso. ¿A qué crees que se debe esa diferencia entre los dos países?',
        modelResponse:
          'Creo que hay varios factores. Aquí las escuelas lo promueven activamente, y en muchos casos lo exigen. También hay una cultura de organizaciones sin fines de lucro muy fuerte. Pero no creo que los colombianos sean menos generosos — quizás las estructuras son diferentes. En muchas comunidades de Latinoamérica la solidaridad existe, solo que de otra forma: a través de la familia extendida, las redes vecinales, la iglesia.',
      },
      {
        turnNumber: 4,
        outline:
          'Andrés te pregunta si crees que el voluntariado debería ser obligatorio en las escuelas.',
        partnerLine:
          '¿Y tú crees que el servicio comunitario debería ser obligatorio en todas las escuelas? Hay quien dice que si es forzado, pierde su valor.',
        modelResponse:
          'Es un debate interesante. Personalmente creo que hacerlo obligatorio tiene sus riesgos — si la gente lo hace solo por cumplir, pierde el sentido. Pero también creo que muchos jóvenes descubren una pasión por el servicio precisamente porque alguien los empujó a intentarlo. Quizás la solución no es hacerlo obligatorio, sino ofrecerlo de una manera tan atractiva que los jóvenes quieran participar voluntariamente.',
      },
      {
        turnNumber: 5,
        outline:
          'Andrés te dice que le gustaría hacer algo de voluntariado durante su visita y te pide una recomendación específica.',
        partnerLine:
          'Me has convencido. Me gustaría hacer algo de voluntariado mientras estoy aquí de visita. ¿Qué me recomendarías? Tengo tres semanas.',
        modelResponse:
          'Con tres semanas puedes hacer algo significativo. Te recomendaría el programa de tutoría de nuestra escuela — necesitan a alguien que ayude a estudiantes de primaria con matemáticas dos veces por semana. No necesitas experiencia previa, solo paciencia y ganas de ayudar. También puedes acompañarme al banco de alimentos el sábado para que lo veas de primera mano. Creo que te va a gustar.',
      },
    ],
  },
  {
    id: 'cs-03',
    title: 'La tecnología y el futuro',
    context:
      'Vas a participar en una conversación simulada. Tu vecina de Argentina, Camila, está estudiando ingeniería y quiere conocer tu opinión sobre el impacto de la tecnología en la sociedad y en la vida de los jóvenes.',
    interlocutorName: 'Camila',
    interlocutorContext: 'Vecina argentina, estudiante universitaria de ingeniería',
    preparationSeconds: 60,
    responseSeconds: 20,
    turns: [
      {
        turnNumber: 1,
        outline:
          'Camila te pregunta cómo usa la tecnología en tu vida diaria y si crees que dependes demasiado de ella.',
        partnerLine:
          'Hola. Estoy haciendo un trabajo sobre el uso de la tecnología entre los jóvenes. ¿Cómo la usas en tu vida diaria? ¿Crees que dependes demasiado de ella?',
        modelResponse:
          'La uso prácticamente todo el día: para estudiar, comunicarme con amigos, informarme de lo que pasa en el mundo. Sería ingenuo decir que no dependo de ella, porque claramente sí. Lo que intento es ser consciente de esa dependencia — poner el teléfono lejos cuando estudio, o cuando estoy con mi familia. No siempre lo logro, pero lo intento.',
      },
      {
        turnNumber: 2,
        outline:
          'Camila te pregunta qué ventajas y desventajas crees que tiene la tecnología para los jóvenes de hoy.',
        partnerLine:
          'Interesante. ¿Y en tu opinión, cuáles son las mayores ventajas y desventajas de la tecnología para los jóvenes de tu generación?',
        modelResponse:
          'La ventaja más grande, sin duda, es el acceso al conocimiento. Cualquier cosa que quiera aprender, la encuentro en segundos. Eso es algo que ninguna generación anterior tuvo. La desventaja más preocupante para mí es el impacto en la salud mental — la comparación constante en redes sociales, la presión de tener siempre una imagen perfecta. Eso genera mucha ansiedad, especialmente en adolescentes.',
      },
      {
        turnNumber: 3,
        outline:
          'Camila menciona que la inteligencia artificial va a cambiar muchas profesiones y te pregunta si eso te preocupa para tu futuro.',
        partnerLine:
          'En mi carrera de ingeniería hablamos mucho de la inteligencia artificial y cómo va a cambiar muchas profesiones. ¿Eso te preocupa para tu futuro?',
        modelResponse:
          'Me preocupa en cierta medida, pero trato de verlo con perspectiva. Cada revolución tecnológica eliminó trabajos pero también creó otros nuevos. Lo que creo que es clave es adaptarse — desarrollar habilidades que la inteligencia artificial todavía no puede reemplazar: pensamiento crítico, creatividad, empatía, trabajo en equipo. Si me enfoco en eso, creo que estaré mejor preparado para lo que venga.',
      },
      {
        turnNumber: 4,
        outline:
          'Camila te pregunta qué haces para desconectarte de la tecnología y si crees que eso es necesario.',
        partnerLine:
          '¿Haces algo para desconectarte de la tecnología de vez en cuando? ¿Crees que es necesario hacerlo?',
        modelResponse:
          'Sí, absolutamente. Cuando puedo, salgo a correr sin el teléfono. También leo libros físicos — hay algo en tener un libro en las manos que me resulta más relajante que una pantalla. Y los domingos trato de pasar tiempo con mi familia sin que nadie esté mirando su celular. No siempre es fácil lograrlo, pero lo valoro mucho.',
      },
      {
        turnNumber: 5,
        outline:
          'Camila te agradece y te pregunta qué tecnología crees que va a tener el mayor impacto positivo en el mundo en los próximos años.',
        partnerLine:
          'Gracias por compartir tus ideas, de verdad. Una última pregunta: ¿qué tecnología crees que va a tener el mayor impacto positivo en el mundo en los próximos diez años?',
        modelResponse:
          'Sin duda, la biotecnología. Creo que los avances en edición genética y medicina personalizada van a transformar la manera en que tratamos enfermedades que hoy parecen incurables. También la energía renovable — el almacenamiento de energía solar y eólica podría resolver buena parte de la crisis climática si lo hacemos bien. Ambas tecnologías pueden mejorar la vida de millones de personas si se aplican con responsabilidad y equidad.',
      },
    ],
  },
]
