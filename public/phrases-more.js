// Lapacho · bilingual interview practice. Pronunciation respellings are approximate;
// uppercase syllables mark stress. English examples use a broadly U.S. model.
const phrasesMore = [
  [
    "I take notes during client calls.",
    "Tomo notas durante las llamadas con clientes.",
    "ai téik nouts DÚR-ing KLÁI-ent kolz",
    "TOH-moh NOH-tahs doo-RAHN-teh lahs yah-MAH-dahs kohn klee-EHN-tehs",
    "Take notes es la expresión para «tomar notas». During + un momento o actividad dice cuándo.",
    "Tomo already identifies the speaker. Use durante + a noun to say when something happens.",
    "Cambiá el momento: I take notes during the demo.",
    "Change the situation: Tomo notas durante la demo."
  ],
  [
    "What should the agent do next?",
    "¿Qué debería hacer el agente ahora?",
    "uát shud di ÉI-djent dú nekst",
    "keh deh-beh-REE-ah ah-SEHR el ah-HEHN-teh ah-OH-rah",
    "Para preguntar qué conviene hacer: What + should + quien actúa + verbo base.",
    "Qué has an accent in direct questions. Debería hacer means “should do.”",
    "Cambiá quién actúa: What should the team do next?",
    "Change who acts: ¿Qué debería hacer el equipo ahora?"
  ],
  [
    "The customer wants a faster reply.",
    "El cliente quiere una respuesta más rápida.",
    "de KÁS-ta-mer uánts a FÁS-ter ri-PLÁI",
    "el klee-EHN-teh KYEH-reh OO-nah rehs-PWEHS-tah mahs RRAH-pee-dah",
    "Con the customer (= he o she), want lleva s. Faster es «más rápido» y va antes de reply.",
    "Use más + adjective to compare. Rápida agrees with the feminine noun respuesta.",
    "Cambiá el objetivo: The customer wants a shorter wait.",
    "Change the goal: El cliente quiere una espera más corta."
  ],
  [
    "We split the work into tasks.",
    "Dividimos el trabajo en tareas.",
    "uí split de uérk ÍN-tu tasks",
    "dee-vee-DEE-mohs el trah-BAH-hoh ehn tah-REH-ahs",
    "Split X into Y significa «dividir X en Y». We deja claro que habla el equipo.",
    "Dividimos marks nosotros. Dividir algo en algo is the usual pattern.",
    "Aplicalo al proyecto: We split the project into stages.",
    "Apply it to a project: Dividimos el proyecto en etapas."
  ],
  [
    "I give each agent one clear task.",
    "Le doy una tarea clara a cada agente.",
    "ai guiv ích ÉI-djent uán klír task",
    "leh doy OO-nah tah-REH-ah KLAH-rah ah KAH-dah ah-HEHN-teh",
    "Give puede ir con persona y cosa sin to: give each agent one task. Each mira a cada agente por separado.",
    "In le doy … a cada agente, le points to the recipient. Doy is the first-person form of dar.",
    "Cambiá qué recibe: I give each agent a checklist.",
    "Change what each agent gets: Le doy una lista de control a cada agente."
  ],
  [
    "We run the tests before merging.",
    "Ejecutamos las pruebas antes de fusionar.",
    "uí ran de tests bi-FÓR MÉR-djing",
    "eh-heh-koo-TAH-mohs lahs PRWEH-bahs AHN-tehs deh foo-syoh-NAHR",
    "Run tests es «ejecutar pruebas». Cuando before va seguido de una acción sin sujeto, acá va el verbo con -ing.",
    "Use antes de + infinitive to say what happens later. Ejecutamos names the team action.",
    "Cambiá el paso siguiente: We run the tests before deploying.",
    "Change the next step: Ejecutamos las pruebas antes de desplegar."
  ],
  [
    "The webhook sends us a new event.",
    "El webhook nos envía un evento nuevo.",
    "de UÉB-juk sendz as a nú i-VÉNT",
    "el WEB-hook nohs ehn-VEE-ah oon eh-VEHN-toh NWEH-voh",
    "Sends lleva s porque the webhook funciona como it. Us dice quién recibe el evento.",
    "Nos means “to us” here and goes before envía. Nuevo agrees with evento.",
    "Cambiá qué llega: The webhook sends us a payment update.",
    "Change what arrives: El webhook nos envía una actualización de pago."
  ],
  [
    "We only store what we need.",
    "Solo guardamos lo que necesitamos.",
    "uí ÓUN-li stór uát uí níid",
    "SOH-loh gwar-DAH-mohs loh keh neh-seh-see-TAH-mohs",
    "What we need significa «lo que necesitamos». Only marca el límite: nada más que eso.",
    "Lo que means “what” or “the thing that.” Solo places a limit on guardamos.",
    "Aplicalo a permisos: We only request what we need.",
    "Apply it to permissions: Solo pedimos lo que necesitamos."
  ],
  [
    "I check stock in real time.",
    "Consulto el stock en tiempo real.",
    "ai chek stok in rí-al táim",
    "kohn-SOOL-toh el stok ehn TYEHM-poh reh-AHL",
    "Check stock significa consultar existencias. In real time dice que el dato se consulta en ese momento.",
    "En tiempo real translates “in real time.” Consultar el stock means checking how much is available.",
    "Cambiá el dato: I check prices in real time.",
    "Change the data: Consulto los precios en tiempo real."
  ],
  [
    "Two requests arrived at the same time.",
    "Llegaron dos solicitudes al mismo tiempo.",
    "tú ri-KUÉSTS a-RÁIVD at de séim táim",
    "yeh-GAH-rohn dohs soh-lee-see-TOO-dehs ahl MEES-moh TYEHM-poh",
    "Arrived cuenta algo terminado. At the same time significa que ambos eventos ocurrieron juntos.",
    "Llegaron agrees with two requests. Al is a + el; al mismo tiempo is a set phrase.",
    "Volvelo un caso de turnos: Two bookings arrived at the same time.",
    "Make it an appointment case: Llegaron dos reservas al mismo tiempo."
  ],
  [
    "The second request must not create duplicates.",
    "La segunda solicitud no debe crear duplicados.",
    "de SÉ-kond ri-KUÉST mast not kri-ÉIT DÚ-pli-kets",
    "lah seh-GOON-dah soh-lee-see-TOOD noh DEH-beh kreh-AHR doo-plee-KAH-dohs",
    "Must not + verbo base prohíbe algo. No es lo mismo que don't have to, que significa que no hace falta.",
    "No comes before debe. Use no debe + infinitive to state what must not happen.",
    "Cambiá el riesgo: The second request must not charge again.",
    "Change the risk: La segunda solicitud no debe volver a cobrar."
  ],
  [
    "I added a check for duplicate events.",
    "Agregué un control para detectar eventos duplicados.",
    "ai Á-did a chek for DÚ-pli-ket i-VÉNTS",
    "ah-greh-GEH oon kohn-TROHL PAH-rah deh-tehk-TAHR eh-VEHN-tohs doo-plee-KAH-dohs",
    "Added cuenta qué cambiaste. A check for X es un control para detectar o comprobar X.",
    "Agregué tells what you changed. Para + infinitive explains why you did it.",
    "Cambiá el control: I added a check for missing data.",
    "Change the check: Agregué un control para detectar datos faltantes."
  ],
  [
    "I keep credentials outside the repository.",
    "Guardo las credenciales fuera del repositorio.",
    "ai kíip kri-DÉN-shalz aut-SÁID de ri-PÓ-zi-tor-i",
    "GWAHR-doh lahs kreh-dehn-SYAH-lehs FWEH-rah del reh-poh-see-TOH-ryoh",
    "Keep X outside Y dice dónde queda protegido X. Credentials son las credenciales, no solo las contraseñas.",
    "Fuera de means “outside.” De + el contracts to del before repositorio.",
    "Cambiá el objeto: I keep backups outside the repository.",
    "Change the object: Guardo las copias de seguridad fuera del repositorio."
  ],
  [
    "We can roll back this release.",
    "Podemos revertir esta versión.",
    "uí kan róul bak dis ri-LÍIS",
    "poh-DEH-mohs rreh-vehr-TEER EHS-tah vehr-SYOHN",
    "Roll back es una expresión para volver a una versión o estado anterior. Después de can no agregues to.",
    "Podemos + infinitive expresses an available option. Esta agrees with versión.",
    "Cambiá el objeto: We can roll back this change.",
    "Change the object: Podemos revertir este cambio."
  ],
  [
    "The service recovered after the restart.",
    "El servicio se recuperó después del reinicio.",
    "de SÉR-vis ri-KÁ-verd ÁF-ter de RÍ-start",
    "el sehr-VEE-syoh seh rreh-koo-peh-ROH dehs-PWEHS del rreh-ee-NEE-syoh",
    "Recovered expresa que el servicio volvió a funcionar. After + sustantivo ubica qué pasó antes.",
    "Use se recuperó for “it recovered.” Después de + el becomes después del.",
    "Cambiá la causa anterior: The service recovered after the update.",
    "Change the previous event: El servicio se recuperó después de la actualización."
  ],
  [
    "Could you show me the error message?",
    "¿Me podés mostrar el mensaje de error?",
    "kud iu shóu mi di É-ror MÉ-sidj",
    "meh poh-DEHS mohs-TRAHR el mehn-SAH-heh deh eh-RROHR",
    "Could you show me…? pide que te muestren algo con cortesía. Me va antes de lo que querés ver.",
    "Me goes before podés, and mostrar stays in the infinitive. Podés is the Argentine vos form.",
    "Pedí otra evidencia: Could you show me the request ID?",
    "Ask for another clue: ¿Me podés mostrar el identificador de la solicitud?"
  ],
  [
    "What were you doing when it failed?",
    "¿Qué estabas haciendo cuando falló?",
    "uát uer iu DÚ-ing uen it féild",
    "keh ehs-TAH-bahs ah-SYEHN-doh KWAHN-doh fah-YOH",
    "Were you doing pregunta por una acción en curso; when it failed marca el hecho puntual que la interrumpió.",
    "Estabas haciendo is an action already in progress. Falló is a completed event that fixes the moment.",
    "Ubicá otro incidente: What were you doing when the error appeared?",
    "Locate another incident: ¿Qué estabas haciendo cuando apareció el error?"
  ],
  [
    "The fix reduced response times.",
    "La corrección redujo los tiempos de respuesta.",
    "de fiks ri-DÚST ri-SPÓNS táimz",
    "lah koh-rrehk-SYOHN rreh-DOO-hoh lohs TYEHM-pohs deh rrehs-PWEHS-tah",
    "Usá reduced para describir un resultado medido en el pasado. En la entrevista, contá qué comparaste sin inventar el número.",
    "Redujo is an irregular past form of reducir, not reducío. Tiempos de respuesta names the metric.",
    "Cambiá la métrica: The fix reduced the error rate.",
    "Change the metric: La corrección redujo la tasa de errores."
  ],
  [
    "I have used Docker to run services.",
    "He usado Docker para ejecutar servicios.",
    "ai jav iúzd DÓ-ker tu ran SÉR-vi-siz",
    "eh oo-SAH-doh DOH-kehr PAH-rah eh-heh-koo-TAHR sehr-VEE-syohs",
    "Have used sirve para hablar de experiencia sin fecha concreta. Con yesterday, decí I used, no I have used.",
    "He usado is haber + past participle. Para + infinitive explains the purpose.",
    "Cambiá la herramienta: I have used Postman to test APIs.",
    "Change the tool: He usado Postman para probar APIs."
  ],
  [
    "I would document the incident and follow up.",
    "Documentaría el incidente y haría seguimiento.",
    "ai uud DÓ-kiu-ment di ÍN-si-dent and FÁ-lou ap",
    "doh-koo-mehn-tah-REE-ah el een-see-DEHN-teh ee ah-REE-ah seh-gee-MYEHN-toh",
    "Would + verbo base describe qué harías en un caso hipotético. Follow up significa retomar el asunto para ver cómo sigue.",
    "Documentaría and haría already mean “I would document” and “I would do” here. Hacer seguimiento means “to follow up.”",
    "Cambiá el segundo paso: I would document the incident and notify the team.",
    "Change the second step: Documentaría el incidente y avisaría al equipo."
  ]
];

// One token per language; the bank retains the correct token and its punctuation.
const phraseGapMore = {
  2: [[2, ["want", "wanting"]], [2, ["quieren", "quiero"]]],
  5: [[5, ["merge.", "merged."]], [5, ["fusiona.", "fusionando."]]],
  10: [[5, ["creates", "created"]], [5, ["crea", "creando"]]],
  14: [[2, ["recover", "recovering"]], [3, ["recuperaron", "recuperando"]]],
  18: [[2, ["use", "using"]], [1, ["usar", "usando"]]]
};
